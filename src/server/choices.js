import { compileReading, MARKER_PATTERN, splitReading } from '../shared/contract.js'
import { createInteractionRequestId, markerInstanceId, nodeVersion, validateActionRequest } from '../shared/interaction.js'

// marker.render 只有单行。整轮定稿的末尾位置、重复等待和素材归属必须在这里一起检查。
export function createChoices(tavern, paper) {
  const prompts = new Map()
  const turnKey = (gameId, turn) => JSON.stringify([gameId, turn])
  const canSave = ['onTurnSettled', 'saveTurnData', 'readTurnData'].every(name => typeof tavern[name] === 'function')
  const canSubmit = tavern.capabilities?.playerAction === 1 && typeof tavern.registerPlayerAction === 'function' &&
    typeof tavern.getTurn === 'function'

  async function prompt({ gameId, turn, storyTurn } = {}) {
    const key = turnKey(gameId, storyTurn ?? turn)
    const versions = new Map()
    const text = await paper.promptForGame(gameId, (card, nodes) => {
      for (const [id, node] of nodes) versions.set(id, nodeVersion(card, node))
    })
    // 重生成时即使本次关闭插件或没有节点，也要覆盖上一份提示。
    prompts.delete(key)
    prompts.set(key, { versions })
    if (prompts.size > 256) prompts.delete(prompts.keys().next().value)
    return text
  }

  // 宿主按楼层与正文版本存储。仅保存生成时实际发送的节点 ID 和版本，不保存正文、草稿或选项文字。
  async function settled({ gameId, turn, textVersion, text }) {
    const entry = prompts.get(turnKey(gameId, turn))
    if (!entry || entry.textVersion !== undefined || !textVersion) return
    entry.textVersion = textVersion
    if (!entry.versions.size || !/[|｜]\s*节点\s*[=＝]/.test(text)) return
    await tavern.saveTurnData({ gameId, turn, textVersion, data: { paperChoices: [...entry.versions] } })
  }

  async function versionsFor(gameId, turn, textVersion) {
    const entry = prompts.get(turnKey(gameId, turn))
    if (entry && entry.textVersion === textVersion) return entry.versions
    if (canSave) {
      // readTurnData 也可能返回此前某一轮的数据，不可跨轮借用。
      const saved = await tavern.readTurnData({ gameId, turn })
      if (saved?.turn === turn && saved.textVersion === textVersion && Array.isArray(saved.data?.paperChoices)) {
        return new Map(saved.data.paperChoices)
      }
    }
    if (entry && entry.textVersion === undefined) {
      // 旧宿主没有结算通知，只能在本次进程内绑定首次看到的定稿版本。
      if (!canSave) entry.textVersion = textVersion
      return entry.versions
    }
    // 未能找回生成时的配置，不把后来添加或修改的选项绑定到旧正文。
    return new Map()
  }

  async function resolve(gameId, turn) {
    if (!gameId || !Number.isSafeInteger(turn) || turn < 1 || typeof tavern.getTurn !== 'function') return null
    const row = await tavern.getTurn({ gameId, turn })
    if (!row || row.turn !== turn || typeof row.text !== 'string') return null
    const markers = Array.from(row.text.matchAll(MARKER_PATTERN), match => ({ raw: match[0].trim(), start: match.index }))
    const snapshot = { turn, textVersion: row.textVersion, card: row.card?.id, branchId: row.branchId, markers }
    const bindings = new Map()
    if (markers.some(m => /[|｜]\s*节点\s*[=＝]/.test(m.raw))) {
      const view = await paper.request({ op: 'read', sessionId: gameId })
      if (view.card !== snapshot.card) return null
      const expected = await versionsFor(gameId, turn, row.textVersion)
      const byStart = new Map(markers.map(m => [m.start, m]))
      for (const block of splitReading(row.text, compileReading(view)) || []) {
        const marker = byStart.get(block.start)
        if (!marker) continue
        if (block.nodeIssue) marker.issue = block.nodeIssue
        if (!block.node) continue
        const node = block.node
        const binding = nodeVersion(view.card, node)
        if (node.feedback !== 'local' && expected.get(node.id) !== binding) {
          marker.issue = '节点配置已变更或无法核对，本轮仅可阅读。'
          continue
        }
        const instanceId = markerInstanceId({ ...snapshot, gameId }, block)
        Object.assign(marker, { binding, instanceId, canSubmit })
        bindings.set(instanceId, { binding, node })
      }
    }
    return { snapshot, bindings }
  }

  async function prepare({ gameId, requestId, payload, state }) {
    if (!state || state.busy || state.generating || state.settling || state.settled === false) throw new Error('请等待本轮结算完成')
    const current = await resolve(gameId, state.turn)
    const entry = current?.bindings.get(payload?.instanceId)
    if (!entry || current.snapshot.textVersion !== state.textVersion || entry.binding !== payload.binding ||
        entry.node.feedback !== 'submit' || !canSubmit) throw new Error('互动节点或正文已失效')
    const { node } = entry
    const result = validateActionRequest({ ...payload, gameId, requestId }, {
      gameId, turn: state.turn, textVersion: state.textVersion, node
    })
    if (!result.ok || requestId !== createInteractionRequestId(result.request)) throw new Error('互动选择无效')
    const option = node.options.find(o => o.id === result.request.event.optionId)
    return {
      text: option.label,
      data: { nodeId: node.id, optionId: option.id, instanceId: payload.instanceId },
      prompt: '按玩家刚刚确认的选择继续剧情，保留玩家后续自由发言的空间。'
    }
  }

  return { canSubmit, prompt, prepare, settled: canSave ? settled : null,
    markers: async ({ sessionId, turn }) => (await resolve(sessionId, turn))?.snapshot ?? null }
}
