// 只复用同一会话、同一版本的请求。正文和各试读环境独立失效。
export function createWidgetLoader(request) {
  const cache = new Map()
  let chars = 0
  function clear() {
    cache.clear()
    chars = 0
  }
  function drop(key) {
    chars -= cache.get(key).size
    cache.delete(key)
  }
  function loadWidgetHtml(id, version, sessionId = '') {
    const key = JSON.stringify([sessionId, id, version || 0])
    const hit = cache.get(key)
    if (hit) {
      cache.delete(key)
      cache.set(key, hit)
      return hit.promise
    }
    const entry = { size: 0 }
    entry.promise = Promise.resolve().then(() => request(id, sessionId)).then(html => {
      // 清空或淘汰之后到达的回复不能复活旧版本。
      if (cache.get(key) === entry) {
        if (!html || html.length > 2 ** 21) drop(key)
        else {
          entry.size = html.length
          chars += entry.size
          while (chars > 2 ** 22) drop(cache.keys().next().value)
        }
      }
      return html
    }, err => {
      if (cache.get(key) === entry) drop(key)
      throw err
    })
    cache.set(key, entry)
    if (cache.size > 24) drop(cache.keys().next().value)
    return entry.promise
  }
  return { loadWidgetHtml, clear }
}
