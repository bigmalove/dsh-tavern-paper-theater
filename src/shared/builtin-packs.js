// 工作台和发布清单共用归属表。旧键仍标识同一组件，人物卡、预设、节点和阅读进度继续使用它。
export const BASIC_PACKS = Object.freeze({
  'paper/polaroid': 'harbor',
  'paper/chapter-rule': 'harbor',
  'paper/quotation': 'harbor',
  'paper/archive': 'harbor',
  'paper/newspaper': 'harbor',
  'paper/scroll': 'harbor',
  'paper/watch': 'harbor',
  'paper/sticky-note': 'modern-urban',
  'paper/receipt': 'modern-urban',
  'paper/phone': 'modern-urban',
  'paper/vitals': 'modern-urban',
  'paper/tarot': 'harry-potter'
})

export function matchesItemKey(item) {
  if (item.key === item.group + '/' + item.id) return true
  return item.key === 'paper/' + item.id && Object.hasOwn(BASIC_PACKS, item.key) && BASIC_PACKS[item.key] === item.group
}
