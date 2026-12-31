import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { tarotDeck, tarotFace } from '../src/client/paper/tarot-deck.js'
import { artworkKey } from '../src/client/paper/props/original/prepare.js'

const assets = new URL('../assets/', import.meta.url)

test('韦特牌组包含 22 张大牌和四组各 14 张小牌，牌背、材质与正逆位不改变选图', async () => {
  const unique = new Set()
  const groups = {}
  for (const { name, group, key } of tarotDeck) {
    groups[group] = (groups[group] || 0) + 1
    const file = await readFile(new URL('art-' + key + '.webp', assets))
    assert.equal(file.toString('ascii', 8, 12), 'WEBP')
    unique.add(createHash('sha256').update(file).digest('hex'))
    const block = { item: { template: 'tarot' }, fields: [name, '正位'] }
    assert.equal(artworkKey({ block }), key)
    const props = { textures: { body: '/custom.png' }, skin: { preset: '黑夜暗金' } }
    assert.equal(artworkKey({ block: { ...block, image: { src: '/custom.png' }, fields: [name, '逆位'] }, props }), key)
    assert.equal(artworkKey({ block, props: { plain: true } }), '')
  }
  assert.deepEqual(groups, { 大阿卡纳: 22, 权杖: 14, 圣杯: 14, 宝剑: 14, 星币: 14 })
  assert.equal(unique.size, 78)
  for (const [alias, expected] of [
    ['0 愚人', 'major-00'], ['The Star', 'major-17'], ['星星', 'major-17'], ['月亮', 'major-18'],
    ['权杖之三', 'wands-03'], ['聖杯皇后', 'cups-13'], ['宝剑10', 'swords-10'], ['金币首牌', 'pentacles-01'],
    ['3 of Cups', 'cups-03'], ['Knight of Swords', 'swords-12'], ['King of Pentacles', 'pentacles-14']
  ]) assert.equal(tarotFace(alias), 'tarot-' + expected)
  assert.equal(tarotFace('虚构的星辰牌'), '')
})
