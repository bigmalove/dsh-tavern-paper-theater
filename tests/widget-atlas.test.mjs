import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'

const local = createRequire(import.meta.url)
const host = createRequire(new URL('../../dsh-tavern/package.json', import.meta.url))
function dependency(name) {
  for (const load of [local, host]) {
    try { return load.resolve(name) } catch {}
  }
}

test('哈利波特道具在正文沙盒中绘制和交互', async t => {
  const playwright = dependency('playwright')
  if (!playwright) return t.skip('浏览器测试需要安装 Playwright 和 Chromium')
  const { chromium } = local(playwright)
  const { build } = local(dependency('esbuild'))
  const { outputFiles } = await build({
    entryPoints: [local.resolve('../src/client/paper/props/widget-sandbox.js')],
    bundle: true, write: false, globalName: 'sandbox'
  })
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const items = local('../src/shared/harry-potter.json')
  const actions = {
    'magical-letter': ['启封'],
    'ink-diary': ['翻开日记'],
    'magic-ticket': ['打孔验票'],
    'annotated-grimoire': ['开卷'],
    'house-gem-hourglasses': ['增加 10 分'],
    'family-status-clock': ['将莫莉设为学校'],
    'wand-case': ['揭开盒盖', '抽出魔杖'],
    'chocolate-frog': ['翻面'],
    'wanted-notice': ['附页全文'],
    remembrall: ['尚有 3 件未完成'],
    deluminator: ['打开银盖'],
    'horcrux-locket': ['打开挂坠盒'],
    'invisibility-cloak': ['披上斗篷'],
    'magic-flying-broom': ['光轮2000，悬浮'],
    'hogwarts-house-pin': ['格兰芬多 正面']
  }
  const atlases = ['potion-bottle', 'crystal-ball', 'pensieve', 'time-turner', 'golden-snitch', 'invisibility-cloak', 'magic-flying-broom']
  for (const id of new Set([...atlases, ...Object.keys(actions)])) {
    await t.test(id, async sub => {
      const page = await browser.newPage({ viewport: { width: 390, height: 850 }, reducedMotion: 'reduce' })
      page.setDefaultTimeout(5000)
      sub.after(() => page.close())
      // 冥想盆先把图集解码为 ImageBitmap，再绘制到离屏画布。
      if (atlases.includes(id)) await page.addInitScript(() => {
        const bitmaps = new WeakSet()
        const webp = image => image.src?.startsWith('data:image/webp;base64,')
        const decode = window.createImageBitmap
        window.createImageBitmap = async (image, ...args) => {
          const bitmap = await decode.call(window, image, ...args)
          if (webp(image)) bitmaps.add(bitmap)
          return bitmap
        }
        const context = CanvasRenderingContext2D.prototype
        const draw = context.drawImage
        context.drawImage = function (image, ...args) {
          draw.call(this, image, ...args)
          if (webp(image) || bitmaps.has(image)) window.drewWebp = true
        }
      })
      await page.addStyleTag({ content: 'iframe { width: 100%; border: none }' })
      await page.addScriptTag({ content: outputFiles[0].text })
      const item = items.find(entry => entry.id === id)
      const inlineHtml = await readFile(new URL('../assets/harry-potter/' + id + '.txt', import.meta.url), 'utf8')
      await page.evaluate(({ item, inlineHtml }) => {
        window.sandbox.mountWidgetSandbox(document.body, {
          block: { item, fields: item.sample }, inlineHtml,
          progress: { set: value => { window.saved = JSON.parse(value) } }
        })
      }, { item, inlineHtml })
      const frame = await (await page.waitForSelector('iframe')).contentFrame()
      if (atlases.includes(id)) await frame.waitForFunction(() => window.drewWebp)
      if (!actions[id]) return
      if (id === 'hogwarts-house-pin') await frame.locator('img:visible').waitFor()
      for (const name of actions[id]) {
        await frame.getByRole('button', { name }).last().click()
      }
      await page.waitForFunction(() => window.saved && Object.keys(window.saved).length)
      if (id === 'invisibility-cloak') assert.equal(await page.evaluate(() => window.saved.coverage), 100)
      if (id === 'magic-flying-broom') assert.equal(await page.evaluate(() => window.saved.flight), '停驻')
      if (id === 'hogwarts-house-pin') {
        assert.equal(await page.evaluate(() => window.saved.face), '背面')
        await frame.locator('img:visible').waitFor()
      }
    })
  }
})

test('折笺 HTML 可独立运行，正文沙盒仅挂载道具且支持状态回传和换字', async t => {
  const playwright = dependency('playwright')
  if (!playwright) return t.skip('浏览器测试需要安装 Playwright 和 Chromium')
  const { chromium } = local(playwright)
  const { build } = local(dependency('esbuild'))
  const { outputFiles } = await build({
    entryPoints: [local.resolve('../src/client/paper/props/widget-sandbox.js')],
    bundle: true, write: false, globalName: 'sandbox'
  })
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 320, height: 680 } })
  page.setDefaultTimeout(5000)
  const file = new URL('../examples/folded-note.html', import.meta.url)
  await page.goto(file.href)
  await page.getByRole('button').click()
  await page.getByText('潮退后', { exact: false }).waitFor()
  await page.getByRole('combobox').selectOption('mint')
  await page.locator('.mint article').waitFor()

  await page.goto('about:blank')
  await page.addScriptTag({ content: outputFiles[0].text })
  await page.evaluate(html => {
    window.note = sandbox.mountWidgetSandbox(document.body, {
      loadWidgetHtml: async () => html,
      block: { item: { widgetId: 'test' }, fields: ['请启', '正文留言'] },
      progress: { set: v => { window.saved = v }, get: () => window.saved }
    })
  }, await readFile(file, 'utf8'))
  const frame = page.frameLocator('iframe')
  await frame.getByRole('button', { name: /请启/ }).click()
  await frame.getByText('正文留言').waitFor()
  await page.waitForFunction(() => window.saved && JSON.parse(window.saved).open)
  if (await frame.locator('select').count()) throw new Error('正文中出现独立演示控件')
  await page.evaluate(() => window.note.update({ block: { item: { widgetId: 'test' }, fields: ['请启', '第二封'] } }))
  await frame.getByText('第二封').waitFor()
  await page.evaluate(() => window.note.dispose())
})
