import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeCardEvent,
  validateCardEvent,
  createInteractionInstanceId,
  createInteractionRequestId,
  validateActionRequest,
  createInteractionReceiptStore,
  acceptedReceipt,
  duplicateReceipt,
  rejectedReceipt
} from '../src/shared/interaction.js'

test('P1 互动事件只保留受限字段并拒绝不可信值', () => {
  assert.deepEqual(normalizeCardEvent({ action: 'select', optionId: 'board', extra: 'drop' }), { action: 'select', optionId: 'board' })
  assert.deepEqual(normalizeCardEvent({ action: 'draw', key: 'tarot-major-17', direction: '逆位' }), { action: 'draw', key: 'tarot-major-17', direction: '逆位' })
  assert.deepEqual(normalizeCardEvent({ action: 'input', value: '' }), { action: 'input', value: '' })
  assert.equal(validateCardEvent({ action: 'draw', key: 'x', direction: '随机' }), false)
  assert.equal(normalizeCardEvent({ action: 'select', optionId: 'a\nb' }), null)
})

test('实例身份包含位置，重复标记互不串进度，重试请求 ID 稳定', () => {
  const first = createInteractionInstanceId({ gameId: 'g', cardId: 'c', turn: 2, itemKey: 'paper/ticket', sourceOffset: 10, raw: '【票】' })
  const second = createInteractionInstanceId({ gameId: 'g', cardId: 'c', turn: 2, itemKey: 'paper/ticket', sourceOffset: 20, raw: '【票】' })
  assert.notEqual(first, second)
  const a = createInteractionRequestId({ gameId: 'g', turn: 2, textVersion: 3, instanceId: first, nodeId: 'last-ferry', event: { action: 'select', optionId: 'board' } })
  const b = createInteractionRequestId({ gameId: 'g', turn: 2, textVersion: 3, instanceId: first, nodeId: 'last-ferry', event: { optionId: 'board', action: 'select' } })
  assert.equal(a, b)
})

test('请求校验区分过期、未授权和忙碌状态', () => {
  const request = {
    gameId: 'g', turn: 2, textVersion: 'v3', instanceId: 'pt-i-a', nodeId: 'last-ferry', requestId: 'pt-r-a',
    event: { action: 'select', optionId: 'board' }
  }
  assert.equal(validateActionRequest(request, { gameId: 'g', turn: 1 }).reason, 'stale')
  assert.equal(validateActionRequest(request, { gameId: 'g', turn: 2, textVersion: 'v3', allowedActions: ['input'] }).reason, 'denied')
  assert.equal(validateActionRequest(request, { gameId: 'g', turn: 2, textVersion: 'v3', busy: true }).reason, 'busy')
  assert.equal(validateActionRequest(request, { gameId: 'g', turn: 2, textVersion: 'v3', node: { triggerAction: 'select' } }).ok, true)
})

test('回执表对相同请求返回同一行动并限制容量', () => {
  const store = createInteractionReceiptStore({ maxEntries: 1, ttlMs: 10000 })
  const accepted = acceptedReceipt('action-1')
  store.put('req-1', accepted)
  assert.deepEqual(store.get('req-1'), accepted)
  assert.deepEqual(duplicateReceipt(store.get('req-1')), { status: 'duplicate', actionId: 'action-1' })
  store.put('req-1', accepted)
  store.put('req-2', rejectedReceipt('stale'))
  assert.equal(store.get('req-1'), null)
  assert.deepEqual(store.get('req-2'), { status: 'rejected', reason: 'stale' })
})
