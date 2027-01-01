import { createProgressStore } from './progress.js'
import { isHostedImage, imageSource } from './hosted-images.js'
import { cardEvents } from './card-events.js'
import { mountChoice } from './choice.js'
import { compileReading, splitReading, templates, INTERACTIVE_TEMPLATES, plainText } from '../../shared/contract.js'
import { renderFolio } from './folio.js'
import { ornamentBody } from './ornaments.js'
import { animatePaper, watchArt, setPreviewMotion } from './effects.js'
import { resolveSkin } from './props/surface.js'
import { mountOriginal, useOriginal } from './props/original/index.js'
import { mountPostcard } from './props/postcard.js'
import { mountWidget } from './props/widget.js'

const PROP_MOUNTERS = {
  postcard: mountPostcard,
  widget: mountWidget
}

const paths = {
  wave: 'M1 8q6-6 12 0t12 0 12 0 12 0M1 15q6-6 12 0t12 0 12 0 12 0',
  star: 'M25 1l2 8 8 3-8 2-2 9-2-9-8-2 8-3zM3 12h7m30 0h7',
  line: 'M0 12h50',
  tern: 'M2 7q13-2 22 6Q35 1 48 2L33 13l6 2-10 1-13 7 4-6-12 2 9-6z'
}

const SVG_NS = 'http://www.w3.org/2000/svg'

function el(tag, props, ...children) {
  const node = document.createElement(tag)
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === false || v == null) continue
      if (k === 'className') node.className = v
      else if (k === 'text') node.textContent = v
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v)
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v)
      else if (v === true) node.setAttribute(k, '')
      else node.setAttribute(k, String(v))
    }
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue
    node.append(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child)
  }
  return node
}

function createOrnament(name) {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 50 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', 'pt-glyph')
  const path = document.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', paths[name] || paths.line)
  path.setAttribute('fill', name === 'tern' ? 'currentColor' : 'none')
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('stroke-width', '1.2')
  svg.append(path)
  return svg
}

function mountArt({ image, item, effect, loadPixi, loadScript }) {
  let failed = false
  let stopWatch = null
  let frame = null
  let img = null
  let currentSrc = ''
  let currentEffect = ''
  let currentItem = null

  function clearWatch() {
    stopWatch?.()
    stopWatch = null
  }

  function startWatch(nextItem, nextEffect) {
    clearWatch()
    if (failed || !frame || !img || typeof IntersectionObserver !== 'function') return
    stopWatch = watchArt({ frame, image: img, item: nextItem, effect: nextEffect, loadPixi, loadScript }) || null
  }

  function build(nextImage, nextItem, nextEffect) {
    clearWatch()
    currentSrc = nextImage.src || ''
    currentItem = nextItem
    currentEffect = nextEffect || 'still'
    if (failed || !currentSrc) {
      return el('span', { className: 'pt-alt', text: nextImage.alt || nextImage.name || '' })
    }
    img = el('img', {
      src: currentSrc,
      alt: nextImage.alt || nextImage.name || '',
      width: nextImage.width || undefined,
      height: nextImage.height || undefined,
      style: { objectPosition: (nextImage.focus || [0.5, 0.5]).map(n => n * 100 + '%').join(' ') },
      onError: () => {
        if (failed) return
        failed = true
        clearWatch()
        const alt = el('span', { className: 'pt-alt', text: nextImage.alt || nextImage.name || '' })
        frame?.replaceWith(alt)
        frame = null
        img = null
      }
    })
    frame = el('span', { className: 'pt-art' }, img)
    queueMicrotask(() => {
      if (frame?.isConnected && !failed) startWatch(currentItem, currentEffect)
    })
    return frame
  }

  return {
    node: build(image, item, effect),
    update(nextImage, nextItem, nextEffect) {
      if (!nextImage) {
        clearWatch()
        return null
      }
      if (nextImage.src !== currentSrc) {
        failed = false
        const old = frame
        const nextNode = build(nextImage, nextItem, nextEffect)
        old?.replaceWith(nextNode)
        return nextNode
      }
      currentItem = nextItem
      const normalizedEffect = nextEffect || 'still'
      if (normalizedEffect !== currentEffect) {
        currentEffect = normalizedEffect
        startWatch(nextItem, normalizedEffect)
      }
      return frame
    },
    dispose() {
      clearWatch()
      frame = null
      img = null
    }
  }
}

