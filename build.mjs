#!/usr/bin/env node
// 构建、校验、本地安装与打包独立纸上剧场插件 dsh-tavern-paper-theater。
import { createHash } from 'node:crypto'
import { copyFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import vm from 'node:vm'
import { writeZip } from './src/shared/zip.js'

const PLUGIN_ID = 'dsh-tavern-paper-theater'
const PLUGIN_ROOT = path.dirname(fileURLToPath(import.meta.url))
const TOKENS_CSS_FILE = path.join(PLUGIN_ROOT, 'src/styles/tokens.css')
const PAPER_CSS_FILE = path.join(PLUGIN_ROOT, 'src/styles/paper.css')
const LAYOUT_CSS_FILE = path.join(PLUGIN_ROOT, 'src/styles/folio.css')
const PRINTS_DIR = path.join(PLUGIN_ROOT, 'src/shared/prints')

const OUT_ASSETS_DIR = path.join(PLUGIN_ROOT, 'assets')
const OUT_SKILL_FILE = path.join(PLUGIN_ROOT, 'skills/paper-widget/SKILL.md')
const OUT_SERVER_FILE = path.join(PLUGIN_ROOT, 'lib/index.js')
const OUT_CLIENT_FILE = path.join(PLUGIN_ROOT, 'client.js')
const DEFAULT_ZIP_PATH = path.join(PLUGIN_ROOT, 'output/dsh-tavern-paper-theater.zip')
const DEFAULT_INSTALL_DIR = path.join(
  process.env.DSH_TAVERN_CLI_HOME || process.env.DSH_HOME || path.join(os.homedir(), '.dsh-tavern'),
  'profile-data/tavern/data/plugins',
  PLUGIN_ID
)

const PRINT_FILE_RE = /^[a-z]+-[a-zA-Z0-9]+-[a-f0-9]{16}\.webp$/
const SHA256_RE = /^[a-f0-9]{64}$/
const requireFromHere = createRequire(import.meta.url)

function loadEsbuild() {
  const candidates = [
    () => requireFromHere('esbuild'),
    () => createRequire(path.resolve(PLUGIN_ROOT, '../dsh-tavern/package.json'))('esbuild')
  ]
  for (const load of candidates) {
    try { return load() } catch {}
  }
  throw new Error('找不到 esbuild，请在本目录运行 pnpm install 或 npm install -D esbuild')
}

async function loadPrintsManifest() {
  const manifestPath = path.join(PRINTS_DIR, 'manifest.json')
  const raw = await readFile(manifestPath, 'utf8').catch(() => '')
  if (!raw) return null
  const manifest = JSON.parse(raw)
  const checked = new Set()
  for (const entry of Object.values(manifest.entries || {})) {
    for (const layer of Object.values(entry.layers || {})) {
      if (!layer?.file || checked.has(layer.file)) continue
      if (!PRINT_FILE_RE.test(layer.file)) throw new Error(`纸上剧场预制图文件名非法：${layer.file}`)
      if (!Number.isInteger(layer.bytes) || layer.bytes <= 0) throw new Error(`纸上剧场预制图缺少有效字节数：${layer.file}`)
      if (typeof layer.sha256 !== 'string' || !SHA256_RE.test(layer.sha256)) throw new Error(`纸上剧场预制图缺少有效 SHA-256：${layer.file}`)
      const filePath = path.join(PRINTS_DIR, layer.file)
      const info = await stat(filePath).catch(() => null)
      if (info) {
        if (info.size !== layer.bytes) throw new Error(`纸上剧场预制图字节数不匹配：${layer.file}`)
        const sha = createHash('sha256').update(await readFile(filePath)).digest('hex')
        if (sha !== layer.sha256) throw new Error(`纸上剧场预制图 SHA-256 不匹配：${layer.file}`)
      }
      checked.add(layer.file)
    }
  }
  return manifest
}

async function writeIfChanged(targetPath, nextBytes, { check = false, label = targetPath } = {}) {
  const buf = Buffer.isBuffer(nextBytes) ? nextBytes : Buffer.from(nextBytes, 'utf8')
  const current = await readFile(targetPath).catch(err => {
    if (err.code === 'ENOENT') return null
    throw err
  })
  if (current && current.equals(buf)) return false
  if (check) throw new Error(`${label} 已过期，请运行 node build.mjs`)
  await mkdir(path.dirname(targetPath), { recursive: true })
  const tmp = `${targetPath}.tmp-${process.pid}`
  try {
    await writeFile(tmp, buf)
    await rename(tmp, targetPath)
  } finally {
    await rm(tmp, { force: true })
  }
  return true
}

async function syncAssets({ check = false } = {}) {
  const names = (await readdir(OUT_ASSETS_DIR))
    .filter(name => name.endsWith('.webp'))
    .sort()
  if (!names.length) throw new Error('assets/ 目录下缺少纸上剧场基础 WebP 素材')
  const printsOutDir = path.join(OUT_ASSETS_DIR, 'prints')
  // 预制 WebP 托管于 media-assets 分支按需下载，不打入插件安装包。
  if (!check) await rm(printsOutDir, { recursive: true, force: true }).catch(() => {})
  return { count: names.length, changed: 0 }
}

async function syncSkill({ check = false } = {}) {
  const raw = (await readFile(OUT_SKILL_FILE, 'utf8')).replace(/\r\n?/g, '\n')
  if (!/^name:\s*paper-widget\s*$/m.test(raw)) {
    throw new Error('skills/paper-widget/SKILL.md 缺少 name: paper-widget')
  }
  if (raw.includes('tavern_paper_widget')) {
    if (check) throw new Error('skills/paper-widget/SKILL.md 仍引用旧工具名 tavern_paper_widget')
    const fixed = raw.replaceAll('tavern_paper_widget', 'paper_theater_widget')
    const changed = await writeIfChanged(OUT_SKILL_FILE, fixed, { check, label: 'skills/paper-widget/SKILL.md' })
    return { changed }
  }
  return { changed: false }
}

async function buildServer({ check = false } = {}) {
  const esbuild = loadEsbuild()
  const result = await esbuild.build({
    absWorkingDir: PLUGIN_ROOT,
    entryPoints: [path.join(PLUGIN_ROOT, 'src/server/index.js')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    external: ['node:*'],
    write: false,
    logLevel: 'silent'
  })
  const code = '// Generated by build.mjs; edit src/server/* and rebuild.\n'
    + result.outputFiles[0].text.replace(/\r\n?/g, '\n').trimEnd() + '\n'

  const badImports = []
  for (const m of code.matchAll(/(?:^|\n)\s*import\s+(?:[^'"]*from\s+)?['"]([^'"]+)['"]/g)) {
    const spec = m[1]
    if (!spec.startsWith('node:')) badImports.push(spec)
  }
  if (badImports.length) throw new Error(`服务端产物存在外部依赖引用：${badImports.join(', ')}`)

  const changed = await writeIfChanged(OUT_SERVER_FILE, code, { check, label: 'lib/index.js' })
  return { changed, bytes: Buffer.byteLength(code, 'utf8') }
}

async function buildClient({ check = false } = {}) {
  const esbuild = loadEsbuild()
  const tokensCss = (await readFile(TOKENS_CSS_FILE, 'utf8')).replace(/\r\n?/g, '\n').trim()
  const paperCss = tokensCss + '\n' + (await readFile(PAPER_CSS_FILE, 'utf8')).replace(/\r\n?/g, '\n')
  const layoutCss = await readFile(LAYOUT_CSS_FILE, 'utf8')
  const prints = await loadPrintsManifest()

  const hostExternalsPlugin = {
    name: 'dsh-host-externals',
    setup(build) {
      build.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'host-req' }))
      build.onResolve({ filter: /^react-dom$/ }, () => ({ path: 'react-dom', namespace: 'host-req' }))
      build.onLoad({ filter: /.*/, namespace: 'host-req' }, args => {
        if (args.path === 'react') {
          return {
            contents: 'const R = __hostRequire("react"); export default R; export const { createElement, Fragment, useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback, useReducer, useSyncExternalStore, Children } = R;',
            loader: 'js'
          }
        }
        return {
          contents: 'let RD = null; try { RD = __hostRequire("react-dom"); } catch {} export default RD; export const createPortal = RD && RD.createPortal; export const createRoot = RD && RD.createRoot;',
          loader: 'js'
        }
      })
    }
  }

  const assetPrefix = `/api/dsh-tavern/plugin-assets/${PLUGIN_ID}/`
  const result = await esbuild.build({
    absWorkingDir: PLUGIN_ROOT,
    entryPoints: [path.join(PLUGIN_ROOT, 'src/client/entry.js')],
    bundle: true,
    platform: 'browser',
    loader: { '.svg': 'text' },
    format: 'iife',
    globalName: '__PaperTheaterPluginExports',
    target: 'es2022',
    minifyWhitespace: true,
    minifySyntax: true,
    minifyIdentifiers: false,
    legalComments: 'none',
    charset: 'utf8',
    define: {
      __DSH_PAPER_PRINTS__: JSON.stringify(prints),
      __DSH_ART_PREFIX__: JSON.stringify(assetPrefix),
      __DSH_PRINT_PREFIX__: JSON.stringify(assetPrefix + 'prints/'),
      __PAPER_THEATER_CSS__: JSON.stringify(paperCss + '\n' + layoutCss)
    },
    plugins: [hostExternalsPlugin],
    write: false,
    logLevel: 'silent'
  })

  const bundleText = result.outputFiles[0].text
    .replaceAll('tavern_paper_widget', 'paper_theater_widget')
    .replace(/\r\n?/g, '\n').trim()
  const wrapped = '// Generated by build.mjs; edit src/client/* and rebuild.\n'
    + 'window.__ModuleLoader__.load({\n'
    + `  id: ${JSON.stringify(PLUGIN_ID)},\n`
    + "  inject: ['tavernUi'],\n"
    + '  factory: (require) => {\n'
    + '    const __hostRequire = require;\n'
    + `    ${bundleText}\n`
    + '    const _exp = typeof __PaperTheaterPluginExports === "object" && __PaperTheaterPluginExports ? __PaperTheaterPluginExports : {};\n'
    + '    return Object.assign({}, _exp.default || {}, _exp);\n'
    + '  }\n'
    + '});\n'

  new vm.Script(wrapped, { filename: `${PLUGIN_ID}/client.js` })
  if (!/\.registerPanel\s*\(/.test(wrapped)) throw new Error('client.js 契约失败：缺少 ui.registerPanel')
  if (!/\.registerTextMarker\s*\(/.test(wrapped)) throw new Error('client.js 契约失败：缺少 ui.registerTextMarker')
  if (!/paper-theater:rpc/.test(wrapped)) throw new Error('client.js 契约失败：缺少 paper-theater:rpc 调用')

  const changed = await writeIfChanged(OUT_CLIENT_FILE, wrapped, { check, label: 'client.js' })
  return { changed, bytes: Buffer.byteLength(wrapped, 'utf8') }
}

async function collectRuntimeFiles() {
  const files = []
  for (const rel of ['package.json', 'cordis.patch.yml', 'README.md', 'LICENSE', 'lib/index.js', 'client.js']) {
    const abs = path.join(PLUGIN_ROOT, rel)
    const info = await stat(abs).catch(() => null)
    if (info?.isFile()) files.push({ rel, abs })
  }
  async function walk(dir, prefix) {
    const entries = await readdir(dir, { withFileTypes: true }).catch(() => [])
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const abs = path.join(dir, entry.name)
      const rel = `${prefix}/${entry.name}`
      if (entry.isDirectory()) await walk(abs, rel)
      else if (entry.isFile()) files.push({ rel, abs })
    }
  }
  await walk(OUT_ASSETS_DIR, 'assets')
  await walk(path.join(PLUGIN_ROOT, 'skills'), 'skills')
  return files
}

export async function packZip(outPath = DEFAULT_ZIP_PATH) {
  const resolved = path.resolve(outPath)
  await mkdir(path.dirname(resolved), { recursive: true })
  const files = await collectRuntimeFiles()
  const entries = files.map(f => ({
    path: `${PLUGIN_ID}/${f.rel}`,
    file: f.abs
  }))
  const tmp = resolved + '.tmp-' + process.pid
  try {
    const res = await writeZip(tmp, entries)
    await rename(tmp, resolved)
    return { path: resolved, ...res }
  } finally {
    await rm(tmp, { force: true })
  }
}

export async function installLocal(targetDir = DEFAULT_INSTALL_DIR) {
  const resolved = path.resolve(targetDir)
  const existing = await readdir(resolved).catch(error => {
    if (error.code === 'ENOENT') return []
    throw error
  })
  if (existing.length) {
    const manifest = await readFile(path.join(resolved, 'package.json'), 'utf8').catch(() => '{}')
    if (JSON.parse(manifest).name !== PLUGIN_ID || resolved === PLUGIN_ROOT) {
      throw new Error('请选择空目录或已安装的纸上剧场插件目录')
    }
  }
  const files = await collectRuntimeFiles()
  for (const f of files) {
    const dest = path.join(resolved, f.rel)
    await mkdir(path.dirname(dest), { recursive: true })
    await copyFile(f.abs, dest)
  }
  return { path: resolved, count: files.length }
}

export async function buildAll({ check = false } = {}) {
  const assets = await syncAssets({ check })
  const skill = await syncSkill({ check })
  const server = await buildServer({ check })
  const client = await buildClient({ check })
  return { assets, skill, server, client }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2)
  const check = args.includes('--check')
  const zipIdx = args.indexOf('--zip')
  const installIdx = args.indexOf('--install')

  const res = await buildAll({ check })
  if (check) {
    console.log(`[check] ${PLUGIN_ID} 所有产物均为最新（assets=${res.assets.count}, server=${res.server.bytes}B, client=${res.client.bytes}B）`)
  } else {
    console.log(`[build] ${PLUGIN_ID} 构建完成：assets=${res.assets.count} server=${res.server.bytes}B client=${res.client.bytes}B`)
  }

  if (zipIdx >= 0) {
    const customOut = args[zipIdx + 1] && !args[zipIdx + 1].startsWith('--') ? args[zipIdx + 1] : DEFAULT_ZIP_PATH
    const zip = await packZip(customOut)
    console.log(`[zip] 已生成插件安装包：${zip.path}（${zip.entries} 个文件，${zip.size} 字节）`)
  }

  if (installIdx >= 0) {
    const customDir = args[installIdx + 1] && !args[installIdx + 1].startsWith('--') ? args[installIdx + 1] : DEFAULT_INSTALL_DIR
    const inst = await installLocal(customDir)
    console.log(`[install] 已同步到本机插件目录：${inst.path}（${inst.count} 个文件）`)
  }
}
