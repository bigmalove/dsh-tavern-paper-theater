import { createWidgetLoader } from './paper/widget-loader.js'
import { setImageLoader } from './paper/hosted-images.js'
// 独立纸上剧场插件浏览器端入口（由 build.mjs 打包并外包为 __ModuleLoader__ 模块）。
import { callHost } from './transport.js'
import React from 'react'
import ReactDOM from 'react-dom'
import { createPaperWeb } from './paper/client.js'
import { hasVersion, locateMarker, registerMarker } from './paper/card-instance.js'
import { tarotAction } from './paper/tarot-action.js'
import { createChoiceBridge } from './paper/choice-action.js'
import { mountCard } from './paper/mount.js'
import { renderFolio } from './paper/folio.js'
import { setPrintLoader } from './paper/props/original/prints.js'
import { compileReading, splitReading, MARKER_PATTERN, INTERACTIVE_TEMPLATES } from '../shared/contract.js'

const PLUGIN_ID = 'dsh-tavern-paper-theater'
const PANEL_ID = 'paper-theater'
const HEADER_TOOL_ID = 'paper-theater'
const STYLE_ID = 'dsh-paper-theater-plugin-style'
const PRINTS_CACHE_NAME = 'dsh-paper-theater-prints-v1'
const ICON_PATH = 'M3 5h18v14H3z M3 6l9 7 9-7 M3 18l6-6m6 0 6 6'

const h = React.createElement
const { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } = React

const PLUGIN_SHELL_CSS = `
.pt-plugin-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-2, #f7f4ee);
  color: var(--dsw-alias-label-primary, #1f1b16);
}
.pt-plugin-chip {
  appearance: none;
  border: 1px solid var(--dsw-alias-border-l2, rgba(31, 27, 22, 0.16));
  background: transparent;
  color: inherit;
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 11px;
  line-height: 1.5;
  cursor: pointer;
}
.pt-plugin-chip:hover {
  background: rgba(31, 27, 22, 0.06);
}
.pt-plugin-panel-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
}
.pt-plugin-embedded {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
}
.pt-plugin-embedded-content {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.pt-plugin-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10020;
  background: rgba(15, 13, 11, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.pt-plugin-modal {
  width: min(760px, 100%);
  max-height: min(88vh, 900px);
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-1, #fffdf9);
  color: var(--dsw-alias-label-primary, #1f1b16);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
}
.pt-plugin-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(31, 27, 22, 0.12));
}
.pt-plugin-modal-head strong {
  font-size: 14px;
}
.pt-plugin-modal-body {
  flex: 1 1 auto;
  overflow: auto;
  padding: 12px;
}
.pt-plugin-modal-backdrop:has(> .pt-quick-preview) {
  box-sizing: border-box;
  max-height: 100dvh;
  padding: clamp(6px, 1.5vmin, 16px);
}
.pt-plugin-modal.pt-quick-preview {
  max-height: 100%;
  min-width: 0;
}
.pt-quick-preview .pt-plugin-modal-head {
  flex: none;
  gap: 6px;
  padding: 8px 12px;
}
.pt-quick-preview .pt-plugin-modal-head > div {
  flex: 1;
  min-width: 0;
  max-height: 24vh;
  overflow: auto;
  overflow-wrap: anywhere;
  font-size: 12px;
  line-height: 1.5;
}
.pt-quick-preview .pt-plugin-chip {
  flex: none;
  min-height: 30px;
  font-size: 12px;
}
.pt-quick-preview .pt-plugin-modal-body {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: clamp(6px, 1.5vmin, 12px);
  gap: 6px;
}
.pt-quick-notes {
  flex: none;
  max-height: 25vh;
  overflow: auto;
  overflow-wrap: anywhere;
  font-size: 12px;
  line-height: 1.5;
}
.pt-quick-notes:empty { display: none; }
.pt-quick-notes .pt-mgr-note { margin: 0; font-size: inherit; }
.pt-quick-stage {
  min-height: 0;
  overflow: hidden;
  overflow: clip;
}
.pt-quick-stage > .pt-mgr-preview-box {
  margin: 0;
  transform-origin: top center;
}
.pt-plugin-toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 10040;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(24, 21, 18, 0.92);
  color: #fff;
  font-size: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
  pointer-events: none;
}
`