// 零 React 依赖的纸上剧场单卡挂载器，供主聊天、阅读器槽位和 Android 独立预览页共用。
export function mountCard(container, initial) {
  let { block, identity, effect, slot, dark = false, readingMode = 'book', plain = false, loadPixi, loadScript, loadWidgetHtml } = initial
  let open = false
  let pendingAnimate = false
  let stopAnim = null
  let artHandle = null
  let pendingImage = null
  let propHandle = null
  let currentRaw = block?.raw || ''
  let currentTemplate = block?.item?.template || ''
  let rootNode = null
  let disposed = false

  let progress, events, loading, storageWarning, choice
  function startProgress(options) {
    pendingImage = null
    progress?.dispose()
    cleanupProp()
    const instance = options.preview || !INTERACTIVE_TEMPLATES.includes(block.item.template) ? null : options.instance
    storageWarning = false
    const store = progress = createProgressStore(instance, block.item.template, () => {
      storageWarning = true
      if (!loading) showWarning()
    })
    loading = Boolean(instance)
    if (!loading) return draw()
    container.textContent = '正在读取' + (block.item.name || '卡片') + '…'
    store.ready.then(() => {
      if (disposed || store !== progress) return
      loading = false
      draw()
    })
  }

  function showWarning() {
    if (storageWarning && !container.querySelector('.pt-storage-warning')) {
      container.append(el('small', { className: 'pt-storage-warning', role: 'status', text: '本机存储不可用，进度仅在当前页面保留。' }))
    }
  }

  function cleanupArt() {
    artHandle?.dispose()
    artHandle = null
  }

  function cleanupProp() {
    choice?.dispose()
    choice = null
    events?.dispose()
    propHandle?.dispose()
    propHandle = null
  }

  function cleanupAnim() {
    stopAnim?.()
    stopAnim = null
  }

  function makeArt(image, item, eff) {
    if (!image) { cleanupArt(); return null }
    artHandle = mountArt({ image, item, effect: eff, loadPixi, loadScript })
    return artHandle.node
  }

  function triggerAnimation(template) {
    if (!pendingAnimate || !rootNode) return
    pendingAnimate = false
    cleanupAnim()
    if (!slot) {
      const rect = rootNode.getBoundingClientRect()
      if (rect.top < 0 || rect.bottom > innerHeight) rootNode.scrollIntoView({ block: 'nearest' })
    }
    stopAnim = animatePaper(loadScript, rootNode.querySelector('.pt-animate'), template) || null
  }

  function draw() {
    cleanupArt()
    cleanupProp()
    pendingImage = null
    const src = block.image?.src
    if (!isHostedImage(src)) return drawReady(block)
    if (plain) return drawReady({ ...block, image: { ...block.image, src: '' } })
    container.textContent = block.image.alt || block.fallback || '正在读取插画…'
    const task = pendingImage = imageSource(src)
    task.catch(() => '').then(data => {
      if (disposed || pendingImage !== task) return
      pendingImage = null
      drawReady({ ...block, image: { ...block.image, src: data } })
    })
  }

  function drawReady(block) {
    const { item, fields = [], props = {}, image } = block
    const [a = '', b = '', c = ''] = fields
    const t = item.template

    const propMounter = useOriginal(block) ? mountOriginal : Object.hasOwn(PROP_MOUNTERS, t) ? PROP_MOUNTERS[t] : null
    if (propMounter && INTERACTIVE_TEMPLATES.includes(t)) {
      const skin = t === 'widget' ? (block.props || {}) : resolveSkin(item, props, dark)
      events = cardEvents(block, progress, !initial.preview && initial.instance ? initial.watchTarot : undefined,
        value => choice?.ticketChanged(value))
      if (plain && t !== 'tarot') {
        const clue = t === 'ticket' && fields[3]
        rootNode = el('div', { className: 'pt-plain', text: plainText(item, clue ? fields.slice(0, 3) : fields) })
        if (t === 'ticket') {
          const check = el('button', { type: 'button', className: 'pt-mgr-btn' })
          const checked = () => progress.get() === 'checked'
          const refresh = () => {
            check.textContent = checked() ? '收起票根' : '检票'
            check.setAttribute('aria-pressed', String(checked()))
          }
          check.addEventListener('click', () => {
            events.emit({ action: checked() ? 'activate' : 'consume' })
            refresh()
          })
          refresh()
          rootNode.append(check)
          if (clue) rootNode.append(el('details', null, el('summary', { text: '显示文字 · 票根线索' }), clue))
        }
        container.replaceChildren(rootNode)
      } else {
        propHandle = propMounter(container, { block, skin, progress, events, preview: initial.preview, slot, dark, readingMode,
          plain, reducedMotion: block.reducedMotion, loadWidgetHtml })
        rootNode = propHandle?.root || null
      }
      choice = mountChoice(container, { ...initial, block, plain }, progress)
      showWarning()
      return
    }

    let body
    if (block.ornament) {
      body = ornamentBody(el, block, image ? makeArt(image, item, effect || 'still') : null)
    } else switch (t) {
      case 'chapter':
        // 旧素材包兼容：纯文字章首，不在图片上叠字。
        body = el('header', null,
          el('div', null,
            a ? el('small', { text: a }) : null,
            b ? el('h2', { text: b }) : null,
            c ? el('span', { text: c }) : null
          ))
        break
      case 'scene': {
        const artNode = makeArt(image, item, effect || item.effect || 'still')
        const textEffect = props.textEffect || item.textEffect || 'none'
        const cleanFields = fields.map(f => String(f || '').trim()).filter(Boolean)
        let captionNode = null
        if (cleanFields.length === 1) {
          captionNode = el('figcaption', {
            className: 'pt-scene-typo pt-scene-caption',
            'data-text-effect': textEffect
          }, el('span', { className: 'pt-scene-title', text: cleanFields[0] }))
        } else if (cleanFields.length >= 2) {
          const [kicker, heading, sub = ''] = cleanFields
          captionNode = el('figcaption', {
            className: 'pt-scene-typo pt-scene-opener',
            'data-text-effect': textEffect
          },
            el('small', { className: 'pt-scene-kicker', text: kicker }),
            el('h2', { className: 'pt-scene-heading', text: heading }),
            sub ? el('p', { className: 'pt-scene-sub', text: sub }) : null
          )
        }
        body = el('figure', null, artNode, captionNode)
        break
      }
      case 'aside':
        body = el('aside', null,
          makeArt(image, item, effect || item.effect || 'still'),
          el('div', null, el('strong', { text: a }), el('p', { text: b })))
        break
      case 'divider':
        body = el('div', null, createOrnament(item.ornament || 'star'), el('span', { text: a }))
        break
      case 'quote':
      case 'note':
        body = el('blockquote', null, a, el('cite', { text: b }))
        break
      default:
        body = document.createTextNode(block.fallback || '')
    }

    const place = slot || open ? 'block' : (item.placement || 'block')
    const nextRoot = el('div', {
      className: block.ornament ? 'pt-unit pt-imprint pt-' + place : 'pt-unit pt-' + t + ' pt-' + place,
      'data-pt-ornament': block.ornament,
      'data-paper-template': t
    }, body)

    if (rootNode && rootNode.parentNode === container) container.replaceChild(nextRoot, rootNode)
    else {
      container.textContent = ''
      container.append(nextRoot)
    }
    rootNode = nextRoot
    if (pendingAnimate) triggerAnimation(t)
  }

  startProgress(initial)

  return {
    update(next) {
      if (disposed) return
      const prevItem = block.item
      const prevIdentity = identity
      const prevEffect = effect
      const prevImage = block?.image?.src
      const prevFields = block?.fields
      const prevProps = block?.props
      const prevPlacement = block?.item?.placement
      const prevOrnament = block.ornament
      const prevDesign = block.item.ornament
      const prevSlot = slot
      const prevDark = dark
      const prevMode = readingMode
      const prevPlain = plain
      block = next.block
      identity = next.identity
      effect = next.effect
      slot = next.slot
      if (typeof next.dark === 'boolean') dark = next.dark
      if (typeof next.readingMode === 'string') readingMode = next.readingMode
      if (typeof next.plain === 'boolean') plain = next.plain
      loadPixi = next.loadPixi
      loadScript = next.loadScript
      if (next.loadWidgetHtml) loadWidgetHtml = next.loadWidgetHtml
      if (identity !== prevIdentity || block.item.template !== currentTemplate) {
        initial = next
        currentTemplate = block.item.template
        currentRaw = block.raw
        return startProgress(next)
      }
      if (loading) return
      if (propHandle && currentTemplate === 'widget' && block.item?.template === 'widget' && typeof propHandle.update === 'function') {
        propHandle.update({ block, progress, slot, dark, readingMode, plain, loadWidgetHtml })
        currentRaw = block.raw
        currentTemplate = block.item.template
        return
      }
      if (block.raw !== currentRaw || block.item.template !== currentTemplate) {
        currentRaw = block.raw
        currentTemplate = block.item.template
        open = false
        draw()
        return
      }
      const sameFields = Array.isArray(prevFields) && prevFields.length === block.fields.length &&
        prevFields.every((f, i) => f === block.fields[i])
      const sameProps = JSON.stringify(prevProps || {}) === JSON.stringify(block.props || {})
      const sameDesign = prevItem.skin === block.item.skin && prevItem.emblem === block.item.emblem &&
        prevItem.textEffect === block.item.textEffect &&
        JSON.stringify([prevItem.labels, prevItem.pins]) === JSON.stringify([block.item.labels, block.item.pins])
      if (prevIdentity === identity && sameDesign && sameFields && sameProps && prevImage === block.image?.src && prevEffect === effect &&
          prevPlacement === block.item.placement && prevDesign === block.item.ornament && prevOrnament === block.ornament &&
          prevSlot === slot && (prevDark === dark || propHandle?.themeIndependent) && prevMode === readingMode && prevPlain === plain) {
        return
      }
      draw()
    },
    dispose() {
      disposed = true
      cleanupAnim()
      cleanupArt()
      cleanupProp()
      progress.dispose()
      rootNode?.remove()
      rootNode = null
    }
  }
}

