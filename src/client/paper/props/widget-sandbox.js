// 纸上剧场自定义物理互动小组件受限 iframe 沙盒挂载器。
// 遵循 sandbox="allow-scripts"（无 allow-same-origin），纹理经宿主转为 data URL 后通过 postMessage 注入。
import { createFrames } from './original/frames.js'
import { createEl } from './surface.js'
import { buildWidgetProps, parseSavedState } from './widget-props.js'
import { watchWidgetRange } from './widget-range.js'

const SANDBOX_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:;"
const textureDataCache = new Map()
const pendingTextures = new Map()
const MAX_TEXTURE_CACHE = 48
const MAX_TEXTURE_CHARS = 16 * 1024 * 1024
let textureChars = 0

function randomToken() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return 'pw-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36)
}

function escapeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/')
}

function buildInjectedHtml(rawHtml, token, demoMode) {
  const source = String(rawHtml || '')
  const cspTag = `<meta http-equiv="Content-Security-Policy" content="${SANDBOX_CSP}">`
  if (demoMode) {
    if (/<head[\s>]/i.test(source)) {
      return source.replace(/<head([^>]*)>/i, `<head$1>${cspTag}`)
    }
    return `<!doctype html><html><head><meta charset="utf-8">${cspTag}</head><body>${source}</body></html>`
  }

  const headInject = `${cspTag}`
    + `<script>window.__PAPER_HOST_BRIDGE__=true;window.__PAPER_WIDGET_TOKEN__=${escapeJsonForScript(token)};</script>`
    + `<style id="pt-host-bridge-style">html,body{margin:0;padding:0;background:transparent;overflow:hidden;width:100%;height:auto;}</style>`

  const bridgeScript = `<script id="pt-host-bridge-script">(function(){
var token=window.__PAPER_WIDGET_TOKEN__;
var instance=null,textures={},closed=false;
var hostRoot=null;
var ro=null;
var lastHeight=0;
function post(type,extra){
  try{parent.postMessage(Object.assign({type:type,token:token},extra||{}),'*');}catch(e){}
}
function measure(){
  if(closed)return;
  var el=hostRoot||document.body;
  if(!el)return;
  var h=Math.ceil(Math.max(el.scrollHeight||0,el.getBoundingClientRect().height||0));
  if(h>0&&Math.abs(h-lastHeight)>=2){lastHeight=h;post('paper-widget:resize',{height:h});}
}
function ensureRoot(){
  if(hostRoot)return hostRoot;
  // 有些道具在挂载或切换材质时才按 ID 读取内嵌图集。清理演示界面时保留数据节点。
  var assets=document.body.querySelectorAll('script[type="application/octet-stream"],script[type="image/svg+xml"]');
  hostRoot=document.createElement('div');
  hostRoot.id='pt-host-root';
  hostRoot.style.width='100%';
  hostRoot.style.overflow='hidden';
  document.body.replaceChildren(...assets,hostRoot);
  if(typeof ResizeObserver==='function'){
    ro=new ResizeObserver(function(){measure();});
    ro.observe(hostRoot);
  }
  return hostRoot;
}
// iframe 与宿主不同源。只传一条待执行帧请求，回调和输入留在沙盒内。
var callbacks=new Map(),listeners=new Set(),seq=0,pending=0,visible=false;
var input=false;
function prioritize(){input=true;}
window.addEventListener('pointerdown',prioritize,true);
window.addEventListener('pointermove',prioritize,true);
function schedule(){
  if(visible&&callbacks.size&&!pending){
    pending=++seq;
    post('paper-widget:request',{id:pending,input:input});input=false;
  }
}
var frames={
  get visible(){return visible;},
  onVisibility:function(fn){listeners.add(fn);return function(){listeners.delete(fn);};},
  requestAnimationFrame:function(fn){var id=++seq;callbacks.set(id,fn);schedule();return id;},
  cancelAnimationFrame:function(id){
    callbacks.delete(id);
    if(!callbacks.size&&pending){pending=0;post('paper-widget:cancel');}
  }
};
function makeProps(payload){
  var p=Object.assign({},payload||{});
  if(p.textures)textures=p.textures;
  p.textures=Object.assign({},textures);
  p.frames=frames;
  p.onStateChange=function(nextState){post('paper-widget:state',{state:nextState});};
  return p;
}
window.addEventListener('message',function(ev){
  var d=ev.data;
  if(closed||ev.source!==parent||!d||typeof d!=='object'||d.token!==token)return;
  if(d.type==='paper-widget:visibility'){
    visible=d.visible;
    listeners.forEach(function(fn){fn(visible);});
    schedule();
  }else if(d.type==='paper-widget:frame'){
    if(!pending||pending!==d.id)return;
    pending=0;
    if(visible)Array.from(callbacks).forEach(function(pair){
      if(callbacks.delete(pair[0]))pair[1](d.time-performance.timeOrigin);
    });
    schedule();
  }else if(d.type==='paper-widget:init'||d.type==='paper-widget:update'){
    visible=d.visible;
    frames.maxPixels=d.maxPixels;
    var props=makeProps(d.props);
    var fn=window.mountComponent;
    if(typeof fn!=='function'){
      var r=ensureRoot();
      r.textContent='该小组件未导出 window.mountComponent';
      r.style.cssText='padding:12px;font:14px/1.6 system-ui,sans-serif;color:#a43b2e;';
      measure();
      return;
    }
    if(!instance){
      try{
        instance=fn(ensureRoot(),props);
      }catch(err){
        post('paper-widget:error',{message:String(err&&err.message||err)});
      }
    }else if(typeof instance.update==='function'){
      try{instance.update(props);}catch(err){post('paper-widget:error',{message:String(err&&err.message||err)});}
    }
    schedule();
    setTimeout(measure,20);
    setTimeout(measure,160);
  }else if(d.type==='paper-widget:dispose'){
    disposeWidget();
  }
});
// 宿主移除 iframe 时，异步 dispose 消息可能尚未送达。
function disposeWidget(){
  if(closed)return;
  closed=true;visible=false;
  try{ro&&ro.disconnect();}catch(e){}
  try{instance&&typeof instance.dispose==='function'&&instance.dispose();}catch(e){}
  callbacks.clear();listeners.clear();pending=0;instance=null;textures={};
}
window.addEventListener('pagehide',function(ev){if(!ev.persisted)disposeWidget();});
function notifyReady(){post('paper-widget:ready',{});}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',notifyReady);}else{notifyReady();}
})();<\\/script>`.replace('<\\/script>', '</script>')

  let out = source
  if (/<head[\s>]/i.test(out)) {
    out = out.replace(/<head([^>]*)>/i, `<head$1>${headInject}`)
  } else if (/<html[\s>]/i.test(out)) {
    out = out.replace(/<html([^>]*)>/i, `<html$1><head><meta charset="utf-8">${headInject}</head>`)
  } else {
    out = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">${headInject}</head><body>${out}</body></html>`
  }
  if (/<\/body\s*>/i.test(out)) {
    out = out.replace(/<\/body\s*>/i, `${bridgeScript}</body>`)
  } else {
    out += bridgeScript
  }
  return out
}

