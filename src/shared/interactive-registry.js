import { isLayoutOrnament } from './layout.js'

// 互动卡片的语义注册表。
// 这里保存的是运行时契约，不会写入 dsh.paper-theater/1 的素材包。

export const INTERACTIVE_CATEGORIES = Object.freeze([
  'reveal', 'browse', 'operate', 'info', 'resolve', 'decide'
])

export const INTERACTIVE_ACTIONS = Object.freeze([
  'reveal', 'flip', 'navigate', 'inspect', 'activate',
  'consume', 'draw', 'select', 'input', 'confirm'
])

export const INTERACTIVE_FIELD_TYPES = Object.freeze([
  'text', 'richtext', 'number', 'image', 'list',
  'messages', 'options', 'metrics', 'location', 'datetime'
])

// 保留旧的 templates 形状。第一个元素是历史上显示在触发词前的分组标签。
export const LEGACY_TEMPLATE_LABELS = Object.freeze({
  scene: ['插画', '章次或题注', '标题', '副题'],
  polaroid: ['互动卡片', '画面说明', '题字', '日期或署名'],
  letter: ['互动卡片', '标题', '信件正文', '落款'],
  postcard: ['互动卡片', '标题', '留言', '署名'],
  ticket: ['互动卡片', '出发地', '目的地', '时间', '票根线索'],
  telegram: ['互动卡片', '编号', '密文正文', '发件与时间'],
  map: ['互动卡片', '标题', '地点手记'],
  diary: ['互动卡片', '日期或标题', '手记正文', '夹藏便笺'],
  archive: ['互动卡片', '标题', '编号', '正文', '批注'],
  newspaper: ['互动卡片', '刊名', '日期', '标题', '正文'],
  scroll: ['互动卡片', '标题', '正文', '落款'],
  watch: ['互动卡片', '名称', '时间', '铭文', '落款'],
  tarot: ['互动卡片', '牌名', '正逆位', '关键词', '牌义'],
  receipt: ['互动卡片', '标题', '时间或编号', '条目明细', '合计或备注'],
  phone: ['互动卡片', '联系人', '时间', '聊天记录', '备注'],
  vitals: ['互动卡片', '名称', '指标', '变化', '备注'],
  widget: ['互动卡片'],
  chapter: ['排版组件', '章次', '标题', '题注'],
  aside: ['排版组件', '注题', '注释'],
  note: ['排版组件', '正文', '署名'],
  quote: ['排版组件', '引文', '出处'],
  divider: ['排版组件', '分隔文字'],
  dropcap: ['排版组件']
})

const CATEGORY_BY_TEMPLATE = Object.freeze({
  scene: 'reveal', polaroid: 'reveal', letter: 'reveal', postcard: 'reveal',
  ticket: 'operate', telegram: 'reveal', map: 'browse', diary: 'browse',
  archive: 'browse', newspaper: 'browse', scroll: 'reveal', watch: 'operate',
  tarot: 'resolve', receipt: 'operate', phone: 'browse', vitals: 'info',
  widget: 'operate', chapter: 'reveal', aside: 'reveal', note: 'reveal',
  quote: 'reveal', divider: 'reveal', dropcap: 'reveal'
})

const ACTIONS_BY_TEMPLATE = Object.freeze({
  scene: ['reveal'], polaroid: ['reveal', 'flip'], letter: ['reveal', 'flip', 'inspect'],
  postcard: ['reveal', 'flip'], ticket: ['activate', 'consume'], telegram: ['reveal', 'inspect'],
  map: ['navigate', 'inspect'], diary: ['navigate', 'inspect'], archive: ['navigate', 'inspect'],
  newspaper: ['navigate', 'inspect'], scroll: ['reveal', 'flip', 'inspect'], watch: ['inspect', 'activate'],
  tarot: ['draw', 'reveal'], receipt: ['inspect', 'consume'], phone: ['navigate', 'inspect'],
  vitals: ['inspect'], widget: ['inspect', 'activate'], chapter: ['reveal'], aside: ['reveal'],
  note: ['reveal'], quote: ['reveal'], divider: ['reveal'], dropcap: []
})

