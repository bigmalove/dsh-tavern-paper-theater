import { tarotDeck } from '../../shared/tarot.js'
import { imageSource } from './hosted-images.js'
export { tarotDeck, tarotFace, drawnCard } from '../../shared/tarot.js'

// 每张牌有正、逆两个等概率结果。舍弃不足一整组的尾数，避免取模偏差。
export function drawTarot(random = globalThis.crypto) {
  const count = tarotDeck.length * 2
  const limit = 65536 - 65536 % count
  const word = new Uint16Array(1)
  do random.getRandomValues(word)
  while (word[0] >= limit)
  const index = word[0] % count
  return { key: tarotDeck[index >> 1].key, direction: index % 2 ? '逆位' : '正位' }
}

// 只持有本张牌，避免逐张浏览后全副牌常驻全局纹理缓存。
export async function loadTarotFace(key) {
  if (!key || typeof __DSH_ART_PREFIX__ !== 'string') return null
  const face = new Image()
  const source = await imageSource(__DSH_ART_PREFIX__ + 'art-' + key + '.webp').catch(() => null)
  if (!source) return null
  face.src = source
  return face.decode().then(() => face, () => null)
}
