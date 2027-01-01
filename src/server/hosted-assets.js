import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fetchVerifiedMedia, MEDIA_SOURCES } from '../shared/prints-pack.js'

// 只信任随插件构建的清单，尤其是包含可执行脚本的沙盒组件。远端清单不参与运行时选择。
function valid(data, item) {
  return data?.length === item.bytes && createHash('sha256').update(data).digest('hex') === item.sha256
}

export function createAssetReader({ catalog, readBundled, cacheDir, fetchImpl = globalThis.fetch }) {
  const pending = new Map()
  const waiting = []
  let active = 0

  // 同一页可同时挂载多个组件，每个组件可能引用多张图版。磁盘命中不占网络名额。
  async function download(item) {
    if (active < 4) active++
    else await new Promise(resolve => waiting.push(resolve))
    try {
      return await fetchVerifiedMedia(item, MEDIA_SOURCES, fetchImpl)
    } finally {
      if (waiting.length) waiting.shift()()
      else active--
    }
  }

  async function load(name, item) {
    const local = await readBundled(name)
    if (valid(local, item)) return local
    const dest = path.join(cacheDir, item.sha256)
    const cached = await readFile(dest).catch(() => null)
    if (valid(cached, item)) return cached
    const bytes = await download(item)
    const tmp = dest + '.tmp-' + randomUUID()
    try {
      await mkdir(cacheDir, { recursive: true })
      await writeFile(tmp, bytes, { flag: 'wx' })
      await rename(tmp, dest)
    } catch {
      // 只读安装也能直接使用本次校验通过的内容。
      await rm(tmp, { force: true }).catch(() => {})
    }
    return bytes
  }
  return async function readAsset(name) {
    if (typeof name !== 'string' || !Object.hasOwn(catalog, name)) return null
    if (!pending.has(name)) {
      const task = load(name, catalog[name]).finally(() => pending.delete(name))
      pending.set(name, task)
    }
    return pending.get(name)
  }
}
