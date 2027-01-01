import { validateShortId } from './id.js'
import { matchesItemKey } from './builtin-packs.js'
import { fieldsForTemplate, syntaxForFields, LEGACY_TEMPLATE_LABELS } from './interactive-registry.js'

export const FREQUENCIES = { rare: '少用', natural: '自然', often: '常用' }
export const FEEDBACK = { local: '仅本地', draft: '填入输入框', submit: '确认后发送' }

// 酒馆会把这两种前缀作为调试指令处理，不能当作角色台词写入草稿或提交。
export function isPlayerText(value) {
  return typeof value === 'string' && Boolean(value.trim()) && !/^\/(?:debug|force)(?:\s|$)/i.test(value.trim())
}

export function playerPreferences(value) {
  return {
    frequency: typeof value?.frequency === 'string' && Object.hasOwn(FREQUENCIES, value.frequency) ? value.frequency : 'natural',
    feedback: value?.feedback !== false,
    reducedMotion: value?.reducedMotion === true,
    plain: value?.plain === true
  }
}

function check(condition, message) {
  if (!condition) throw new Error(message)
}

function uniqueId(value, seen, kind) {
  try { validateShortId(value) } catch { throw new Error(kind + ' ID 无效，请用小写字母或数字开头，只用小写字母、数字、短横线和下划线，最多 64 位') }
  check(!seen.has(value), kind + ' ID 重复：' + value)
  seen.add(value)
  return value
}

// 只有宿主的通用选择器能请求发送。票根等物理操作仍然只改变阅读状态。
export function validateInteractionNodes(input, items, previous = []) {
  check(Array.isArray(input) && input.length <= 64, '每张人物卡最多配置 64 个互动节点')
  const assets = new Map(items.map(item => [item.key, item]))
  const ids = new Set()
  return input.map(raw => {
    const id = uniqueId(raw?.id, ids, '节点')
    const { asset, triggerAction, feedback, flow, once } = raw
    const item = assets.get(asset)
    if (!item || !matchesItemKey(item) || LEGACY_TEMPLATE_LABELS[item.template]?.[0] !== '互动卡片' ||
        (triggerAction === 'consume' && item.template !== 'ticket')) {
      // 素材包更新或全局工坊删除后，允许原样保留失效绑定，避免阻塞关闭回传等其他设置。
      // 只能沿用本卡已存的内容并暂停，不能借此新建、修改或重新启用缺失素材。
      const old = previous.find(node => node.id === id)
      check(old && (raw.enabled === false || raw.enabled === old.enabled) &&
        JSON.stringify({ ...raw, enabled: old.enabled }) === JSON.stringify(old), '找不到互动素材：' + asset)
      return { ...old, enabled: false }
    }
    check(raw.enabled === undefined || typeof raw.enabled === 'boolean', '请检查节点的启用状态')
    check(typeof once === 'boolean', '请选择是否限一次')
    check(typeof feedback === 'string' && Object.hasOwn(FEEDBACK, feedback) && raw.ruleId === undefined, '暂不支持该反馈或规则结算')
    check(flow === 'free' || (flow === 'wait' && feedback !== 'local'), '等待节点需填入草稿或确认发送，暂不支持强制结算')
    const node = { id, asset, triggerAction, feedback, flow, once, enabled: raw.enabled !== false }
    if (triggerAction === 'consume') {
      check(feedback === 'draft' && flow === 'free' && raw.options === undefined,
        '检票只支持自由阅读时提供草稿')
      check(fieldsForTemplate(item.template).some(f => f.key === raw.field && f.required), '请选择船票的必填字段')
      return { ...node, field: raw.field }
    }
    check(triggerAction === 'select', '不支持此触发动作')
    check(Array.isArray(raw.options) && raw.options.length > 0 && raw.options.length <= 12, '请填写 1 至 12 个选项')
    const optionIds = new Set()
    const options = raw.options.map(option => {
      const id = uniqueId(option?.id, optionIds, '选项')
      const label = option.label
      check(typeof label === 'string' && label.trim() && label.length <= 160 && !/[\u0000-\u001f【】|｜]/.test(label),
        '选项文字限 1 至 160 个字符，不能包含换行、竖线或标记括号')
      check(feedback === 'local' || isPlayerText(label), '不能把酒馆调试指令作为玩家发言')
      return { id, label: label.trim() }
    })
    return { ...node, options }
  })
}

export function nodePrompt(node, item) {
  const syntax = syntaxForFields(item.trigger, fieldsForTemplate(item.template, item))
  const marker = syntax.slice(0, -1) + '｜节点=' + node.id + '】'
  const action = node.options ? '选项由阅读器展示（' + node.options.map(o => o.label).join(' / ') + '），不要代选。' : '检票后玩家可自行填写草稿。'
  return marker + ' ' + action + (node.flow === 'wait' ? '等待决策，本轮最多一个等待节点，独占最后一个非空段落，写完即停，允许玩家自由发言。' : '自由阅读，可继续叙述。')
}
