import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { apply } from '../lib/index.js'

test('正文入口在刷新后保留第二张票和牌面，历史楼层只能本地抽牌', async t => {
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
    define: { __DSH_ART_PREFIX__: '"/"', __DSH_PRINT_PREFIX__: '"/"', __DSH_PAPER_PRINTS__: '{}', __PAPER_THEATER_CSS__: '""' }
  })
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
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 720, height: 1800 } })
  page.setDefaultTimeout(10000)
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<main class="dsh-tavern-assistant"></main>' }))
  await page.exposeFunction('snapshot', input => handlers.get('paper-theater:markers')(input))
  const calls = []
  await page.exposeFunction('submit', input => { calls.push(input); return { ok: true, requestId: input.requestId } })
  async function render(turn) {
    await page.goto('http://localhost/')
    await page.addScriptTag({ content: outputFiles[0].text })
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
