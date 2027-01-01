import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  templates,
  compileReading,
  splitReading,
  applyItemEdits,
  customGroup,
  ART_LIST_TEMPLATES,
  FIXED_IMAGE_TEMPLATES,
  EFFECT_TEMPLATES,
  TEXT_EFFECT_TEMPLATES,
  TEMPLATE_REGISTRY,
  THEME_ITEM_CATEGORIES,
  describeItem,
  fieldsObject,
  plainText,
  promptForTemplate,
  buildInteractiveRegistry,
  registerTemplate,
  categoryForItem,
  mapTemplateFields,
  FIELD_BOUNDS,
  fieldBounds
} from '../src/shared/contract.js'
import { createPrintsPackManager } from '../src/shared/prints-pack.js'
import { packPaperTheaterArchive, unpackPaperTheaterArchive, readingGroup, PAPER_PACK_FORMAT } from '../src/shared/pack.js'

const harborManifest = JSON.parse(await readFile(new URL('../src/shared/reading.json', import.meta.url), 'utf8'))
const basicManifest = JSON.parse(await readFile(new URL('../src/shared/basic.json', import.meta.url), 'utf8'))

test('splitReading 保护代码块、流式半截行与正文括号内标记', () => {
  const compiled = compileReading({
    enabled: true,
    selected: ['harbor/wax-letter'],
    off: [],
    groups: [{
      id: 'harbor',
      name: '雾港手记',
      items: harborManifest.items.map(i => ({ ...i, group: 'harbor', key: 'harbor/' + i.id }))
    }]
  })
  const text = '他说「【火漆信｜甲｜乙｜丙】」\n```\n【火漆信｜代码｜不渲染｜落款】\n```\n【火漆信｜真信｜沿石阶往下走｜林屿】\n【火漆信｜未闭合'
  const blocks = splitReading(text, compiled, true)
  const hits = blocks.filter(b => b.item)
  assert.equal(hits.length, 1)
  assert.deepEqual(hits[0].fields, ['真信', '沿石阶往下走', '林屿'])
  assert.ok(FIXED_IMAGE_TEMPLATES.includes('tarot'))
})

test('.dshpt 打包解包往返校验 integrity 与媒体尺寸', async () => {
  const webp = await readFile(new URL('../assets/headland.webp', import.meta.url))
  const reading = {
    format: 'dsh.paper-theater/1',
    images: [{ id: 'headland', name: '北岸灯塔', path: 'assets/headland.webp', alt: '北岸灯塔', width: 1280, height: 545 }],
    items: [{ id: 'scene-1', name: '海岸版画', template: 'scene', trigger: '海岸版画', art: ['headland'], sample: ['北岸灯塔'] }]
  }
  const packed = await packPaperTheaterArchive({
    meta: { format: PAPER_PACK_FORMAT, id: 'demo-pack', name: '测试包', version: '1.0.0' },
    reading,
    mediaFiles: new Map([['assets/headland.webp', webp]])
  })
  const unpacked = await unpackPaperTheaterArchive({ bytes: packed.bytes, filename: packed.filename })
  assert.equal(unpacked.meta.id, 'demo-pack')
  assert.equal(unpacked.items.length, 1)
  assert.deepEqual(unpacked.bundleFiles.get('assets/headland.webp'), webp)
})

