import { activeLayout, layoutOrnament } from './layout.js'
import { isPlayerText, playerPreferences, nodePrompt, validateInteractionNodes } from './interaction-nodes.js'
import {
  LEGACY_TEMPLATE_LABELS,
  fieldsForTemplate,
  mapTemplateFields,
  syntaxForFields,
  promptForItem,
  getTemplateSpec,
  annotateItem
} from './interactive-registry.js'

export {
  INTERACTIVE_CATEGORIES, INTERACTIVE_ACTIONS, INTERACTIVE_FIELD_TYPES,
  LEGACY_TEMPLATE_LABELS, TEMPLATE_REGISTRY, templateRegistry,
  validateTemplateSpec, registerTemplate, getTemplateSpec, templateSpec,
  listTemplateSpecs, categoryForTemplate, categoryOfTemplate, actionsForTemplate,
  fieldsForTemplate, fieldSpecsForTemplate, mapTemplateFields, parseTemplateFields,
  fieldsObject, exampleForTemplate, sampleForTemplate, exampleForItem,
  syntaxForFields,
  plainText, toPlainText, renderPlainText, promptForTemplate, templatePrompt, promptForItem, categoryForItem,
  classifyItem, describeItem, annotateItem, buildInteractiveRegistry,
  createInteractiveRegistry, THEME_ITEM_CATEGORIES, THEME_ITEM_REGISTRY,
  themeItemRegistry, getThemeItemSpec, listThemeItemSpecs, categoryForThemeItem
} from './interactive-registry.js'

// 请求汇编、管理页预览与两端阅读器共用的纸上剧场数据契约。
// 旧调用方继续获得相同的数组形状。语义字段由注册表统一维护。
export const templates = Object.fromEntries(
  Object.entries(LEGACY_TEMPLATE_LABELS).map(([template, labels]) => [template, [...labels]])
)

export const ART_LIST_TEMPLATES = []
export const FIXED_IMAGE_TEMPLATES = [
  'scene', 'polaroid', 'postcard',
  'letter', 'aside', 'ticket', 'telegram', 'map', 'diary',
  'archive', 'newspaper', 'scroll', 'watch', 'tarot', 'receipt', 'phone', 'vitals'
]
export const EFFECT_TEMPLATES = ['scene', 'polaroid']
export const TEXT_EFFECT_TEMPLATES = ['scene']
export const INTERACTIVE_TEMPLATES = ['letter', 'postcard', 'ticket', 'telegram', 'map', 'diary', 'polaroid', 'archive', 'newspaper', 'scroll', 'watch', 'tarot', 'receipt', 'phone', 'vitals', 'widget']

// 保留旧接口，替换模板后也按当前注册的字段校验。
export const FIELD_BOUNDS = {
  get scene() { return fieldBounds('scene') },
  get ticket() { return fieldBounds('ticket') },
  get diary() { return fieldBounds('diary') }
}

export const TEXT_EFFECTS = {
  none: '无（极简纸墨）',
  letterpress: '活字压印',
  foil: '烫金流光',
  ink: '水墨晕染',
  mist: '雾散浮现',
  seal: '竖排朱印'
}

const TEXT_EFFECT_ALIAS_RULES = [
  ['none', /^(?:none|plain|无|极简|极简纸墨|普通|关闭)$/i],
  ['letterpress', /letterpress|emboss|压印|活字|凸版|凹印|浮雕/i],
  ['foil', /foil|gold|gilt|烫金|流光|鎏金|金箔|金属/i],
  ['ink', /ink|wash|水墨|晕染|墨迹|洇开|宣纸/i],
  ['mist', /mist|fade|spread|雾散|浮现|舒展|轻雾/i],
  ['seal', /seal|vertical|stamp|竖排|朱印|印章|书卷|题跋/i]
]

export function normalizeTextEffect(raw) {
  const s = String(raw || '').trim()
  if (!s) return ''
  if (Object.hasOwn(TEXT_EFFECTS, s)) return s
  for (const [key, label] of Object.entries(TEXT_EFFECTS)) {
    if (label === s) return key
  }
  for (const [key, pattern] of TEXT_EFFECT_ALIAS_RULES) {
    if (pattern.test(s)) return key
  }
  return ''
}

export const LEGACY_CHAPTER_BASE = Object.freeze({
  id: 'coast-heading',
  template: 'chapter',
  name: '章首',
  trigger: '章首',
  sample: ['第一章', '标题', '题注']
})

export function fieldBounds(template, item = null) {
  if (template === 'widget' && item && Array.isArray(item.fieldNames) && item.fieldNames.length) {
    const max = item.fieldNames.length
    const requestedMin = Number(item.minFields)
    const min = Number.isFinite(requestedMin) ? Math.max(1, Math.min(max, Math.trunc(requestedMin))) : max
    return { min, max }
  }
  if (getTemplateSpec(template)) {
    const registeredFields = fieldsForTemplate(template, item)
    return {
      min: registeredFields.filter(field => field.required).length,
      max: registeredFields.length
    }
  }
  const n = Math.max(0, (templates[template]?.length || 1) - 1)
  return { min: n, max: n }
}

