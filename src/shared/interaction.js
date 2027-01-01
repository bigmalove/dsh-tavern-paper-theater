// 互动卡片 P1 事件契约。
// 该模块只处理可验证的数据，不执行组件代码，也不决定剧情结果。

export const CARD_EVENT_ACTIONS = Object.freeze([
  'reveal', 'flip', 'navigate', 'inspect', 'activate',
  'consume', 'draw', 'select', 'input', 'confirm'
])

export const RECEIPT_STATUSES = Object.freeze(['accepted', 'duplicate', 'rejected'])
export const REJECTION_REASONS = Object.freeze(['stale', 'invalid', 'denied', 'busy'])

const ACTION_SET = new Set(CARD_EVENT_ACTIONS)
const DIRECTIONS = new Set(['正位', '逆位'])
const MAX_ID = 160
const MAX_VALUE = 4096

function text(value, max = MAX_ID) {
  return typeof value === 'string' && value.length > 0 && value.length <= max && !/[\u0000\r\n]/.test(value)
}

function safeText(value, max = MAX_ID) {
  return text(value, max) ? value : null
}

function invalid(message) {
  const error = new TypeError(message)
  error.code = 'invalid'
  return error
}

/**
 * 只保留 CardEvent 允许的字段。无效值返回 null，调用方可用 assertCardEvent
 * 在需要抛错的边界执行严格校验。
 */
export function normalizeCardEvent(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const action = safeText(raw.action, 32)
  if (!action || !ACTION_SET.has(action)) return null
  if (action === 'select') {
    const optionId = safeText(raw.optionId)
    return optionId ? { action, optionId } : null
  }
  if (action === 'draw') {
    const key = safeText(raw.key)
    if (!key) return null
    if (raw.direction !== undefined && !DIRECTIONS.has(raw.direction)) return null
    return raw.direction === undefined ? { action, key } : { action, key, direction: raw.direction }
  }
  if (action === 'input') {
    if (typeof raw.value !== 'string' || raw.value.length > MAX_VALUE || /\u0000/.test(raw.value)) return null
    return { action, value: raw.value }
  }
  const out = { action }
  if (raw.targetId !== undefined) {
    const targetId = safeText(raw.targetId)
    if (!targetId) return null
    out.targetId = targetId
  }
  return out
}

export function validateCardEvent(raw) {
  return Boolean(normalizeCardEvent(raw))
}

export function assertCardEvent(raw) {
  const event = normalizeCardEvent(raw)
  if (!event) throw invalid('互动事件无效')
  return event
}

function stable(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']'
  return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stable(value[key])).join(',') + '}'
}

// FNV-1a 64-bit 的轻量实现，浏览器和 Node 都能同步运行。
function digest(value) {
  let hash = 0xcbf29ce484222325n
  const bytes = new TextEncoder().encode(String(value))
  for (const byte of bytes) {
    hash ^= BigInt(byte)
    hash = BigInt.asUintN(64, hash * 0x100000001b3n)
  }
  return hash.toString(16).padStart(16, '0')
}

/** 为正文中的一次标记生成稳定且可区分的实例身份。 */
export function createInteractionInstanceId({
  gameId = '', branchId, cardId = '', turn = '', textVersion = '', itemKey = '', sourceOffset = '', occurrence = '', raw = ''
} = {}) {
  return 'pt-i-' + digest(stable({ gameId, ...(branchId == null ? {} : { branchId }), cardId, turn, textVersion, itemKey, sourceOffset, occurrence, raw }))
}

export function markerInstanceId({ gameId, branchId, card, turn, textVersion }, block, sourceOffset = block.start) {
  return createInteractionInstanceId({
    gameId, branchId, cardId: card, turn, textVersion, sourceOffset, itemKey: block.item.key, raw: block.raw
  })
}

// 仅用于比对配置是否变化。行动权限始终由服务端从当前卡、正文和节点重新计算。
export function nodeVersion(card, node) {
  return digest(stable([card, node]))
}