test('插画/老照片/明信片统一为单图模式，不再输出候选画面多选池，并兼容旧存档 artIds', () => {
  assert.deepEqual(ART_LIST_TEMPLATES, [])
  for (const tpl of ['scene', 'polaroid', 'postcard']) {
    assert.ok(FIXED_IMAGE_TEMPLATES.includes(tpl))
  }
  const harbor = readingGroup(harborManifest, 'harbor', '雾港手记', new Set(harborManifest.images.map(i => i.path)), p => '/assets/' + p)
  const basic = readingGroup(basicManifest, 'paper', '基础组件', new Set(), p => '/assets/' + p)
  assert.equal(templates.polaroid[0], '互动卡片')
  const compiled = compileReading({
    enabled: true,
    selected: ['harbor/coast-etch', 'harbor/postcard', 'paper/polaroid'],
    off: [],
    groups: [harbor, basic]
  })
  assert.doesNotMatch(compiled.prompt, /可选画面：/)
  assert.match(compiled.prompt, /【海岸版画｜章次或题注\(可选\)｜标题\(可选\)｜副题\(可选\)】/)
  assert.match(compiled.prompt, /不在图片上叠字/)
  const blocks = splitReading('【海岸版画】\n\n【海岸版画｜任意剧情题注】\n\n【海岸版画｜第十二章｜退潮之前｜八月十七日 · 北岸灯塔｜字效=烫金流光】\n\n【拍立得｜旧日码头｜潮退之前｜林屿】', compiled, false)
  const hits = blocks.filter(b => b.item)
  assert.equal(hits.length, 4)
  assert.equal(hits[0].show, true)
  assert.deepEqual(hits[0].fields, [])
  assert.equal(hits[0].fallback, '海岸版画')
  assert.equal(hits[0].image?.id, 'steps')
  assert.equal(hits[1].show, true)
  assert.deepEqual(hits[1].fields, ['任意剧情题注'])
  assert.equal(hits[2].show, true)
  assert.deepEqual(hits[2].fields, ['第十二章', '退潮之前', '八月十七日 · 北岸灯塔'])
  assert.equal(hits[2].props.textEffect, 'foil')
  assert.equal(hits[3].show, true)
  assert.equal(hits[3].image, undefined)

  // 兼容旧存档保存的 artIds，并支持保存插画默认 textEffect
  const artMap = new Map([['headland', { id: 'headland', name: '北岸灯塔', src: '/assets/headland.webp' }]])
  const migrated = applyItemEdits([harbor], { 'harbor/coast-etch': { artIds: ['headland'], textEffect: 'seal' } }, artMap, () => '')
  const migratedScene = migrated[0].items.find(i => i.id === 'coast-etch')
  assert.equal(migratedScene.image?.id, 'headland')
  assert.equal(migratedScene.art, undefined)
  assert.equal(migratedScene.textEffect, 'seal')
})

test('移除内置灯塔章首与首字下沉，旧素材包/自建章首按无图纯文字兼容', async () => {
  assert.ok(!harborManifest.items.some(i => i.template === 'chapter' || i.template === 'dropcap'))
  assert.ok(!FIXED_IMAGE_TEMPLATES.includes('chapter'))
  assert.ok(!EFFECT_TEMPLATES.includes('chapter'))
  assert.deepEqual(TEXT_EFFECT_TEMPLATES, ['scene'])

  // 旧 .dshpt 包中的 chapter 即使声明了 image 与 effect 也能正常解包，并去掉图上叠字底图
  const webp = await readFile(new URL('../assets/headland.webp', import.meta.url))
  const legacyReading = {
    format: 'dsh.paper-theater/1',
    images: [{ id: 'headland', name: '北岸灯塔', path: 'assets/headland.webp', alt: '北岸灯塔', width: 1280, height: 545 }],
    items: [
      { id: 'old-ch', name: '旧章首', template: 'chapter', trigger: '旧章首', image: 'headland', effect: 'mist', sample: ['第一章', '旧梦', '雾港'] },
      { id: 'new-scene', name: '扉页插画', template: 'scene', trigger: '扉页插画', image: 'headland', textEffect: 'letterpress', sample: [] }
    ]
  }
  const packed = await packPaperTheaterArchive({
    meta: { format: PAPER_PACK_FORMAT, id: 'legacy-pack', name: '旧包兼容测试', version: '1.0.0' },
    reading: legacyReading,
    mediaFiles: new Map([['assets/headland.webp', webp]])
  })
  const unpacked = await unpackPaperTheaterArchive({ bytes: packed.bytes, filename: packed.filename })
  const hydrated = readingGroup(unpacked.reading, unpacked.meta.id, unpacked.meta.name, new Set(['assets/headland.webp']), p => '/' + p)
  const oldCh = hydrated.items.find(i => i.id === 'old-ch')
  const newScene = hydrated.items.find(i => i.id === 'new-scene')
  assert.equal(oldCh.image, undefined)
  assert.equal(oldCh.effect, undefined)
  assert.equal(newScene.textEffect, 'letterpress')

  // 旧自建 chapter 组件仍可通过 LEGACY_CHAPTER_BASE 恢复为无图纯文字组件
  const grp = customGroup([], new Map(), [{
    id: 'legacy-ch',
    base: 'coast-heading',
    template: 'chapter',
    name: '自建章首',
    trigger: '自建章首',
    sample: ['序章', '启程', '清晨']
  }], () => '')
  assert.equal(grp.items.length, 1)
  assert.equal(grp.items[0].image, undefined)
})

