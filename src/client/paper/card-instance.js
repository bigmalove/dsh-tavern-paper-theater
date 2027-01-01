import { markerInstanceId } from '../../shared/interaction.js'

const plugin = 'dsh-tavern-paper-theater'

export function hasVersion(value) {
  return Number.isSafeInteger(value) || (typeof value === 'string' && value.length > 0)
}

// 两个入口都使用原文行首的 UTF-16 偏移。旧行内键不含位置，只允许唯一匹配迁移。
export function cardInstance({ gameId, branchId, card, turn, textVersion }, block, start, unique, readerKey) {
  if (!gameId || !Number.isSafeInteger(turn) || turn < 0 || !Number.isSafeInteger(start) || start < 0) return null
  const { item, raw } = block
  const id = markerInstanceId({ gameId, branchId, card, turn, textVersion }, block, start)
  const legacy = []
  if (unique) legacy.push(JSON.stringify([plugin, gameId, card, turn, item.key, raw]))
  if (readerKey) legacy.push(readerKey)
  return { id, legacy, gameId, turn, textVersion }
}

// 旧版 marker.render 只提供匹配文本。用同一楼层内相同标记的出现序号找回原文坐标。
const markers = new WeakMap()
export function registerMarker(host, raw) {
  markers.set(host, raw)
  return () => markers.delete(host)
}

export function locateMarker(host, block, scope, snapshot) {
  const root = host.closest('.dsh-tavern-assistant')
  const peers = root ? [...root.querySelectorAll('.pt-mount')].filter(node => markers.get(node) === block.raw) : [host]
  const index = peers.indexOf(host)
  if (index < 0) return null
  const positions = snapshot?.markers?.filter(marker => marker.raw === block.raw)
  if (positions?.length === peers.length && snapshot.turn === scope.turn && (!snapshot.card || snapshot.card === scope.card) &&
      (snapshot.branchId == null || scope.branchId == null || snapshot.branchId === scope.branchId)) {
    const instance = cardInstance({ ...scope, textVersion: snapshot.textVersion, branchId: snapshot.branchId ?? scope.branchId },
      block, positions[index].start, positions.length === 1)
    if (instance && block.node) instance.marker = positions[index]
    return instance
  }
  // 无法核对正文时只保存本地进度，不继承旧确认。
  return root ? cardInstance({ ...scope, textVersion: null }, block, index, false) : null
}
