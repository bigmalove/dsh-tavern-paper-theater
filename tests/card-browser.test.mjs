import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { apply } from '../lib/index.js'

async function launch(t) {
  const local = createRequire(import.meta.url)
  const host = createRequire(new URL('../../dsh-tavern/package.json', import.meta.url))
  function resolve(name) {
    for (const load of [local, host]) {
      try { return load.resolve(name) } catch {}
    }
  }
  if (!['playwright', 'react', 'react-dom', 'react-dom/client'].every(resolve)) return t.skip('需要 Playwright、Chromium 和 React')
  const { chromium } = local(resolve('playwright'))
  const { outputFiles } = await local(resolve('esbuild')).build({
    stdin: {
      contents: `export { apply } from './src/client/entry.js'
        export { createRoot } from 'react-dom/client'
        export { createElement } from 'react'`,
      resolveDir: process.cwd()
    },
    alias: Object.fromEntries(['react', 'react-dom', 'react-dom/client'].map(name => [name, resolve(name)])),
    bundle: true, write: false, globalName: 'paper', loader: { '.svg': 'text' },
    define: { __DSH_ART_PREFIX__: '"/"', __DSH_PRINT_PREFIX__: '"/"', __DSH_PAPER_PRINTS__: '{}',
      __PAPER_THEATER_CSS__: JSON.stringify(await readFile('src/styles/paper.css', 'utf8')) }
  })
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  return { browser, script: outputFiles[0].text }
}