const FIELD_KEYS_BY_TEMPLATE = Object.freeze({
  scene: ['caption', 'title', 'subtitle'], polaroid: ['description', 'inscription', 'date'],
  letter: ['title', 'body', 'signature'], postcard: ['title', 'message', 'signature'],
  ticket: ['from', 'to', 'time', 'clue'], telegram: ['number', 'body', 'sender'],
  map: ['title', 'entries'], diary: ['heading', 'body', 'note'],
  archive: ['title', 'number', 'body', 'note'], newspaper: ['publication', 'date', 'headline', 'body'],
  scroll: ['title', 'body', 'signature'], watch: ['name', 'time', 'inscription', 'signature'],
  tarot: ['card', 'direction', 'keywords', 'meaning'], receipt: ['title', 'time', 'entries', 'total'],
  phone: ['contact', 'time', 'messages', 'note'], vitals: ['name', 'metrics', 'change', 'note'],
  chapter: ['chapter', 'title', 'caption'], aside: ['title', 'body'], note: ['body', 'signature'],
  quote: ['quote', 'source'], divider: ['label'], dropcap: []
})

const FIELD_TYPES_BY_TEMPLATE = Object.freeze({
  scene: ['text', 'text', 'text'], polaroid: ['richtext', 'text', 'datetime'],
  letter: ['text', 'richtext', 'text'], postcard: ['text', 'richtext', 'text'],
  ticket: ['location', 'location', 'datetime', 'richtext'], telegram: ['number', 'richtext', 'datetime'],
  map: ['text', 'location'], diary: ['datetime', 'richtext', 'richtext'],
  archive: ['text', 'text', 'richtext', 'richtext'], newspaper: ['text', 'datetime', 'text', 'richtext'],
  scroll: ['text', 'richtext', 'text'], watch: ['text', 'datetime', 'richtext', 'text'],
  tarot: ['text', 'options', 'text', 'richtext'], receipt: ['text', 'datetime', 'list', 'text'],
  phone: ['text', 'datetime', 'messages', 'text'], vitals: ['text', 'metrics', 'text', 'richtext'],
  chapter: ['text', 'text', 'text'], aside: ['text', 'richtext'], note: ['richtext', 'text'],
  quote: ['richtext', 'text'], divider: ['text'], dropcap: []
})

const REQUIRED_BY_TEMPLATE = Object.freeze({
  scene: [false, false, false], polaroid: [true, true, false], letter: [true, true, true], postcard: [true, true, true],
  ticket: [true, true, true, false], telegram: [true, true, true], map: [true, true], diary: [true, true, false],
  archive: [true, true, true, false], newspaper: [true, true, true, true], scroll: [true, true, true],
  watch: [true, true, true, true], tarot: [true, true, true, true], receipt: [true, true, true, false],
  phone: [true, true, true, false], vitals: [true, true, true, false], chapter: [true, true, false],
  aside: [true, true], note: [true, true], quote: [true, true], divider: [true], dropcap: []
})

