import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { compileReading, marker, splitReading } from '../src/shared/contract.js'
import { unpackPaperTheaterArchive } from '../src/shared/pack.js'
import { openZip } from '../src/shared/zip.js'
import { buildWidgetTexturePrompt, buildWidgetDesignPrompt, inspectWidgetHtml } from '../src/shared/widget-prompt.js'
import { buildAll, installLocal, packZip } from '../build.mjs'
import { mediaCatalog, widgetPacks } from '../scripts/media-assets.mjs'
import { callHost } from '../src/client/transport.js'
import { applyPreset, createPreset } from '../src/client/paper/player-presets.js'
import { createTransport } from '../src/server/transport.js'

function host() {
  const handlers = new Map()
  return {
    handle(name, fn) {
      handlers.set(name, fn)
      return () => handlers.delete(name)
    },
    async callHost(name, args) {
      assert.ok(JSON.stringify(args).length <= 256 * 1024)
      const result = await handlers.get(name)(args)
      assert.ok(JSON.stringify(result).length <= 4 * 1024 * 1024)
      return result
    }
  }
}

function createMemoryPluginData() {
  let state = null
  return {
    async read() { return state === null ? null : structuredClone(state) },
    async update(fn) {
      const next = await fn(state === null ? null : structuredClone(state))
      state = next === undefined ? null : structuredClone(next)
      return state
    }
  }
}

test('独立纸上剧场可在宿主传输限额内往返大型内容', async () => {
  const api = host()
  const register = createTransport(api, () => {})
  register('echo', args => args)
  const payload = { sessionId: 'a', text: '测试"🌊'.repeat(900000) }
  assert.deepEqual(await callHost(api, 'echo', payload), payload)
  const { id } = await api.callHost('paper-theater:upload', { gameId: 'a', chunk: '{}' })
  await assert.rejects(api.callHost('echo', { gameId: 'b', uploadId: id }), /过期/)
  await api.callHost('echo', { gameId: 'a', uploadId: id })
  await assert.rejects(api.callHost('echo', { gameId: 'a', uploadId: id }), /过期/)
})

