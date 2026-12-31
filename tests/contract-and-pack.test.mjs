import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { templates, compileReading, splitReading, applyItemEdits, ART_LIST_TEMPLATES, FIXED_IMAGE_TEMPLATES } from '../src/shared/contract.js'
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
  assert.match(compiled.prompt, /【海岸版画｜题注】/)
  const blocks = splitReading('【海岸版画｜任意剧情题注】\n\n【拍立得｜旧日码头｜潮退之前｜林屿】', compiled, false)
  const hits = blocks.filter(b => b.item)
  assert.equal(hits.length, 2)
  assert.equal(hits[0].show, true)
  assert.equal(hits[0].image?.id, 'steps')
  assert.equal(hits[1].show, true)
  assert.equal(hits[1].image, undefined)

  // 兼容旧存档保存的 artIds
  const artMap = new Map([['headland', { id: 'headland', name: '北岸灯塔', src: '/assets/headland.webp' }]])
  const migrated = applyItemEdits([harbor], { 'harbor/coast-etch': { artIds: ['headland'] } }, artMap, () => '')
  const migratedScene = migrated[0].items.find(i => i.id === 'coast-etch')
  assert.equal(migratedScene.image?.id, 'headland')
  assert.equal(migratedScene.art, undefined)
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