function ensureStyleInjected() {
  if (typeof document === 'undefined') return
  const style = document.getElementById(STYLE_ID) || document.createElement('style')
  style.id = STYLE_ID
  // __PAPER_THEATER_CSS__ 由 build.mjs 替换为 paper.css 内容
  const baseCss = typeof __PAPER_THEATER_CSS__ === 'string' ? __PAPER_THEATER_CSS__ : ''
  const css = baseCss + '\n' + PLUGIN_SHELL_CSS
  if (style.textContent !== css) style.textContent = css
  if (!style.isConnected) (document.head || document.documentElement).appendChild(style)
}

function showToast(message) {
  if (typeof document === 'undefined' || !document.body) return
  const node = document.createElement('div')
  node.className = 'pt-plugin-toast'
  node.textContent = String(message || '')
  document.body.appendChild(node)
  setTimeout(() => { try { node.remove() } catch {} }, 3200)
}

function copyToClipboard(text) {
  const value = String(text || '')
  if (!value) return Promise.resolve(false)
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(value).then(() => true, () => false)
  }
  return Promise.resolve(false)
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result || '')
      const idx = text.indexOf(',')
      resolve(idx >= 0 ? text.slice(idx + 1) : text)
    }
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsDataURL(file)
  })
}

function base64ToBlob(base64, mime = 'application/octet-stream') {
  const bin = atob(String(base64 || ''))
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

const scriptPromises = new Map()
function loadScriptSafe(url) {
  if (!url || typeof document === 'undefined') return Promise.resolve(null)
  if (scriptPromises.has(url)) return scriptPromises.get(url)
  const promise = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = url
    s.async = true
    s.onload = () => resolve(true)
    s.onerror = () => {
      scriptPromises.delete(url)
      reject(new Error('脚本加载失败：' + url))
    }
    ;(document.head || document.documentElement).appendChild(s)
  })
  scriptPromises.set(url, promise)
  return promise
}

function loadPixiSafe() {
  if (typeof window !== 'undefined' && window.PIXI) return Promise.resolve(window.PIXI)
  return loadScriptSafe('/api/dsh-tavern/vendor/runtime-assets/pixi/pixi.min.js').then(() => window.PIXI)
}

function createReadingStore(callRpc) {
  const cache = new Map()
  const listeners = new Set()
  const EMPTY = { catalog: null, compiled: null, loading: false, error: '' }

  function emit() {
    for (const fn of listeners) {
      try { fn() } catch {}
    }
  }

  function getSnapshot(sessionId) {
    if (!sessionId) return EMPTY
    return cache.get(sessionId) || EMPTY
  }

  async function refresh(sessionId) {
    if (!sessionId) return null
    const prev = cache.get(sessionId) || EMPTY
    const nextToken = (prev.token || 0) + 1
    cache.set(sessionId, { ...prev, loading: true, error: '', token: nextToken })
    emit()
    try {
      const catalog = await callRpc({ op: 'read' }, sessionId)
      const current = cache.get(sessionId)
      if (current && current.token !== nextToken) return current.catalog
      const compiled = catalog ? compileReading(catalog) : null
      cache.set(sessionId, { catalog, compiled, loading: false, error: '', token: nextToken })
      emit()
      return catalog
    } catch (error) {
      const current = cache.get(sessionId)
      if (current && current.token !== nextToken) return null
      cache.set(sessionId, {
        catalog: prev.catalog,
        compiled: prev.compiled,
        loading: false,
        error: String(error?.message || error),
        token: nextToken
      })
      emit()
      return null
    }
  }

  function ensure(sessionId) {
    if (!sessionId) return
    const cur = cache.get(sessionId)
    if (!cur) void refresh(sessionId)
  }

  function subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }

  function setCatalog(sessionId, catalog) {
    if (!sessionId || !catalog) return
    const prev = cache.get(sessionId) || EMPTY
    cache.set(sessionId, {
      catalog,
      compiled: compileReading(catalog),
      loading: false,
      error: '',
      token: (prev.token || 0) + 1
    })
    emit()
  }

  return { getSnapshot, ensure, refresh, subscribe, setCatalog }
}

