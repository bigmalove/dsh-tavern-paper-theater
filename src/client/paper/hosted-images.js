// 目录里的地址只作为稳定标识。浏览器通过插件 RPC 取回服务端校验过的图像，
// 不将第三方 URL 或未校验的响应交给画布或互动组件。
let loader = null
const pending = new Map()

export function setImageLoader(fn) {
  loader = fn
  pending.clear()
}

export function isHostedImage(src) {
  return !!loader && typeof __DSH_ART_PREFIX__ === 'string' && typeof src === 'string' && src.startsWith(__DSH_ART_PREFIX__)
}

export async function imageSource(src) {
  if (!isHostedImage(src)) return src
  if (!pending.has(src)) {
    const task = loader(src.slice(__DSH_ART_PREFIX__.length)).then(data => {
      if (!data?.startsWith('data:image/webp;base64,')) throw new Error('内置图片不可用')
      return data
    }).finally(() => {
      if (pending.get(src) === task) pending.delete(src)
    })
    pending.set(src, task)
  }
  return pending.get(src)
}
