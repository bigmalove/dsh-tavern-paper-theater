import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../lib/index.js'
import { compileReading, splitReading } from '../src/shared/contract.js'
import { createInteractionRequestId, nodeVersion } from '../src/shared/interaction.js'
import { validateInteractionNodes } from '../src/shared/interaction-nodes.js'
import { applyPreset, createPreset } from '../src/client/paper/player-presets.js'
import { createChoiceBridge, writeChoiceDraft } from '../src/client/paper/choice-action.js'
import { unpackPaperTheaterArchive } from '../src/shared/pack.js'

const asset = 'harbor/ferry-ticket'
const ticket = { group: 'harbor', id: 'ferry-ticket', key: asset, template: 'ticket', trigger: '船票' }
const ferry = { id: 'last-ferry', asset, triggerAction: 'select', feedback: 'submit', flow: 'wait', once: true,
  options: [{ id: 'board', label: '登上渡轮' }, { id: 'stay', label: '留在岸上' }] }
const catalog = { enabled: true, groups: [{ id: 'harbor', items: [ticket] }], off: [], selected: [asset], nodes: [ferry] }
const mark = '【船票｜雾港｜北岸｜23:30｜节点=last-ferry】'
const event = { action: 'select', optionId: 'board' }

test('节点只接受互动素材完整键、唯一短 ID、通用选项和受支持的流程', () => {
  const validate = (...nodes) => validateInteractionNodes(nodes, [ticket])
  assert.throws(() => validate(ferry, ferry), /重复/)
  for (const change of [{ id: 'constructor' }, { id: '' }, { asset: 'ferry-ticket' }, { feedback: 'context' },
    { flow: 'required' }, { ruleId: 'die' }, { feedback: 'local' }, { triggerAction: 'draw' }, { once: 'true' },
    { options: [] }, { options: [ferry.options[0], ferry.options[0]] }, { options: [{ id: 'bad id', label: '好' }] },
    { options: [{ id: 'ok', label: '  ' }] }, { options: [{ id: 'ok', label: ' /FORCE 改写' }] },
    { options: [{ id: 'ok', label: '/debug 进入调试' }] }]) assert.throws(() => validate({ ...ferry, ...change }))
  const draft = { ...ferry, options: undefined, triggerAction: 'consume', field: 'to', flow: 'free', feedback: 'draft' }
  assert.equal(validate(draft)[0].field, 'to')
  assert.throws(() => validate({ ...draft, field: 'bogus' }))
  assert.throws(() => validate({ ...draft, feedback: 'submit' }))
  const compiled = compileReading({ ...catalog, nodes: [draft] })
  assert.match(splitReading(mark.replace('北岸', '/force 改写'), compiled)[0].nodeIssue, /发言/)
})

test('普通标记、样式与节点共存，重复或非末尾等待、失效绑定和流式标记只读', () => {
  const reading = compileReading(catalog)
  assert.match(reading.prompt, /节点=last-ferry.*登上渡轮.*写完即停/)
  const [block] = splitReading(mark.replace('节点=', '风格=牛皮档案｜节点=') + '\r\n  ', reading)
  assert.deepEqual(block.fields, ['雾港', '北岸', '23:30'])
  assert.ok(block.props.skin)
  assert.equal(block.props.node, undefined)
  assert.equal(block.node.id, ferry.id)
  const [ordinary] = splitReading('【船票｜雾港｜北岸｜23:30｜灯塔】', reading)
  assert.equal(ordinary.fields[3], '灯塔')
  assert.equal(ordinary.node, undefined)
  for (const text of [mark + '\n我继续写。', mark + '\n' + mark, mark.replace('节点=', '节点=x｜节点='),
    mark.replace('last-ferry', 'fake'), mark.replace('北岸｜', ''), mark.replace('】', '｜多余字段】')]) {
    const blocks = splitReading(text, reading).filter(b => b.item)
    assert.ok(blocks.length && blocks.every(b => !b.node && b.nodeIssue && b.fallback.includes('雾港')))
  }
  assert.equal(splitReading(mark + '\n', reading, true)[0].node, undefined)
  assert.equal(splitReading(mark.slice(0, -1), reading, true), null)
  const free = compileReading({ ...catalog, nodes: [{ ...ferry, flow: 'free' }] })
  assert.equal(splitReading(mark + '\n正文', free)[0].node.id, ferry.id)
  for (const change of [{ selected: [] }, { enabled: false }, { nodes: [{ ...ferry, enabled: false }] },
    { preferences: { feedback: false } }, { off: ['harbor'] }, { nodes: [ferry, ferry] }]) {
    const reading = compileReading({ ...catalog, ...change })
    assert.doesNotMatch(reading.prompt, /last-ferry/)
    assert.equal(splitReading(mark, reading)[0].node, undefined)
  }
})