/** 为可重试的动作请求生成稳定 ID。相同输入会得到相同 ID。 */
export function createInteractionRequestId({
  gameId = '', turn = '', textVersion = '', instanceId = '', nodeId = '', event = {}
} = {}) {
  const normalized = normalizeCardEvent(event)
  return 'pt-r-' + digest(stable({ gameId, turn, textVersion, instanceId, nodeId, event: normalized || event }))
}

function sameVersion(a, b) {
  return a === b || (a !== undefined && b !== undefined && String(a) === String(b))
}

/**
 * 校验请求的结构和当前上下文。返回可直接转成 Receipt 的结果，不抛异常。
 * context.allowedActions 或 context.node.triggerAction 可限制动作集合。
 */
export function validateActionRequest(raw, context = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, reason: 'invalid' }
  const event = normalizeCardEvent(raw.event)
  if (!text(raw.gameId) || !Number.isSafeInteger(raw.turn) || raw.turn < 0 ||
      (!text(raw.textVersion, MAX_ID) && !Number.isSafeInteger(raw.textVersion)) || !text(raw.instanceId) || !text(raw.nodeId) ||
      !text(raw.requestId) || !event) return { ok: false, reason: 'invalid' }
  if (context.gameId !== undefined && raw.gameId !== context.gameId) return { ok: false, reason: 'stale' }
  if (context.turn !== undefined && raw.turn !== context.turn) return { ok: false, reason: 'stale' }
  if (context.textVersion !== undefined && !sameVersion(raw.textVersion, context.textVersion)) return { ok: false, reason: 'stale' }
  if (context.instanceId !== undefined && raw.instanceId !== context.instanceId) return { ok: false, reason: 'stale' }
  if (context.busy) return { ok: false, reason: 'busy' }
  if (context.node?.id && context.node.id !== raw.nodeId) return { ok: false, reason: 'denied' }
  if (event.action === 'select' && context.node?.options && !context.node.options.some(o => o.id === event.optionId)) {
    return { ok: false, reason: 'invalid' }
  }
  const allowed = Array.isArray(context.allowedActions)
    ? context.allowedActions
    : context.node?.triggerAction ? [context.node.triggerAction] : null
  if (allowed && !allowed.includes(event.action)) return { ok: false, reason: 'denied' }
  return {
    ok: true,
    request: {
      gameId: raw.gameId,
      turn: raw.turn,
      textVersion: raw.textVersion,
      instanceId: raw.instanceId,
      nodeId: raw.nodeId,
      requestId: raw.requestId,
      event
    }
  }
}

export function assertActionRequest(raw, context = {}) {
  const result = validateActionRequest(raw, context)
  if (!result.ok) throw invalid('互动请求无效：' + result.reason)
  return result.request
}

/** 内存回执表。服务端可在存档适配器不可用时使用它，确保重复请求返回同一结果。 */
export function createInteractionReceiptStore({ maxEntries = 256, ttlMs = 30 * 60 * 1000 } = {}) {
  const entries = new Map()
  function sweep(now = Date.now()) {
    for (const [id, entry] of entries) if (entry.expiresAt <= now) entries.delete(id)
  }
  function get(requestId) {
    if (!text(requestId)) return null
    sweep()
    const entry = entries.get(requestId)
    if (!entry) return null
    entries.delete(requestId)
    entries.set(requestId, entry)
    return { ...entry.receipt }
  }
  function put(requestId, receipt) {
    if (!text(requestId) || !receipt || !RECEIPT_STATUSES.includes(receipt.status)) return null
    sweep()
    const entry = { receipt: { ...receipt }, expiresAt: Date.now() + ttlMs }
    entries.delete(requestId)
    entries.set(requestId, entry)
    while (entries.size > Math.max(1, maxEntries)) entries.delete(entries.keys().next().value)
    return { ...entry.receipt }
  }
  function clear() { entries.clear() }
  return { get, put, clear, size: () => entries.size, sweep }
}

export function acceptedReceipt(actionId) {
  return { status: 'accepted', actionId: safeText(actionId) || 'unknown' }
}

export function duplicateReceipt(receipt) {
  return { status: 'duplicate', actionId: safeText(receipt?.actionId) || 'unknown' }
}

export function rejectedReceipt(reason) {
  return { status: 'rejected', reason: REJECTION_REASONS.includes(reason) ? reason : 'invalid' }
}
