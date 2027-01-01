import { magicProps } from './magic/index.js'
import { createFrames } from './original/frames.js'
import { buildWidgetProps } from './widget-props.js'
import { watchWidgetRange } from './widget-range.js'
import { mountWidgetSandbox } from './widget-sandbox.js'

// 同一个 widget 协议承载内置道具与工坊作品。只允许静态注册的内置模块在宿主执行。
function nativeRenderer({ block, demoMode, inlineHtml }) {
  const item = block?.item
  if (demoMode || inlineHtml !== undefined || item?.studio || item?.group !== 'harry-potter') return
  const key = 'harry-potter/' + item.id
  if (item.key === key && item.widgetId === key) return magicProps.get(item.id)
}

function mountNative(container, initial, render) {
  const root = document.createElement('div')
  container.replaceChildren(root)
  let opts = initial
  let stopWatching, instance, frames
  let generation = 0
  let state
  let height = 280

  function release() {
    generation++
    if (instance) height = root.offsetHeight || height
    try { instance?.dispose?.() } finally {
      instance = null
      frames?.dispose()
      frames = null
      root.replaceChildren()
      root.style.minHeight = height + 'px'
    }
  }

  function props() {
    const version = generation
    const data = buildWidgetProps(opts)
    data.onEvent = (event, meta = {}) => opts.onEvent?.(event, {
      widgetId: opts.block?.item?.widgetId || '',
      widgetVersion: opts.block?.item?.widgetVersion || 0,
      instanceId: opts.instanceId || '',
      nodeId: opts.nodeId || '',
      ...meta
    })
    if (!opts.progress?.get && state !== undefined) data.state = JSON.parse(state)
    return {
      ...data, frames,
      onStateChange(value) {
        if (version !== generation) return
        const serialized = JSON.stringify(value ?? {})
        if (!opts.progress?.get) state = serialized
        opts.progress?.set?.(serialized)
        opts.onDebugState?.(value)
      }
    }
  }

  function show() {
    try {
      if (instance) {
        instance.update?.(props())
        return
      }
      const host = document.createElement('div')
      const shadow = host.attachShadow({ mode: 'open' })
      const surface = document.createElement('div')
      surface.id = 'pt-host-root'
      surface.style.cssText = 'all:initial;display:block;width:100%;overflow:hidden;min-height:120px'
      shadow.append(surface)
      root.replaceChildren(host)
      frames = createFrames(host)
      instance = render(surface, props())
      root.style.minHeight = ''
    } catch (error) {
      release()
      root.style.minHeight = ''
      root.textContent = opts.block.fallback || opts.block.item.name
      console.error('纸上剧场道具渲染失败', opts.block.item.key, error)
    }
  }

  function draw() {
    if (opts.plain) {
      root.className = 'pt-plain'
      delete root.dataset.paperTemplate
      delete root.dataset.paperNative
      root.style.minHeight = ''
      root.textContent = opts.block.fallback || ''
    } else {
      root.className = 'pt-unit pt-widget pt-block'
      root.dataset.paperTemplate = 'widget'
      root.dataset.paperNative = opts.block.item.id
      root.style.minHeight = height + 'px'
      stopWatching = watchWidgetRange(root, show, release)
    }
  }
  draw()
  return {
    root,
    update(next) {
      const previous = opts
      opts = next
      if (!!previous.plain !== !!opts.plain) {
        stopWatching?.()
        stopWatching = null
        release()
        draw()
      } else if (opts.plain) root.textContent = opts.block.fallback || ''
      else if (instance) show()
    },
    dispose() {
      stopWatching?.()
      release()
      root.remove()
    }
  }
}

export function mountWidget(container, initial) {
  let opts = initial
  let render = nativeRenderer(opts)
  const mount = () => render ? mountNative(container, opts, render) : mountWidgetSandbox(container, opts)
  let handle = mount()
  return {
    get root() { return handle?.root },
    update(next) {
      if (!handle) return
      opts = { ...opts, ...next }
      const nextRender = nativeRenderer(opts)
      if (nextRender === render) return handle.update(opts)
      handle.dispose()
      render = nextRender
      handle = mount()
    },
    dispose() {
      handle?.dispose()
      handle = null
    }
  }
}
