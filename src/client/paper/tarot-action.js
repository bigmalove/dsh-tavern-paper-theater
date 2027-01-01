import { drawnCard } from '../../shared/tarot.js'
import { hasVersion } from './card-instance.js'
import {
  createInteractionRequestId, validateActionRequest, acceptedReceipt, duplicateReceipt, rejectedReceipt as rejected
} from '../../shared/interaction.js'

// 原生宿主用 requestId 作为回执标识。只在本次授权内复用请求，不自动重发。
export function tarotAction(ui, gameId, turn, expectedVersion, instanceId) {
  if (!gameId || !Number.isSafeInteger(turn) || turn < 0 || typeof ui.submitAction !== 'function' ||
      typeof ui.getTurnState !== 'function') return

  return notify => {
    let disposed = false, stop, current, pending, request, accepted
    let version = expectedVersion, stale = false
    function check(state) {
      if (disposed || stale) return
      current = null
      if (!state || state.turn !== turn || state.generating ||
          (hasVersion(version) && state.textVersion !== version)) {
        stale = true
        stop?.()
        return notify(null)
      }
      if (state.settling) return notify(typeof ui.watchTurnState === 'function' ? undefined : null)
      if (!hasVersion(state.textVersion) || state.busy || (turn && !state.settled)) return notify(null)
      version = state.textVersion
      current = async draw => {
        if (disposed || stale || !current) return rejected('stale')
        if (!drawnCard(draw)) return rejected('invalid')
        if (request && (draw.key !== request.payload.key || draw.direction !== request.payload.direction)) return rejected('denied')
        if (accepted) return duplicateReceipt(accepted)
        if (pending) return pending
        if (!request) {
          const event = { action: 'draw', key: draw.key, direction: draw.direction }
          // 无节点的旧塔罗使用内置绑定，宿主仍只接收原生载荷。
          const input = { gameId, turn, textVersion: version, instanceId, nodeId: 'tarot', event }
          const requestId = instanceId ? createInteractionRequestId(input)
            : 'tarot-' + crypto.getRandomValues(new Uint32Array(4)).join('-')
          if (instanceId) {
            const check = validateActionRequest({ ...input, requestId }, {
              gameId, turn: state.turn, textVersion: state.textVersion, instanceId, allowedActions: ['draw']
            })
            if (!check.ok) return rejected(check.reason)
          }
          request = { gameId, name: 'tarot', requestId,
            payload: { turn, textVersion: version, key: event.key, direction: event.direction } }
        }
        pending = (async () => {
          const result = await ui.submitAction(request)
          if (result?.requestId && result.requestId !== request.requestId) throw new Error('塔罗回执不匹配')
          if (!result?.ok && !['accepted', 'duplicate'].includes(result?.status)) {
            if (['stale', 'invalid', 'denied', 'busy'].includes(result?.reason)) return rejected(result.reason)
            throw new Error('塔罗行动未确认')
          }
          accepted = acceptedReceipt(result.actionId || request.requestId)
          if (result.status === 'duplicate') return duplicateReceipt(accepted)
          return accepted
        })()
        try { return await pending } finally { pending = null }
      }
      notify(current)
    }
    ui.getTurnState(gameId).then(state => {
      if (!disposed && state?.turn === turn && typeof ui.watchTurnState === 'function') {
        stop = ui.watchTurnState(gameId, check)
      }
      check(state)
    }).catch(() => { if (!disposed) notify(null) })
    return () => {
      disposed = true
      stop?.()
    }
  }
}