async function readTexture(url) {
  try {
    const res = await fetch(url, { credentials: 'same-origin' })
    if (!res.ok) return null
    const blob = await res.blob()
    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = reader.onabort = () => reject(reader.error || new Error('read failed'))
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

// 同 URL 的读取和编码只进行一次。失败可重试，大图只交给当前请求使用。
function fetchTextureAsDataUrl(url) {
  if (!url || typeof url !== 'string') return null
  if (url.startsWith('data:')) return url
  const cached = textureDataCache.get(url)
  if (cached) {
    textureDataCache.delete(url)
    textureDataCache.set(url, cached)
    return cached
  }
  if (pendingTextures.has(url)) return pendingTextures.get(url)
  const task = readTexture(url).then(data => {
    pendingTextures.delete(url)
    if (!data || data.length > MAX_TEXTURE_CHARS) return data
    textureDataCache.set(url, data)
    textureChars += data.length
    while (textureDataCache.size > MAX_TEXTURE_CACHE || textureChars > MAX_TEXTURE_CHARS) {
      const oldest = textureDataCache.keys().next().value
      textureChars -= textureDataCache.get(oldest).length
      textureDataCache.delete(oldest)
    }
    return data
  })
  pendingTextures.set(url, task)
  return task
}

async function resolveTextures(source) {
  const entries = await Promise.all(Object.entries(source).map(async ([key, url]) => {
    const data = await fetchTextureAsDataUrl(url)
    return !url || data ? [key, data] : null
  }))
  return Object.fromEntries(entries.filter(Boolean))
}

function sameTextures(a, b) {
  if (!a) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every(key => a[key] === b[key])
}

function displayMode(opts) {
  if (opts.plain) return 'plain'
  if (opts.demoMode) return 'demo'
  return opts.inlineHtml !== undefined ? 'preview' : 'lazy'
}

export function mountWidgetSandbox(container, initial) {
  let opts = { ...initial }
  let disposed = false
  let root = null
  let stopWatching = null
  let active = null
  let height = 280
  let localState

  function send(run, type, data) {
    if (active !== run || !run.ready) return
    run.frame.contentWindow?.postMessage({ type, token: run.token, ...data }, '*')
  }

  function postProps(run) {
    if (!run.ready || run.loadingTextures) return
    try {
      const props = buildWidgetProps(opts, run.textures)
      if (!opts.progress?.get && localState) props.state = parseSavedState(localState)
      // 只在初次挂载和纹理变更时跨窗口复制 data URL。
      if (run.sentTextures === run.textures) delete props.textures
      send(run, run.sentTextures ? 'paper-widget:update' : 'paper-widget:init', {
        visible: run.frames.visible,
        maxPixels: run.frames.maxPixels,
        props
      })
      run.sentTextures = run.textures
    } catch {}
  }

  function onMessage(ev) {
    const run = active
    if (!run?.frames || !run.frame.contentWindow || ev.source !== run.frame.contentWindow) return
    const data = ev.data
    if (!data || typeof data !== 'object' || data.token !== run.token) return
    if (data.type === 'paper-widget:ready') {
      if (run.ready) return
      run.ready = true
      postProps(run)
    } else if (data.type === 'paper-widget:request' && Number.isSafeInteger(data.id)) {
      run.frames.cancelAnimationFrame(run.frameId)
      if (data.input) run.frames.prioritize()
      run.frameId = run.frames.requestAnimationFrame(time => {
        send(run, 'paper-widget:frame', { id: data.id, time: performance.timeOrigin + time })
      })
    } else if (data.type === 'paper-widget:cancel') {
      run.frames.cancelAnimationFrame(run.frameId)
    } else if (data.type === 'paper-widget:resize') {
      height = Math.max(120, Math.min(1800, Math.ceil(Number(data.height) || 260)))
      run.frame.style.height = height + 'px'
    } else if (data.type === 'paper-widget:state') {
      try {
        const serialized = JSON.stringify(data.state ?? {})
        if (!opts.progress?.get) localState = serialized
        opts.progress?.set?.(serialized)
        opts.onDebugState?.(data.state)
      } catch {}
    } else if (data.type === 'paper-widget:error') {
      if (!run.error) {
        run.error = createEl('div', { className: 'pt-widget-loading' })
        root.append(run.error)
      }
      run.error.textContent = '小组件运行异常：' + String(data.message || '')
    }
  }

  function release() {
    const run = active
    if (!run) return
    active = null
    if (run.frames) {
      window.removeEventListener('message', onMessage)
      try { run.frame.contentWindow?.postMessage({ type: 'paper-widget:dispose', token: run.token }, '*') } catch {}
      run.frames.dispose()
    }
    root.style.minHeight = height + 'px'
    root.textContent = ''
  }

  function mountFrame(run) {
    const demo = Boolean(opts.demoMode)
    const frame = createEl('iframe', {
      className: 'pt-widget-frame' + (demo ? ' pt-widget-frame-demo' : ''),
      sandbox: 'allow-scripts',
      referrerpolicy: 'no-referrer',
      title: opts.block?.item?.name || '纸上剧场互动小组件',
      style: { height: demo ? '620px' : height + 'px' }
    })
    run.token = randomToken()
    frame.srcdoc = buildInjectedHtml(run.html, run.token, demo)
    run.html = null
    run.frame = frame
    if (!demo) {
      window.addEventListener('message', onMessage)
      run.frames = createFrames(frame)
      run.frames.onVisibility(visible => send(run, 'paper-widget:visibility', { visible }))
    }
    root.textContent = ''
    root.style.minHeight = ''
    root.append(frame)
  }

  // 同一挂载期间共用 HTML 请求。纹理独立换代，旧请求不能盖掉新配置。
  async function refresh(run) {
    if (!run.html && !run.frame) return
    if (opts.demoMode) {
      if (!run.frame) mountFrame(run)
      return
    }
    const source = opts.inlineTextures || opts.block?.item?.textures || {}
    if (!sameTextures(run.source, source)) {
      const snapshot = { ...source }
      run.source = snapshot
      run.loadingTextures = true
      const textures = await resolveTextures(snapshot)
      if (active !== run || run.source !== snapshot) return
      run.loadingTextures = false
      run.textures = textures
      if (Object.keys(textures).length !== Object.keys(snapshot).length) run.source = null
    }
    if (run.loadingTextures) return
    if (!run.frame) mountFrame(run)
    else postProps(run)
  }

  async function start() {
    if (disposed || active) return
    const { widgetId, widgetVersion } = opts.block?.item || {}
    const run = { widgetId, widgetVersion }
    active = run
    const status = createEl('div', { className: 'pt-widget-loading', text: '正在载入互动小组件…' })
    root.append(status)
    function fail(text) {
      if (active !== run) return
      run.failed = true
      root.style.minHeight = ''
      status.textContent = text
    }
    let html = opts.inlineHtml
    if (html === undefined) {
      if (!widgetId || typeof opts.loadWidgetHtml !== 'function') {
        fail(opts.block?.fallback || '小组件资源不可用')
        return
      }
      try {
        html = await opts.loadWidgetHtml(widgetId, widgetVersion)
      } catch (err) {
        fail((opts.block?.fallback ? opts.block.fallback + '\n' : '') + '（加载失败：' + String(err?.message || err) + '）')
        return
      }
      if (active !== run) return
    }
    if (typeof html !== 'string' || !html.trim()) {
      fail(opts.block?.fallback || '尚未提供小组件 HTML')
      return
    }
    run.html = html
    await refresh(run)
  }

  function render(mode) {
    stopWatching?.()
    stopWatching = null
    release()
    const nextRoot = mode === 'plain'
      ? createEl('div', { className: 'pt-plain', text: opts.block?.fallback || '' })
      : createEl('div', {
          className: 'pt-unit pt-widget pt-block' + (mode === 'demo' ? ' pt-widget-demo' : ''),
          'data-paper-template': 'widget',
          style: { minHeight: (mode === 'demo' ? 620 : height) + 'px' }
        })
    if (root && root.parentNode === container) container.replaceChild(nextRoot, root)
    else { container.textContent = ''; container.append(nextRoot) }
    root = nextRoot
    if (mode === 'lazy') stopWatching = watchWidgetRange(root, start, release)
    else if (mode !== 'plain') void start()
  }

  render(displayMode(opts))
  return {
    get root() { return root },
    update(next) {
      if (disposed) return
      const prev = opts
      opts = { ...opts, ...next }
      const mode = displayMode(opts)
      const item = opts.block?.item
      const changed = prev.inlineHtml !== opts.inlineHtml ||
        prev.block?.item?.widgetId !== item?.widgetId || prev.block?.item?.widgetVersion !== item?.widgetVersion ||
        (active && (active.widgetId !== item?.widgetId || active.widgetVersion !== item?.widgetVersion))
      if (changed) localState = undefined
      if (mode !== displayMode(prev)) render(mode)
      else if (mode === 'plain') root.textContent = opts.block?.fallback || ''
      else if (active) {
        if (changed || active.failed) {
          release()
          void start()
        } else void refresh(active)
      }
    },
    dispose() {
      if (disposed) return
      disposed = true
      stopWatching?.()
      stopWatching = null
      release()
      root?.remove()
      root = null
    }
  }
}
