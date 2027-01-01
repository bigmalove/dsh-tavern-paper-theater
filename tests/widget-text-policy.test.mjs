import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  DEFAULT_WIDGET_SPEC, buildWidgetDesignPrompt, buildWidgetIteratePrompt,
  buildWidgetSpecAssistPrompt, buildWidgetTexturePrompt, inspectWidgetHtml,
  normalizeWidgetSpec
} from '../src/shared/widget-prompt.js'
import { createPaperWidgetStore } from '../src/shared/widget-store.js'
import { compileReading, splitReading } from '../src/shared/contract.js'

const html = manifest => '<!doctype html><html><head>'+manifest+'</head><body><script>function mountComponent(root, props){const el=document.createElement("div");root.append(el);function update(next){el.dataset.form=next.fields[0];el.dataset.open=next.fields[1]||"";el.textContent=next.plain?next.fields.join(" / "):""}update(props);return {update,dispose(){el.remove()}}}window.mountComponent=mountComponent;if (!window.__PAPER_HOST_BRIDGE__){mountComponent(document.body,{fields:["预览"]})}</script></body></html>'
const manifestTag = prompt => prompt.match(/<script type="application\/json" id="paper-theater-widget">[\s\S]*?<\/script>/)[0]
const minimal = { name: '打火机', trigger: '打火机', morph: '金属翻盖打火机',
  interaction: '翻盖 → 拨轮点火 → 合盖', fieldNames: ['初始状态'],
  minFields: 1, sample: ['闭合'] }
const letter = { name: '便笺', trigger: '便笺', morph: '纸质折叠便笺',
  interaction: '展开折纸', fieldNames: ['正文'], minFields: 1, sample: ['今晚七点见。'] }

test('设计、迭代和策划共用无字器物优先规则，而不把种类和物理参数排成剧情正文', () => {
  for (const prompt of [
    buildWidgetDesignPrompt(minimal),
    buildWidgetIteratePrompt(minimal, html(''), '改进拨轮回弹'),
    buildWidgetSpecAssistPrompt('一个翻盖打火机')
  ]) {
    assert.match(prompt, /正文、标题、说明、注释、铭文不是每个道具的通用组成部分/)
    assert.match(prompt, /零叙事字段、完全无可见文字/)
    assert.match(prompt, /字段名、标记值和组件元数据不等于应显示在器物上的文案/)
    assert.match(prompt, /腕表、打火机、头盔、酒杯、香水/)
    assert.match(prompt, /fieldNames 为 1～6 个位置字段，minFields 至少为 1/)
    assert.match(prompt, /演示、调试、测试、使用方法提示仅放在独立预览外框/)
  }
  const assist = buildWidgetSpecAssistPrompt('香水')
  assert.match(assist, /"fieldNames": \["初始状态"\],\s+"minFields": 1/)
  assert.doesNotMatch(assist, /"fieldNames": \["字段1", "字段2", "字段3"\]/)
})

test('独立型号不受两组示例限制，奇幻多型号按真实结构共同生成，真实单件不强加变种', () => {
  const plan = buildWidgetSpecAssistPrompt('飞行扫帚')
  assert.match(plan, /明确不同型号（含奇幻世界观里的不同真实设定）/)
  assert.match(plan, /fieldNames 中设置器物种类字段/)
  assert.match(plan, /种类不写入 skinPresets/)
  for (const prompt of [buildWidgetDesignPrompt(minimal), buildWidgetIteratePrompt(minimal, html(''), '调整')]) {
    assert.match(prompt, /光轮2000、光轮2001、火弩箭/)
    assert.match(prompt, /同一图集中批量生成各类独立素材/)
    assert.match(prompt, /不能把同一造型换色当不同种类/)
    assert.match(prompt, /玩家明确指定单一具体器物或确无合理变体时才省略多款/)
    assert.match(prompt, /切换种类时仅更新种类字段，保留其他剧情内容/)
    assert.match(prompt, /切换剧情示例时保留当前种类/)
  }
})

