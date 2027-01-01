import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { apply } from '../lib/index.js'
import { callHost } from '../src/client/transport.js'

const local = createRequire(import.meta.url)
const host = createRequire(new URL('../../dsh-tavern/package.json', import.meta.url))
function resolve(name) {
  for (const load of [local, host]) {
    try { return load.resolve(name) } catch {}
  }
}

test('快速预览标题栏只提供关闭按钮，魔杖盒和书页随窗口自动适配并保留交互', async t => {
  const modules = ['react', 'react-dom', 'react-dom/client']
  if (!['playwright', ...modules].every(resolve)) return t.skip('需要 Playwright、Chromium 和 React')
  const handlers = new Map()
  const tavern = {
    handle(name, fn) { handlers.set(name, fn) },
    callHost: (name, input) => handlers.get(name)(input),
    getGameCardId: () => 'card', readPluginData: async () => null
  }
  t.after(apply({ tavern }))
  const catalog = await callHost(tavern, 'paper-theater:rpc', { op: 'read', sessionId: 'game' })
  catalog.layoutStyle = 'harry-potter/hogwarts-library'
  const { outputFiles } = await local(resolve('esbuild')).build({
    stdin: { contents: `import React from 'react'
      import ReactDOM from 'react-dom'
      import { createRoot } from 'react-dom/client'
      window.__ModuleLoader__ = { load({ factory }) {
        const plugin = factory(name => ({ react: React, 'react-dom': ReactDOM })[name])
        window.openPanel = catalog => plugin.apply({ tavernUi: {
          registerPanel(panel) { createRoot(document.querySelector('main')).render(panel.render({ gameId: 'game' })) },
          registerTextMarker() {}, callHost: async (name, input) => input.op === 'read' ? catalog : window.callPlugin(name, input)
        } })
      } }`, resolveDir: process.cwd() },
    alias: Object.fromEntries(modules.map(name => [name, resolve(name)])), bundle: true, write: false
  })
  const browser = await local(resolve('playwright')).chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('http://paper.test/', route => route.fulfill({ contentType: 'text/html', body:
    `<!doctype html><style id="dsh-paper-theater-plugin-style">/* 上一版的样式 */</style>
     <style>body{margin:0;font-size:20px}main{max-width:420px;height:100vh;overflow:hidden}</style><main></main>` }))
  await page.exposeFunction('callPlugin', tavern.callHost)
  await page.goto('http://paper.test/')
  await page.addScriptTag({ content: outputFiles[0].text })
  await page.addScriptTag({ path: local.resolve('../client.js') })
  await page.evaluate(data => window.openPanel(data), catalog)
  await page.getByRole('button', { name: '打开雾港手记' }).waitFor()
  assert.equal(await page.getByRole('button', { name: '打开基础组件' }).count(), 0)
  for (const [group, names] of [['雾港手记', ['老照片', '怀表', '潮汐分隔']], ['现代都市', ['手写便签', '手机聊天', '体征监护仪']]]) {
    await page.getByRole('button', { name: '打开' + group }).click()
    for (const name of names) await page.getByRole('checkbox', { name: '选择' + name, exact: true }).waitFor()
    assert.equal(await page.getByRole('checkbox', { name: '选择塔罗牌' }).count(), 0)
    await page.getByRole('button', { name: '返回', exact: true }).click()
  }
  await page.getByRole('button', { name: '打开哈利波特' }).click()
  await page.getByRole('checkbox', { name: '选择塔罗牌' }).waitFor()
  const preview = page.locator('[aria-label="预览魔杖盒"][title="快速预览"]')
  await preview.click()
  const dialog = page.getByRole('dialog', { name: '魔杖盒' })
  await dialog.locator('.wc-sheet .primary').waitFor()
  const box = dialog.locator('.pt-mgr-preview-box')
  const note = dialog.locator('.pt-mgr-note')
  const fit = async (width, height) => {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
    assert.deepEqual(await dialog.locator('.pt-plugin-modal-head button').allTextContents(), ['关闭'])
    for (const target of [dialog, box, dialog.locator('.wc-sheet .foot'), dialog.locator('.pt-colophon'), note]) {
      const visible = await target.evaluate(node => new Promise(resolve => {
        const observer = new IntersectionObserver(([entry]) => {
          observer.disconnect()
          resolve(entry.intersectionRatio)
        })
        observer.observe(node)
      }))
      assert.ok(visible > 0.999, width + '×' + height + ' ' + target + ' 可见比例 ' + visible)
    }
  }
  await fit(1366, 768)
  await dialog.locator('.wc-sheet .primary').click()
  await fit(1280, 1020)
  await fit(390, 844)
  await fit(740, 360)
  await fit(1366, 768)
  assert.equal(await dialog.locator('.wc-sheet').getAttribute('data-step'), '1')
  await dialog.getByRole('button', { name: '关闭', exact: true }).click()
  await preview.click()
  await dialog.locator('.wc-sheet .primary').waitFor()
  await page.evaluate(() => { document.body.style.zoom = '1.75' })
  await fit(1343, 1638)
  assert.deepEqual(errors, [])
})