export const SKIN_PRESETS = {
  'vintage-cream': '旧棉纸',
  'kraft-archive': '牛皮档案',
  'midnight-foil': '暗夜烫金',
  'modern-card': '现代白卡',
  'antique-vellum': '羊皮古卷'
}

export const EMBLEM_PRESETS = {
  tern: '燕鸥',
  anchor: '海锚',
  compass: '罗盘',
  star: '星芒',
  crown: '皇冠',
  feather: '羽翼',
  wreath: '花环',
  none: '无'
}

// 通用道具直接保存原组件的材质名，管理页、行内标记和导出包共用。
export const PROP_MATERIALS = {
  archive: ['牛皮档案', '旧棉纸夹', '深色植鞣皮+纸', '现代白卡', '暗夜烫金'],
  newspaper: ['旧新闻纸', '现代白纸', '牛皮粗纤维', '宣纸水墨', '暗夜烫金'],
  scroll: ['羊皮古卷', '宣纸水墨', '旧棉纸', '暗夜烫金', '现代绘图纸'],
  watch: ['古旧黄铜', '拉丝冷银', '哑光黑铁', '鎏金珐琅', '温润青玉镶嵌'],
  tarot: ['古典烫金棉纸', '黑夜暗金', '冷银星图', '东方宣纸水墨', '现代全息覆膜'],
  receipt: ['雾瓷白', '曜石黑', '拉丝银', '冰川薄荷', '深海蓝'],
  phone: ['拉丝钛', '深色磨砂', '陶瓷', '透明半哑光', '复古塑料'],
  vitals: ['现代医疗白塑料', '军用哑黑', '工业拉丝灰', '复古绿 CRT', '未来冷蓝'],
}

export function skinOptions(template) {
  if (!Object.hasOwn(PROP_MATERIALS, template)) return SKIN_PRESETS
  return Object.fromEntries(PROP_MATERIALS[template].map(label => [label, label]))
}

const SKIN_ALIAS_RULES = [
  ['kraft-archive', /kraft|牛皮|档案|黄褐|牛卡/i],
  ['midnight-foil', /midnight|foil|暗夜|黑金|烫金|深蓝|夜色|黑底/i],
  ['modern-card', /modern|minimal|现代|白卡|极简|洁白|纯白|打印/i],
  ['antique-vellum', /vellum|parchment|antique|羊皮|古卷|旧地图|古籍|手卷/i],
  ['vintage-cream', /vintage|cream|cotton|旧棉|棉纸|米白|复古|旧纸|暖黄/i]
]

const EMBLEM_ALIAS_RULES = [
  ['tern', /tern|gull|bird|燕鸥|海鸥|飞鸟|鸥/i],
  ['anchor', /anchor|ship|海锚|船锚|锚/i],
  ['compass', /compass|rose|罗盘|指南针|风玫瑰/i],
  ['star', /star|星芒|星星|星/i],
  ['crown', /crown|royal|皇冠|王冠|冕/i],
  ['feather', /feather|quill|wing|羽翼|羽毛|羽笔|翅膀/i],
  ['wreath', /wreath|laurel|花环|月桂|橄榄枝/i],
  ['none', /^(?:none|无|空|不要)$/i]
]

export function normalizeSkinKey(raw) {
  const s = String(raw || '').trim()
  if (!s) return ''
  if (Object.hasOwn(SKIN_PRESETS, s)) return s
  for (const [key, label] of Object.entries(SKIN_PRESETS)) {
    if (label === s) return key
  }
  for (const [key, pattern] of SKIN_ALIAS_RULES) {
    if (pattern.test(s)) return key
  }
  return ''
}

export function normalizeEmblemKey(raw) {
  const s = String(raw || '').trim()
  if (!s) return ''
  if (Object.hasOwn(EMBLEM_PRESETS, s)) return s
  for (const [key, label] of Object.entries(EMBLEM_PRESETS)) {
    if (label === s) return key
  }
  for (const [key, pattern] of EMBLEM_ALIAS_RULES) {
    if (pattern.test(s)) return key
  }
  return ''
}

const PROP_KEY_MAP = {
  风格: 'skin', 材质: 'skin', skin: 'skin',
  抬头: 'header', 机构: 'header', header: 'header',
  印章: 'stamp', 章: 'stamp', stamp: 'stamp',
  封条: 'tape', 保密: 'tape', tape: 'tape',
  封印: 'seal', 警示: 'seal', seal: 'seal',
  徽章: 'emblem', 纹章: 'emblem', emblem: 'emblem',
  色调: 'accent', 颜色: 'accent', accent: 'accent',
  票种: 'sub', 副标: 'sub', 副标题: 'sub', 副题: 'sub', sub: 'sub', subtitle: 'subtitle'
}

