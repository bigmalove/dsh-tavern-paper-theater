import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const local = createRequire(import.meta.url)
const host = createRequire(new URL('../../dsh-tavern/package.json', import.meta.url))
function dependency(name) {
  for (const load of [local, host]) {
    try { return load(name) } catch {}
  }
}

test('长正文中按需挂载、保高回收、恢复密讯，工坊同名道具保持沙盒隔离', async t => {
  const playwright = dependency('playwright')
  if (!playwright) return t.skip('需要 Playwright 和 Chromium')
  const { outputFiles } = await dependency('esbuild').build({
    entryPoints: [local.resolve('../src/client/paper/props/widget.js')],
    bundle: true, minify: true, write: false, globalName: 'paper',
    define: { __DSH_ART_PREFIX__: JSON.stringify('/assets/') }
  })
  const browser = await playwright.chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(8500)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('http://paper.test/', route => route.fulfill({
    contentType: 'text/html', body: '<!doctype html><style>body{margin:0;height:12000px}main{margin-top:4600px}</style><main></main>'
  }))
  await page.route('http://paper.test/assets/harry-potter/*', route => route.fulfill({
    path: local.resolve('..' + new URL(route.request().url()).pathname)
  }))
  await page.goto('http://paper.test/')
  await page.addScriptTag({ content: outputFiles[0].text })
  await page.evaluate(item => {
    window.requests = 0
    const key = 'harry-potter/' + item.id
    Object.assign(item, { group: 'harry-potter', key, template: 'widget', widgetId: key, widgetVersion: 1 })
    window.block = { item, fields: item.sample, fallback: '纯文本' }
    window.card = paper.mountWidget(document.querySelector('main'), {
      block, progress: { get: () => window.saved, set: v => { window.saved = v } },
      loadWidgetHtml: async () => {
        window.requests++
        return '<script>window.mountComponent=(root,p)=>{root.textContent=p.fields[0];return {dispose(){}}}</script>'
      }
    })
  }, local('../src/shared/harry-potter.json').find(o => o.id === 'daily-prophet'))
  const load = () => page.evaluate(() => document.querySelector('main').scrollIntoView())
  const leave = () => page.evaluate(() => scrollTo(0, 0))
  const height = () => page.evaluate(() => card.root.offsetHeight)
  await page.waitForTimeout(150)
  assert.equal(await page.evaluate(() => card.root.childElementCount), 0)
  await load()
  const button = page.locator('main button')
  await button.click()
  assert.equal(await button.getAttribute('aria-expanded'), 'true')
  assert.equal(await page.locator('iframe').count(), 0)
  await page.evaluate(() => { window.first = card.root.firstElementChild })
  await leave()
  await page.waitForTimeout(120)
  await load()
  assert.ok(await page.evaluate(() => first === card.root.firstElementChild))
  const before = await height()
  await leave()
  await page.waitForFunction(() => !card.root.firstElementChild)
  assert.equal(await height(), before)
  await load()
  await button.waitFor()
  assert.equal(await button.getAttribute('aria-expanded'), 'true')
  assert.equal(await page.evaluate(() => requests), 0)
  await page.evaluate(() => card.update({ plain: true }))
  assert.equal(await page.locator('main').innerText(), '纯文本')
  await page.evaluate(() => card.update({ plain: false, block: { ...block, item: { ...block.item, group: 'studio', studio: true } } }))
  const iframe = page.locator('iframe')
  await iframe.waitFor()
  assert.equal(await iframe.getAttribute('sandbox'), 'allow-scripts')
  assert.equal(await page.evaluate(() => requests), 1)
  await page.evaluate(() => card.update({ block }))
  await button.waitFor()
  assert.equal(await iframe.count(), 0)
  await page.evaluate(() => { card.dispose(); card.dispose() })
  assert.equal(await page.locator('main > *').count(), 0)
  assert.deepEqual(errors, [])
})
