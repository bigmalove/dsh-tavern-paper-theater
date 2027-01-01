import test from 'node:test'
import assert from 'node:assert/strict'
import { cardInstance, locateMarker, registerMarker } from '../src/client/paper/card-instance.js'
import { createProgressStore, progressKey } from '../src/client/paper/progress.js'
import { cardEvents } from '../src/client/paper/card-events.js'
import { tarotAction } from '../src/client/paper/tarot-action.js'
import { apply } from '../lib/index.js'

const scope = { gameId: 'g', card: 'c', turn: 3, textVersion: 'v3' }
const ticket = { item: { template: 'ticket', key: 'harbor/ferry' }, raw: '【船票｜雾港｜北岸｜午夜】' }
const tarot = { item: { template: 'tarot', key: 'paper/tarot' }, fields: ['随机'], raw: '【塔罗｜随机】' }
const draw = { action: 'draw', key: 'tarot-major-17', direction: '逆位' }

function storage(t) {
  const data = new Map()
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value)
  } })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  return data
}

test('宿主只返回标记位置和版本，同轮相同船票按 UTF-16 位置恢复，检票仅本地', async t => {
  const data = storage(t)
  const handlers = new Map()
  const text = '🌊\r\n' + ticket.raw + '\n' + ticket.raw
  const stop = apply({ tavern: {
    handle(name, fn) { handlers.set(name, fn) },
    async getTurn({ gameId, turn }) {
      assert.equal(gameId, 'g')
      return { turn, text, textVersion: 'v3', card: { id: 'c' }, variables: { private: 1 } }
    }
  } })
  t.after(stop)
  const snapshot = await handlers.get('paper-theater:markers')({ gameId: 'g', turn: 3 })
  assert.equal(snapshot.variables, undefined)
  assert.equal(snapshot.text, undefined)
  const nodes = [1, 2].map(() => ({ closest: () => ({ querySelectorAll: () => nodes }) }))
  nodes.forEach(node => registerMarker(node, ticket.raw))
  const [one, two] = nodes.map(node => locateMarker(node, ticket, scope, snapshot))
  assert.equal(one.id, cardInstance(scope, ticket, 4).id)
  assert.equal(two.id, cardInstance(scope, ticket, text.lastIndexOf(ticket.raw)).id)
  assert.notEqual(one.id, two.id)
  assert.deepEqual(two.legacy, [])
  data.set(await progressKey(cardInstance(scope, ticket, 4, true).legacy[0]), 'checked')
  const read = async id => {
    const store = createProgressStore(id, 'ticket')
    await store.ready
    return store
  }
  const second = await read(two)
  assert.equal(second.get(), '')
  const events = cardEvents(ticket, second, () => assert.fail('船票不得调用行动'))
  assert.equal(events.emit(draw).reason, 'invalid')
  assert.equal(events.emit({ action: 'consume' }).status, 'local')
  assert.equal((await read(one)).get(), '')
  assert.equal((await read(two)).get(), 'checked')
  events.emit({ action: 'activate' })
  assert.equal((await read(two)).get(), '')
  events.dispose()
  assert.equal(events.emit({ action: 'consume' }).reason, 'stale')
})

test('唯一旧进度只迁移一次，新键优先，正文重生成与分支隔离', async t => {
  const data = storage(t)
  for (const [template, value] of [['postcard', 'back'], ['ticket', 'checked'], ['diary', '2-note'], ['tarot', JSON.stringify({ draw, sent: true })]]) {
    const block = { item: { template, key: 'test/' + template }, raw: template }
    const instance = cardInstance(scope, block, 0, true)
    data.set(await progressKey(instance.legacy[0]), value)
    const first = createProgressStore(instance, template)
    await first.ready
    assert.equal(first.get(), value)
    first.set('')
    for (const change of [{}, { textVersion: 'v4' }, { branchId: 'fork' }]) {
      const next = createProgressStore(cardInstance({ ...scope, ...change }, block, 0, true), template)
      await next.ready
      assert.equal(next.get(), '')
    }
  }
})

test('行动只接受当前已结算版本的有效牌面，同请求并发、重试与回执去重', async () => {
  let update, submit
  const calls = []
  const ui = {
    getTurnState: async () => ({ ...scope, settled: true }),
    watchTurnState(id, fn) { update = fn },
    async submitAction(request) {
      calls.push(request)
      if (calls.length === 1) throw new Error('timeout')
      return { ok: true, requestId: request.requestId }
    }
  }
  const stop = tarotAction(ui, 'g', 3, 'v3')(fn => { submit = fn })
  await Promise.resolve()
  assert.equal((await submit({ ...draw, direction: '乱' })).reason, 'invalid')
  await assert.rejects(submit(draw), /timeout/)
  const [a, b] = await Promise.all([submit(draw), submit(draw)])
  assert.equal(a.status, 'accepted')
  assert.deepEqual(a, b)
  assert.equal((await submit(draw)).status, 'duplicate')
  assert.equal(calls.length, 2)
  assert.equal(calls[0].requestId, calls[1].requestId)
  const stale = submit
  update({ ...scope, textVersion: 'changed', settled: true })
  assert.equal(submit, null)
  assert.equal((await stale(draw)).reason, 'stale')
  stop()
})

test('随机塔罗只提交一次，恢复、历史、预览与指定牌均不发送', async t => {
  storage(t)
  const calls = []
  const ui = {
    getTurnState: async () => ({ ...scope, settled: true }),
    async submitAction(input) { calls.push(input); return { ok: true } }
  }
  const instance = cardInstance(scope, tarot, 0, true)
  for (const [id, turn, status] of [[instance, 3, 'accepted'], [instance, 3, 'rejected'], [null, 2, 'local'], [null, null, 'local']]) {
    const progress = createProgressStore(id, 'tarot')
    await progress.ready
    const events = cardEvents(tarot, progress, turn ? tarotAction(ui, 'g', turn, 'v3') : undefined)
    events.watch?.(() => {})
    await Promise.resolve()
    assert.equal((await events.emit(draw)).status, status)
    assert.equal(JSON.parse(progress.get()).draw.key, draw.key)
    events.dispose()
  }
  assert.equal(cardEvents({ ...tarot, fields: ['星辰'] }, createProgressStore(null, 'tarot')).emit(draw).reason, 'invalid')
  assert.equal(calls.length, 1)
})
