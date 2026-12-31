// 插画只描述画面，地点、人物和情节由使用它的故事决定。
const landscapes = [
  ['station', '蒸汽车站', '拱顶下停着一列红色蒸汽火车，晨光照在站台的行李车上。', [0.28, 0.49]],
  ['castle', '湖畔城堡', '暮色中，木船系在栈桥旁，对岸山上的城堡亮起了灯。', [0.7, 0.29]],
  ['alley', '雨后街巷', '石板路穿过拱门，雨水映出沿街小店的暖光。', [0.6, 0.48]],
  ['library', '穹顶藏书馆', '阳光穿过高窗，照亮环形书架、旋梯和桌上的旧书。', [0.64, 0.46]],
  ['greenhouse', '玻璃温室', '雨滴缀满玻璃穹顶，铜壶旁的蓝花泛着微光。', [0.33, 0.52]]
]

const hogwarts = [
  ['great-hall', '霍格沃茨礼堂', '四院旗帜垂在长桌两旁，浮空蜡烛上方是映着星月的魔法天花板。', [0.5, 0.38]],
  ['staircase', '移动楼梯', '历代巫师的肖像挂满高墙，一段石梯正转向半空中的另一处平台。', [0.56, 0.45]],
  ['owlery', '猫头鹰棚', '雪鸮脚上系着信卷，送信的猫头鹰飞过拱窗，湖对岸是霍格沃茨城堡。', [0.32, 0.44]],
  ['quidditch', '魁地奇球场', '飞天扫帚搁在看台边，草场两端各有三只金色球环，四院彩旗迎风飘扬。', [0.69, 0.5]]
]

const plates = (scenes, width, height) => scenes.map(([file, name, alt, focus]) => ({
  id: 'magic-' + file, name, alt, focus,
  path: 'harry-potter/' + file + '.webp', width, height
}))

const images = [...plates(landscapes, 1536, 1024), ...plates(hogwarts, 1448, 1086)]

export default {
  format: 'dsh.paper-theater/1',
  images,
  items: images.map(({ id, name, alt }) => ({
    id, name, trigger: name, template: 'scene', image: id, note: alt, sample: []
  }))
}
