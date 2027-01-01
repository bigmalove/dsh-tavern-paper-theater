import { splitReading } from '../../shared/contract.js'
import { cardInstance } from './card-instance.js'
import { mountCard } from './mount.js'

export function createRenderer({ React, loadPixi, loadScript, loadWidgetHtml }) {
  const h = React.createElement

  function Card({ block, identity, instance, effect, slot, readingMode, plain }) {
    const hostRef = React.useRef(null)
    const mountedRef = React.useRef(null)
    const propsRef = React.useRef({ block, identity, instance, effect, slot, readingMode, plain, loadPixi, loadScript, loadWidgetHtml })
    propsRef.current = { block, identity, instance, effect, slot, readingMode, plain, loadPixi, loadScript, loadWidgetHtml }

    // 必须在 useLayoutEffect 内同步挂载，避免原生阅读器首帧测出高度为 0。
    React.useLayoutEffect(() => {
      const host = hostRef.current
      if (!host) return
      const handle = mountCard(host, propsRef.current)
      mountedRef.current = handle
      return () => {
        mountedRef.current = null
        handle.dispose()
      }
    }, [])

    React.useLayoutEffect(() => {
      mountedRef.current?.update({ block, identity, instance, effect, slot, readingMode, plain, loadPixi, loadScript, loadWidgetHtml })
    }, [block, identity, instance, effect, slot, readingMode, plain])

    return h('div', { ref: hostRef, className: 'pt-mount' })
  }

  // 未命中的普通正文仍交给宿主原有渲染器，保留气泡与内联媒体能力。
  function project({ text, key, offset = 0, render, reading, scope, streaming, slot = false, plain = false, wrapCard }) {
    const blocks = splitReading(text, reading?.compiled, streaming)
    if (!blocks) return render(text, key, offset)
    const counts = new Map()
    for (const { raw } of blocks) if (raw) counts.set(raw, (counts.get(raw) || 0) + 1)
    const children = blocks.map(block => {
      const partKey = key + '-pt-' + block.start
      if (!block.item) {
        if (!block.text.trim()) return null
        const node = render(block.text, partKey, offset + block.start)
        return block.initial && !slot && !plain && /^[\p{L}]/u.test(block.text.trimStart())
          ? h('div', { className: 'pt-initial', key: partKey }, node)
          : node
      }
      if (!block.show || plain) {
        return slot ? block.fallback : h('div', { key: partKey, className: 'pt-plain' }, block.fallback)
      }
      const { item } = block
      const start = offset + block.start
      const oldKey = JSON.stringify([scope, key, start, item.key, block.raw])
      const context = typeof scope === 'object' ? scope : { gameId: scope, turn: 0 }
      const instance = !streaming && scope ? cardInstance({ card: reading.catalog.card, ...context },
        block, start, offset === 0 && counts.get(block.raw) === 1, oldKey) : null
      const id = instance?.id || oldKey
      const cardNode = h(Card, {
        block,
        key: id,
        identity: instance?.id, instance,
        slot,
        effect: reading.catalog.overrides?.[item.key] || item.effect
      })
      return typeof wrapCard === 'function' ? wrapCard(cardNode, id) : cardNode
    })
    return h(React.Fragment, { key }, children)
  }

  return { project }
}