test('正文入口在刷新后保留第二张票和牌面，历史楼层只能本地抽牌', async t => {
  const app = await launch(t)
  if (!app) return
  const ticket = '【船票｜雾港｜北岸｜午夜｜灯塔】'
  const tarot = '【塔罗｜随机】'
  const lines = [ticket, ticket, tarot]
  const handlers = new Map()
  const stop = apply({ tavern: {
    handle(name, fn) { handlers.set(name, fn) },
    async getTurn({ turn }) {
      return { turn, card: { id: 'card' }, textVersion: 'v' + turn, text: lines.join('\n') }
    }
  } })
  t.after(stop)
  const page = await app.browser.newPage({ reducedMotion: 'reduce', viewport: { width: 720, height: 1800 } })
  page.setDefaultTimeout(10000)
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<main class="dsh-tavern-assistant"></main>' }))
  await page.exposeFunction('snapshot', input => handlers.get('paper-theater:markers')(input))
  const calls = []
  await page.exposeFunction('submit', input => { calls.push(input); return { ok: true, requestId: input.requestId } })
  async function render(turn) {
    await page.goto('http://localhost/')
    await page.addScriptTag({ content: app.script })
    await page.evaluate(({ lines, turn }) => {
      const items = [{ key: 'paper/ticket', template: 'ticket', trigger: '船票' }, { key: 'paper/tarot', template: 'tarot', trigger: '塔罗' }]
      const catalog = { card: 'card', enabled: true, selected: items.map(item => item.key), groups: [{ id: 'paper', items }] }
      let marker
      paper.apply({ tavernUi: {
        registerPanel() {},
        registerTextMarker(input) { marker = input },
        callHost: async (name, input) => name === 'paper-theater:markers' ? snapshot(input) : catalog,
        getTurnState: async () => ({ turn: 3, settled: true, textVersion: 'v3' }),
        submitAction: submit
      } })
      const root = paper.createRoot(document.querySelector('main'))
      root.render(lines.map((match, i) => paper.createElement('section', { key: i },
        marker.render({ match, turn, gameId: 'game', streaming: false }))))
    }, { lines, turn })
    await page.locator('.tab').nth(1).waitFor()
  }
  await render(3)
  await page.locator('.tab').nth(1).press('Enter')
  await page.getByText('抽牌并续写', { exact: true }).click()
  await page.waitForFunction(() => Object.values(localStorage).some(value => {
    const record = JSON.parse(value)
    return record.template === 'tarot' && JSON.parse(record.value).sent
  }))
  assert.equal(calls.length, 1)
  assert.match(calls[0].requestId, /^pt-r-/)
  await render(3)
  await page.getByRole('button', { name: /再次查看|收起牌面/ }).first().waitFor()
  assert.deepEqual(await page.locator('.tab').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-expanded'))), ['false', 'true'])
  const saved = await page.evaluate(() => Object.values(localStorage).map(value => JSON.parse(value)).find(record => record.template === 'tarot'))
  assert.equal(JSON.parse(saved.value).draw.key, calls[0].payload.key)
  await render(2)
  await page.getByText('随机抽一张', { exact: true }).click()
  await page.getByText('已抽牌', { exact: true }).waitFor()
  assert.equal(calls.length, 1)
})

test('窄屏工作台创建渡轮节点，试演隔离，正文双击仅发送一次，草稿可编辑且自由发言关闭旧选项', async t => {
  const app = await launch(t)
  if (!app) return
  const page = await app.browser.newPage({ viewport: { width: 360, height: 850 }, reducedMotion: 'reduce' })
  const errors = [], submitted = [], handlers = new Map(), actions = new Map()
  const mark = '【船票｜雾港｜北岸｜23:30｜灯塔｜节点=last-ferry】'
  let data, section
  const state = { turn: 3, textVersion: 'v3', settled: true }
  t.after(apply({ tavern: {
    turnSection(def) { section = def },
    getGameCardId: () => 'card', capabilities: { playerAction: 1 },
    getTurn: () => ({ ...state, card: { id: 'card' }, text: mark }),
    readPluginData: () => structuredClone(data),
    updatePluginData: async fn => { data = await fn(structuredClone(data)) },
    handle(name, handler) { handlers.set(name, handler) },
    registerPlayerAction(action) { actions.set(action.name, action) }
  } }))
  page.on('pageerror', error => errors.push(error.message))
  await page.exposeFunction('callHost', (name, args) => handlers.get(name)(args))
  await page.exposeFunction('submit', async input => {
    const result = await actions.get(input.name).prepare({ ...input, state })
    submitted.push(result.text)
    return { ok: true, requestId: input.requestId }
  })
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html',
    body: '<!doctype html><aside style="height:760px"></aside><main class="dsh-tavern-assistant"></main><textarea id="draft"></textarea>' }))
  await page.goto('http://localhost/')
  await page.addScriptTag({ content: app.script })
  await page.evaluate(({ state, mark }) => {
    const gameId = 'game', draft = document.querySelector('#draft')
    let panel, marker
    const watchers = new Set()
    window.next = () => {
      state.turn++
      watchers.forEach(fn => fn(state))
    }
    paper.apply({ tavernUi: {
      registerPanel(def) { panel = def }, registerTextMarker(def) { marker = def }, callHost,
      getTurnState: async () => state, watchTurnState(id, fn) { watchers.add(fn); return () => watchers.delete(fn) },
      submitAction: submit, setInput: input => { draft.value = input.text },
      ctx: { sessions: { scope: id => id }, get: () => ({ input: { for: () => ({ state: { getSnapshot: () => ({ draft: draft.value }) } }) } }) }
    } })
    paper.createRoot(document.querySelector('aside')).render(panel.render({ gameId }))
    const root = paper.createRoot(document.querySelector('main'))
    window.display = (streaming, version = state.textVersion) => {
      state.textVersion = version
      root.render(marker.render({ match: mark, turn: 3, gameId, streaming, textVersion: version }))
    }
  }, { mark, state })
  const button = (name, scope = 'aside') => page.locator(scope).getByRole('button', { name, exact: true })
  const saved = () => page.locator('aside').getByText('已保存', { exact: true }).waitFor()
  await page.getByRole('switch', { name: '启用纸上剧场' }).click()
  await saved()
  await button('互动卡片与预设').click()
  await page.getByLabel('预设名称').fill('港口')
  await button('保存预设').click()
  await page.getByText('本机预设已更新。').waitFor()
  await button('返回').click()
  await button('人物卡节点').click()
  await button('套用末班渡轮示例').click()
  await button('登上渡轮').click()
  await button('确认发送并续写').click()
  await page.getByText(/试演完成/).waitFor()
  assert.equal(await page.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('dsh.paper.item.'))), false)
  assert.deepEqual(submitted, [])
  await button('保存节点').click()
  await saved()
  await section.text({ gameId: 'game', turn: 3 })
  await page.evaluate(() => display(true))
  await page.locator('main').getByText(mark).waitFor()
  assert.equal(await page.locator('main .pt-choice').count(), 0)
  await page.evaluate(() => display(false))
  await page.locator('main .tab').press('Enter')
  assert.deepEqual(submitted, [])
  await button('登上渡轮', 'main').press('Enter')
  await button('取消', 'main').click()
  await button('登上渡轮', 'main').click()
  await button('确认发送并续写', 'main').evaluate(b => { b.click(); b.click() })
  await page.locator('main').getByText(/已发送 · 登上渡轮/).waitFor()
  assert.deepEqual(submitted, ['登上渡轮'])
  await button('编辑与试演').click()
  await page.getByLabel('反馈方式').selectOption('draft')
  await button('保存节点').click()
  await saved()
  await page.locator('main').getByText(/配置已变更/).waitFor()
  await section.text({ gameId: 'game', turn: 3 })
  await button('返回').click()
  await button('互动卡片与预设').click()
  await page.getByRole('switch', { name: '使用文字卡片' }).click()
  await saved()
  await page.locator('main summary').click()
  await page.locator('#draft').fill('我先问船长')
  await button('留在岸上', 'main').click()
  page.once('dialog', dialog => dialog.accept())
  await button('填入输入框', 'main').click()
  await page.locator('main').getByText(/已填入草稿/).waitFor()
  assert.equal(await page.locator('#draft').inputValue(), '我先问船长\n留在岸上')
  assert.equal(await button('留在岸上', 'main').isDisabled(), true)
  await page.evaluate(() => display(true))
  await page.locator('main').getByText(mark).waitFor()
  await page.evaluate(() => display(false))
  await page.locator('main').getByText('曾填入草稿 · 留在岸上').waitFor()
  assert.equal(await button('登上渡轮', 'main').isDisabled(), true)
  assert.equal(await page.locator('#draft').inputValue(), '我先问船长\n留在岸上')
  // 重生成后的同一标记有自己的进度，玩家自由发言也能结束这次等待。
  state.textVersion = 'v3-new'
  await section.text({ gameId: 'game', turn: 3 })
  await page.evaluate(() => display(true))
  await page.locator('main').getByText(mark).waitFor()
  await page.evaluate(() => display(false, 'v3-new'))
  await button('登上渡轮', 'main').click()
  await page.locator('#draft').fill('我先问船长')
  await page.evaluate(() => next())
  assert.equal(await button('登上渡轮', 'main').isDisabled(), true)
  assert.equal(await button('填入输入框', 'main').isVisible(), false)
  assert.equal(await page.locator('#draft').inputValue(), '我先问船长')
  assert.deepEqual(submitted, ['登上渡轮'])
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
})