// 完整正文试读渲染器：复用正式解析器与纯 DOM 挂载器，不写入存档进度。
export function renderPreviewDocument(container, initial) {
  let state = { ...initial }
  let disposed = false
  const mounted = new Map()
  const page = el('div', { className: 'pt-page' })
  container.textContent = ''
  container.append(page)

  function clearMounted(keep) {
    for (const [k, entry] of mounted) {
      if (!keep.has(k)) {
        entry.handle.dispose()
        entry.host.remove()
        mounted.delete(k)
      }
    }
  }

  function render() {
    if (disposed) return
    const { catalog, text = '', plain = false, streaming = false, readingMode = 'book', dark = false, reduced, loadPixi, loadScript, loadWidgetHtml } = state
    setPreviewMotion(reduced)
    page.dataset.mode = readingMode || 'book'
    page.dataset.dark = dark ? 'true' : 'false'

    const compiled = catalog ? compileReading(catalog, true) : null
    const blocks = compiled ? splitReading(text, compiled, streaming) : null
    const keep = new Set()

    const fragment = document.createDocumentFragment()
    for (const block of blocks || [{ text }]) {
      if (!block.item) {
        const trimmed = block.text.trim()
        if (!trimmed) continue
        const cls = block.initial && !plain && /^[\p{L}]/u.test(trimmed) ? 'pt-prose pt-initial' : 'pt-prose'
        fragment.append(el('div', { className: cls, text: trimmed }))
        continue
      }
      if (!block.show || (plain && !block.node && !block.nodeIssue)) {
        fragment.append(el('div', { className: 'pt-plain', text: [block.fallback, block.nodeIssue].filter(Boolean).join('\n') }))
        continue
      }
      const key = JSON.stringify([block.start, block.item.key, block.item.template, block.raw, block.node, block.nodeIssue, plain])
      keep.add(key)
      const effect = catalog.overrides?.[block.item.key] || block.item.effect
      let entry = mounted.get(key)
      if (!entry) {
        const host = el('div', { className: 'pt-slot' })
        const handle = mountCard(host, { block, preview: true, identity: null, effect, slot: false, dark, readingMode, plain, loadPixi, loadScript, loadWidgetHtml })
        entry = { host, handle }
        mounted.set(key, entry)
      } else {
        entry.handle.update({ block, identity: null, effect, slot: false, dark, readingMode, plain, loadPixi, loadScript, loadWidgetHtml })
      }
      fragment.append(entry.host)
    }

    clearMounted(keep)
    const layout = !plain && compiled?.layout
    page.classList.toggle('pt-bound', Boolean(layout))
    page.replaceChildren(renderFolio(el, layout, fragment))
  }

  render()

  return {
    page,
    update(next) {
      state = { ...state, ...next }
      render()
    },
    dispose() {
      disposed = true
      clearMounted(new Set())
      page.remove()
    }
  }
}

export function templateMeta(template) {
  return templates[template]
}
