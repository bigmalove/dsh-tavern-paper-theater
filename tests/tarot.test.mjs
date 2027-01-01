import { tarotAction } from '../src/client/paper/tarot-action.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { MARKER_PATTERN, applyItemEdits, compileReading, previewMarker, splitReading } from '../src/shared/contract.js'
import { drawTarot, drawnCard, tarotDeck, tarotFace } from '../src/client/paper/tarot-deck.js'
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

test('塔罗提示词和独立标记支持指定牌与玩家抽牌，流式输出期间不可提前抽牌', () => {
  const item = { key: 'test/tarot', template: 'tarot', trigger: '占卜', aliases: ['塔罗'] }
  const catalog = { enabled: true, selected: [item.key], groups: [{ id: 'test', items: [item] }] }
  const compiled = compileReading(catalog)
  assert.ok(compiled.prompt.includes('【触发词｜字段内容｜风格=风格名｜抬头=标题】'))
  assert.match(compiled.prompt, /【占卜｜牌名｜正逆位｜关键词｜牌义】/)
  assert.match(compiled.prompt, /故事中途.*直接展示牌面.*故事末尾.*【占卜｜随机｜占卜问题】.*写完即停.*续写剧情/)
  assert.equal(compileReading({ ...catalog, selected: [] }).prompt, '')
  const parse = text => splitReading(text, compiled)?.[0]
  assert.equal(artworkKey({ block: parse('【占卜｜星辰｜逆位｜方向｜抬头看星星】') }), 'tarot-major-17')
  assert.deepEqual(parse('【塔罗|随机】').fields, ['随机'])
  const line = '【占卜｜随机｜去哪里？｜风格=黑夜暗金】'
  const block = parse(line)
  assert.deepEqual(block.fields, ['随机', '去哪里？'])
  assert.equal(block.props.skin, '黑夜暗金')
  assert.equal(block.show, true)
  assert.equal(splitReading(line + '\n', compiled, true)[0].show, false)
  assert.equal(artworkKey({ block }), '')
  assert.equal(artworkKey({ block, props: { state: { draw: { key: 'tarot-major-08', direction: '逆位' } } } }), 'tarot-major-08')
  for (const bad of ['【占卜｜星辰】', '【占卜｜随机｜正位｜希望｜解读】', '【塔罗｜随机｜】']) assert.equal(parse(bad), undefined)
})

test('抽牌对 156 个结果等概率采样，拒绝尾数和无效存档', () => {
  const counts = new Map()
  let n = 0
  const source = { getRandomValues(word) { word[0] = n++ } }
  const limit = 65536 - 65536 % 156
  while (n < limit) {
    const draw = drawTarot(source)
    assert.ok(drawnCard(draw))
    const id = draw.key + draw.direction
    counts.set(id, (counts.get(id) || 0) + 1)
  }
  assert.equal(counts.size, 156)
  assert.deepEqual([...new Set(counts.values())], [limit / 156])
  assert.deepEqual(drawTarot(source), { key: 'tarot-major-00', direction: '正位' })
  assert.equal(n, 65537)
  assert.equal(drawnCard({ key: 'unknown', direction: '正位' }), null)
  assert.equal(drawnCard({ key: 'tarot-major-00', direction: '随机' }), null)
  assert.throws(() => drawTarot(null))
})

test('酒馆原生行动只在当轮结算后可用，限定轮次、版本、牌面与方向', async () => {
  const calls = []
  let update, submit
  const state = { turn: 3, textVersion: 'v3', settling: true }
  const ui = {
    getTurnState: async () => state,
    watchTurnState(gameId, fn) {
      assert.equal(gameId, 'game')
      update = fn
      return () => { update = null }
    },
    async submitAction(input) { calls.push(input); return { ok: true } }
  }
  const stop = tarotAction(ui, 'game', 3)(fn => { submit = fn })
  await Promise.resolve()
  assert.equal(submit, undefined)
  update({ ...state, settling: false, settled: true })
  assert.equal(calls.length, 0)
  await submit({ key: 'tarot-major-17', direction: '逆位', text: '不发送正文' })
  assert.equal(calls.length, 1)
  const [call] = calls
  assert.equal(call.gameId, 'game')
  assert.equal(call.name, 'tarot')
  assert.ok(call.requestId)
  assert.deepEqual(call.payload, { turn: 3, textVersion: 'v3', key: 'tarot-major-17', direction: '逆位' })
  update({ turn: 4, settled: true })
  assert.equal(submit, null)
  stop()
  assert.equal(tarotAction({}, 'game', 3), undefined)
  assert.equal(tarotAction(ui, '', 3), undefined)
})

test('默认试读使用随机标记，内置说明不锚定星辰，作者自定义说明仍保留', async () => {
  const basic = JSON.parse(await readFile(new URL('../src/shared/basic.json', import.meta.url), 'utf8'))
  const item = { ...basic.items.find(i => i.id === 'tarot'), key: 'paper/tarot' }
  const groups = [{ id: 'paper', items: [item] }]
  const prompt = source => compileReading({ enabled: true, groups: source, selected: [item.key] }).prompt
  assert.equal(previewMarker(item), '【塔罗｜随机】')
  assert.equal(previewMarker({ ...item, trigger: '命运' }), '【命运｜随机】')
  assert.doesNotMatch(prompt(groups), /星辰/)
  const edited = note => applyItemEdits(groups, { [item.key]: { note } })
  assert.equal(prompt(edited('翻牌查看占卜结果。用标准韦特塔罗牌名，如愚者、星辰、权杖三、圣杯骑士、宝剑王后、星币国王。')), prompt(groups))
  assert.match(prompt(edited('故事开始时展示星辰')), /故事开始时展示星辰/)
  for (const card of tarotDeck) {
    const compiled = compileReading({ enabled: true, groups, selected: [item.key] })
    const [block] = splitReading('【塔罗｜' + card.name + '｜逆位｜线索｜回望】', compiled)
    assert.equal(artworkKey({ block }), card.key)
  }
})

test('正文匹配与解析兼容括号外的塔罗属性，保留后续叙事', () => {
  const item = { key: 'test/tarot', template: 'tarot', trigger: '塔罗' }
  const compiled = compileReading({ enabled: true, selected: [item.key], groups: [{ id: 'test', items: [item] }] })
  const marker = '【塔罗｜圣杯六｜正位｜旧日馈赠、温情回响、安稳庇护｜远去的时光从未真正消散，旧人留下的善意与记忆会化作前行的暖意，照亮你此刻的归途。】'
  const line = marker + '风格=古典烫金棉纸 抬头=夹页旧牌 印章=星月 封条=封存记忆 徽章=罗盘'
  const text = '翻开诗集。\n' + line + '\n这是你的书签。'
  assert.deepEqual(text.match(MARKER_PATTERN), [line])
  const [, block, after] = splitReading(text, compiled)
  assert.equal(block.show, true)
  assert.equal(artworkKey({ block }), 'tarot-cups-06')
  assert.deepEqual(block.props, { skin: '古典烫金棉纸', header: '夹页旧牌', stamp: '星月', tape: '封存记忆', emblem: 'compass' })
  const spaced = line.replace('】', '】 ')
  assert.deepEqual(spaced.match(MARKER_PATTERN), [spaced])
  assert.deepEqual(splitReading(spaced, compiled)[0].props, block.props)
  assert.equal(after.text, '这是你的书签。')
  for (const tail of [' 正文继续', ' 风格=旧棉纸 她说', ' 未知=文字']) {
    assert.equal((marker + tail).match(MARKER_PATTERN), null)
    assert.equal(splitReading(marker + tail, compiled), null)
  }
})
