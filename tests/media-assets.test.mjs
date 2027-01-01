import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, readFile, readdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mediaCatalog, syncMedia, widgetPacks } from '../scripts/media-assets.mjs'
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
  await writeFile(join(prints, 'manifest.json'), JSON.stringify({ entries: { letter: { layers: { cover: meta } } } }))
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
  const expected = ['harbor', 'paper', ...(await widgetPacks()).map(pack => pack.id)]
  assert.deepEqual(result.packs.sort(), expected.sort())
  const catalog = await mediaCatalog()
  for (const pack of result.packs) {
    const index = JSON.parse(await readFile(join(out, 'packs', pack, 'manifest.json')))
    assert.equal(index.pack, pack)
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
  assert.equal((await syncMedia(target, prints)).changed, 0)
  assert.equal(git('status', '--porcelain'), '')
  await writeFile(join(out, 'prints', file), 'modified')
  commit()
  await assert.rejects(syncMedia(target, prints), /SHA-256/)
  assert.equal(git('status', '--porcelain'), '')
})
