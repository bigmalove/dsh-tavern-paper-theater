#!/usr/bin/env python3
"""把《预言家日报》头版三张原始生图处理成小组件可直接使用的贴图。

输入：assets/prophet-{paper,photo,emblem}.png（gpt-image 生成的原图，保留不动）
输出：assets/prophet-{paper,photo,actor,emblem}.webp

- paper：整版无字纸面，直接转高质量 WebP。
- photo：头版照片底图。照片里的猫头鹰会被抠出并用“逐行插值”补回雾气背景，
  这样它才能作为独立图层轻微滑动（道具的“动态照片”）。
- actor：与照片同尺寸的透明图层，只含那只猫头鹰，叠在 photo 上原位后由程序驱动。
- emblem：带透明通道的猫头鹰徽记。

依赖：Pillow、numpy。运行：python3 tools/build-assets.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'assets'

# 猫头鹰所在区域（含余量），单位为原图像素。可按原图重新标定。
OWL_BOX = (700, 175, 970, 265)


def save_webp(img, path, quality, alpha_quality=None, exact=False):
    opts = dict(quality=quality, method=6)
    if img.mode == 'RGBA':
        opts.update(alpha_quality=alpha_quality or 95, exact=exact)
    img.save(path, 'WEBP', **opts)
    print(f'{path.name}: {img.size[0]}x{img.size[1]} {path.stat().st_size / 1024:.1f} KiB')


def column_closing(gray, height):
    """沿竖直方向的灰度闭运算：填掉比 height 更矮的暗色细长物（猫头鹰的翅膀与躯干），
    保留屋顶、山墙这类大块结构，用作背景亮度估计。"""
    half = height // 2
    padded = np.pad(gray, ((half, half), (0, 0)), mode='edge')
    # 膨胀：窗口内最大值；腐蚀：窗口内最小值。逐行滚动实现，无需 scipy。
    windows = np.lib.stride_tricks.sliding_window_view(padded, height, axis=0)
    dilated = windows.max(axis=-1)
    padded2 = np.pad(dilated, ((half, half), (0, 0)), mode='edge')
    windows2 = np.lib.stride_tricks.sliding_window_view(padded2, height, axis=0)
    return windows2.min(axis=-1)


def split_owl(photo):
    """返回 (去掉猫头鹰的底图, 只含猫头鹰的透明图层)。"""
    rgb = np.asarray(photo, dtype=np.float32)
    gray = rgb @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    x0, y0, x1, y1 = OWL_BOX

    # 背景亮度：整幅做竖直闭运算后取区域，边缘轻微模糊避免过渡生硬。
    closed = column_closing(gray, 71)
    closed = np.asarray(Image.fromarray(np.clip(closed, 0, 255).astype(np.uint8)).filter(
        ImageFilter.GaussianBlur(2.2)), dtype=np.float32)
    diff = closed - gray
    alpha = np.zeros_like(gray)
    region = diff[y0:y1, x0:x1]
    alpha[y0:y1, x0:x1] = np.clip((region - 9.0) / 20.0, 0, 1)
    # 只保留与猫头鹰相连的较亮主体，清理零散暗斑：用小半径模糊后再阈值。
    alpha_img = Image.fromarray(np.clip(alpha * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
    alpha = np.asarray(alpha_img, dtype=np.float32) / 255.0
    alpha = np.clip((alpha - 0.12) / 0.76, 0, 1)

    # 底图修补：逐行在抠除区间两侧找最近的有效像素，线性插值，保持屋檐等横向连续。
    weave = np.clip((alpha - 0.02) / 0.22, 0, 1)  # 抠除权重
    weave = np.asarray(Image.fromarray(np.clip(weave * 255, 0, 255).astype(np.uint8)).filter(
        ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2.4)), dtype=np.float32) / 255.0
    weave = np.clip(weave * 1.25, 0, 1)
    base = rgb.copy()
    for y in range(y0, y1):
        row_w = weave[y]
        xs = np.where(row_w > 0.5)[0]
        if xs.size == 0:
            continue
        start = xs.min()
        end = xs.max()
        left = max(0, start - 3)
        right = min(rgb.shape[1] - 1, end + 3)
        span = right - left
        t = np.linspace(0.0, 1.0, span + 1, dtype=np.float32)[:, None]
        fill = rgb[y, left] * (1 - t) + rgb[y, right] * t
        w = row_w[left:right + 1][:, None]
        base[y, left:right + 1] = rgb[y, left:right + 1] * (1 - w) + fill * w
    # 给修补区加一点胶片颗粒，避免出现过于干净的长条。
    rng = np.random.default_rng(7)
    grain = rng.normal(0.0, 2.4, size=base.shape[:2]).astype(np.float32)
    base += (grain * weave)[..., None]

    clean = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    actor = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
    return clean, Image.fromarray(actor, 'RGBA')


def main():
    paper = Image.open(ASSETS / 'prophet-paper.png').convert('RGB')
    save_webp(paper, ASSETS / 'prophet-paper.webp', 86)

    photo = Image.open(ASSETS / 'prophet-photo.png').convert('RGB')
    clean, actor = split_owl(photo)
    save_webp(clean, ASSETS / 'prophet-photo.webp', 86)
    save_webp(actor, ASSETS / 'prophet-actor.webp', 90, alpha_quality=96)

    emblem = Image.open(ASSETS / 'prophet-emblem.png').convert('RGBA')
    bbox = emblem.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    print('emblem alpha bbox:', bbox)
    # 徽记最大显示约 100 排版单位（高 DPR 宽屏约 340 像素），768 足够且更省体积。
    emblem = emblem.resize((768, 768), Image.LANCZOS)
    save_webp(emblem, ASSETS / 'prophet-emblem.webp', 86, alpha_quality=92)

    # 自检图：底图修补处放大 + 动态层叠在洋红底上，供肉眼核对抠图质量。
    (ROOT / 'build').mkdir(exist_ok=True)
    x0, y0, x1, y1 = OWL_BOX
    pad = 40
    box = (x0 - pad, y0 - pad, x1 + pad, y1 + pad)
    sheet = Image.new('RGB', ((x1 - x0 + 2 * pad) * 2, y1 - y0 + 2 * pad))
    sheet.paste(clean.crop(box), (0, 0))
    magenta = Image.new('RGBA', photo.size, (255, 0, 255, 255))
    magenta.alpha_composite(actor)
    sheet.paste(magenta.convert('RGB').crop(box), (x1 - x0 + 2 * pad, 0))
    # 合成一个位移后的效果（左移 10px），确认修补处不会露洞。
    moved = Image.new('RGBA', photo.size, (0, 0, 0, 0))
    moved.paste(actor, (-10, 4))
    merged = clean.convert('RGBA')
    merged.alpha_composite(moved)
    merged.convert('RGB').crop(box).save(ROOT / 'build' / 'owl-merged.jpg', quality=88)
    sheet.save(ROOT / 'build' / 'owl-check.jpg', quality=88)
    print('check images written to build/')


if __name__ == '__main__':
    main()