// Registry-owned examples and prompt hints. Material packs keep their own
// sample values. These defaults are used by editors and plain-text previews.
const SAMPLE_BY_TEMPLATE = Object.freeze({
  scene: [], polaroid: ['雨后的街角书店', '我们第一次见面的地方。', '2016.08.17'],
  letter: ['一封未署名的信', '等灯塔第三次亮起，沿石阶往下走。', '林屿'],
  postcard: ['北岸灯塔', '这里的海和你说的一样蓝。', '林屿 · 寄自雾港'],
  ticket: ['雾港渡口', '白鹭岛', '23:40', '潮退之时，寻第三盏灯。'],
  telegram: ['0719', '第三盏灯已经熄灭。不要上最后一班船。', 'L.Y. · 23:17'],
  map: ['雾港及邻海', '雾港栈桥:廿三时四十分；第三盏灯:数到第七下它又亮了。'],
  diary: ['十二月三日 · 西堤', '雾把港口擦得只剩下三盏灯。', '潮退之前，去旧塔下。'],
  archive: ['旧塔维修记录', 'A-17', '灯室钥匙已交还，值班簿却少了最后一页。', '请核对签收时间。'],
  newspaper: ['海岸晨报', '八月十七日', '渡轮今晚复航', '通往白鹭岛的航线今晚将恢复运营。'],
  scroll: ['渡海图记', '潮退后，沿着礁石上的白线走。', '守塔人'],
  watch: ['黄铜怀表', '23:40:00', '愿你总能赶上回家的船。', '父亲'],
  tarot: ['星辰', '正位', '希望 · 远方', '北方的星光在海上划出一条新的航线。'],
  receipt: ['港口杂货铺', '08-17 22:35', '灯油 12.00;火柴 2.00', '合计 14.00'],
  phone: ['林屿', '23:17', '林屿: 船要开了。;我: 在哪里见？', '未读消息'],
  vitals: ['观察室', '心率=82→83→82;血氧=97', '平稳', '她的手指轻轻动了一下。'],
  chapter: ['第一章', '潮汐', '退潮之前'], aside: ['燕鸥', '认得回家那条路的鸟。'],
  note: ['柜台下面留着热柠檬茶。', '店主'], quote: ['认得回家那条路的鸟。', '父亲的手记'],
  divider: ['退潮之前'], dropcap: [], widget: []
})

const PROMPT_HINT_BY_TEMPLATE = Object.freeze({
  ticket: '时间字段允许使用“午夜”等叙事文本，票根线索可省略。',
  map: '地点手记沿用“地名:手记”并以分号分隔。',
  diary: '正文可用 // 分段自动分页，夹藏便笺可省略。',
  receipt: '条目明细沿用分号分隔。',
  phone: '聊天记录沿用“说话人: 消息”并以分号分隔。',
  vitals: '指标可用“心率=82→83;血氧=97”等旧格式。',
  tarot: '指定牌直接写牌名和正逆位。需要玩家抽牌时使用“随机”，写完标记后停笔。'
})

// 主题包只保存旧字段。分类通过 ID 在内存中补充，因而不会改变 dsh.paper-theater/1。
const BUILTIN_THEME_CATEGORIES = Object.freeze({
  'sorting-hat': 'reveal', 'potion-bottle': 'reveal', 'magic-mirror': 'reveal', pensieve: 'reveal',
  'crystal-ball': 'reveal', 'magical-letter': 'reveal', 'wand-case': 'reveal', 'chocolate-frog': 'reveal',
  'horcrux-locket': 'reveal', 'gringotts-vault': 'reveal', 'magical-two-way-mirror': 'reveal',
  'marauder-map': 'browse', 'daily-prophet': 'browse', 'annotated-grimoire': 'browse', 'magical-suitcase': 'browse',
  'golden-snitch': 'operate', 'rune-seal': 'operate', 'time-turner': 'operate', 'ink-diary': 'operate',
  'magic-ticket': 'operate', remembrall: 'operate', deluminator: 'operate', 'monster-book': 'operate',
  'invisibility-cloak': 'operate', 'magic-flying-broom': 'operate', 'hogwarts-house-pin': 'operate',
  'floo-fireplace': 'operate', 'magical-contract-scroll': 'operate', 'house-gem-hourglasses': 'info',
  'family-status-clock': 'info', 'wanted-notice': 'info'
})