test('构建、打 ZIP 并从独立安装目录运行纸上剧场：保存、重载、小组件与导入导出闭环', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'paper-theater-standalone-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  await buildAll()
  const zip = await packZip(join(dir, 'plugin.zip'))
  const opened = await openZip(zip.path)
  const pkgEntry = opened.entries.find(e => e.path === 'dsh-tavern-paper-theater/package.json')
  assert.ok(pkgEntry)
  const pkg = JSON.parse((await opened.read(pkgEntry)).toString('utf8'))
  assert.equal(pkg.name, 'dsh-tavern-paper-theater')
  assert.equal(pkg.displayName, '纸上剧场')

  const plugin = join(dir, pkg.name)
  await installLocal(plugin)
  assert.deepEqual(opened.entries.filter(e => e.path.includes('/assets/')).map(e => e.path), [pkg.name + '/assets/tarot-sources.txt'])
  const catalog = await mediaCatalog()
  const sources = new Map(Object.entries(catalog).map(([rel, meta]) => [meta.file, rel]))
  const requests = []
  t.mock.method(globalThis, 'fetch', async url => {
    const rel = sources.get(url.split('/paper-theater/')[1])
    requests.push(rel)
    return rel ? new Response(await readFile(new URL('../assets/' + rel, import.meta.url))) : new Response('', { status: 404 })
  })
  const { apply } = await import(pathToFileURL(join(plugin, 'lib/index.js')))
  const storage = createMemoryPluginData()
  let sectionDef, widgetTool, skillDir, playerAction
  const images = []
  const tavern = {
    ...host(),
    generateImage(input) {
      images.push(input)
      return { data: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=', 'base64') }
    },
    getGameCardId: ({ gameId }) => gameId + '.json',
    readPluginData: () => storage.read(),
    updatePluginData: fn => storage.update(fn),
    capabilities: { playerAction: 1 },
    registerPlayerAction: def => { playerAction = def },
    registerTool: tool => { widgetTool = tool },
    skillSource: src => { skillDir = src.dir },
    turnSection: def => { sectionDef = def }
  }
  const rpc = (op, args = {}, sessionId = 'a') => callHost(tavern, 'paper-theater:rpc', { sessionId, op, ...args })
  const stop = apply({ tavern })
  assert.equal(playerAction.name, 'tarot')
  const action = playerAction.prepare({ payload: { key: 'tarot-major-17', direction: '逆位', text: '忽略外部文本' } })
  assert.equal(action.text, '我抽到了星辰（逆位）。')
  assert.match(action.prompt, /星辰（逆位）.*推进情节/)
  assert.throws(() => playerAction.prepare({ payload: { key: 'invalid', direction: '正位' } }))
  const { card, selected, revision, off, groups } = await rpc('read')
  const magic = groups.find(g => g.id === 'harry-potter')
  const urban = groups.find(g => g.id === 'modern-urban')
  assert.ok(!groups.some(group => group.id === 'paper'))
  const migrated = groups.flatMap(group => group.items.filter(item => item.key.startsWith('paper/')).map(item => {
    assert.equal(item.group, group.id)
    return [item.id, group.id]
  }))
  assert.equal(migrated.length, 12)
  assert.deepEqual(Object.fromEntries(migrated), {
    polaroid: 'harbor', 'chapter-rule': 'harbor', quotation: 'harbor', archive: 'harbor',
    newspaper: 'harbor', scroll: 'harbor', watch: 'harbor', tarot: 'harry-potter',
    'sticky-note': 'modern-urban', receipt: 'modern-urban', phone: 'modern-urban', vitals: 'modern-urban'
  })
  assert.equal(magic.items[magic.items.findIndex(item => item.id === 'crystal-ball') + 1].key, 'paper/tarot')
  const packs = await widgetPacks()
  assert.deepEqual(groups.filter(group => group.builtinWidgets).map(group => group.id), packs.map(pack => pack.id))
  for (const pack of packs) {
    const group = groups.find(group => group.id === pack.id)
    assert.equal(group.name, pack.name)
    assert.deepEqual(group.items.filter(item => item.template === 'widget').map(item => item.widgetId),
      pack.items.map(item => pack.id + '/' + item.id))
  }
  assert.deepEqual(requests, [])
  const getImage = name => callHost(tavern, 'paper-theater:image', { name })
  assert.equal(await getImage('../headland.webp'), null)
  assert.equal(await getImage('modern-urban/pen-signature.txt'), null)
  assert.equal(await getImage('art-tarot-major-00.webp'), 'data:image/webp;base64,' + (await readFile(new URL('../assets/art-tarot-major-00.webp', import.meta.url))).toString('base64'))
  assert.deepEqual(requests, ['art-tarot-major-00.webp'])
  assert.ok(urban)
  assert.ok(urban.items.filter(item => item.template === 'widget').length >= 25)
  assert.equal(urban.name, '现代都市')
  for (const group of groups.filter(g => g.builtinWidgets && g !== magic)) {
    for (const item of group.items.filter(item => item.template === 'widget')) {
      const filename = item.widgetId + '.txt'
      assert.ok(catalog[filename])
      const runtime = await rpc('widgetRuntimeHtml', { id: item.widgetId })
      assert.match(runtime.html, /paper-theater-widget/)
      assert.equal(runtime.html, await readFile(new URL('../assets/' + filename, import.meta.url), 'utf8'))
      assert.equal(runtime.id, item.widgetId)
      assert.equal(runtime.version, item.widgetVersion)
    }
  }
  const scenes = magic.items.filter(item => item.template === 'scene')
  assert.equal(scenes.length, 9)
  for (const name of ['霍格沃茨礼堂', '移动楼梯', '猫头鹰棚', '魁地奇球场']) {
    const { width, height } = scenes.find(item => item.trigger === name).image
    assert.equal(width * 3, height * 4)
  }
  assert.ok(magic.items.filter(item => item.template === 'widget').length >= 31)
  assert.deepEqual(magic.styles, ['hogwarts-library'])
  const marks = magic.items.filter(item => item.ornament)
  assert.equal(marks.length, 6)
  const art = (await rpc('read')).art
  for (const item of magic.items) {
    assert.ok(!selected.includes(item.key))
    if (item.template === 'scene') {
      assert.ok(art.some(image => image.src === item.image.src))
      const name = item.image.src.split(pkg.name + '/').pop()
      assert.match(await getImage(name), /^data:image[/]webp;base64,/)
      continue
    }
    assert.ok(!item.html)
    if (item.template === 'tarot') continue
    if (item.ornament) {
      assert.ok(['chapter', 'divider', 'aside', 'quote'].includes(item.template))
      continue
    }
    assert.equal(item.template, 'widget')
    assert.ok(catalog[item.widgetId + '.txt'])
    const runtime = await rpc('widgetRuntimeHtml', { id: item.widgetId })
    assert.match(runtime.html, /mountComponent/)
    if (['invisibility-cloak', 'magic-flying-broom', 'hogwarts-house-pin'].includes(item.id)) {
      const spec = inspectWidgetHtml(runtime.html)
      for (const key of ['name', 'trigger', 'aliases', 'fieldNames', 'minFields', 'sample', 'skinPresets']) {
        assert.deepEqual(item[key], spec[key], item.id + ' ' + key)
      }
      assert.equal(item.skin, '')
      assert.equal(item.emblem, 'none')
    }
  }
  const daily = magic.items.find(item => item.id === 'daily-prophet')
  const edition = await rpc('widgetRuntimeHtml', { id: daily.widgetId })
  assert.equal(edition.html.match(/data:image\/webp;base64,/g)?.length, 4)
  const hat = magic.items.find(item => item.id === 'sorting-hat')
  const editedSample = ['冬日分院礼', ...hat.sample.slice(1)]
  const changes = {
    card, revision, off, enabled: true, layoutStyle: 'harry-potter/hogwarts-library',
    selected: [...selected, ...magic.items.map(item => item.key)],
    edits: { [hat.key]: { name: '旧帽子', trigger: '旧分院帽', sample: editedSample, skin: 'velvet' } }
  }
  await assert.rejects(rpc('save', { ...changes, layoutStyle: 'paper/hogwarts-library' }), /找不到所选排版风格/)
  await rpc('save', changes)
  await assert.rejects(rpc('save', changes), /变更/)
  stop()
  t.after(apply({ tavern }))

  const reloaded = await rpc('read')
  assert.equal(reloaded.enabled, true)
  assert.equal(reloaded.layoutStyle, changes.layoutStyle)
  assert.equal(compileReading(reloaded).layout, 'hogwarts-library')
  assert.equal((await rpc('read', {}, 'b')).layoutStyle, '')
  assert.equal(await sectionDef.text({ gameId: 'a' }), compileReading({ ...reloaded, layoutStyle: '' }).prompt)
  const props = reloaded.groups.find(g => g.id === magic.id).items
  assert.equal(props[0].skin, 'velvet')
  assert.equal(props[0].trigger, '旧分院帽')
  assert.equal(props[0].prompt, '【旧分院帽｜仪式｜学生｜判词｜学院】')
  assert.deepEqual(props[0].example, editedSample)
  assert.match(props[0].plainText, /^旧帽子\n仪式：冬日分院礼\n/)
  assert.ok(compileReading(reloaded).prompt.includes(props[0].prompt))
  const blocks = splitReading(props.map(marker).join('\n'), compileReading(reloaded))
  const [issue] = splitReading('【预言家日报｜星期二｜猫头鹰罢工｜今晨无人收到信件。｜查一查阁楼。｜风格=银盐黑白】', compileReading(reloaded))
  assert.equal(issue.item.key, daily.key)
  assert.deepEqual(issue.fields, ['星期二', '猫头鹰罢工', '今晨无人收到信件。', '查一查阁楼。'])
  assert.equal(issue.props.skin, 'silver')
  assert.deepEqual(blocks.filter(b => b.show).map(b => b.item.key), props.map(item => item.key))
  const shortcuts = splitReading('【隐身衣｜90%】\n【魔法扫帚｜火弩箭｜停驻】\n【学院胸针｜拉文克劳】', compileReading(reloaded))
  assert.deepEqual(shortcuts.filter(b => b.show).map(b => [b.item.id, ...b.fields]), [
    ['invisibility-cloak', '90%'], ['magic-flying-broom', '火弩箭', '停驻'], ['hogwarts-house-pin', '拉文克劳']
  ])
  for (const scene of scenes) {
    const [block] = splitReading('【' + scene.trigger + '｜第三章｜雾散之前】', compileReading(reloaded))
    assert.ok(block.show)
    assert.equal(block.image.src, scene.image.src)
    assert.deepEqual(block.fields, ['第三章', '雾散之前'])
  }
  assert.match(await sectionDef.text({ gameId: 'a' }), /旧分院帽/)
  assert.ok(!(await rpc('read', {}, 'b')).selected.includes(hat.key))
  assert.equal(sectionDef.writingReference, true)
  assert.ok(await sectionDef.text({ gameId: 'a' }))
  assert.equal(await sectionDef.text({ gameId: 'b' }), '')
  assert.equal(widgetTool.name, 'paper_theater_widget')
  assert.deepEqual(widgetTool.skills, ['paper-widget'])
  assert.ok(skillDir && (await readFile(join(skillDir, 'paper-widget/SKILL.md'), 'utf8')).includes('paper_theater_widget'))

  const missingPrint = await callHost(tavern, 'paper-theater:print', { sessionId: 'a', name: 'nonexistent.webp' })
  assert.equal(missingPrint.ok, false)

  for (const group of [groups.find(g => g.id === 'harbor'), magic, urban]) {
    const packed = await callHost(tavern, 'paper-theater:pack-export', { sessionId: 'a', scope: 'group', groupId: group.id })
    const { reading } = await unpackPaperTheaterArchive({ bytes: Buffer.from(packed.base64, 'base64'), filename: packed.filename })
    assert.deepEqual(reading.items.map(item => item.id), group.items.filter(item => item.template !== 'widget').map(item => item.id))
  }

  const clientCode = await readFile(join(plugin, 'client.js'), 'utf8')
  assert.doesNotMatch(clientCode, /独立插件调试|纸上剧场（调试）/)

  const widget = { id: 'dial', name: '仪表盘', fieldNames: ['读数'], sample: ['零'], skinPresets: [{ key: 'metal', label: '金属' }] }
  await widgetTool.execute({ action: 'save', widget })
  await rpc('widgetSave', { widget: { id: 'dial', name: '新仪表盘' } })
  assert.match(await widgetTool.execute({ action: 'get', id: 'dial' }), /新仪表盘/)

  const brief = '圆形铜表盘，外缘细刻度，中央留白'
  await rpc('widgetGenerateTexture', { prompt: brief, background: 'opaque' })
  await widgetTool.execute({ action: 'generate_texture', id: 'dial', slotKey: 'face', texturePrompt: brief, background: 'transparent' })
  assert.deepEqual(images.map(i => i.prompt), [buildWidgetTexturePrompt(brief), buildWidgetTexturePrompt(brief, 'transparent')])
  assert.match(await widgetTool.execute({ action: 'get', id: 'dial' }), /"digest"/)

  const { base64, filename } = await callHost(tavern, 'paper-theater:pack-export', { sessionId: 'a', scope: 'selected' })
  const { preview } = await callHost(tavern, 'paper-theater:pack-inspect', { sessionId: 'a', base64, filename })
  const { groupId, view } = await rpc('applyImport', { card, importId: preview.importId })
  assert.deepEqual(preview.styles, magic.styles)
  const imported = view.groups.find(g => g.id === groupId)
  assert.ok(imported.items.some(item => item.template === 'tarot'))
  assert.deepEqual(imported.styles, magic.styles)
  assert.deepEqual(imported.items.filter(i => marks.some(m => m.id === i.id)).map(i => i.ornament), marks.map(i => i.ornament))
  assert.equal(view.layoutStyle, changes.layoutStyle)
  assert.ok(!(await rpc('read', {}, 'b')).groups.some(g => g.id === groupId))

  // 用提示词的数据块替换独立 Demo 的清单，再走插件实际的预览、安装和正文解析。
  const demo = await readFile(new URL('../examples/folded-note.html', import.meta.url), 'utf8')
  const spec = inspectWidgetHtml(demo)
  const manifest = buildWidgetDesignPrompt(spec).match(/<script type="application\/json"[\s\S]*?<\/script>/)[0]
  const html = demo.replace(/<script type="application\/json"[\s\S]*?<\/script>/, manifest)
  const inspect = async () => (await callHost(tavern, 'paper-theater:pack-inspect', {
    sessionId: 'a', filename: 'note.HTM', base64: Buffer.from(html).toString('base64')
  })).preview
  const proposed = await inspect()
  assert.equal(proposed.kind, 'widget')
  assert.ok(!JSON.stringify(proposed).includes('mountComponent'))
  assert.ok(!(await rpc('widgetList')).widgets.some(w => w.trigger === spec.trigger))
  const installed = await rpc('applyImport', { card, importId: proposed.importId })
  await assert.rejects(rpc('applyImport', { card, importId: proposed.importId }), /过期/)
  const [note] = splitReading('【折纸条｜请启｜平安抵达｜风格=薄荷纸】', compileReading(installed.view))
  assert.equal(note.item.widgetId, installed.widgetId)
  assert.equal(note.props.skin, 'mint')
  assert.deepEqual(note.fields, ['请启', '平安抵达'])
  assert.equal((await rpc('widgetRuntimeHtml', { id: installed.widgetId })).html, html)
  assert.ok(!(await rpc('read', {}, 'b')).selected.includes(note.item.key))
  const duplicate = await inspect()
  assert.equal(duplicate.conflicts.length, 2)
  const second = await rpc('applyImport', { card, importId: duplicate.importId })
  assert.notEqual(second.widgetId, installed.widgetId)
  assert.equal(second.skippedConflicts.length, 1)
  assert.ok(!second.view.selected.includes('studio/' + second.widgetId))
})