const propNames = Object.keys(PROP_KEY_MAP).join('|')
const PROP_PATTERN = new RegExp('^(' + propNames + ')\\s*[=＝]\\s*(.+)$', 'i')
// 兼容模型把属性写到右括号外的情况。仅接受空格分开的已知属性，避免吞掉后续正文。
const outsideProp = String.raw`(?:${propNames})[=＝][^\s【】|｜]+`
export const MARKER_PATTERN = new RegExp(String.raw`^[ \t　]*【[^【】\r\n]+】(?:[ \t　]*${outsideProp}(?:[ \t　]+${outsideProp})*)?[ \t　]*$`, 'gmi')
const markerLine = new RegExp(MARKER_PATTERN.source, 'i')
const SCENE_PROP_PATTERN = /^(字效|文字特效|特效|排版|textEffect)\s*[=＝]\s*(.+)$/i

const WIDGET_EMBLEM_ALIASES = {
  ...EMBLEM_PRESETS,
  wing: '羽翼',
  seal: '圆章',
  gear: '齿轮',
  crest: '纹章'
}

const WIDGET_EMBLEM_RULES = [
  ...EMBLEM_ALIAS_RULES,
  ['wing', /wing|羽翼|翼/i],
  ['seal', /seal|圆章|印记/i],
  ['gear', /gear|齿轮|几何/i],
  ['crest', /crest|纹章|盾徽/i]
]

export function normalizeWidgetSkin(raw, item) {
  const s = String(raw || '').trim()
  if (!s || /[\r\n]/.test(s)) return ''
  const presets = Array.isArray(item?.skinPresets) ? item.skinPresets : []
  for (const p of presets) {
    if (!p || typeof p !== 'object') continue
    if (p.key === s || p.label === s || (Array.isArray(p.aliases) && p.aliases.includes(s))) {
      return p.key
    }
  }
  // 自定义小组件保留未命中的合法关键词，交给组件自身按别名回退。
  return s
}

export function normalizeWidgetEmblem(raw) {
  const s = String(raw || '').trim()
  if (!s) return ''
  if (Object.hasOwn(WIDGET_EMBLEM_ALIASES, s)) return s
  for (const [key, label] of Object.entries(WIDGET_EMBLEM_ALIASES)) {
    if (label === s) return key
  }
  for (const [key, pattern] of WIDGET_EMBLEM_RULES) {
    if (pattern.test(s)) return key
  }
  return ''
}

const INTERACTIVE_SKIN_PROMPT = '内置互动卡片可选属性（不写则用默认）：风格按本件列出的名称填写，未列出时可用风格=旧棉纸/牛皮档案/暗夜烫金/现代白卡/羊皮古卷，抬头=…，印章=…，封条=…，徽章=燕鸥/海锚/罗盘/星芒/皇冠/羽翼/花环/无。'

const SCENE_TEXT_PROMPT = '插画支持纯图（只写【触发词】）或在图片下方独立排版文字（不在图片上叠字）：1 项为题注，2～3 项可作章节首页（章次｜标题｜副题）；末尾可按需附 字效=活字压印/烫金流光/水墨晕染/雾散浮现/竖排朱印/无。'

export const effects = { still: '静态', mist: '水墨流光', dust: '浮光微粒', curl: '纸页微弯', rive: 'Rive 动画' }