function LargeModalAdapter(props) {
  const { open, embedded, title, subtitle, onClose, className, children } = props
  useEffect(() => {
    if (!open || embedded || typeof document === 'undefined') return
    function onKey(ev) {
      if (ev.key === 'Escape' && typeof onClose === 'function') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, embedded, onClose])

  if (!open) return null

  if (embedded) {
    return h('div', { className: 'pt-plugin-embedded ' + (className || '') },
      h('div', { className: 'pt-plugin-embedded-content' }, children)
    )
  }

  const modal = h('div', {
    className: 'pt-plugin-modal-backdrop',
    onPointerDown: ev => {
      if (ev.target === ev.currentTarget && typeof onClose === 'function') onClose()
    }
  }, h('div', {
    className: 'pt-plugin-modal ' + (className || ''),
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': title || '纸上剧场预览'
  },
    h('div', { className: 'pt-plugin-modal-head' },
      h('div', null,
        h('strong', null, title || '预览'),
        subtitle && h('div', { className: 'pt-plugin-embedded-sub' }, subtitle)
      ),
      h('button', { type: 'button', className: 'pt-plugin-chip', onClick: onClose }, '关闭')
    ),
    h('div', { className: 'pt-plugin-modal-body' }, children)
  ))

  if (ReactDOM && typeof ReactDOM.createPortal === 'function' && typeof document !== 'undefined' && document.body) {
    return ReactDOM.createPortal(modal, document.body)
  }
  return modal
}

export function apply(ctx) {
  const ui = ctx?.tavernUi
  if (!ui) return
  ensureStyleInjected()

  const watchedGames = new Map()

  const cacheOrigin = typeof location !== 'undefined' && /^https?:$/i.test(location.protocol)
    ? location.origin
    : 'https://dsh-paper-prints.local'

  async function clearClientPrintsCache() {
    if (typeof caches === 'undefined') return
    try { await caches.delete(PRINTS_CACHE_NAME) } catch {}
  }

  async function loadPrintBlob(file, signal) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    const cacheKey = `${cacheOrigin}/__dsh-paper-print/${encodeURIComponent(file)}`
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(PRINTS_CACHE_NAME)
        const hit = await cache.match(cacheKey)
        if (hit) return await hit.blob()
      } catch {}
    }
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    const res = await callHost(ui, 'paper-theater:print', { name: file })
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    if (!res?.ok || !res.base64) throw new Error('预制图尚未下载：' + file)
    const blob = base64ToBlob(res.base64, res.mime || 'image/webp')
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(PRINTS_CACHE_NAME)
        await cache.put(cacheKey, new Response(blob, {
          headers: { 'Content-Type': res.mime || 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' }
        }))
      } catch {}
    }
    return blob
  }

  setPrintLoader(loadPrintBlob)
  setImageLoader(name => callHost(ui, 'paper-theater:image', { name }))

  const callRpc = async (payload, sessionId) => {
    const res = await callHost(ui, 'paper-theater:rpc', { ...(payload || {}), sessionId: sessionId || '' })
    if (res?.ok === false && res?.error) throw new Error(res.error)
    return res
  }

  const readingStore = createReadingStore(callRpc)

  function watchGameState(sessionId) {
    if (!sessionId || typeof ui.watchState !== 'function' || watchedGames.has(sessionId)) return
    try {
      const stop = ui.watchState(sessionId, 'catalog-rev', () => {
        widgetLoader.clear()
        void readingStore.refresh(sessionId)
      })
      if (typeof stop === 'function') watchedGames.set(sessionId, stop)
    } catch {}
  }

  const rpcBridge = async (_method, payload, sessionId) => {
    const res = await callRpc(payload, sessionId)
    if (payload?.op === 'read' && res?.card) {
      readingStore.setCatalog(sessionId, res)
    } else if ((payload?.op === 'save' || payload?.op === 'applyImport') && res?.view) {
      readingStore.setCatalog(sessionId, res.view)
    } else if (payload?.op === 'clearPrints') {
      void clearClientPrintsCache()
    } else if (payload?.op === 'widgetSave' || payload?.op === 'widgetRestoreVersion' || payload?.op === 'widgetDelete') {
      widgetLoader.clear()
      if (sessionId) void readingStore.refresh(sessionId)
    }
    return res
  }

  const widgetLoader = createWidgetLoader(async (widgetId, sessionId) => {
    const res = await callRpc({ op: 'widgetRuntimeHtml', id: widgetId }, sessionId)
    const html = String(res?.html || '')
    return html
  })
  const { loadWidgetHtml } = widgetLoader

  function useReadingSnapshot(sessionId) {
    const snap = useSyncExternalStore(
      readingStore.subscribe,
      () => readingStore.getSnapshot(sessionId),
      () => readingStore.getSnapshot(sessionId)
    )
    useEffect(() => {
      if (!sessionId) return
      watchGameState(sessionId)
      readingStore.ensure(sessionId)
    }, [sessionId])
    return snap
  }

  function useSessionCardField(sessionId, field) {
    const snap = useReadingSnapshot(sessionId)
    if (!snap?.catalog) return ''
    if (field === 'path') return snap.catalog.card || ''
    if (field === 'name') return snap.catalog.cardName || ''
    return ''
  }

  const connectChoice = createChoiceBridge(ctx, markerSnapshot)
  const paperWeb = createPaperWeb({
    connectChoice,
    React,
    Switch: ui.components?.Switch,
    SearchBox: ui.components?.SearchBox,
    rpc: rpcBridge,
    LargeModal: LargeModalAdapter,
    useSessionCardField,
    subscribePackChanges: () => () => {},
    loadScript: loadScriptSafe,
    loadPixi: loadPixiSafe,
    createRoot: ReactDOM && typeof ReactDOM.createRoot === 'function' ? ReactDOM.createRoot : undefined,
    async exportPackFile({ sessionId, scope, groupId }) {
      const res = await callHost(ui, 'paper-theater:pack-export', { sessionId, scope, groupId })
      if (!res?.ok) throw new Error(res?.error || '导出失败')
      return {
        blob: base64ToBlob(res.base64, 'application/octet-stream'),
        filename: res.filename || 'paper-pack.dshpt'
      }
    },
    async inspectPackFile({ sessionId, file }) {
      const base64 = await fileToBase64(file)
      const res = await callHost(ui, 'paper-theater:pack-inspect', {
        sessionId,
        filename: file.name || 'pack.dshpt',
        base64
      })
      if (!res?.ok || !res.preview) throw new Error(res?.error || '解析素材包失败')
      return res.preview
    },
    onOpenWorkbench(detail) {
      const extra = String(detail?.promptText || '').trim()
      const prompt = extra ? `/paper-widget\n\n${extra}` : '/paper-widget\n\n我想设计一款纸上剧场物理互动小组件。'
      try {
        window.dispatchEvent(new CustomEvent('dsh-tavern-paper-widget-design', {
          detail: { ...(detail || {}), promptText: extra }
        }))
      } catch {
        copyToClipboard(prompt).then(ok => {
          showToast(ok ? '已复制 /paper-widget 指令，可在卡片工作台粘贴运行' : '请在卡片工作台输入 /paper-widget 启动小组件设计')
        })
      }
    }
  })

  function PaperTheaterTurn({ gameId, children }) {
    const { compiled } = useReadingSnapshot(gameId)
    return renderFolio(h, compiled?.layout, children)
  }

  // 同轮多张卡只并发读取一次，重挂载后重新核对版本。
  const pendingTurns = new Map()
  function markerSnapshot(gameId, turn, card, branchId, textVersion) {
    const key = JSON.stringify([gameId, turn, card, branchId, textVersion])
    if (!pendingTurns.has(key)) {
      const request = callHost(ui, 'paper-theater:markers', { sessionId: gameId, turn })
        .catch(() => null).finally(() => pendingTurns.delete(key))
      pendingTurns.set(key, request)
    }
    return pendingTurns.get(key)
  }

  function PaperTheaterMarkerView({ match, gameId, turn, streaming, branchId, textVersion }) {
    const snap = useReadingSnapshot(gameId)
    const hostRef = useRef(null)
    const mountedRef = useRef(null)

    const blocks = snap?.catalog?.enabled && snap?.compiled
      ? splitReading(match, snap.compiled, Boolean(streaming))
      : null
    const block = blocks?.find(b => b?.item) || null
    const canRender = Boolean(block && block.show)
    const plainFallback = Boolean(block && !block.show && block.fallback)
    const effect = block ? (snap.catalog.overrides?.[block.item.key] || block.item.effect) : null
    const card = snap?.catalog?.card
    const preferences = snap.compiled?.preferences
    const plain = preferences?.plain && INTERACTIVE_TEMPLATES.includes(block?.item?.template)

    useLayoutEffect(() => {
      const host = hostRef.current
      if (!host || !canRender || !block) return
      let disposed = false
      const unregister = registerMarker(host, block.raw)
      function mount(instance) {
        const version = instance?.textVersion
        mountedRef.current = mountCard(host, {
          block, instance, identity: instance?.id, card, connectChoice,
          watchTarot: preferences.feedback && !block.nodeIssue && instance && hasVersion(version) && block.item.template === 'tarot' && block.fields[0] === '随机'
            ? tarotAction(ui, gameId, turn, version, instance.id) : undefined,
          effect, slot: false, readingMode: 'book', plain,
          loadPixi: loadPixiSafe, loadScript: loadScriptSafe,
          loadWidgetHtml: (id, ver) => loadWidgetHtml(id, ver, gameId)
        })
      }
      if (streaming || !gameId || !card || !Number.isSafeInteger(turn) ||
          !INTERACTIVE_TEMPLATES.includes(block.item.template)) mount(null)
      else {
        host.textContent = '正在读取' + (block.item.name || '卡片') + '…'
        markerSnapshot(gameId, turn, card, branchId, textVersion).then(snapshot => {
          if (disposed) return
          const scope = { gameId, card, turn, branchId }
          if (hasVersion(textVersion) && textVersion !== snapshot?.textVersion) snapshot = null
          mount(locateMarker(host, block, scope, snapshot))
        })
      }
      return () => {
        disposed = true
        unregister()
        mountedRef.current?.dispose()
        mountedRef.current = null
      }
    }, [canRender, block?.raw, block?.item?.key, block?.item?.template, block?.ornament, block?.image?.src,
      card, gameId, turn, branchId, textVersion, streaming, effect, plain, preferences?.feedback, preferences?.reducedMotion,
      block?.nodeIssue, block?.node])

    if (plainFallback) return h('div', { className: 'pt-plain' }, block.fallback, block.nodeIssue && h('small', null, block.nodeIssue))
    if (!canRender) return h('span', null, match)
    return h('div', { ref: hostRef, className: 'pt-mount' })
  }

  function PaperTheaterPanel({ gameId }) {
    useEffect(() => {
      if (!gameId) return
      watchGameState(gameId)
      readingStore.ensure(gameId)
    }, [gameId])

    return h('div', { className: 'pt-plugin-panel' },
      h('div', { className: 'pt-plugin-panel-body' },
        h(paperWeb.Editor, {
          key: gameId || 'empty',
          sessionId: gameId,
          embedded: true,
          onClose: () => {}
        })
      )
    )
  }

  function registerSafely(label, fn) {
    try {
      const dispose = fn()
      if (typeof dispose === 'function' && typeof ctx.effect === 'function') {
        try { ctx.effect(() => dispose, label) } catch {}
      }
      return dispose
    } catch (error) {
      try { console.warn('[dsh-tavern-paper-theater] 注册失败：' + label, error?.message || error) } catch {}
      return null
    }
  }

  // 1) 右侧栏纸上剧场工作台面板
  registerSafely('paper-theater: panel', () => ui.registerPanel({
    id: PANEL_ID,
    title: '纸上剧场',
    icon: ICON_PATH,
    render: ({ gameId } = {}) => h(PaperTheaterPanel, { gameId })
  }))

  // 2) 顶栏快捷入口（桌面端为顶栏图标，手机端自动收入 ⋯ 菜单）
  if (typeof ui.registerHeaderTool === 'function') {
    registerSafely('paper-theater: header tool', () => ui.registerHeaderTool({
      id: HEADER_TOOL_ID,
      render: ({ gameId, menu } = {}) => {
        const open = () => {
          if (typeof ui.openPanel === 'function') void ui.openPanel(PANEL_ID, gameId)
        }
        const icon = h('svg', {
          width: 16,
          height: 16,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true'
        }, h('path', { d: ICON_PATH }))
        if (menu) {
          return h('button', { type: 'button', role: 'menuitem', onClick: open }, icon, '纸上剧场')
        }
        return h('button', {
          type: 'button',
          className: 'dsh-tavern-btn dsh-tavern-header-page',
          title: '纸上剧场',
          'aria-label': '纸上剧场',
          onClick: open
        }, icon)
      }
    }))
  }

  // 只包裹宿主渲染的正文，保留 Markdown、内联媒体和原有标记挂载点。
  if (typeof ui.registerTurnView === 'function') {
    registerSafely('paper-theater: turn view', () => ui.registerTurnView({
      id: 'folio', label: '纸上剧场',
      render: ({ gameId, children }) => h(PaperTheaterTurn, { gameId }, children)
    }))
  }

  // 正文行内标记渲染（独立 React 组件，不在 marker.render 顶层调用 Hook）
  if (typeof ui.registerTextMarker === 'function') {
    registerSafely('paper-theater: text marker', () => ui.registerTextMarker({
      pattern: MARKER_PATTERN,
      render: props => h(PaperTheaterMarkerView, props)
    }))
  }

  if (typeof ctx.effect === 'function') {
    ctx.effect(() => () => {
      setPrintLoader(null)
      setImageLoader(null)
      for (const stop of watchedGames.values()) {
        try { stop() } catch {}
      }
      watchedGames.clear()
    }, 'paper-theater: watch cleanup')
  }
}

export const name = PLUGIN_ID
export const inject = ['tavernUi']
export const __test = {
  PLUGIN_ID,
  PANEL_ID,
  MARKER_PATTERN
}
export default { name, inject, apply, __test }