const themeSpecs = new Map(Object.entries(BUILTIN_THEME_CATEGORIES).map(([id, category]) => [id, Object.freeze({ id, category, stateVersion: 1 })]))
export const THEME_ITEM_REGISTRY = Object.fromEntries(themeSpecs)
export const themeItemRegistry = THEME_ITEM_REGISTRY
export function getThemeItemSpec(id) { return themeSpecs.get(String(id || '')) || null }
export function listThemeItemSpecs() { return [...themeSpecs.values()].map(clone) }
export function categoryForThemeItem(id) { return getThemeItemSpec(id)?.category || null }

const clone = value => JSON.parse(JSON.stringify(value))
const freezeSpec = raw => {
  const spec = clone(raw)
  spec.fields = spec.fields.map(field => Object.freeze({ ...field }))
  spec.actions = Object.freeze([...spec.actions])
  spec.sample = Object.freeze([...(spec.sample || [])])
  spec.fields = Object.freeze(spec.fields)
  return Object.freeze(spec)
}
const valid = (value, list) => typeof value === 'string' && list.includes(value)
const safeTemplateKey = value => typeof value === 'string' && /^[a-z][a-z0-9_-]*$/.test(value)

function dynamicFieldKey(label, index, used) {
  const base = safeTemplateKey(label) ? label : 'field' + (index + 1)
  let key = base
  let suffix = 2
  while (used.has(key)) key = base + '_' + suffix++
  used.add(key)
  return key
}

export function syntaxForFields(trigger = '触发词', fields = []) {
  return '【' + [trigger, ...fields.map(field => field.label + (field.required ? '' : '(可选)'))].join('｜') + '】'
}

export function validateTemplateSpec(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new TypeError('模板注册项必须是对象')
  if (!safeTemplateKey(raw.template)) throw new TypeError('模板键无效')
  if (!valid(raw.category, INTERACTIVE_CATEGORIES)) throw new TypeError('模板类别无效：' + raw.template)
  if (!Array.isArray(raw.fields)) throw new TypeError('模板字段必须是数组：' + raw.template)
  const keys = new Set()
  for (const field of raw.fields) {
    if (!field || typeof field !== 'object' || !safeTemplateKey(field.key) || keys.has(field.key)) throw new TypeError('模板字段键重复或无效：' + raw.template)
    if (typeof field.label !== 'string' || !field.label.trim() || field.label.trim() !== field.label || /[【】｜|\r\n]/.test(field.label)) throw new TypeError('模板字段标签无效：' + raw.template)
    if (!valid(field.type, INTERACTIVE_FIELD_TYPES)) throw new TypeError('模板字段类型无效：' + field.key)
    if (typeof field.required !== 'boolean') throw new TypeError('模板字段 required 必须是布尔值：' + field.key)
    keys.add(field.key)
  }
  if (!Array.isArray(raw.actions) || raw.actions.some(action => !valid(action, INTERACTIVE_ACTIONS))) throw new TypeError('模板动作无效：' + raw.template)
  if (!Number.isSafeInteger(raw.stateVersion) || raw.stateVersion < 1) throw new TypeError('模板 stateVersion 无效：' + raw.template)
  if (raw.sample !== undefined && (!Array.isArray(raw.sample) || raw.sample.some(value => typeof value !== 'string'))) throw new TypeError('模板示例无效：' + raw.template)
  if (raw.prompt !== undefined && typeof raw.prompt !== 'string') throw new TypeError('模板提示词无效：' + raw.template)
  return true
}

