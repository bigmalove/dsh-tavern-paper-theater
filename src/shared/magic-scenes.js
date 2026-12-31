// 插画只描述画面，地点、人物和情节由使用它的故事决定。
const scenes = [
  ['station', '蒸汽车站', '拱顶下停着一列红色蒸汽火车，晨光照在站台的行李车上。', [0.28, 0.49]],
  ['castle', '湖畔城堡', '暮色中，木船系在栈桥旁，对岸山上的城堡亮起了灯。', [0.7, 0.29]],
  ['alley', '雨后街巷', '石板路穿过拱门，雨水映出沿街小店的暖光。', [0.6, 0.48]],
  ['library', '穹顶藏书馆', '阳光穿过高窗，照亮环形书架、旋梯和桌上的旧书。', [0.64, 0.46]],
  ['greenhouse', '玻璃温室', '雨滴缀满玻璃穹顶，铜壶旁的蓝花泛着微光。', [0.33, 0.52]]
]

const images = scenes.map(([file, name, alt, focus]) => ({
  id: 'magic-' + file, name, alt, focus,
  path: 'harry-potter/' + file + '.webp', width: 1536, height: 1024
}))

export default {
  format: 'dsh.paper-theater/1',
  images,
  items: images.map(({ id, name, alt }) => ({
    id, name, trigger: name, template: 'scene', image: id, note: alt, sample: []
  }))
}