export const SCENES = [
  {
    id: 'ch12',
    title: '第十二楼 · 退潮之前',
    shortTitle: '退潮之前',
    meta: '第 12 楼 · 18:42',
    text: `【海岸版画｜第十二章｜退潮之前｜八月十七日 · 北岸灯塔｜字效=活字压印】

雾散了，灯塔在暮色里亮起。光束扫过栈桥，我看见一个熟悉的背影。那人倚着栏杆，正用鞋尖把一颗石子拨来拨去。

“你迟到了整整十年。”

林屿转过身，把一封信递到我手里。信封微微发潮，暗红的封蜡上印着一只展翅的燕鸥。
【燕鸥旁注｜燕鸥｜父亲总说，认得回家那条路的鸟，尾巴上都带着一把剪刀。】

【火漆信｜一封未署名的信｜等灯塔第三次亮起，沿石阶往下走。别忘了带上那把钥匙。｜林屿】

我认得那枚印章。父亲出海的那天早上，它还搁在书桌左边的抽屉里。

【密电｜0719｜第三盏灯已经熄灭。不要上最后一班船。｜L.Y. · 23:17】

【航海图｜雾港及邻海｜雾港栈桥:廿三时四十分，北极燕鸥号离岸时酒馆的窗还亮着。；第三盏灯:前两盏都隐进雾里，数到第七下它又亮了。；白鹭岛:天刚发白，潮水退去，那行细脚印比我先上了岸。】

【章节分隔｜退潮之前】

风里带着盐味。林屿又从大衣口袋里抽出一张边角泛黄的明信片。

【明信片｜北岸灯塔｜这里的海和你说的一样蓝。如果你还记得那把钥匙，就在退潮前来找我。｜林屿 · 寄自雾港】

【海岸版画】`
  },
  {
    id: 'ch11',
    title: '第十一楼 · 雾中渡口',
    shortTitle: '雾中渡口',
    meta: '第 11 楼 · 17:26',
    text: `【海岸版画｜第十一章｜雾中渡口｜字效=雾散浮现】

渡口的钟慢了七分钟。卖票的小窗里，老人正把一叠蓝色的船票扎起来，腕上的银链碰着玻璃。

“今天没有船了。你也要去找那个守灯人吗？”

【船票｜雾港渡口｜白鹭岛｜23:40｜潮退之时，寻第三盏灯。】

他将一张打过孔的旧船票推到窗沿上，又指了指柜台旁的木质便签架。

【便签｜沿旧栈桥走到尽头，潮水退下去时会露出石阶。｜守口老人】

【手记｜十二月三日 · 西堤｜雾把港口擦得只剩下三盏灯。我数了两遍，才敢在纸上画第三盏。旧灯塔早就拆了。不，拆掉的是塔，那盏灯还在。//十二月五日 · 渡口：夜航渡轮没靠岸，船尾却晾着我的蓝围巾。回来时，门缝里多了一张票。｜潮退之前，去旧塔下。别看灯，看它的倒影。敲七下，我来接你。——姐】

窗外细雨未停，远处港口亮起一盏孤灯。`
  },
  {
    id: 'sandbox',
    title: '自定义试写 · 实时换皮',
    shortTitle: '换皮试写',
    meta: '试写沙盒',
    text: `【章节分隔｜插画章节首页与实时换皮】

插画可纯图呈现，也可在图片下方搭配特效文字做章节首页；互动卡片则在末尾附可选属性即可随剧情换皮。

【海岸版画｜终章｜潮落灯明｜八月十七日 · 北岸｜字效=竖排朱印】

【火漆信｜午夜邀约｜十二点整，在红厅壁炉旁等我。｜公爵｜风格=暗夜烫金｜徽章=皇冠】

【密电｜案卷04｜目标已离开码头，勿上末班船。｜特别调查局 · 23:17｜风格=牛皮档案｜抬头=特别调查局｜封条=绝密｜印章=归档】

【拍立得｜海边书店｜十年前躲雨的午后｜2016.08.17｜风格=旧棉纸｜抬头=午后书店｜副题=夏日留影｜徽章=星芒｜印章=珍藏】

【明信片｜海边书店｜把灯留到最后一个人走。｜书店店主｜风格=现代白卡｜抬头=海边书店】`
  }
]

export const marker = item => '【' + [item.trigger, ...item.sample].join('｜') + '】'
// 试读默认让玩家抽，素材包的四字段样例仍用于演示指定牌。
export const previewMarker = item => item.template === 'tarot' ? marker({ ...item, sample: ['随机'] }) : marker(item)
export const syntaxOf = item => {
  if (item.template === 'dropcap') return '自动用于同组章首后的首段'
  return syntaxForFields(item.trigger, fieldsForTemplate(item.template, item))
}
export const matches = (item, value) => item.name === value || item.aliases?.includes(value)

export function summaryOf(catalog) {
  if (!catalog) return ''
  if (!catalog.enabled) return '未开启'
  const compiled = compileReading(catalog)
  return compiled.active.size === 0 ? '选择组件' : compiled.active.size + ' 个组件'
}

