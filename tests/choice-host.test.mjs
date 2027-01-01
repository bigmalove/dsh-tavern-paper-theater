import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { apply, name } from '../lib/index.js'
import { createInteractionRequestId } from '../src/shared/interaction.js'

const hostRoot = new URL('../../dsh-tavern/tavern-plugin/lib/', import.meta.url)
const pluginApi = new URL('plugin-api.js', hostRoot)
const actionsApi = new URL('domain/player-actions.js', hostRoot)

// 复用相邻酒馆仓库的插件 API 与原生行动队列。只有存储、模型生成和会话数据用内存替身。
test('酒馆原生行动在重载后核对节点，跨窗口并发和丢失回执重试只续写一次', { timeout: 10000 }, async t => {
  if (!existsSync(pluginApi) || !existsSync(actionsApi)) return t.skip('需相邻的 dsh-tavern 仓库')
  const { createTavernPluginApi } = await import(pluginApi)
  const { createPlayerActions } = await import(actionsApi)
  const gameId = 'game', turn = 3, textVersion = 'body-v3'
  const chat = { id: 'chat', cardPath: 'cards/harbor.json', messages: [] }
  const card = { path: chat.cardPath, name: '雾港' }
  const material = { sessionId: gameId, chatId: chat.id, turn, key: textVersion, card, settled: true,
    text: '末班船即将离港。\n【船票｜雾港｜北岸｜午夜｜节点=ferry】' }
  let config, record, activity = {}
  const saved = Promise.withResolvers()
  function load() {
    const api = createTavernPluginApi({
      loaderOrigin: () => 'host', addSkillRoot: () => () => {}, resolveGame: async sessionId => ({ sessionId, chatId: chat.id }),
      cardPathOf: async () => chat.cardPath, readVariables: async () => null, readActivity: async () => activity,
      readTurnState: async () => material, readLatestSettledTurn: async () => material,
      readTurn: async (_, at) => at === material.turn ? material : null,
      currentKey: async () => material.key, media: { issue: async () => {} },
      pluginData: { read: async () => structuredClone(config), update: async (_, fn) => { config = await fn(structuredClone(config)) } },
      data: { saveTurn: async row => { record = structuredClone(row); saved.resolve() }, turnsUpTo: async () => record ? [record] : [] }
    })
    const tavern = Object.create(api.service, { ctx: { value: { fiber: { name } } } })
    t.after(apply({ tavern }))
    return api
  }
  let host = load()
  const rpc = args => host.callHandler('paper-theater:rpc', { gameId, ...args })
  const marker = async () => (await host.callHandler('paper-theater:markers', { gameId, turn })).markers[0]
  const asset = 'harbor/ferry-ticket'
  const node = { id: 'ferry', asset, triggerAction: 'select', feedback: 'submit', flow: 'wait', once: true,
    options: [{ id: 'board', label: '登船' }, { id: 'stay', label: '留下' }] }
  const save = (revision, binding) => rpc({ op: 'save', revision, card: card.path, enabled: true, off: [], selected: [asset], nodes: [binding] })
  const { revision } = await save(0, node)
  const [section] = await host.turnContext({ gameId, turn: 99, storyTurn: turn, input: '去码头' })
  assert.match(section.text, /节点=ferry/)
  await host.turnSettled(gameId)
  await saved.promise
  assert.doesNotMatch(JSON.stringify(record.data), /登船|留下|北岸/)
  const first = await marker()
  assert.ok(first.instanceId && first.canSubmit)
  host = load()
  assert.deepEqual(await marker(), first)
  const continuations = []
  const actions = createPlayerActions({ read: async () => chat, prepare: host.preparePlayerAction,
    prompt(sessionId, requestId, userText) {
      const input = { sessionId, requestId, turn: turn + 1, userText }
      const action = actions.actionFor(input, chat)
      continuations.push(userText)
      chat.messages.push({ role: 'assistant', playerAction: action })
      material.turn++
      material.key = 'body-v4'
      actions.finish(input)
    } })
  function choose(optionId) {
    const payload = { turn, textVersion, instanceId: first.instanceId, binding: first.binding, nodeId: node.id,
      event: { action: 'select', optionId } }
    return actions.submit({ sessionId: gameId, plugin: name, name: 'choice', payload,
      requestId: createInteractionRequestId({ gameId, ...payload }) })
  }
  activity = { settling: true }
  await assert.rejects(choose('stay'), /结算/)
  activity = {}
  await assert.rejects(choose('unknown'), /无效/)
  const pending = choose('board')
  assert.equal(choose('board'), pending)
  assert.throws(() => choose('stay'), /正在提交/)
  const receipt = await pending
  assert.deepEqual(await choose('board'), receipt)
  await assert.rejects(choose('stay'), /版本已变化/)
  assert.deepEqual(continuations, ['登船'])
  assert.equal(chat.messages.length, 1)
  // 回看旧楼层时仍按生成时的绑定校验，不能借用后来保存的同名选项。
  material.turn = turn
  material.key = textVersion
  await save(revision, { ...node, options: [{ id: 'stay', label: '更改后的文字' }] })
  host = load()
  assert.match((await marker()).issue, /配置已变更/)
})
