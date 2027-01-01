import { getTemplateSpec } from '../../shared/interactive-registry.js'
import { drawnCard } from '../../shared/tarot.js'

export async function progressKey(id) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id))
  return 'dsh.paper.item.' + Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('')
}

const legacyFormats = {
  postcard: /^(front|back)$/, ticket: /^checked$/, diary: /^(open|\d+|2-note)$/,
  letter: /^read$/, telegram: /^revealed$/, map: /^(1|2|open)$/, polaroid: /^(out|back)$/
}

function compatible(template, value) {
  if (!value) return ''
  if (Object.hasOwn(legacyFormats, template)) return legacyFormats[template].test(value) ? value : ''
  try {
    const parsed = JSON.parse(value)
    if (template === 'widget') return value
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return ''
    if (template === 'tarot' && parsed.draw && !drawnCard(parsed.draw)) return ''
    return value
  } catch { return '' }
}

// 渲染器继续读写原来的字符串。先完成恢复再启用交互，避免首次抽牌抢在异步读盘之前。
export function createProgressStore(instance, template, warn = () => {}) {
  const version = getTemplateSpec(template)?.stateVersion || 1
  let state = '', key, disposed = false, touched = false
  // 票面、页码等进度可以反复改变。选择另存，只记当前配置下的选项 ID，不保存草稿正文或行动回执。
  const choices = new Map()
  function save() {
    if (!key || disposed) return
    try { localStorage.setItem(key, JSON.stringify({ template, version, value: state })) }
    catch { warn() }
  }
  async function restore() {
    if (!instance) return
    try {
      const [next, ...old] = await Promise.all([instance.id, ...instance.legacy].map(progressKey))
      if (disposed) return
      key = next
      if (touched) return save()
      const saved = localStorage.getItem(key)
      if (saved !== null) {
        const record = JSON.parse(saved)
        if (record?.template === template && record.version === version && typeof record.value === 'string') {
          state = compatible(template, record.value)
        }
        return
      }
      for (const legacy of old) {
        const value = compatible(template, localStorage.getItem(legacy))
        if (!value) continue
        // 旧键没有正文版本。记录首次归属，重生成不能再复用它。
        const owner = localStorage.getItem(legacy + '.owner')
        if (owner && owner !== key) continue
        state = value
        localStorage.setItem(legacy + '.owner', key)
        save()
        break
      }
    } catch { if (!disposed) warn() }
  }
  return {
    ready: restore(),
    get: () => state,
    set(value) {
      if (disposed) return
      state = value
      touched = true
      save()
    },
    getChoice(binding) {
      if (disposed) return null
      if (key) {
        try { return localStorage.getItem(key + '.choice.' + binding) ?? choices.get(binding) }
        catch { warn() }
      }
      return choices.get(binding)
    },
    setChoice(binding, id) {
      if (disposed) return
      choices.set(binding, id)
      if (key) {
        try { localStorage.setItem(key + '.choice.' + binding, id) }
        catch { warn() }
      }
    },
    dispose() { disposed = true }
  }
}
