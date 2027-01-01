import test from 'node:test'
import assert from 'node:assert/strict'
import { compileReading, marker, splitReading, syntaxOf } from '../src/shared/contract.js'
import { magicLayout, magicLayoutScene } from '../src/shared/magic-layout.js'
import { readingGroup } from '../src/shared/pack.js'

const load = manifest => readingGroup(manifest, 'harry-potter', '哈利波特', new Set(), key => key)
const group = load(magicLayout)
const catalog = {
  enabled: true, groups: [group], off: [], selected: group.items.map(i => i.key),
  layoutStyle: 'harry-potter/hogwarts-library'
}

test('页间印记支持无题注分隔、两字段章首，保留原有组件的字段校验', () => {
  const compiled = compileReading(catalog)
  const scene = magicLayoutScene(group.items)
  const blocks = splitReading(scene.text, compiled).filter(b => b.item)
  assert.deepEqual(blocks.map(b => b.ornament), ['winged-book', 'star-trail', 'quotation', 'vine', 'quill', 'engraving'])
  assert.ok(blocks.every(b => b.show))
  for (const item of group.items.filter(i => i.template === 'divider')) {
    const syntax = '【' + item.trigger + '｜分隔文字(可选)】'
    assert.equal(item.fields[0].required, false)
    assert.equal(syntaxOf(item), syntax)
    assert.equal(syntaxOf({ ...item, ornament: 'line' }), '【' + item.trigger + '｜分隔文字】')
    assert.equal(item.prompt, syntax)
    assert.equal(compiled.prompt.split('\n').find(line => line.startsWith('【' + item.trigger + '｜')), syntax)
    const raw = marker({ ...item, sample: [] })
    assert.equal(raw, '【' + item.trigger + '】')
    assert.equal(splitReading(raw, compiled)[0].fallback, '⁂')
    assert.equal(splitReading('【' + item.trigger + '｜夜半】', compiled)[0].fields[0], '夜半')
    assert.equal(splitReading('【' + item.trigger + '｜一｜二】', compiled), null)
    assert.equal(splitReading(raw, compiled, true), null)
    assert.equal(splitReading('~~~\n' + raw + '\n~~~', compiled), null)
    assert.throws(() => load({ ...magicLayout, items: [{ ...item, ornament: 'line', sample: [] }] }), /示例字段/)
  }
  assert.equal(splitReading('【魔法章首｜序｜借书卡】', compiled)[0].ornament, 'winged-book')
  assert.equal(splitReading('【魔法章首｜序】', compiled), null)
})

test('风格独立于提示词和组件勾选，停用时还原，拒绝重复或未注册的风格', () => {
  const unstyled = compileReading({ ...catalog, layoutStyle: '' })
  assert.equal(compileReading(catalog).prompt, unstyled.prompt)
  assert.equal(compileReading({ ...catalog, off: [group.id] }).layout, '')
  assert.equal(compileReading({ ...catalog, enabled: false }).layout, '')
  const plain = compileReading({ ...catalog, selected: [] })
  assert.equal(plain.prompt, '')
  assert.equal(plain.layout, 'hogwarts-library')
  assert.equal(splitReading('没有标点也没有换行', plain), null)
  assert.equal(splitReading('【枝叶分隔】', unstyled)[0].ornament, 'vine')
  for (const styles of [['hogwarts-library', 'hogwarts-library'], ['invalid'], [{ html: '<script>' }]]) {
    assert.throws(() => load({ ...magicLayout, styles }), /排版风格/)
  }
})
