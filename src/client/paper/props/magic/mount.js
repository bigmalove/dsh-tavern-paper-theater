// 静态模块只在挂载时初始化。图版和模板按实例隔离，查找不触碰宿主的同名节点。
export function defineMagic({ css, templates, art, images }, setup) {
  // 只信任当前道具在构建时声明的图片，不能按 URL 前缀放行用户贴图。
  const isBundledImage = value => images?.includes(value) === true
  return function mount(root, props) {
    const paperScope = root.getRootNode()
    const resources = new Map()
    function resource(id) {
      if (resources.has(id)) return resources.get(id)
      if (templates && Object.hasOwn(templates, id)) {
        const template = document.createElement('template')
        template.innerHTML = templates[id]
        resources.set(id, template)
        return template
      }
      if (art && Object.hasOwn(art, id)) return { textContent: art[id] }
      return null
    }
    let style, handle
    const listeners = new AbortController()
    function listen(target, type, fn, options) {
      const args = typeof options === 'boolean' ? { capture: options } : options
      target.addEventListener(type, fn, args?.signal ? args : { ...args, signal: listeners.signal })
    }
    // 让道具自行释放图版并保留当前阅读进度。重试只切换展示模式。
    let notice
    function atlasFailed() {
      if (notice || listeners.signal.aborted) return
      handle.update({ plain: true })
      notice = document.createElement('div')
      notice.setAttribute('role', 'status')
      notice.style.cssText = 'text-align:center;font:14px/1.8 system-ui;color:inherit'
      notice.textContent = '图像加载失败，已切换到文字版。'
      const retry = document.createElement('button')
      retry.type = 'button'
      retry.textContent = '重试'
      retry.style.cssText = 'background:none;color:inherit;font:inherit;border:0;text-decoration:underline;cursor:pointer;padding:6px 10px'
      retry.onclick = () => update({ plain: false })
      notice.append(retry)
      root.prepend(notice)
    }
    function update(next) {
      if (notice) {
        notice.remove()
        notice = null
        next = { plain: false, ...next }
      }
      handle.update(next)
    }
    function dispose() {
      if (listeners.signal.aborted) return
      listeners.abort()
      try { handle?.dispose() } finally {
        notice?.remove()
        style?.remove()
        resources.clear()
      }
    }
    try {
      if (css) {
        style = document.createElement('style')
        style.textContent = css
        paperScope.append(style)
      }
      const mountComponent = setup({ paperModule: {}, paperScope, resource, listen, images, isBundledImage, atlasFailed })
      handle = mountComponent(root, props)
      return { update, dispose }
    } catch (error) {
      dispose()
      throw error
    }
  }
}
