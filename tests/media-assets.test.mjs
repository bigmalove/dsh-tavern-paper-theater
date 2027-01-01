import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, readFile, readdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mediaCatalog, packManifests, printCatalog, syncMedia, widgetPacks } from '../scripts/media-assets.mjs'
import { builtinGroups } from '../src/server/builtin-groups.js'
import { createAssetReader } from '../src/server/hosted-assets.js'
import { MEDIA_SOURCES } from '../src/shared/prints-pack.js'

async function temp(t) {
  const dir = await mkdtemp(join(tmpdir(), 'paper-media-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

const bytes = Buffer.from('verified')
const sha256 = createHash('sha256').update(bytes).digest('hex')
const file = 'letter-cover-' + sha256.slice(0, 16) + '.webp'
const meta = { file, bytes: bytes.length, sha256 }

test('新包名和组件由同名目录和清单确定，忽略未登记的目录并拒绝重复或越界的组件 ID', async t => {
  const dir = await temp(t)
  const shared = join(dir, 'src/shared')
  await mkdir(shared, { recursive: true })
  const item = { id: 'envelope', name: '信封', fieldNames: ['寄件人'] }
  for (const id of ['harry-potter', 'modern-urban', 'letters', 'preview']) {
    await mkdir(join(dir, 'assets', id), { recursive: true })
    if (id !== 'preview') await writeFile(join(shared, id + '.json'), JSON.stringify([item]))
  }
  const manifest = join(shared, 'letters.json')
  const packs = await widgetPacks(dir)
  assert.deepEqual(packs.map(pack => pack.id), ['harry-potter', 'modern-urban', 'letters'])
  assert.equal(packs.at(-1).name, 'letters')
  await writeFile(manifest, JSON.stringify({ name: '书信', desc: '手写信', items: [item] }))
  assert.deepEqual((await widgetPacks(dir)).at(-1), { id: 'letters', name: '书信', desc: '手写信', items: [item] })
  await writeFile(manifest, JSON.stringify([item, item]))
  await assert.rejects(widgetPacks(dir), /重复的内置组件/)
  await writeFile(manifest, JSON.stringify([{ ...item, id: '../escape' }]))
  await assert.rejects(widgetPacks(dir), /Invalid short ID/)
})

test('新增小组件不能和同一主题包的基础组件或排版组件共用 ID', async () => {
  for (const [id, itemId] of [['modern-urban', 'phone'], ['harry-potter', 'tarot'], ['harry-potter', 'winged-book']]) {
    const packs = await widgetPacks()
    packs.find(pack => pack.id === id).items.push({ id: itemId, name: '测试', fieldNames: ['正文'] })
    await assert.rejects(mediaCatalog(packs), { message: '主题包内组件 ID 重复：' + id + '/' + itemId })
  }
})

test('按构建清单读取，损坏内容回退到第二源，合并并发请求且离线可用', async t => {
  const cacheDir = await temp(t)
  const name = 'modern-urban/prop.txt'
  const remote = 'packs/modern-urban/prop-' + sha256.slice(0, 16) + '.txt'
  const catalog = { [name]: { ...meta, file: remote } }
  const calls = []
  const corrupt = Buffer.from('modified')
  const options = {
    catalog, cacheDir, readBundled: async () => corrupt,
    fetchImpl: async (url, options) => {
      calls.push(url)
      assert.equal(options.credentials, 'omit')
      return new Response(calls.length === 1 ? corrupt : bytes)
    }
  }
  const load = createAssetReader(options)
  assert.equal(await load('../outside.txt'), null)
  assert.equal(await load('constructor'), null)
  assert.deepEqual(await Promise.all([load(name), load(name)]), [bytes, bytes])
  assert.deepEqual(calls, MEDIA_SOURCES.map(base => base + '/' + remote))
  const offline = createAssetReader({ ...options, fetchImpl: () => { throw new Error('offline') } })
  assert.deepEqual(await offline(name), bytes)
  await writeFile(join(cacheDir, sha256), corrupt)
  await assert.rejects(offline(name), /offline/)
  const invalid = createAssetReader({ ...options, fetchImpl: async () => new Response(corrupt) })
  await assert.rejects(invalid(name), /SHA-256/)
  assert.deepEqual(await load(name), bytes)
  assert.deepEqual(await readFile(join(cacheDir, sha256)), bytes)
  assert.deepEqual(await readdir(cacheDir), [sha256])
})

test('各包通过模板引用共用底图，完整覆盖预制图清单，未归属的图层中止发布', async () => {
  const { groups } = builtinGroups(await widgetPacks())
  const { manifest, layers } = await printCatalog()
  const packs = packManifests(groups, {}, manifest)
  const files = new Set()
  for (const [id, entry] of Object.entries(manifest.entries)) {
    const owners = [...packs.values()].filter(pack => Object.hasOwn(pack.prints, id))
    assert.equal(owners.length, 1, id)
    const pack = owners[0]
    const expected = entry.template === 'tarot' ? 'harry-potter'
      : ['phone', 'vitals', 'receipt'].includes(entry.template) ? 'modern-urban' : 'harbor'
    assert.equal(pack.pack, expected, id)
    assert.deepEqual(pack.prints[id], entry)
    for (const layer of Object.values(entry.layers)) files.add(layer.file)
  }
  assert.deepEqual(files, new Set(layers.keys()))
  assert.throws(() => packManifests(groups, {}, { entries: { unknown: { template: 'unknown' } } }), /预制图未归入/)
})

test('分包同步保留旧文件，拒绝错误分支和损坏底图，重复发布无变化', async t => {
  const dir = await temp(t)
  const target = join(dir, 'target')
  const prints = join(dir, 'src')
  const out = join(target, 'paper-theater')
  const git = (...args) => execFileSync('git', ['-C', target, ...args], { encoding: 'utf8' }).trim()
  const commit = () => {
    git('add', '--', 'paper-theater')
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'media')
  }
  await mkdir(prints)
  await mkdir(join(out, 'prints'), { recursive: true })
  await writeFile(join(prints, 'manifest.json'), JSON.stringify({ entries: { letter: { template: 'letter', layers: { cover: meta } } } }))
  await writeFile(join(prints, file), bytes)
  await writeFile(join(out, 'prints/manifest.json'), 'old manifest')
  await writeFile(join(out, 'prints/older.webp'), 'old content')
  await writeFile(join(target, 'unrelated'), 'other project')
  git('init', '--quiet', '--initial-branch=main')
  git('add', '--', 'unrelated')
  commit()
  await assert.rejects(syncMedia(target, prints), /media-assets/)
  git('branch', '-m', 'media-assets')
  const result = await syncMedia(target, prints)
  const { groups } = builtinGroups(await widgetPacks())
  assert.deepEqual(result.packs, groups.map(group => group.id))
  const catalog = await mediaCatalog()
  const faces = Object.keys(catalog).filter(key => key.startsWith('art-tarot-'))
  assert.equal(faces.length, 78)
  for (const key of [...faces, 'tarot-sources.txt', 'art-star.webp']) {
    assert.ok(catalog[key].file.startsWith('packs/harry-potter/'), key)
  }
  for (const name of ['dial', 'diary', 'map', 'scroll', 'seal', 'watch']) {
    assert.ok(catalog['art-' + name + '.webp'].file.startsWith('packs/harbor/'), name)
  }
  assert.equal((await readdir(join(out, 'packs'))).includes('paper'), false)
  for (const group of groups) {
    const pack = group.id
    const index = JSON.parse(await readFile(join(out, 'packs', pack, 'manifest.json')))
    assert.equal(index.pack, pack)
    assert.equal(index.name, group.name)
    assert.deepEqual(index.components, group.items.map(({ key, name, template }) => ({ key, name, template })))
    assert.deepEqual(index.styles, group.styles || [])
    assert.deepEqual(Object.keys(index.prints), pack === 'harbor' ? ['letter'] : [])
    for (const [key, item] of Object.entries(index.entries)) {
      assert.deepEqual(catalog[key], item)
      assert.ok(item.file.startsWith('packs/' + pack + '/'))
      assert.ok(item.file.includes(item.sha256.slice(0, 16)))
      assert.deepEqual(await readFile(join(out, item.file)), await readFile(new URL('../assets/' + key, import.meta.url)))
      delete catalog[key]
    }
  }
  assert.deepEqual(catalog, {})
  assert.deepEqual(await readFile(join(out, 'prints', file)), bytes)
  assert.equal(await readFile(join(out, 'prints/manifest.json'), 'utf8'), 'old manifest')
  assert.equal(await readFile(join(out, 'prints/older.webp'), 'utf8'), 'old content')
  assert.equal(await readFile(join(target, 'unrelated'), 'utf8'), 'other project')
  await assert.rejects(syncMedia(target, prints), /未提交/)
  commit()
  // 模拟从四个包升级。旧路径和清单仍供旧插件使用，新清单也要列出没有独立文件的组件。
  const legacy = join(out, 'packs/paper')
  await mkdir(legacy)
  await writeFile(join(legacy, 'manifest.json'), 'old paper manifest')
  await writeFile(join(legacy, 'tarot.webp'), 'old tarot')
  const urbanFile = join(out, 'packs/modern-urban/manifest.json')
  const urban = JSON.parse(await readFile(urbanFile))
  await writeFile(urbanFile, JSON.stringify({ version: 1, pack: urban.pack, entries: urban.entries }))
  commit()
  assert.equal((await syncMedia(target, prints)).changed, 1)
  assert.equal(git('diff', '--name-only'), 'paper-theater/packs/modern-urban/manifest.json')
  assert.deepEqual(JSON.parse(await readFile(urbanFile)), urban)
  assert.ok(urban.components.some(item => item.key === 'paper/phone'))
  assert.equal(await readFile(join(legacy, 'tarot.webp'), 'utf8'), 'old tarot')
  assert.equal(await readFile(join(legacy, 'manifest.json'), 'utf8'), 'old paper manifest')
  commit()
  assert.equal((await syncMedia(target, prints)).changed, 0)
  assert.equal(git('status', '--porcelain'), '')
  await writeFile(join(out, 'prints', file), 'modified')
  commit()
  await assert.rejects(syncMedia(target, prints), /SHA-256/)
  assert.equal(git('status', '--porcelain'), '')
})
