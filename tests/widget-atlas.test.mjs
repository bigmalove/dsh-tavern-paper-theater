import test from 'node:test'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'

const local = createRequire(import.meta.url)
const host = createRequire(new URL('../../dsh-tavern/package.json', import.meta.url))
function dependency(name) {
  for (const load of [local, host]) {
    try { return load.resolve(name) } catch {}
  }
}

test('互动道具在沙盒挂载后实际绘制内嵌 WebP 图集', async t => {
  const playwright = dependency('playwright')
  if (!playwright) return t.skip('浏览器测试需要安装 Playwright 和 Chromium')
  const { chromium } = local(playwright)
  const { build } = local(dependency('esbuild'))
  const { outputFiles } = await build({
    entryPoints: [local.resolve('../src/client/paper/props/widget-sandbox.js')],
    bundle: true, write: false, globalName: 'sandbox'
  })
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const items = local('../src/shared/harry-potter.json')
  for (const id of ['potion-bottle', 'crystal-ball', 'pensieve', 'time-turner', 'golden-snitch']) {
    await t.test(id, async sub => {
      const page = await browser.newPage()
      sub.after(() => page.close())
      // 冥想盆先把图集解码为 ImageBitmap，再绘制到离屏画布。
      await page.addInitScript(() => {
        const bitmaps = new WeakSet()
        const webp = image => image.src?.startsWith('data:image/webp;base64,')
        const decode = window.createImageBitmap
        window.createImageBitmap = async (image, ...args) => {
          const bitmap = await decode.call(window, image, ...args)
          if (webp(image)) bitmaps.add(bitmap)
          return bitmap
        }
        const context = CanvasRenderingContext2D.prototype
        const draw = context.drawImage
        context.drawImage = function (image, ...args) {
          draw.call(this, image, ...args)
          if (webp(image) || bitmaps.has(image)) window.drewWebp = true
        }
      })
      await page.addScriptTag({ content: outputFiles[0].text })
      const item = items.find(entry => entry.id === id)
      const inlineHtml = await readFile(new URL('../assets/harry-potter/' + id + '.txt', import.meta.url), 'utf8')
      await page.evaluate(({ item, inlineHtml }) => {
        window.sandbox.mountWidgetSandbox(document.body, {
          block: { item, fields: item.sample }, inlineHtml
        })
      }, { item, inlineHtml })
      const frame = await (await page.waitForSelector('iframe')).contentFrame()
      await frame.waitForFunction(() => window.drewWebp, null, { timeout: 5000 })
    })
  }
})