test('文字船票检票和本地选择分别恢复，重新打开线索不会重复填写或发送', async t => {
  const app = await launch(t)
  if (!app) return
  const page = await app.browser.newPage({ viewport: { width: 390, height: 768 } })
  page.setDefaultTimeout(5000)
  const handlers = new Map(), errors = [], drafts = [], sent = []
  const gameId = 'game', turn = 4, textVersion = 'v4'
  const state = { gameId, turn, textVersion, settled: true }
  const lines = ['【船票｜雾港｜北岸｜午夜｜灯塔｜节点=clue】', '【船票｜雾港｜南岸｜午夜｜节点=local】']
  const asset = 'harbor/ferry-ticket'
  const nodes = [
    { id: 'clue', asset, triggerAction: 'consume', field: 'to', flow: 'free', feedback: 'draft', once: true },
    { id: 'local', asset, triggerAction: 'select', flow: 'free', feedback: 'local', once: true,
      options: [{ id: 'keep', label: '保留票根' }, { id: 'drop', label: '丢弃票根' }] }
  ]
  let data, section
  t.after(apply({ tavern: {
    getGameCardId: () => 'card', getTurn: () => ({ ...state, card: { id: 'card' }, text: lines.join('\n') }),
    readPluginData: () => structuredClone(data), updatePluginData: async fn => { data = await fn(structuredClone(data)) },
    turnSection(def) { section = def }, handle(name, handler) { handlers.set(name, handler) }
  } }))
  const host = (name, input) => handlers.get(name)(input)
  await host('paper-theater:rpc', { op: 'save', gameId, card: 'card', revision: 0, enabled: true,
    selected: [asset], off: [], nodes, preferences: { plain: true } })
  await section.text({ gameId, turn })
  page.on('pageerror', e => errors.push(e.message))
  await page.exposeFunction('callHost', host)
  await page.exposeFunction('recordDraft', input => { drafts.push(input) })
  await page.exposeFunction('submitAction', input => { sent.push(input) })
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<main class="dsh-tavern-assistant"></main>' }))
  const button = name => page.getByRole('button', { name, exact: true })
  async function open() {
    await page.goto('http://localhost/')
    await page.addScriptTag({ content: app.script })
    await page.evaluate(({ lines, state }) => {
      let marker
      paper.apply({ tavernUi: {
        registerPanel() {}, registerTextMarker(def) { marker = def }, callHost,
        getTurnState: async () => state, getInput: () => '', setInput: recordDraft, submitAction
      } })
      paper.createRoot(document.querySelector('main')).render(lines.map((match, i) =>
        paper.createElement('section', { key: i }, marker.render({ ...state, match }))))
    }, { lines, state })
    await button('保留票根').waitFor()
  }
  await open()
  await page.getByText('检票后可将票面文字填入输入框。').waitFor()
  assert.equal(await button('北岸').isDisabled(), true)
  await page.locator('summary').press('Enter')
  assert.equal(await button('北岸').isDisabled(), true)
  await button('检票').first().press('Enter')
  assert.deepEqual(drafts, [])
  await button('北岸').press('Enter')
  await button('填入输入框').press('Enter')
  await page.getByText(/已填入草稿/).waitFor()
  await button('收起票根').click()
  await button('保留票根').click()
  await button('确认选择').click()
  await button('检票').last().click()
  await open()
  await page.getByText('曾填入草稿 · 北岸').waitFor()
  await page.getByText('本地选择 · 保留票根').waitFor()
  assert.equal(await button('丢弃票根').isDisabled(), true)
  await button('检票').click()
  assert.equal(await button('北岸').isDisabled(), true)
  assert.deepEqual(drafts, [{ gameId, text: '北岸' }])
  assert.deepEqual(sent, [])
  assert.deepEqual(errors, [])
})