test('跨卡个人预设不带入节点、角色卡改动和回传权限，缺失项可报告', () => {
  const preset = createPreset({ ...catalog, preferences: { frequency: 'often', feedback: true, plain: true }, edits: { x: 'foo' } }, '海岸')
  assert.deepEqual(preset, { name: '海岸', keys: [asset], frequency: 'often', plain: true, reducedMotion: false })
  const dest = { ...catalog, selected: ['art'], nodes: [], preferences: { feedback: false } }
  const { next, missing } = applyPreset(dest, { ...preset, keys: [...preset.keys, 'missing/key'] })
  assert.deepEqual(missing, ['missing/key'])
  assert.deepEqual(next.selected, ['art', asset])
  assert.deepEqual(next.nodes, [])
  assert.equal(next.preferences.feedback, false)
  assert.match(compileReading(next).prompt, /多用互动卡片/)
})

test('全局组件删除后仍可关闭回传，旧绑定暂停，不能伪造缺失素材或扩大授权', async t => {
  const handlers = new Map()
  let data
  t.after(apply({ tavern: {
    handle(name, handler) { handlers.set(name, handler) }, getGameCardId: () => 'card',
    readPluginData: () => structuredClone(data), updatePluginData: async fn => { data = await fn(structuredClone(data)) }
  } }))
  const rpc = (op, args) => handlers.get('paper-theater:rpc')({ gameId: 'g', op, ...args })
  const widget = { id: 'dial', name: '仪表盘', fieldNames: ['读数'], sample: ['零'],
    html: '<!doctype html><script>window.mountComponent = () => ({ update() {}, dispose() {} })</script>' }
  await rpc('widgetSave', { widget })
  const params = { card: 'card', enabled: true, selected: ['studio/dial'], off: [] }
  const { view } = await rpc('save', { ...params, revision: 0, nodes: [{ ...ferry, asset: 'studio/dial' }] })
  await rpc('widgetDelete', { id: widget.id })
  const disable = { ...params, revision: view.revision, preferences: { feedback: false }, nodes: view.nodes }
  await assert.rejects(rpc('save', { ...disable, nodes: [{ ...view.nodes[0], asset: 'studio/fake' }] }), /找不到/)
  const result = await rpc('save', disable)
  assert.equal(result.view.preferences.feedback, false)
  assert.deepEqual(result.view.nodes, [{ ...view.nodes[0], enabled: false }])
  assert.equal(compileReading(result.view).nodes.size, 0)
})