test('两组示例用实际物理数据、分页和纹理排字规则只适用于有内容需求的器物', () => {
  const prompt = buildWidgetDesignPrompt(minimal)
  assert.match(prompt, /两组剧情示例仅用于验证实际用途或物理数据变化/)
  assert.match(prompt, /若只有种类字段，固定种类用两组实际操作\/状态路径验证/)
  assert.match(prompt, /仅当器物真实承载可变长正文时/)
  assert.match(prompt, /无字器物不设计正文区域或分页器/)
  assert.match(prompt, /无文字的组件无需实现正文排版引擎或分页/)
  assert.doesNotMatch(prompt, /优雅展开\/滚动/)
  assert.match(prompt, /plain.*仅以可复制文字表达已有字段及实际状态/)
  assert.match(prompt, /inspectWidgetHtml.*mountWidgetSandbox.*受限 iframe/)
  assert.match(prompt, /frames\.onVisibility/)
  assert.match(prompt, /40 张混合卡/)
  assert.match(buildWidgetTexturePrompt('金属打火机外壳'), /仅当美术描述明确需要真实文字区域时才为其留白/)
  assert.match(buildWidgetTexturePrompt('金属打火机外壳'), /没有文字用途的部件保留完整材质和结构，不留空白文字板/)
  assert.match(buildWidgetDesignPrompt(letter), /长正文时才分页/)
})

test('默认示例只含方位指针所需数据，其他器物不意外继承罗盘数据', () => {
  assert.deepEqual(DEFAULT_WIDGET_SPEC.fieldNames, ['方位读数'])
  assert.deepEqual(DEFAULT_WIDGET_SPEC.sample, ['北偏东 32°'])
  assert.equal(DEFAULT_WIDGET_SPEC.minFields, 1)
  const other = normalizeWidgetSpec({ ...minimal, sample: [] })
  assert.deepEqual(other.sample, ['示例初始状态'])
  assert.doesNotMatch(buildWidgetDesignPrompt(DEFAULT_WIDGET_SPEC), /备注线索|雾港旧码头|指针在灯塔方向微微颤动/)
})

test('实际导入、存储及宿主标记解析支持只有一个非叙事字段，同时保留信件真实文字字段', async () => {
  const json = new Map()
  const store = createPaperWidgetStore({ store: {
    async readJson(key) { return json.has(key) ? structuredClone(json.get(key)) : null },
    async writeJson(key, value) { json.set(key, structuredClone(value)) }
  } })
  for (const spec of [minimal, letter, { ...minimal, name:'酒杯', trigger:'酒杯',
    fieldNames:['器物种类','液位'], minFields:2, sample:['高脚杯','半满'] }]) {
    const checked = inspectWidgetHtml(html(manifestTag(buildWidgetDesignPrompt(spec))))
    assert.deepEqual(checked.fieldNames, spec.fieldNames)
    assert.deepEqual(checked.sample, spec.sample)
    assert.equal(checked.minFields, spec.minFields)
    const {widget} = await store.save(checked)
    const saved = await store.get(widget.id)
    assert.deepEqual(saved.fieldNames, spec.fieldNames)
    assert.deepEqual(saved.skinPresets, [])
    const item = { ...widget, key: 'studio/' + widget.id, template: 'widget' }
    const compiled = compileReading({ enabled:true, selected:[item.key], groups:[{id:'studio',items:[item]}] })
    const block = splitReading('【' + [spec.trigger,...spec.sample].join('｜') + '】', compiled)?.[0]
    assert.equal(block.show, true)
    assert.deepEqual(block.fields, spec.sample)
    assert.doesNotMatch(compiled.prompt, /抬头=|印章=|封条=|徽章=/)
  }
  const invalid = { version:1, ...minimal, fieldNames:[], minFields:0, sample:[] }
  assert.throws(()=>inspectWidgetHtml(html('<script type="application/json" id="paper-theater-widget">'+JSON.stringify(invalid)+'</script>')), /字段/)
})

test('工作台 Skill 与当前生成器的可复制提示词同步', async () => {
  const skill = await readFile(new URL('../skills/paper-widget/SKILL.md', import.meta.url), 'utf8')
  assert.match(skill, /零叙事字段、完全无可见文字/)
  assert.match(skill, /光轮2000、光轮2001、火弩箭/)
  assert.match(skill, /实际存在可变长正文时/)
  assert.match(skill, /无字器物不新增文字区或分页/)
  assert.match(skill, /40 张混合卡/)
  const exported = await readFile(new URL('../output/widget-demo-prompt.md', import.meta.url), 'utf8')
  assert.equal(exported, buildWidgetDesignPrompt(DEFAULT_WIDGET_SPEC) + '\n')
})