test('内置预制素材包支持按需下载、SHA-256 校验、双源回退与批量清理缓存', async () => {
  const f1 = Buffer.from('RIFF1234WEBPVP8Xdemo1')
  const f2 = Buffer.from('RIFF5678WEBPVP8Xdemo2')
  const sha = b => createHash('sha256').update(b).digest('hex')
  const manifest = {
    entries: {
      'letter:closed': {
        layers: {
          a: { file: 'letter-closed-1111111111111111.webp', bytes: f1.length, sha256: sha(f1) },
          b: { file: 'letter-closed-2222222222222222.webp', bytes: f2.length, sha256: sha(f2) }
        }
      }
    }
  }
  const json = new Map(), bytes = new Map()
  let batchDepth = 0, flushes = 0
  const store = {
    beginBatch() { batchDepth++ },
    async flushBatch() { flushes++ },
    async endBatch() { if (batchDepth > 0) batchDepth--; flushes++ },
    async readJson(k) { return json.get(k) || null },
    async writeJson(k, v) { json.set(k, structuredClone(v)) },
    async readBytes(k) { return bytes.get(k) || null },
    async writeBytes(k, v) { bytes.set(k, Buffer.from(v)) },
    async remove(k) { json.delete(k); bytes.delete(k) }
  }
  const mgr = createPrintsPackManager({
    store,
    readManifest: () => manifest,
    sources: ['https://primary.test', 'https://fallback.test'],
    fetchImpl: async url => {
      if (url.startsWith('https://primary.test') && url.includes('2222')) return { ok: false, status: 503 }
      const body = url.includes('1111') ? f1 : f2
      return { ok: true, status: 200, arrayBuffer: async () => body }
    }
  })
  assert.equal((await mgr.status()).ready, false)
  await mgr.startDownload()
  const ready = await mgr.waitForDownload()
  assert.equal(ready.ready, true)
  assert.equal(ready.installedFiles, 2)
  assert.ok(flushes >= 1)
  assert.deepEqual((await mgr.readPrint('letter-closed-2222222222222222.webp')).bytes, f2)
  const cleared = await mgr.clear()
  assert.equal(cleared.ready, false)
  assert.equal(await mgr.readPrint('letter-closed-1111111111111111.webp'), null)
})

test('老照片保留剧情字段和袋面属性，只共享无字相纸和内衬', async () => {
  const basic = readingGroup(basicManifest, 'paper', '基础组件', new Set(), p => '/assets/' + p)
  const compiled = compileReading({ enabled: true, selected: ['paper/polaroid'], groups: [basic] })
  assert.match(compiled.prompt, /无配图时画面说明直接显影/)
  const [block] = splitReading('【拍立得｜雪夜车站｜末班车｜一月｜风格=暗夜烫金｜抬头=北站｜副题=冬日｜徽章=皇冠｜印章=存档】', compiled, false)
  assert.deepEqual(block.fields, ['雪夜车站', '末班车', '一月'])
  const { skin, header, sub, emblem, stamp } = block.props
  assert.deepEqual([skin, header, sub, emblem, stamp], ['midnight-foil', '北站', '冬日', 'crown', '存档'])
  const manifest = JSON.parse(await readFile(new URL('../src/shared/prints/manifest.json', import.meta.url), 'utf8'))
  assert.deepEqual(Object.keys(manifest.entries['polaroid:full'].layers).sort(), ['face', 'liner'])
})

