import harborManifest from '../shared/reading.json' with { type: 'json' }
import basicManifest from '../shared/basic.json' with { type: 'json' }
import magicScenes from '../shared/magic-scenes.js'
import { magicLayout } from '../shared/magic-layout.js'
import { BASIC_PACKS } from '../shared/builtin-packs.js'
import { annotateItem } from '../shared/interactive-registry.js'
import { readingGroup } from '../shared/pack.js'

const HARBOR_DESC = '海岸版画、信件与船票、老照片、档案袋、旧报纸、卷轴、怀表和手记排版。'

function collectArtMap(manifests, urlFor) {
  const map = new Map()
  for (const manifest of manifests) {
    for (const img of manifest.images || []) {
      if (!img?.id || map.has(img.id)) continue
      map.set(img.id, {
        id: img.id,
        name: img.name,
        ...(img.aliases?.length ? { aliases: [...img.aliases] } : {}),
        alt: img.alt || img.name,
        width: img.width,
        height: img.height,
        ...(Array.isArray(img.focus) && img.focus.length === 2 ? { focus: img.focus } : {}),
        src: urlFor(img.path)
      })
    }
  }
  return map
}

// 工作台和发布脚本只从内置定义组装目录，发布清单不经过人物卡、工坊或导入数据。
export function builtinGroups(packs, urlFor = file => file) {
  const read = (data, id, name, desc) => readingGroup(data, id, name,
    new Set((data.images || []).map(image => image.path)), urlFor, desc)
  const harbor = read(harborManifest, 'harbor', '雾港手记', HARBOR_DESC)
  const basic = read(basicManifest, 'paper', '')
  const widgets = packs.map(({ id, name, desc, items }) => ({
    id, name, desc, builtinWidgets: true,
    items: items.map(item => annotateItem({
      ...item,
      group: id,
      key: id + '/' + item.id,
      template: 'widget',
      widgetId: id + '/' + item.id,
      widgetVersion: item.version || 1,
      trigger: item.trigger || item.name,
      minFields: item.minFields ?? item.fieldNames.length,
      skin: item.defaultSkin || item.skinPresets?.[0]?.key || '',
      emblem: item.defaultEmblem || (id === 'harry-potter' ? 'crest' : 'none')
    }))
  }))
  const magic = widgets.find(group => group.id === 'harry-potter')
  const illustrations = read(magicScenes, magic.id, magic.name)
  const layout = read(magicLayout, magic.id, magic.name)
  magic.styles = layout.styles
  magic.items.push(...illustrations.items, ...layout.items)

  // 先保留原有的自定义组件模板顺序，再把基础组件分配到主题包。存储键保持不变。
  const baseItems = [...harbor.items, ...basic.items, ...illustrations.items]
  const groups = [harbor, ...widgets]
  for (const item of basic.items) {
    const target = groups.find(group => group.id === BASIC_PACKS[item.key])
    if (!target) throw new Error('未指定内置组件归属：' + item.key)
    item.group = target.id
    const after = item.template === 'tarot' ? target.items.findIndex(entry => entry.id === 'crystal-ball') : -1
    if (after >= 0) target.items.splice(after + 1, 0, item)
    else target.items.push(item)
  }
  for (const group of groups) {
    const ids = new Set()
    for (const item of group.items) {
      if (ids.has(item.id)) throw new Error('主题包内组件 ID 重复：' + group.id + '/' + item.id)
      ids.add(item.id)
    }
  }
  const artMap = collectArtMap([harborManifest, basicManifest, magicScenes], urlFor)
  return { groups, baseItems, artMap }
}