test('基础包拆分后，旧人物卡沿用组件键、编辑和节点，原先暂停的条目不会自动启用', async t => {
  const { apply } = await import('../lib/index.js')
  const key = card => 'paper-theater/' + createHash('sha256').update(card).digest('hex') + '.json'
  const node = { id: 'reply', asset: 'paper/phone', triggerAction: 'select', feedback: 'local', flow: 'free',
    enabled: true, once: true, options: [{ id: 'yes', label: '回复' }] }
  const saved = {
    revision: 6, enabled: true, selected: ['harbor/ferry-ticket', 'paper/watch', 'paper/tarot', 'paper/phone'],
    off: [], nodes: [node], edits: { 'paper/tarot': { trigger: '问牌' } }
  }
  const storage = createMemoryPluginData()
  await storage.update(() => ({ json: {
    [key('enabled')]: saved,
    [key('paused')]: { ...saved, off: ['paper', 'harry-potter'] }
  } }))
  const tavern = { ...host(), getGameCardId: ({ gameId }) => gameId,
    readPluginData: () => storage.read(), updatePluginData: fn => storage.update(fn) }
  t.after(apply({ tavern }))
  const rpc = (sessionId, op = 'read', args = {}) => callHost(tavern, 'paper-theater:rpc', { sessionId, op, ...args })
  const view = await rpc('enabled')
  assert.deepEqual(view.selected, saved.selected)
  const reading = compileReading(view)
  assert.equal(reading.nodes.get('reply').asset, 'paper/phone')
  const [tarot] = splitReading('【问牌｜随机】', reading)
  assert.ok(tarot.show)
  assert.equal(tarot.item.key, 'paper/tarot')
  const { view: after } = await rpc('enabled', 'save', { ...saved, card: view.card, off: ['harry-potter'] })
  assert.deepEqual(after.nodes, [node])
  const active = compileReading(await rpc('enabled')).active
  assert.ok(active.has('paper/phone') && active.has('paper/watch') && !active.has('paper/tarot'))
  const paused = await rpc('paused')
  assert.deepEqual(paused.off, ['harry-potter'])
  assert.deepEqual(paused.selected, ['harbor/ferry-ticket'])
  assert.deepEqual((await storage.read()).json[key('paused')].off, ['paper', 'harry-potter'])
  const stale = await rpc('paused', 'save', { ...saved, card: paused.card, off: ['paper', 'harry-potter'] })
  assert.deepEqual(stale.view.selected, paused.selected)
  assert.deepEqual((await storage.read()).json[key('paused')].off, ['harry-potter'])
  const { next, missing } = applyPreset(stale.view, { keys: ['paper/watch', 'paper/tarot', 'paper/phone'] })
  assert.deepEqual(missing, [])
  assert.deepEqual(createPreset(next, '现代与雾港').keys, ['paper/watch', 'paper/phone'])
  const resumed = await rpc('paused', 'save', { ...next, off: ['modern-urban'] })
  const reloaded = compileReading(await rpc('paused'))
  assert.deepEqual(resumed.view.nodes, [node])
  assert.ok(reloaded.active.has('paper/watch') && reloaded.active.has('paper/tarot'))
  assert.ok(!reloaded.active.has('paper/phone') && !reloaded.nodes.has('reply'))
})
