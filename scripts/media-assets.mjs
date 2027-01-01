// 构建与发布共用一份文件清单。路径相对主仓库 media-assets 分支的 paper-theater/。
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstat, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { validateShortId } from '../src/shared/id.js'
import { BASIC_PACKS } from '../src/shared/builtin-packs.js'
import { builtinGroups } from '../src/server/builtin-groups.js'
import { tarotDeck } from '../src/shared/tarot.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const assets = path.join(root, 'assets')
const prints = path.join(root, 'src/shared/prints')
const generated = path.join(root, 'output/prints')
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const json = async file => JSON.parse(await readFile(file, 'utf8'))
const serialize = obj => Buffer.from(JSON.stringify(obj, null, 2) + '\n')
const info = file => lstat(file).catch(err => {
  if (err.code === 'ENOENT') return null
  throw err
})

// 同一份组件定义决定上传的文件、插件目录及运行时可读取的组件，避免三处各自维护包名。
export async function widgetPacks(project = root) {
  const ids = new Set(['harry-potter', 'modern-urban'])
  const shared = path.join(project, 'src/shared')
  const dirs = await readdir(path.join(project, 'assets'), { withFileTypes: true })
  for (const id of dirs.filter(dir => dir.isDirectory()).map(dir => dir.name).sort()) {
    if (id === 'prints' || !/^[a-z0-9_-]+$/.test(id)) continue
    if ((await info(path.join(shared, id + '.json')))?.isFile()) ids.add(id)
  }
  const packs = []
  for (const id of ids) {
    validateShortId(id)
    if (['paper', 'harbor', 'custom', 'studio', 'pack', 'reading', 'basic'].includes(id)) throw new Error('组件包名冲突 ' + id)
    const data = await json(path.join(shared, id + '.json'))
    const items = Array.isArray(data) ? data : data.items
    if (!Array.isArray(items) || !items.length) throw new Error('组件包缺少条目 ' + id)
    const seen = new Set()
    for (const item of items) {
      validateShortId(item.id)
      if (seen.has(item.id)) throw new Error('重复的内置组件 ' + id + '/' + item.id)
      if (!item.name || !Array.isArray(item.fieldNames)) throw new Error('缺少内置组件信息 ' + id + '/' + item.id)
      seen.add(item.id)
    }
    const pack = { id, name: data.name || id, desc: data.desc || '', items }
    if (id === 'harry-potter') {
      pack.name = '哈利波特'
      pack.desc = '占卜水晶球、韦特塔罗全套 78 张牌、魔法道具、插画与霍格沃茨藏书版排版。'
    } else if (id === 'modern-urban') {
      pack.name = '现代都市'
      pack.desc = '手写便签、热敏小票、手机聊天、体征监护仪、票夹、礼盒和办公用品。'
    }
    packs.push(pack)
  }
  return packs
}

export async function mediaCatalog(packs) {
  return (await collectMedia(packs)).files
}