function makeSpec(template) {
  const labels = LEGACY_TEMPLATE_LABELS[template] || ['互动卡片']
  const keys = FIELD_KEYS_BY_TEMPLATE[template] || labels.slice(1).map((_, i) => 'field' + (i + 1))
  const types = FIELD_TYPES_BY_TEMPLATE[template] || keys.map(() => 'text')
  const required = REQUIRED_BY_TEMPLATE[template] || keys.map(() => true)
  const fields = keys.map((key, index) => ({ key, label: labels[index + 1] || key, type: types[index] || 'text', required: required[index] ?? true }))
  const spec = {
    template,
    category: CATEGORY_BY_TEMPLATE[template] || 'operate',
    fields,
    actions: [...(ACTIONS_BY_TEMPLATE[template] || [])],
    stateVersion: 1,
    sample: [...(SAMPLE_BY_TEMPLATE[template] || [])]
  }
  spec.prompt = syntaxForFields('触发词', fields) + (PROMPT_HINT_BY_TEMPLATE[template] ? ' ' + PROMPT_HINT_BY_TEMPLATE[template] : '')
  validateTemplateSpec(spec)
  return spec
}

const specs = new Map(Object.keys(LEGACY_TEMPLATE_LABELS).map(template => [template, makeSpec(template)]))
export const TEMPLATE_REGISTRY = Object.fromEntries([...specs].map(([key, value]) => [key, freezeSpec(value)]))
export const templateRegistry = TEMPLATE_REGISTRY

export function registerTemplate(raw, { replace = false } = {}) {
  validateTemplateSpec(raw)
  if (specs.has(raw.template) && !replace) throw new Error('模板已注册：' + raw.template)
  const spec = freezeSpec(raw)
  specs.set(spec.template, spec)
  TEMPLATE_REGISTRY[spec.template] = spec
  return spec
}

export function getTemplateSpec(template) { return specs.get(typeof template === 'string' ? template : template?.template) || null }
export const templateSpec = getTemplateSpec
export function listTemplateSpecs() { return [...specs.values()].map(clone) }
export function categoryForTemplate(template) { return getTemplateSpec(template)?.category || null }
export const categoryOfTemplate = categoryForTemplate
export function actionsForTemplate(template) { return [...(getTemplateSpec(template)?.actions || [])] }

export function fieldsForTemplate(template, item = null) {
  if (item?.template === 'widget' && Array.isArray(item.fieldNames) && item.fieldNames.length) {
    const count = item.fieldNames.length
    const requestedMin = Number(item.minFields)
    const min = Number.isFinite(requestedMin) ? Math.max(1, Math.min(count, Math.trunc(requestedMin))) : count
    const used = new Set()
    return item.fieldNames.map((rawLabel, index) => {
      const label = String(rawLabel || '字段' + (index + 1)).trim() || '字段' + (index + 1)
      return { key: dynamicFieldKey(label, index, used), label, type: 'text', required: index < min }
    })
  }
  const fields = (getTemplateSpec(template)?.fields || []).map(clone)
  if (template === 'divider' && isLayoutOrnament(template, item?.ornament)) {
    const label = fields.find(field => field.key === 'label')
    if (label) label.required = false
  }
  return fields
}
export const fieldSpecsForTemplate = fieldsForTemplate

export function exampleForTemplate(templateOrItem) {
  const item = templateOrItem && typeof templateOrItem === 'object' ? templateOrItem : null
  const spec = getTemplateSpec(item?.template || templateOrItem)
  if (!spec) return []
  return [...(Array.isArray(item?.sample) ? item.sample : spec.sample || [])]
}
export const sampleForTemplate = exampleForTemplate
export const exampleForItem = exampleForTemplate

function fieldValue(values, field, index) {
  if (Array.isArray(values)) return values[index] ?? ''
  if (!values || typeof values !== 'object') return ''
  const byKey = Object.hasOwn(values, field.key) ? values[field.key] : undefined
  return byKey ?? (Object.hasOwn(values, field.label) ? values[field.label] : undefined) ?? ''
}

export function mapTemplateFields(templateOrItem, values = []) {
  const item = typeof templateOrItem === 'object' ? templateOrItem : null
  const template = item?.template || templateOrItem
  const fields = fieldsForTemplate(template, item)
  return Object.fromEntries(fields.map((field, index) => [field.key, fieldValue(values, field, index)]))
}
export const parseTemplateFields = mapTemplateFields
export const fieldsObject = mapTemplateFields

