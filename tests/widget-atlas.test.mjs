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

test('托管图片通过 RPC 用于插画、塔罗和原生图版，离线失败时允许重试', async t => {
  const playwright = dependency('playwright')
  if (!playwright) return t.skip('浏览器测试需要安装 Playwright 和 Chromium')
  const { chromium } = local(playwright)
  const { outputFiles } = await local(dependency('esbuild')).build({
    stdin: {
      contents: [
        "export { setImageLoader } from './src/client/paper/hosted-images.js'",
        "export { magicProps } from './src/client/paper/props/magic/index.js'",
        "export { loadTarotFace } from './src/client/paper/tarot-deck.js'",
        "export { mountCard } from './src/client/paper/mount.js'"
      ].join('\n'),
      resolveDir: process.cwd()
    },
    bundle: true, write: false, globalName: 'paper', loader: { '.svg': 'text' },
    define: { __DSH_ART_PREFIX__: JSON.stringify('/assets/') }
  })
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', req => { if (req.url().includes('/assets/')) errors.push(req.url()) })
  await page.setContent('<main></main><section></section>')
  await page.addScriptTag({ content: outputFiles[0].text })
  const loaded = []
  await page.exposeFunction('loadImage', async name => {
    loaded.push(name)
    const bytes = await readFile(new URL('../assets/' + name, import.meta.url))
    return 'data:image/webp;base64,' + bytes.toString('base64')
  })
  page.setDefaultTimeout(5000)
  await page.evaluate(() => {
    const root = document.querySelector('main').attachShadow({ mode: 'open' }).appendChild(document.createElement('div'))
    window.root = root
    paper.setImageLoader(async () => null)
    window.card = paper.magicProps.get('daily-prophet')(root, { fields: ['今日', '旧标题', '正文'] })
    card.update({ fields: ['明日', '新标题', '正文'] })
  })
  await page.getByRole('button', { name: '重试' }).waitFor()
  await page.evaluate(() => paper.setImageLoader(window.loadImage))
  await page.getByRole('button', { name: '重试' }).click()
  await page.waitForFunction(() => root.querySelector('h1')?.textContent === '新标题' &&
    Array.from(root.querySelectorAll('img')).every(image => image.naturalWidth > 0) &&
    getComputedStyle(root.querySelector('article')).backgroundImage.includes('data:image/webp'))
  assert.equal(loaded.length, 4)
  const samples = local('../src/shared/harry-potter.json')
  for (const id of ['wand-case', 'potion-bottle', 'monster-book']) {
    await page.evaluate(item => {
      card.dispose()
      root.replaceChildren()
      window.card = paper.magicProps.get(item.id)(root, { fields: item.sample, reducedMotion: true })
    }, samples.find(item => item.id === id))
    await page.waitForFunction(() => root.firstElementChild && !root.textContent.includes('图版不可用'))
  }
  assert.ok(loaded.includes('harry-potter/wand-case-8.webp'))
  assert.ok(await page.evaluate(async () => {
    card.dispose()
    window.scene = paper.mountCard(document.querySelector('section'), {
      preview: true, block: { item: { template: 'scene' }, image: { src: '/assets/headland.webp' } }
    })
    return (await paper.loadTarotFace('tarot-major-01'))?.naturalWidth > 0
  }))
  await page.waitForFunction(() => document.querySelector('section img')?.naturalWidth > 0)
  await page.evaluate(() => scene.dispose())
  assert.deepEqual(errors, [])
})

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

test('原生道具通过插件路径加载图版', async t => {
  const playwright = dependency('playwright')
  if (!playwright) return t.skip('浏览器测试需要安装 Playwright 和 Chromium')
  const { chromium } = local(playwright)
  const { outputFiles } = await local(dependency('esbuild')).build({
    entryPoints: [local.resolve('../src/client/paper/props/magic/index.js')],
    bundle: true, write: false, globalName: 'magic',
    define: { __DSH_ART_PREFIX__: JSON.stringify('/assets/') }
  })
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const items = local('../src/shared/harry-potter.json')
  // 仅断言示例首屏需要的图版，其他款式和交互层仍可按需加载。
  const plates = {
    'potion-bottle': [1], 'crystal-ball': [1], pensieve: [1], 'time-turner': [1],
    'house-gem-hourglasses': [1, 2], 'family-status-clock': [1, 2, 3, 4],
    'wand-case': [1, 2, 4], 'chocolate-frog': [1, 2], remembrall: [1, 2, 3, 4],
    'monster-book': [1, 2, 3, 4, 5, 6], 'floo-fireplace': [1, 2, 3, 4],
    'magical-two-way-mirror': [1, 2, 3], 'magic-mirror': []
  }
  for (const [id, numbers] of Object.entries(plates)) await t.test(id, async sub => {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    sub.after(() => page.close())
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('http://paper.test/', route => route.fulfill({ contentType: 'text/html', body: '<main></main>' }))
    await page.route('http://paper.test/assets/harry-potter/*', route => route.fulfill({
      path: local.resolve('..' + new URL(route.request().url()).pathname)
    }))
    await page.goto('http://paper.test/')
    await page.addScriptTag({ content: outputFiles[0].text })
    await page.evaluate(({ id, sample }) => {
      const root = document.querySelector('main').attachShadow({ mode: 'open' }).appendChild(document.createElement('div'))
      // 离屏解码的图片不会向 document 派发 load。
      window.loaded = new Set()
      const proto = HTMLImageElement.prototype
      const src = Object.getOwnPropertyDescriptor(proto, 'src')
      Object.defineProperty(proto, 'src', { ...src, set(value) {
        this.addEventListener('load', () => window.loaded.add(value.split('/').pop()), { once: true, capture: true })
        src.set.call(this, value)
      } })
      const context = CanvasRenderingContext2D.prototype
      const draw = context.drawImage
      context.drawImage = function (image, ...args) {
        draw.call(this, image, ...args)
        if (image.src?.endsWith('/potion-bottle-1.webp')) window.drewWebp = true
      }
      window.card = magic.magicProps.get(id)(root, { fields: sample, reducedMotion: true })
      window.root = root
    }, items.find(item => item.id === id))
    await page.waitForFunction(names => names.every(name => window.loaded.has(name)),
      numbers.map(n => id + '-' + n + '.webp'))
    if (id === 'potion-bottle') await page.waitForFunction(() => window.drewWebp && !root.firstElementChild.dataset.failed)
    if (id === 'magic-mirror') await page.locator('main svg').first().waitFor()
    await page.evaluate(() => card.dispose())
    assert.deepEqual(errors, [])
  })
})