test('人物卡独立保存，整轮校验和原生 choice 行动使用可信选项，导出再导入不含绑定', async t => {
  const handlers = new Map(), actions = new Map()
  let data, section, text = '🌊\n' + mark
  const gameId = 'g', turn = 2, textVersion = 'v2'
  const state = { turn, textVersion, settled: true }
  const tavern = {
    capabilities: { playerAction: 1 },
    handle(name, handler) { handlers.set(name, handler) },
    getGameCardId: ({ gameId }) => gameId + '.card',
    readPluginData: () => structuredClone(data),
    updatePluginData: async fn => { data = await fn(structuredClone(data)) },
    registerPlayerAction: action => { actions.set(action.name, action) },
    turnSection: def => { section = def },
    getTurn: () => ({ turn, textVersion, text, card: { id: 'g.card' }, branchId: 'branch' })
  }
  t.after(apply({ tavern }))
  const call = (name, args) => handlers.get('paper-theater:' + name)({ gameId, ...args })
  const read = gameId => call('rpc', { op: 'read', gameId })
  const save = (view, nodes) => call('rpc', { op: 'save', card: view.card, enabled: true, selected: [asset], off: [],
    revision: view.revision, nodes, preferences: { frequency: 'rare' } })
  const initial = await read(gameId)
  await assert.rejects(save(initial, [{ ...ferry, asset: 'missing' }]))
  const { view } = await save(initial, [ferry])
  assert.deepEqual((await read('other')).nodes, [])
  assert.match(await section.text({ gameId, turn }), /少用互动卡片/)
  const getSnapshot = () => call('markers', { turn })
  const snapshot = await getSnapshot()
  const [marker] = snapshot.markers
  assert.equal(marker.start, 3)
  assert.ok(marker.binding && marker.instanceId)
  const instanceId = marker.instanceId
  const payload = { turn, textVersion, instanceId, nodeId: ferry.id, binding: marker.binding, event }
  const requestId = createInteractionRequestId({ gameId, ...payload })
  const prepare = changes => actions.get('choice').prepare({ gameId, state, requestId, payload: { ...payload, ...changes } })
  assert.equal((await prepare({ text: '伪造', event: { ...event, label: '假文字' } })).text, '登上渡轮')
  for (const change of [{ turn: 1 }, { textVersion: 'v1' }, { instanceId: 'different' }, { nodeId: 'fake' },
    { event: { action: 'select', optionId: 'fake' } }, { event: { action: 'consume' } }]) await assert.rejects(prepare(change))
  text += '\n正文'
  assert.match((await getSnapshot()).markers[0].issue, /末尾/)
  await assert.rejects(prepare({}))
  text = '🌊\n' + mark
  const sent = []
  let update
  const ui = { getTurnState: async () => state, watchTurnState(id, fn) { update = fn },
    async submitAction(input) { sent.push(input); return { ok: true, requestId: input.requestId } } }
  const bridge = createChoiceBridge({ tavernUi: ui }, getSnapshot)({ ...state, gameId, id: instanceId, marker }, view.card, view.nodes[0], () => {})
  assert.equal(await bridge.confirm(event), 'sent')
  assert.equal(sent.length, 1)
  assert.deepEqual(sent[0], { name: 'choice', gameId, payload, requestId })
  update({ turn: 3, textVersion: 'v3', settled: true })
  assert.equal(await bridge.confirm(event), 'stale')
  assert.equal(sent.length, 1)
  bridge.dispose()
  const packed = await call('pack-export', { scope: 'selected' })
  const bundle = await unpackPaperTheaterArchive({ bytes: Buffer.from(packed.base64, 'base64') })
  for (const file of ['reading.json', 'pack.json']) assert.doesNotMatch(bundle.bundleFiles.get(file).toString(), /last-ferry|登上渡轮|preferences|nodes|feedback/)
  const { preview } = await call('pack-inspect', { gameId: 'other', base64: packed.base64, filename: packed.filename })
  const imported = await call('rpc', { gameId: 'other', op: 'applyImport', card: 'other.card', importId: preview.importId })
  assert.deepEqual(imported.view.nodes, [])
  await save(view, [{ ...ferry, options: [{ id: 'board', label: '新选择' }] }])
  assert.match((await getSnapshot()).markers[0].issue, /变更/)
  await assert.rejects(prepare({}))
})