export function compileReading(catalog, preview = false) {
  const preferences = playerPreferences(catalog.preferences)
  const selected = new Set(catalog.selected || []), off = new Set(catalog.off || [])
  const words = new Map(), active = new Set(), initials = new Set(), all = new Map()
  const conflicts = new Set(), lines = []
  let hasBuiltinInteractive = false
  let hasScene = false
  for (const group of catalog.groups || []) for (const item of group.items || []) {
    const on = selected.has(item.key) && !off.has(group.id)
    if (item.template === 'dropcap') {
      if (on) initials.add(group.id)
      continue
    }
    for (const word of [item.trigger, ...(item.aliases || [])]) {
      all.set(word, all.has(word) ? null : item)
      if (!on) continue
      if (words.has(word)) conflicts.add(word)
      words.set(word, item)
    }
    if (!on) continue
    active.add(item.key)
    if (item.template === 'scene') hasScene = true
    if (item.template !== 'widget' && INTERACTIVE_TEMPLATES.includes(item.template)) hasBuiltinInteractive = true
    const registryPrompt = item.template === 'tarot' && !preferences.feedback ? syntaxOf(item) : promptForItem(item) || syntaxOf(item)
    const widgetSkins = item.template === 'widget' && Array.isArray(item.skinPresets) && item.skinPresets.length > 1
      ? '可在末尾加｜风格=风格名，可选风格：' + item.skinPresets.map(p => p.label || p.key).filter(Boolean).join('/')
      : ''
    const materials = Object.hasOwn(PROP_MATERIALS, item.template) ? '本件风格：' + PROP_MATERIALS[item.template].join('/') : ''
    const defaultTextEffect = item.template === 'scene' && item.textEffect && item.textEffect !== 'none' && Object.hasOwn(TEXT_EFFECTS, item.textEffect)
      ? '默认字效：' + TEXT_EFFECTS[item.textEffect]
      : ''
    const tarotHint = item.template === 'tarot' && preferences.feedback
      ? '故事中途指定牌时按上式写牌名、正位或逆位、关键词和牌义，直接展示牌面，接着叙事。若让玩家抽牌决定后续走向，在本轮故事末尾单独写【' + item.trigger + '｜随机｜占卜问题】（问题可省略），写完即停。玩家抽牌时才随机产生牌名和正逆位，不要预告或代抽。等收到玩家抽牌结果后，结合牌义和当前情境续写剧情。'
      : ''
    const photoHint = item.template === 'polaroid' ? '无配图时画面说明直接显影，宜简短。题字与日期或署名写在正面白边，抬头、副题、徽章、印章可定制相纸袋。' : ''
    lines.push([registryPrompt, item.note, tarotHint, photoHint, defaultTextEffect, materials, widgetSkins, item.art?.length > 1 && '可选画面：' + [...new Set(item.art.map(a => a.name))].join('、')].filter(Boolean).join('  '))
  }
  const enabled = preview || catalog.enabled
  const nodes = new Map()
  if (enabled && !conflicts.size && catalog.nodes?.length) {
    const items = catalog.groups.flatMap(group => group.items)
    const seen = new Set()
    const repeated = new Set()
    for (const node of catalog.nodes) {
      if (seen.has(node?.id)) repeated.add(node.id)
      seen.add(node?.id)
    }
    for (const raw of catalog.nodes) {
      if (!raw || repeated.has(raw.id) || !active.has(raw.asset) || raw.enabled === false ||
          (!preferences.feedback && raw.feedback !== 'local')) continue
      // 旧绑定的素材可能在更新时已移除或改变模板，不能因此中断普通阅读。
      let node
      try { [node] = validateInteractionNodes([raw], items) } catch { continue }
      nodes.set(node.id, node)
      lines.push(nodePrompt(node, items.find(item => item.key === node.asset)))
    }
  }
  const extraHints = [
    ...(preferences.frequency === 'rare' ? ['尽量少用互动卡片，只在关键情节使用。'] : []),
    ...(preferences.frequency === 'often' ? ['情节合适时可多用互动卡片，不要求固定次数。'] : []),
    ...(nodes.size ? ['仅可在对应素材的标记末尾引用下列节点，不得自创节点或选项。未引用节点时自由阅读。随机塔罗不可附加节点。'] : []),
    ...(hasScene ? [SCENE_TEXT_PROMPT] : []),
    ...(hasBuiltinInteractive ? [INTERACTIVE_SKIN_PROMPT] : [])
  ]
  const prompt = !enabled || !lines.length || conflicts.size ? '' : [
    '纸上剧场',
    '剧情适合时可在正文中另起一段使用以下组件，不必每轮使用。每个组件独占一行，以【开头，以】结束。字段写故事实际内容，字段内不写【】、竖线或换行。',
    ...(hasBuiltinInteractive ? ['可选属性写在最后一个字段之后、】之前，每个属性前加一个｜。格式示例：【触发词｜字段内容｜风格=风格名｜抬头=标题】。】后不要追加属性。'] : []),
    ...extraHints,
    ...lines
  ].join('\n')
  return {
    prompt,
    nodes,
    preferences,
    layout: activeLayout(catalog, preview),
    conflicts: [...conflicts],
    initials,
    active,
    enabled,
    lookup(word) {
      return conflicts.has(word) ? null : words.get(word) || all.get(word)
    }
  }
}