async function collectMedia(packs) {
  packs ??= await widgetPacks()
  const { groups, artMap } = builtinGroups(packs)
  const files = {}
  const tarot = new Set(['tarot-sources.txt', 'art-star.webp', ...tarotDeck.map(card => 'art-' + card.key + '.webp')])
  const required = [...Array.from(artMap.values(), img => img.src), ...tarot,
    ...['dial', 'diary', 'map', 'scroll', 'seal', 'watch'].map(name => 'art-' + name + '.webp')]
  for (const { id, items } of packs) {
    for (const item of items) required.push(id + '/' + item.id + '.txt')
  }
  const magic = path.join(root, 'src/client/paper/props/magic')
  for (const name of await readdir(magic)) {
    if (!name.endsWith('.js')) continue
    const source = await readFile(path.join(magic, name), 'utf8')
    for (const match of source.matchAll(/__DSH_ART_PREFIX__\s*\+\s*['"]([^'"]+)["']/g)) required.push(match[1])
  }
  // 只收录内置素材，忽略本地预览、用户导出包和临时文件。
  for (const { id } of packs) {
    const dir = path.join(assets, id)
    if (!(await info(dir))?.isDirectory()) throw new Error('缺少内置素材目录 ' + id)
    for (const file of await readdir(dir)) {
      if (/^[a-z0-9_-]+\.webp$/.test(file)) required.push(id + '/' + file)
    }
  }
  for (const rel of [...new Set(required)].sort()) {
    if (!/^(?:[a-z0-9_-]+\/)?[a-z0-9_-]+\.(txt|webp)$/.test(rel)) throw new Error('非法素材路径 ' + rel)
    const file = path.join(assets, rel)
    if (!(await info(file))?.isFile()) throw new Error('缺少内置素材或并非普通文件 ' + rel)
    const data = await readFile(file)
    if (!data.length) throw new Error('空素材 ' + rel)
    const pack = rel.includes('/') ? rel.split('/')[0] : tarot.has(rel) ? BASIC_PACKS['paper/tarot'] : 'harbor'
    const sha256 = sha(data)
    const name = path.basename(rel).replace('.', '-' + sha256.slice(0, 16) + '.')
    files[rel] = { file: 'packs/' + pack + '/' + name, bytes: data.length, sha256 }
  }
  return { files, groups }
}

function verify(bytes, meta) {
  if (bytes.length !== meta.bytes || sha(bytes) !== meta.sha256) throw new Error('字节数或 SHA-256 不匹配 ' + meta.file)
}

export async function printCatalog(dir = prints) {
  const manifest = JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8'))
  const layers = new Map()
  for (const entry of Object.values(manifest.entries)) {
    for (const layer of Object.values(entry.layers)) {
      const { file, bytes, sha256 } = layer
      if (!/^[a-z]+-[a-zA-Z0-9]+-[a-f0-9]{16}\.webp$/.test(file) || !Number.isSafeInteger(bytes) || bytes < 1 ||
          !/^[a-f0-9]{64}$/.test(sha256) || !file.endsWith('-' + sha256.slice(0, 16) + '.webp')) {
        throw new Error('无效预制图记录 ' + file)
      }
      const prior = layers.get(file)
      if (prior && (prior.bytes !== bytes || prior.sha256 !== sha256)) throw new Error('预制图记录冲突 ' + file)
      layers.set(file, layer)
    }
  }
  if (!layers.size) throw new Error('预制图清单为空')
  for (const layer of layers.values()) {
    const src = path.join(dir, layer.file)
    const stat = await info(src)
    if (stat && !stat.isFile()) throw new Error('预制图必须为普通文件 ' + layer.file)
    if (stat) verify(await readFile(src), layer)
  }
  return { manifest, layers }
}

// 依照组件模板把底图列入对应包，图层沿用共用的 prints/ 目录和原链接。
export function packManifests(groups, files, manifest) {
  const packs = new Map(groups.map(group => [group.id, {
    version: 1, pack: group.id, name: group.name,
    components: group.items.map(({ key, name, template }) => ({ key, name, template })),
    styles: group.styles || [], entries: {}, prints: {}
  }]))
  for (const [rel, meta] of Object.entries(files)) {
    const pack = meta.file.split('/')[1]
    if (!packs.has(pack)) throw new Error('素材未归入内置组件包 ' + rel)
    packs.get(pack).entries[rel] = meta
  }
  for (const [id, entry] of Object.entries(manifest.entries)) {
    const owners = groups.filter(group => group.items.some(item => item.template === entry.template))
    if (!owners.length) throw new Error('预制图未归入内置组件包 ' + id)
    for (const group of owners) packs.get(group.id).prints[id] = entry
  }
  return packs
}

// 先校验所有输入，再更新清单。保留旧版插件引用的文件及分支上其他项目的目录。
export async function syncMedia(checkout, printDir = prints) {
  const git = (...args) => execFileSync('git', args, { cwd: checkout, encoding: 'utf8' }).trim()
  if (git('rev-parse', '--show-prefix') || git('branch', '--show-current') !== 'media-assets') {
    throw new Error('目标必须是独立的 media-assets 分支工作区根目录')
  }
  if (git('status', '--porcelain')) throw new Error('目标工作区有未提交的修改')
  const { files, groups } = await collectMedia()
  const { manifest, layers } = await printCatalog(printDir)
  const packs = packManifests(groups, files, manifest)
  const out = path.join(checkout, 'paper-theater')
  const writes = new Map()
  const dirs = new Set([out, path.join(out, 'prints'), path.join(out, 'packs')])
  for (const pack of packs.keys()) dirs.add(path.join(out, 'packs', pack))
  for (const dir of dirs) {
    const stat = await info(dir)
    if (stat && !stat.isDirectory()) throw new Error('非法素材目录 ' + dir)
  }
  async function plan(rel, source, meta) {
    const dest = path.join(out, rel)
    const stat = await info(dest)
    if (stat && !stat.isFile()) throw new Error('非法素材文件 ' + rel)
    if (stat && meta) {
      verify(await readFile(dest), meta)
      return
    }
    if (!Buffer.isBuffer(source) && !(await info(source))?.isFile()) {
      throw new Error('缺少与清单匹配的素材 ' + rel + '，请检查制版环境或提供对应的原文件')
    }
    const bytes = Buffer.isBuffer(source) ? source : await readFile(source)
    if (meta) verify(bytes, meta)
    if (!stat || !(await readFile(dest)).equals(bytes)) writes.set(dest, bytes)
  }
  for (const [rel, meta] of Object.entries(files)) await plan(meta.file, path.join(assets, rel), meta)
  for (const layer of layers.values()) {
    const original = path.join(printDir, layer.file)
    const source = await info(original) ? original : path.join(generated, layer.file)
    await plan('prints/' + layer.file, source, layer)
  }
  for (const [pack, index] of packs) {
    await plan('packs/' + pack + '/manifest.json', serialize(index))
  }
  // 主程序保留的 manifest.json 可能还包含独立插件未使用的旧图层。
  await plan('prints/plugin-manifest.json', serialize(manifest))
  for (const [dest, bytes] of writes) {
    await mkdir(path.dirname(dest), { recursive: true })
    await writeFile(dest, bytes)
  }
  return { packs: [...packs.keys()], assets: Object.keys(files).length, prints: layers.size, changed: writes.size }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [target, option] = process.argv.slice(2)
  if (!target || (option && option !== '--needs-prints')) throw new Error('用法 npm run media:sync -- <media-assets 工作区>')
  if (option) {
    const { layers } = await printCatalog()
    const missing = []
    for (const file of layers.keys()) {
      if (!await info(path.join(target, 'paper-theater/prints', file)) && !await info(path.join(prints, file))) missing.push(file)
    }
    console.log(missing.length > 0)
  } else {
    console.log(await syncMedia(path.resolve(target)))
  }
}