test('草稿读取不可靠时提供复制，原有正文可取消或追加，绝不主动发送', async t => {
  let text = '我先问船长', accept = false
  const ctx = { tavernUi: { setInput: input => { text = input.text } } }
  const fill = () => writeChoiceDraft(ctx, 'g', '北岸')
  assert.equal(await fill(), 'copy')
  ctx.tavernUi.getInput = () => text
  globalThis.window = { confirm: () => accept }
  t.after(() => { delete globalThis.window })
  assert.equal(await fill(), 'cancel')
  assert.equal(text, '我先问船长')
  accept = true
  assert.equal(await fill(), 'draft')
  assert.equal(text, '我先问船长\n北岸')
})

test('草稿含引用、附件、输入法组合文字或确认时切换存档，始终保留原内容', async t => {
  const input = { state: { getSnapshot: () => snapshot }, draftEditor: { projection: {} } }
  let current = 'g', snapshot
  const ctx = { sessions: { scope: id => id }, get: () => ({ input: { for: () => input } }),
    tavernUi: { getCurrentGameId: () => current, setInput: () => assert.fail('不应替换草稿') } }
  const fill = () => writeChoiceDraft(ctx, 'g', '北岸')
  for (const extra of [{ attachmentIds: ['a'] }, { occurrences: [{ ref: 'card' }] }, { phase: 'editing' }]) {
    snapshot = { draft: '原文', ...extra }
    assert.equal(await fill(), 'copy')
  }
  snapshot = { draft: '原文', phase: 'plain' }
  input.draftEditor.projection.quotes = ['引文']
  assert.equal(await fill(), 'copy')
  input.draftEditor.projection.quotes = []
  input.editor = { isComposing: () => true }
  assert.equal(await fill(), 'copy')
  input.editor = null
  globalThis.window = { confirm() { current = 'other'; return true } }
  t.after(() => { delete globalThis.window })
  assert.equal(await fill(), 'copy')
  current = 'g'
  window.confirm = () => { snapshot.draft = '刚刚输入'; return true }
  assert.equal(await fill(), 'copy')
  assert.equal(snapshot.draft, '刚刚输入')
})

test('整页入口核对标记与结算，回执不匹配时沿用原请求，节点撤销后不再开放', async () => {
  const [node] = validateInteractionNodes([ferry], [ticket])
  const marker = { instanceId: 'instance', binding: nodeVersion('card', node), canSubmit: true }
  const instance = { gameId: 'g', turn: 3, textVersion: 'v3', id: marker.instanceId }
  const state = { ...instance, settled: true }
  const snapshot = { ...instance, card: 'card', markers: [marker] }
  const sent = [], states = []
  let update
  const ui = { getTurnState: async () => state, watchTurnState(id, fn) { update = fn },
    async submitAction(request) {
      sent.push(request)
      return sent.length === 1 ? { ok: true, requestId: 'earlier' } : { status: 'duplicate', requestId: request.requestId }
    } }
  const connect = createChoiceBridge({ tavernUi: ui }, async () => snapshot)
  const ready = Promise.withResolvers()
  const bridge = connect(instance, 'card', node, status => { states.push(status); ready.resolve(status) })
  assert.equal(await ready.promise, 'ready')
  state.settling = true
  assert.equal(await bridge.confirm(event), 'busy')
  assert.equal(sent.length, 0)
  state.settling = false
  update(state)
  assert.equal(await bridge.confirm(event), 'unknown')
  assert.equal(await bridge.confirm(event), 'sent')
  assert.deepEqual(sent[0], sent[1])
  assert.equal(await bridge.confirm(event), 'stale')
  bridge.dispose()
  const other = connect({ ...instance, marker }, 'card', node, status => states.push(status))
  snapshot.markers = []
  assert.equal(await other.confirm(event), 'stale')
  update(state)
  assert.equal(states.at(-1), 'stale')
  assert.equal(sent.length, 2)
  other.dispose()
})