function peelProps(parts, interactive, item = null) {
  if (!interactive) {
    if (!TEXT_EFFECT_TEMPLATES.includes(item?.template)) return { fields: parts, props: {} }
    const props = {}
    let end = parts.length
    while (end > 0) {
      const match = parts[end - 1].match(SCENE_PROP_PATTERN)
      if (!match) break
      const normalized = normalizeTextEffect(match[2])
      if (!normalized) break
      if (!('textEffect' in props)) props.textEffect = normalized
      end--
    }
    return { fields: parts.slice(0, end), props }
  }
  const isWidget = item?.template === 'widget' || Object.hasOwn(PROP_MATERIALS, item?.template)
  const props = {}
  let end = parts.length
  while (end > 0) {
    const raw = parts[end - 1]
    const match = raw.match(PROP_PATTERN)
    if (!match) break
    const key = PROP_KEY_MAP[match[1].toLowerCase()] || PROP_KEY_MAP[match[1]]
    const val = match[2].trim()
    if (!key || !val) break
    if (!(key in props)) props[key] = val
    end--
  }
  if (props.skin) {
    const normalized = isWidget ? normalizeWidgetSkin(props.skin, item) : normalizeSkinKey(props.skin)
    if (normalized) props.skin = normalized
    else delete props.skin
  }
  if (props.emblem) {
    const normalized = isWidget ? normalizeWidgetEmblem(props.emblem) : normalizeEmblemKey(props.emblem)
    if (normalized) props.emblem = normalized
    else delete props.emblem
  }
  return { fields: parts.slice(0, end), props }
}

