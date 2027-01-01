import { getTemplateSpec } from '../../shared/interactive-registry.js'
import { drawnCard } from '../../shared/tarot.js'
import { normalizeCardEvent, rejectedReceipt as rejected } from '../../shared/interaction.js'

// 只接受本次挂载的原生组件事件。Widget 的 state 消息不会经过这里。
export function cardEvents(block, progress, watchTarot, ticketChanged) {
  const template = block.item.template
  const actions = getTemplateSpec(template)?.actions || []
  const random = template === 'tarot' && block.fields[0] === '随机'
  let disposed = false, submit, stop, checking = false
  function watch(notify) {
    if (!random || !watchTarot || disposed) return
    checking = true
    stop = watchTarot(next => {
      if (disposed) return
      submit = next
      checking = next === undefined
      notify(checking ? undefined : Boolean(next))
    })
    return () => { stop?.(); stop = null }
  }
  function emit(raw) {
    const event = normalizeCardEvent(raw)
    if (disposed) return rejected('stale')
    if (!actions.includes(event?.action)) return rejected('invalid')
    if (template === 'ticket' && ['consume', 'activate'].includes(event.action)) {
      progress.set(event.action === 'consume' ? 'checked' : '')
      ticketChanged?.(event.action === 'consume')
      return { status: 'local' }
    }
    if (!random || event.action !== 'draw' || !drawnCard(event)) return rejected('invalid')
    if (checking) return rejected('busy')
    const draw = { key: event.key, direction: event.direction }
    const saved = JSON.parse(progress.get() || '{}')
    if (drawnCard(saved.draw)) return rejected('denied')
    progress.set(JSON.stringify({ draw, open: false, read: false }))
    return submit ? submit(draw) : { status: 'local' }
  }
  return {
    emit, watch: random && watchTarot ? watch : undefined,
    dispose() { disposed = true; stop?.(); stop = null }
  }
}
