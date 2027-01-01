// 只有正文标记会绑定玩家行动。旧楼层和不支持行动的宿主仍可在本地翻牌。
export function tarotAction(ui, gameId, turn) {
  if (!gameId || !Number.isSafeInteger(turn) || typeof ui.submitAction !== 'function' ||
      typeof ui.getTurnState !== 'function') return

  return notify => {
    let disposed = false, stop
    function check(state) {
      if (disposed) return
      if (!state || state.turn !== turn || state.generating) {
        stop?.()
        return notify(null)
      }
      if (state.settling && typeof ui.watchTurnState === 'function') return notify(undefined)
      if (state.busy || (turn && !state.settled)) return notify(null)
      const { textVersion } = state
      notify(async draw => {
        const requestId = 'tarot-' + crypto.getRandomValues(new Uint32Array(4)).join('-')
        const result = await ui.submitAction({
          gameId, name: 'tarot', requestId,
          payload: { turn, textVersion, key: draw.key, direction: draw.direction }
        })
        if (!result?.ok) throw new Error('塔罗行动未确认')
      })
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