// 仅处理独立的纯文本标记行；代码块与流式未闭合行留给 Markdown。
export function splitReading(text, compiled, streaming = false) {
  if (!compiled || !text.includes('【')) return null
  const result = []
  let start = 0, fence = '', initial = false
  for (const line of text.matchAll(/[^\r\n]*(?:\r\n|\n|$)/g)) {
    if (!line[0] || streaming && !line[0].endsWith('\n')) break
    const raw = line[0].trim()
    if (fence) {
      if (raw.startsWith(fence) && !raw.replace(new RegExp('^' + fence[0] + '+'), '')) fence = ''
      continue
    }
    const open = raw.match(/^`{3,}|^~{3,}/)
    if (open) { fence = open[0]; continue }
    if (/^(?: {4}|\t)/.test(line[0]) || !markerLine.test(raw)) continue
    const close = raw.indexOf('】')
    const [word, ...rest] = raw.slice(1, close).split(/[|｜]/).map(s => s.trim())
    const item = compiled.lookup(word)
    if (!item) continue
    const interactive = INTERACTIVE_TEMPLATES.includes(item.template)
    const suffix = raw.slice(close + 1).trim()
    const lastField = rest.at(-1)
    if (suffix && !interactive) continue
    if (suffix) rest.push(...suffix.split(/\s+/))
    // 节点属于阅读器，不进入物理道具的字段或 Widget 属性。
    const refs = interactive ? rest.filter(part => /^节点\s*[=＝]/.test(part)) : []
    const nodeId = refs[0]?.replace(/^节点\s*[=＝]\s*/, '')
    const { fields, props } = peelProps(refs.length ? rest.filter(part => !refs.includes(part)) : rest, interactive, item)
    const { min, max } = fieldBounds(item.template, item)
    const draw = item.template === 'tarot' && fields[0] === '随机'
    const malformed = fields.some(f => !f) || (draw ? fields.length > 2 : fields.length < min || fields.length > max)
    if (malformed && !refs.length) continue
    if (line.index > start) result.push({ text: text.slice(start, line.index), start, initial })
    const image = item.image || item.art?.find(a => matches(a, fields[0])) || item.art?.[0]
    const show = !malformed && !(draw && streaming) && compiled.enabled && compiled.active.has(item.key) && (!item.art?.length || Boolean(image))
    const ornament = layoutOrnament(item, compiled.layout)
    const fallback = draw ? ['塔罗 · 等待抽牌', fields[1]].filter(Boolean).join('\n') : fields.join('\n') || (ornament && item.template === 'divider' ? '⁂' : item.name || word)
    const block = { item, image, fields, props, raw, start: line.index, show, fallback, ...(ornament ? { ornament } : {}) }
    if (refs.length && !streaming) {
      const node = compiled.nodes?.get(nodeId)
      if (!show || draw || refs.length !== 1 || refs[0] !== lastField || !node || node.asset !== item.key) {
        block.nodeIssue = '互动节点或参数无效，已转为本地阅读。'
      } else if (node.triggerAction === 'consume' && !isPlayerText(mapTemplateFields(item, fields)[node.field])) {
        block.nodeIssue = '票面字段不能用作玩家发言，已转为本地阅读。'
      } else block.node = node
    }
    if (compiled.preferences?.reducedMotion && interactive) block.reducedMotion = true
    result.push(block)
    initial = show && item.template === 'chapter' && compiled.initials.has(item.group)
    start = line.index + line[0].length
  }
  if (!result.length) return null
  if (start < text.length) result.push({ text: text.slice(start), start, initial })
  const waits = result.filter(block => block.node?.flow === 'wait')
  for (const block of waits) {
    if (waits.length > 1 || text.slice(block.start).trim() !== block.raw) {
      delete block.node
      block.nodeIssue = '本轮只能有一个等待节点，且须位于正文末尾。已转为本地阅读。'
    }
  }
  return result
}

function makeUploadImage(cover, name, alt, resolve) {
  return {
    name: name || alt || '自定义画面',
    alt: alt || name || '自定义画面',
    width: cover.width,
    height: cover.height,
    focus: [0.5, 0.5],
    src: resolve(cover)
  }
}

function pickArtList(artIds, artMap, fallback) {
  if (!Array.isArray(artIds) || !artIds.length) return fallback
  const list = artIds.map(id => artMap.get(id)).filter(Boolean)
  return list.length ? list : fallback
}

// 把按卡保存的条目覆盖项叠加到内置或绑定素材包条目上。
export function applyItemEdits(groups, edits, artMap, resolve) {
  if (!edits || typeof edits !== 'object') return groups
  return groups.map(group => ({
    ...group,
    items: group.items.map(original => {
      const edit = edits[original.key]
      if (!edit || original.template === 'dropcap') return original
      const item = { ...original, edited: true }
      if (typeof edit.name === 'string' && edit.name) item.name = edit.name
      if (typeof edit.trigger === 'string' && edit.trigger) item.trigger = edit.trigger
      if (Array.isArray(edit.aliases)) item.aliases = [...new Set(edit.aliases.filter(Boolean))].filter(a => a !== item.trigger)
      // 旧编辑器保存皮肤时也会把内置说明一起写入。仅替换原样保留的旧说明。
      const oldTarotNote = original.key === 'paper/tarot' &&
        /^(?:翻牌查看占卜结果。用|指定牌面用)标准韦特塔罗牌名，如愚者、星辰、权杖三、圣杯骑士、宝剑王后、星币国王。$/.test(edit.note)
      if (typeof edit.note === 'string' && !oldTarotNote) item.note = edit.note
      const bounds = fieldBounds(item.template, item)
      if (Array.isArray(edit.sample) && edit.sample.length >= bounds.min && edit.sample.length <= bounds.max) item.sample = [...edit.sample]
      if (item.template === 'widget') {
        if (typeof edit.skin === 'string' && edit.skin) {
          const validPreset = !Array.isArray(item.skinPresets) || !item.skinPresets.length ||
            item.skinPresets.some(p => p.key === edit.skin || p.label === edit.skin)
          if (validPreset) item.skin = edit.skin
        }
        if (typeof edit.emblem === 'string' && Object.hasOwn(WIDGET_EMBLEM_ALIASES, edit.emblem)) item.emblem = edit.emblem
      } else {
        if (typeof edit.skin === 'string' && Object.hasOwn(skinOptions(item.template), edit.skin) && INTERACTIVE_TEMPLATES.includes(item.template)) item.skin = edit.skin
        if (typeof edit.emblem === 'string' && Object.hasOwn(EMBLEM_PRESETS, edit.emblem) && INTERACTIVE_TEMPLATES.includes(item.template)) item.emblem = edit.emblem
      }
      if (edit.labels && typeof edit.labels === 'object') item.labels = { ...(item.labels || {}), ...edit.labels }
      if (Array.isArray(edit.pins)) item.pins = edit.pins
      if (edit.cover) {
        // 设置了上传封面图后固定为 image 并移除旧 art 候选列表。
        item.image = makeUploadImage(edit.cover, item.sample?.[0], item.name, resolve)
        delete item.art
        item.artIds = []
        item.imageId = ''
        item.coverDigest = edit.cover.digest || ''
      } else if (FIXED_IMAGE_TEMPLATES.includes(item.template) && typeof edit.imageId === 'string') {
        delete item.art
        item.artIds = []
        if (edit.imageId && artMap.has(edit.imageId)) {
          item.image = artMap.get(edit.imageId)
          item.imageId = edit.imageId
        } else if (edit.imageId === '') {
          delete item.image
          item.imageId = ''
        }
        item.coverDigest = ''
      } else if (Array.isArray(edit.artIds) && edit.artIds.length) {
        // 兼容旧存档保存的 artIds：优先取其中仍有效的单图。
        const legacyList = pickArtList(edit.artIds, artMap, item.art || [])
        if (legacyList.length) {
          item.image = legacyList[0]
          item.imageId = legacyList[0].id || ''
        }
        delete item.art
        item.artIds = []
        item.coverDigest = ''
      }
      if (edit.animation && EFFECT_TEMPLATES.includes(item.template)) {
        item.rive = resolve(edit.animation)
        item.effect = 'rive'
        item.animationDigest = edit.animation.digest || ''
        if (typeof edit.stateMachine === 'string' && edit.stateMachine) item.stateMachine = edit.stateMachine
        else delete item.stateMachine
      } else if (typeof edit.effect === 'string' && Object.hasOwn(effects, edit.effect) && EFFECT_TEMPLATES.includes(item.template)) {
        if (edit.effect !== 'rive' || item.rive) item.effect = edit.effect
      }
      if (typeof edit.textEffect === 'string' && TEXT_EFFECT_TEMPLATES.includes(item.template)) {
        const normalized = normalizeTextEffect(edit.textEffect)
        if (normalized) item.textEffect = normalized
      }
      return annotateItem(item)
    })
  }))
}

// 本卡自建组：支持全部 10 种可触发模板、预设图库与上传封面/Rive 动画。空组始终保留。
export function customGroup(baseItems, artMap, entries, resolve) {
  const id = 'custom'
  const list = Array.isArray(entries) ? entries : []
  const items = list.map(entry => {
    const templateKey = entry.template || baseItems.find(item => item.id === entry.base)?.template
    const original = baseItems.find(item => (entry.base && item.id === entry.base) || item.template === templateKey)
      || ((templateKey === 'chapter' || entry.base === 'coast-heading') ? LEGACY_CHAPTER_BASE : null)
    if (!original || (!Object.hasOwn(templates, original.template) && !getTemplateSpec(original.template)) || original.template === 'dropcap') return null
    const template = original.template
    const { name, trigger, note, aliases, sample } = entry
    const item = {
      id: entry.id,
      group: id,
      key: id + '/' + entry.id,
      base: original.id,
      template,
      name: name || original.name,
      trigger: trigger || original.trigger,
      aliases: Array.isArray(aliases) ? aliases : [],
      note: typeof note === 'string' ? note : '',
      sample: (() => {
        const bounds = fieldBounds(template)
        return Array.isArray(sample) && sample.length >= bounds.min && sample.length <= bounds.max
          ? [...sample] : [...(original.sample || [])]
      })(),
      custom: true
    }
    if (original.placement) item.placement = original.placement
    if (original.ornament) item.ornament = original.ornament
    if (entry.placement && ['block', 'float-start', 'float-end'].includes(entry.placement)) item.placement = entry.placement
    if (entry.ornament && ['line', 'star', 'wave'].includes(entry.ornament)) item.ornament = entry.ornament
    if (INTERACTIVE_TEMPLATES.includes(template)) {
      item.skin = entry.skin && Object.hasOwn(skinOptions(template), entry.skin)
        ? entry.skin : (original.skin && Object.hasOwn(skinOptions(template), original.skin) ? original.skin : Object.keys(skinOptions(template))[0])
      if (entry.emblem && Object.hasOwn(EMBLEM_PRESETS, entry.emblem)) item.emblem = entry.emblem
      else if (original.emblem) item.emblem = original.emblem
      if (entry.labels && typeof entry.labels === 'object') item.labels = { ...entry.labels }
      else if (original.labels) item.labels = { ...original.labels }
      if (Array.isArray(entry.pins)) item.pins = entry.pins
      else if (Array.isArray(original.pins)) item.pins = original.pins
    }

    if (entry.cover) {
      item.image = makeUploadImage(entry.cover, item.sample[0], item.name, resolve)
      item.coverDigest = entry.cover.digest || ''
      item.artIds = []
      item.imageId = ''
    } else if (FIXED_IMAGE_TEMPLATES.includes(template) && typeof entry.imageId === 'string') {
      item.artIds = []
      if (entry.imageId && artMap.has(entry.imageId)) {
        item.image = artMap.get(entry.imageId)
        item.imageId = entry.imageId
      } else {
        item.imageId = ''
      }
    } else if (Array.isArray(entry.artIds) && entry.artIds.length) {
      // 兼容旧存档中自建组件的 artIds。
      const legacyList = pickArtList(entry.artIds, artMap, original.image ? [original.image] : [])
      if (legacyList.length) {
        item.image = legacyList[0]
        item.imageId = legacyList[0].id || ''
      }
      item.artIds = []
    } else if (FIXED_IMAGE_TEMPLATES.includes(template)) {
      const chosenImageId = original.imageId || ''
      if (chosenImageId && artMap.has(chosenImageId)) {
        item.image = artMap.get(chosenImageId)
        item.imageId = chosenImageId
      }
    }

    if (entry.animation && EFFECT_TEMPLATES.includes(template)) {
      item.rive = resolve(entry.animation)
      item.effect = 'rive'
      item.animationDigest = entry.animation.digest || ''
      if (typeof entry.stateMachine === 'string' && entry.stateMachine) item.stateMachine = entry.stateMachine
    } else if (EFFECT_TEMPLATES.includes(template)) {
      item.effect = entry.effect && Object.hasOwn(effects, entry.effect) && entry.effect !== 'rive'
        ? entry.effect
        : (original.effect && original.effect !== 'rive' ? original.effect : 'still')
    }
    if (TEXT_EFFECT_TEMPLATES.includes(template)) {
      const normalized = normalizeTextEffect(entry.textEffect)
      item.textEffect = normalized || original.textEffect || 'none'
    }
    return annotateItem(item)
  }).filter(Boolean)
  return {
    id,
    name: '本卡自建',
    desc: '在本卡内新建的图片或互动组件。',
    custom: true,
    items
  }
}
