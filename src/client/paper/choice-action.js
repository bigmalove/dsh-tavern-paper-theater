import { createInteractionRequestId, nodeVersion, validateActionRequest } from '../../shared/interaction.js'
import { isPlayerText } from '../../shared/interaction-nodes.js'
import { hasVersion } from './card-instance.js'

// setInput 会替换整个输入框。只能在读到同一局的纯文字草稿后写入，保留引用和附件。
function readDraft(ctx, gameId) {
  const ui = ctx.tavernUi
  if (typeof ui.getInput === 'function') return ui.getInput(gameId)
  const host = ctx.sessions ? ctx : ui.ctx
  const scope = host?.sessions?.scope?.(gameId)
  const input = scope && host.get?.('conversation')?.input?.for(scope)
  const snapshot = input?.state?.getSnapshot()
  if (!snapshot || input.disposed || (snapshot.phase && snapshot.phase !== 'plain') ||
      snapshot.occurrences?.length || snapshot.attachmentIds?.length ||
      input.draftEditor?.projection?.quotes?.length || input.editor?.isComposing?.()) return
  return snapshot.draft
}

export function writeChoiceDraft(ctx, gameId, label) {
  const ui = ctx.tavernUi
  if (!isPlayerText(label)) return 'stale'
  const draft = readDraft(ctx, gameId)
  if (typeof draft !== 'string' || typeof ui.setInput !== 'function') return 'copy'
  if (draft && !window.confirm('输入框已有草稿，要在末尾追加「' + label + '」吗？')) return 'cancel'
  if (readDraft(ctx, gameId) !== draft || (ui.getCurrentGameId && ui.getCurrentGameId() !== gameId)) return 'copy'
  const text = draft ? draft + '\n' + label : label
  if (!isPlayerText(text)) return 'copy'
  const result = ui.setInput({ gameId, text })
  return Promise.resolve(result).then(ok => ok === false ? 'copy' : 'draft')
}

export function createChoiceBridge(ctx, snapshotFor) {
  const ui = ctx.tavernUi
  return function connect(instance, card, node, notify) {
    const { gameId, turn, textVersion, id: instanceId } = instance
    const binding = nodeVersion(card, node)
    let closed = false, disposed = false, pending = false, stop, observed = false
    function valid(marker) {
      return marker?.instanceId === instanceId && marker.binding === binding && !marker.issue
    }
    async function readMarker() {
      const snapshot = await snapshotFor(gameId, turn, card, undefined, textVersion)
      if (!snapshot || snapshot.card !== card || snapshot.textVersion !== textVersion || snapshot.turn !== turn) return
      return snapshot.markers?.find(valid)
    }
    function close() {
      if (!closed && !disposed) {
        closed = true
        notify('stale')
      }
      return 'stale'
    }
    function active(state) {
      if (disposed || closed) return false
      if (!state || state.turn !== turn || state.textVersion !== textVersion || state.generating ||
          (state.gameId && state.gameId !== gameId) || (ui.getCurrentGameId && ui.getCurrentGameId() !== gameId)) {
        close()
        return false
      }
      const ready = state.settled && !state.busy && !state.settling
      notify(ready ? 'ready' : 'busy')
      return ready
    }
    async function start() {
      if (!hasVersion(textVersion)) return close()
      // 单行入口已核对标记。整页阅读器按原文坐标生成实例，还需核对整轮绑定。
      const marker = instance.marker ?? await readMarker()
      if (disposed || !valid(marker) || typeof ui.getTurnState !== 'function') return close()
      stop = ui.watchTurnState?.(gameId, state => { observed = true; active(state) })
      const state = await ui.getTurnState(gameId)
      if (!observed) active(state)
    }
    start().catch(() => { if (!observed) close() })
    async function confirm(event, label) {
      if (closed || disposed) return 'stale'
      if (pending) return 'busy'
      pending = true
      try {
        const marker = await readMarker()
        if (!marker || disposed || closed) return close()
        if (!active(await ui.getTurnState(gameId))) return closed || disposed ? 'stale' : 'busy'
        const input = { gameId, turn, textVersion, instanceId, nodeId: node.id, event }
        const requestId = createInteractionRequestId(input)
        if (!validateActionRequest({ ...input, requestId }, { node }).ok) return close()
        if (node.feedback === 'draft') {
          const text = event.action === 'select' ? node.options.find(o => o.id === event.optionId).label : label
          try { return await writeChoiceDraft(ctx, gameId, text) } catch { return 'copy' }
        }
        if (node.feedback !== 'submit' || !marker.canSubmit || !ui.submitAction) return 'copy'
        const result = await ui.submitAction({ gameId, name: 'choice', requestId,
          payload: { turn, textVersion, instanceId, nodeId: node.id, binding, event } })
        if (result?.requestId && result.requestId !== requestId) return 'unknown'
        if (result?.ok || ['accepted', 'duplicate'].includes(result?.status)) {
          closed = true
          return 'sent'
        }
        if (result?.reason === 'busy') return 'busy'
        return result?.status === 'rejected' ? close() : 'unknown'
      } finally { pending = false }
    }
    return { confirm, dispose() { disposed = true; stop?.() } }
  }
}