test('P0 注册表统一模板字段、分类、提示词和纯文本输出', () => {
  const ticket = TEMPLATE_REGISTRY.ticket
  assert.equal(ticket.category, 'operate')
  assert.deepEqual(ticket.fields.map(field => field.key), ['from', 'to', 'time', 'clue'])
  assert.equal(ticket.fields[3].required, false)
  assert.ok(ticket.sample.length >= 3)
  assert.match(ticket.prompt, /出发地.*目的地.*时间/)
  assert.deepEqual(fieldsObject('ticket', ['雾港', '白鹭岛', '午夜']), {
    from: '雾港', to: '白鹭岛', time: '午夜', clue: ''
  })
  const ticketText = plainText({ template: 'ticket', name: '渡轮票' }, ['雾港', '白鹭岛', '午夜'])
  assert.match(ticketText, /渡轮票/)
  assert.match(ticketText, /出发地：雾港/)

  const theme = describeItem({
    id: 'marauder-map', template: 'widget', name: '活点地图',
    fieldNames: ['地图名', '房间列表', '人物路线', '隐藏线索'], minFields: 3,
    sample: ['霍格沃茨', '礼堂；门厅', '诺拉：礼堂→门厅', '石桥的尽头']
  })
  assert.equal(theme.category, THEME_ITEM_CATEGORIES['marauder-map'])
  assert.deepEqual(theme.fields.map(field => field.label), ['地图名', '房间列表', '人物路线', '隐藏线索'])
  assert.equal(theme.fields[3].required, false)
  assert.match(theme.plainText, /活点地图/)
  assert.match(theme.plainText, /地图名：霍格沃茨/)
  assert.equal(theme.prompt, '【触发词｜地图名｜房间列表｜人物路线｜隐藏线索(可选)】')

  const registry = buildInteractiveRegistry({ items: [
    { id: 'ticket', template: 'ticket', name: '船票', sample: ['雾港', '白鹭岛', '午夜'], trigger: '船票' },
    { id: 'map', template: 'widget', name: '地图', fieldNames: ['名称'], minFields: 1, sample: ['霍格沃茨'] }
  ] })
  assert.equal(registry.byCategory.operate.length, 2)
  assert.equal(registry.byCategory.browse.length, 0)
  assert.match(promptForTemplate({ template: 'ticket', trigger: '船票' }), /【船票｜出发地/)
})

test('纯文本与字段映射都支持中文标签，优先使用字段键并保留零值', () => {
  const item = { template: 'widget', name: '温度计', fieldNames: ['读数', '单位', '备注'], minFields: 1 }
  const values = Object.assign(Object.create({ 备注: '不应显示' }), { field1: 0, 读数: 30, field2: null, 单位: '摄氏度' })
  assert.deepEqual(fieldsObject(item, values), { field1: 0, field2: '摄氏度', field3: '' })
  assert.equal(describeItem(item).toPlainText(values), '温度计\n读数：0\n单位：摄氏度')
  assert.equal(plainText('ticket', { 出发地: '雾港', to: '白鹭岛' }, { includeTitle: false, includeLabels: false }), '雾港\n白鹭岛')
})