export function plainText(templateOrItem, values, { includeLabels = true, includeTitle = true } = {}) {
  const item = templateOrItem && typeof templateOrItem === 'object' ? templateOrItem : null
  const template = item?.template || templateOrItem
  const fields = fieldsForTemplate(template, item)
  const list = values === undefined ? exampleForTemplate(item || template) : values
  const title = item?.name || item?.trigger || template || '互动卡片'
  const lines = includeTitle ? [String(title)] : []
  fields.forEach((field, index) => {
    const value = String(fieldValue(list, field, index))
    if (value) lines.push(includeLabels ? field.label + '：' + value : value)
  })
  return lines.join('\n')
}
export const toPlainText = plainText
export const renderPlainText = plainText

export function promptForTemplate(templateOrItem) {
  const item = templateOrItem && typeof templateOrItem === 'object' ? templateOrItem : null
  const spec = getTemplateSpec(item?.template || templateOrItem)
  if (!spec) return ''
  const fields = fieldsForTemplate(spec.template, item)
  const syntax = syntaxForFields(item?.trigger || '触发词', fields)
  const registered = typeof spec.prompt === 'string' ? spec.prompt.trim() : ''
  const registeredSyntax = syntaxForFields('触发词', spec.fields || [])
  if (registered.startsWith(registeredSyntax)) {
    return syntax + registered.slice(registeredSyntax.length)
  }
  return [syntax, registered].filter(Boolean).join(' ')
}
export const templatePrompt = promptForTemplate
export const promptForItem = promptForTemplate

export function categoryForItem(item) {
  if (!item || typeof item !== 'object') return null
  const candidates = [item.themeId, item.theme, item.id, item.widgetId]
    .filter(value => typeof value === 'string')
    .flatMap(value => [value, value.slice(value.lastIndexOf('/') + 1)])
  for (const candidate of candidates) {
    if (BUILTIN_THEME_CATEGORIES[candidate]) return BUILTIN_THEME_CATEGORIES[candidate]
  }
  return categoryForTemplate(item.template) || 'operate'
}
export const classifyItem = categoryForItem

export function describeItem(item) {
  if (!item || typeof item !== 'object') return null
  const fields = fieldsForTemplate(item.template, item)
  const sample = exampleForTemplate(item)
  return {
    category: categoryForItem(item),
    actions: actionsForTemplate(item.template),
    fields,
    fieldSpecs: fields,
    stateVersion: Number.isSafeInteger(item.widgetVersion) && item.widgetVersion > 0
      ? item.widgetVersion
      : getTemplateSpec(item.template)?.stateVersion || 1,
    sample,
    example: sample,
    prompt: promptForTemplate(item),
    plainText: plainText(item),
    toPlainText: values => plainText(item, values)
  }
}
export function annotateItem(item) {
  const description = describeItem(item)
  if (!description) return item
  // 条目会通过宿主 RPC 传输，运行时投影只保留可结构化克隆的字段。
  const { toPlainText, ...serializable } = description
  return { ...item, ...serializable }
}

export function buildInteractiveRegistry(input = {}) {
  const groups = Array.isArray(input) ? [{ items: input }] : Array.isArray(input.groups) ? input.groups : [{ items: input.items || [] }]
  const items = groups.flatMap(group => (group.items || []).filter(Boolean).map(annotateItem))
  const byCategory = Object.fromEntries(INTERACTIVE_CATEGORIES.map(category => [category, []]))
  for (const item of items) byCategory[item.category || 'operate'].push(item)
  const themeItems = listThemeItemSpecs()
  return { templates: listTemplateSpecs(), themeItems, items, byCategory, categories: INTERACTIVE_CATEGORIES }
}
export const createInteractiveRegistry = buildInteractiveRegistry
export const THEME_ITEM_CATEGORIES = BUILTIN_THEME_CATEGORIES
