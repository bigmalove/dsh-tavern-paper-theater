import { compileReading, INTERACTIVE_TEMPLATES } from '../../shared/contract.js'
import { playerPreferences } from '../../shared/interaction-nodes.js'

const key = 'dsh.paper.presets.v1'
export const isCard = item => INTERACTIVE_TEMPLATES.includes(item.template)

// 只记录已启用的互动素材和阅读偏好，不复制包、人物卡编辑、节点或回传授权。
export function createPreset(catalog, name) {
  const selected = new Set(catalog.selected)
  const { frequency, reducedMotion, plain } = playerPreferences(catalog.preferences)
  const keys = catalog.groups.filter(group => !catalog.off.includes(group.id))
    .flatMap(group => group.items.filter(item => isCard(item) && selected.has(item.key)).map(item => item.key))
  return { name: name.trim(), keys, frequency, reducedMotion, plain }
}

export function applyPreset(catalog, preset) {
  const cards = new Set(catalog.groups.flatMap(group => group.items.filter(isCard).map(item => item.key)))
  const selected = catalog.selected.filter(key => !cards.has(key))
  const missing = []
  for (const key of preset.keys) {
    if (cards.has(key)) selected.push(key)
    else missing.push(key)
  }
  const { frequency, reducedMotion, plain } = playerPreferences(preset)
  const next = { ...catalog, selected, preferences: { ...catalog.preferences, frequency, reducedMotion, plain } }
  const { conflicts } = compileReading(next)
  if (conflicts.length) throw new Error('触发词重复，未应用预设：' + conflicts.join('、'))
  return { next, missing }
}

export function loadPresets() {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]')
    return list.filter(p => typeof p?.name === 'string' && Array.isArray(p.keys) && p.keys.every(k => typeof k === 'string'))
  } catch { return [] }
}

export function savePresets(list) {
  localStorage.setItem(key, JSON.stringify(list))
}