test('P0 语义字段只在运行时派生，旧素材包往返保持 dsh.paper-theater/1', async () => {
  const legacy = {
    format: 'dsh.paper-theater/1',
    items: [{ id: 'legacy-letter', name: '旧信', template: 'letter', trigger: '旧信',
      aliases: ['来信'], sample: ['标题', '正文', '落款'],
      category: 'reveal', actions: ['reveal'], fields: [{ key: 'title' }],
      fieldSpecs: [{ key: 'title' }], stateVersion: 1, example: ['标题'],
      prompt: '旧提示', plainText: '旧纯文本' }]
  }
  const packed = await packPaperTheaterArchive({
    meta: { format: PAPER_PACK_FORMAT, id: 'registry-roundtrip', name: '注册表往返' },
    reading: legacy
  })
  assert.equal(packed.reading.items[0].category, undefined)
  assert.equal(packed.reading.items[0].actions, undefined)
  const unpacked = await unpackPaperTheaterArchive({ bytes: packed.bytes, filename: packed.filename })
  assert.equal(unpacked.reading.items[0].category, undefined)
  const hydrated = readingGroup(unpacked.reading, 'legacy', '旧包', new Set(), p => p)
  assert.equal(hydrated.items[0].category, 'reveal')
  assert.deepEqual(hydrated.items[0].fields.map(field => field.key), ['title', 'body', 'signature'])
  assert.match(hydrated.items[0].plainText, /旧信/)
  assert.match(hydrated.items[0].plainText, /标题：标题/)
  assert.doesNotThrow(() => structuredClone(hydrated.items[0]))
})

test('P0 替换内置模板后，提示词、素材包和正文解析使用相同的字段数', () => {
  for (const template of ['ticket', 'scene', 'diary']) {
    const original = TEMPLATE_REGISTRY[template]
    const before = fieldBounds(template)
    try {
      registerTemplate({
        ...original,
        fields: [{ key: 'title', label: '标题', type: 'text', required: true }],
        sample: ['归途'], prompt: ''
      }, { replace: true })
      assert.deepEqual(fieldBounds(template), { min: 1, max: 1 }, template)
      assert.deepEqual(FIELD_BOUNDS[template], fieldBounds(template))
      const load = sample => readingGroup({
        format: 'dsh.paper-theater/1',
        items: [{ id: 'card', template, name: '测试卡', trigger: '测试卡', sample }]
      }, 'test', '测试包', new Set(), path => path)
      const group = load(['归途'])
      assert.throws(() => load(['归途', '多余', '字段']), /示例字段/)
      const compiled = compileReading({ enabled: true, groups: [group], selected: ['test/card'] })
      assert.match(compiled.prompt, /【测试卡｜标题】/)
      assert.deepEqual(splitReading('【测试卡｜归途】', compiled)[0].fields, ['归途'])
      assert.equal(splitReading('【测试卡】', compiled), null)
      assert.equal(splitReading('【测试卡｜归途｜多余｜字段】', compiled), null)
    } finally {
      registerTemplate(original, { replace: true })
    }
    assert.deepEqual(fieldBounds(template), before)
  }
})

test('P0 注册表忽略旧语义投影并支持自定义字段边界', () => {
  assert.equal(categoryForItem({ template: 'letter', category: 'info' }), 'reveal')
  assert.deepEqual(mapTemplateFields('ticket', { from: '雾港', to: '白鹭岛', time: '午夜' }), {
    from: '雾港', to: '白鹭岛', time: '午夜', clue: ''
  })

  const template = 'p0-custom-card'
  registerTemplate({
    template,
    category: 'decide',
    fields: [
      { key: 'question', label: '问题', type: 'text', required: true },
      { key: 'answer', label: '回答', type: 'richtext', required: false }
    ],
    actions: ['select'],
    stateVersion: 2,
    sample: ['要去哪里？']
  })
  assert.deepEqual(fieldBounds(template), { min: 1, max: 2 })
  const group = customGroup([{ id: 'custom-base', template, name: '基础卡片', trigger: '基础卡片', sample: ['基础'] }], new Map(), [{
    id: 'custom-card', base: 'custom-base', template,
    name: '自定义卡片', trigger: '自定义卡片', sample: ['去北岸']
  }], () => '')
  assert.equal(group.items.length, 1)
  assert.equal(group.items[0].category, 'decide')
  assert.deepEqual(group.items[0].fields.map(field => field.key), ['question', 'answer'])
})
