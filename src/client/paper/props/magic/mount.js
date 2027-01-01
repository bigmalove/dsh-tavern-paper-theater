import { isHostedImage, imageSource } from '../../hosted-images.js'

// 静态模块只在进入可见范围后读取本组件声明的图版。等待期间保留最后一次更新。
export function defineMagic({ css, templates, art, images: sources }, setup) {
  return function mount(root, props) {
    if (!sources?.some(isHostedImage)) return render(root, props, sources)
    let disposed = false, instance
    async function start() {
      root.textContent = '正在读取道具…'
      try {
        const images = await Promise.all(sources.map(imageSource))
        if (disposed) return
        root.replaceChildren()
        instance = render(root, props, images)
      } catch {
        if (disposed) return
        const retry = document.createElement('button')
        retry.type = 'button'
        retry.textContent = '重试'
        retry.onclick = start
        root.replaceChildren('图版不可用。', ...(props.fields || []).map(String), retry)
      }
    }
    void start()
    return {
      update(next) {
        props = { ...props, ...next }
        instance?.update(next)
      },
      dispose() {
        disposed = true
        instance?.dispose()
      }
    }
  }

  function render(root, props, images) {
    const isBundledImage = value => images?.includes(value) === true
    // 一些图版声明在 CSS 背景或 JSON 图层表里，仍只替换静态声明过的路径。
    function resolveImages(value) {
      if (images === sources) return value
      return sources.reduce((text, src, i) => text.replaceAll(src, images[i]), value)
    }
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
      if (art && Object.hasOwn(art, id)) {
        return { textContent: resolveImages(art[id]) }
      }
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
        style.textContent = resolveImages(css)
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
