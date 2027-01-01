// 纸上剧场小组件设计模块的提示词拼装、HTML 提取与静态体检（前后端共用纯 ESM）。

export const MATERIAL_FAMILIES = Object.freeze([
  {
    id: 'paper',
    label: '纸品 / 文档系',
    presets: [
      { key: 'vintage-cream', label: '旧棉纸' },
      { key: 'kraft-archive', label: '牛皮档案' },
      { key: 'antique-vellum', label: '羊皮古卷' },
      { key: 'modern-card', label: '现代白卡' },
      { key: 'midnight-foil', label: '暗夜烫金' }
    ]
  },
  {
    id: 'leather',
    label: '皮革 / 织物系',
    presets: [
      { key: 'veg-leather', label: '做旧植鞣皮' },
      { key: 'dark-patent', label: '深色漆皮' },
      { key: 'coarse-linen', label: '粗纹亚麻' },
      { key: 'crimson-velvet', label: '暗红丝绒' }
    ]
  },
  {
    id: 'metal',
    label: '金属 / 机械系',
    presets: [
      { key: 'aged-brass', label: '古旧黄铜' },
      { key: 'brushed-silver', label: '拉丝冷银' },
      { key: 'matte-iron', label: '哑光黑铁' },
      { key: 'gilded-enamel', label: '鎏金珐琅' },
      { key: 'modern-matte-black', label: '现代哑黑' }
    ]
  },
  {
    id: 'plastic',
    label: '塑料 / 玻璃 / 胶片系',
    presets: [
      { key: 'frosted-acrylic', label: '磨砂亚克力' },
      { key: 'gloss-laminate', label: '亮面塑封' },
      { key: 'vintage-film', label: '复古胶片' },
      { key: 'frosted-glass', label: '半透毛玻璃' }
    ]
  },
  {
    id: 'wood',
    label: '木石 / 东方器物系',
    presets: [
      { key: 'old-bamboo', label: '旧木牌竹简' },
      { key: 'lacquer-vermilion', label: '朱黑漆器' },
      { key: 'celadon-jade', label: '温润青玉' },
      { key: 'stone-rubbing', label: '拓印石刻' }
    ]
  },
  {
    id: 'electronic',
    label: '电子 / 发光介质系',
    presets: [
      { key: 'crt-amber', label: '琥珀 CRT' },
      { key: 'crt-green', label: '绿光 CRT' },
      { key: 'e-ink', label: '电子墨水屏' },
      { key: 'holo-blue', label: '冷蓝全息' },
      { key: 'cassette-shell', label: '复古磁带壳' }
    ]
  }
])

export const WIDGET_EMBLEM_PRESETS = Object.freeze({
  compass: '罗盘',
  star: '星芒',
  anchor: '海锚',
  wing: '羽翼',
  crown: '皇冠',
  seal: '圆章',
  gear: '齿轮',
  crest: '纹章',
  tern: '燕鸥',
  feather: '羽毛',
  wreath: '花环',
  none: '无'
})

export const DEFAULT_WIDGET_SPEC = Object.freeze({
  id: '',
  name: '黄铜罗盘',
  trigger: '罗盘',
  aliases: [],
  note: '拨动罗盘、查看方位时使用，读数驱动指针而不增加叙事文字。',
  morph: '黄铜罗盘',
  interaction: '拨动表盖卡扣 → 旋转表盘指针 → 锁定方位读数 → 合盖复原',
  fieldNames: ['方位读数'],
  minFields: 1,
  sample: ['北偏东 32°'],
  skinPresets: [],
  defaultSkin: '',
  defaultEmblem: 'none',
  labels: {},
  textureSlots: [],
  sampleTheme: '航向校准',
  extraRequirements: ''
})

export const MAX_WIDGET_HTML_BYTES = 1024 * 1024

// 工坊、工作台工具和独立插件只在发送请求前添加一次素材约束。
export function buildWidgetTexturePrompt(description, background = 'opaque') {
  const brief = String(description || '').trim()
  if (!brief) throw new Error('请输入有效的纹理生图提示词')
  const backing = background === 'transparent'
    ? 'Background: 只画指定部件，保留完整轮廓和干净的半透明边缘。轮廓外用真实透明通道，不画白底、棋盘格或外投影。'
    : background === 'auto'
      ? '按素材用途选择背景。独立部件保留透明轮廓，整面底纹铺满画幅。'
      : '使用不透明背景，底纹铺满画幅，边缘不留多余画框。'
  const prompt = [
    '为互动道具制作一张可复用的无字平面素材。按以下美术描述保留指定的材质、配色、构图和固定装饰。',
    brief,
    '正视、平展、无透视。只交付指定图层，不画展示场景、手、界面、水印、其他活动部件或动作中的光影。',
    '仅当美术描述明确需要真实文字区域时才为其留白，并让装饰避开相应排字区；没有文字用途的部件保留完整材质和结构，不留空白文字板。不要绘制文字、数字、伪文字、占位符或排版辅助线。保留材质细节，避免满幅随机噪点。',
    backing
  ].join('\n')
  if (prompt.length > 32000) throw new Error('素材描述加上制图要求超过 32000 字符，请缩短描述')
  return prompt
}

function singleLine(v, maxLen = 200) {
  return String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen)
}

function cleanFieldText(v, maxLen = 240) {
  return String(v ?? '').replace(/[【】｜|\r\n]+/g, ' ').trim().slice(0, maxLen)
}

function safeKey(raw, fallback = 'slot') {
  const s = String(raw ?? '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32)
  return !s || ['__proto__', 'constructor', 'prototype'].includes(s) ? fallback : s
}

export function normalizeSkinPresets(raw) {
  const list = Array.isArray(raw) ? raw : DEFAULT_WIDGET_SPEC.skinPresets
  const out = []
  const seen = new Set()
  for (let i = 0; i < list.length && out.length < 12; i++) {
    const entry = list[i]
    let key = ''
    let label = ''
    let aliases = []
    if (typeof entry === 'string') {
      label = singleLine(entry, 32)
      key = safeKey(label, 'skin-' + (i + 1))
    } else if (entry && typeof entry === 'object') {
      label = singleLine(entry.label || entry.name || entry.key, 32)
      key = safeKey(entry.key || label, 'skin-' + (i + 1))
      if (Array.isArray(entry.aliases)) {
        aliases = [...new Set(entry.aliases.map(a => singleLine(a, 32)).filter(Boolean))]
      }
    }
    if (!label) continue
    let uniqueKey = key
    let suffix = 2
    while (seen.has(uniqueKey)) { uniqueKey = key.slice(0, 28) + '-' + suffix++ }
    seen.add(uniqueKey)
    const item = { key: uniqueKey, label }
    if (aliases.length) item.aliases = aliases
    out.push(item)
  }
  return out
}

export function normalizeTextureSlots(raw) {
  const list = Array.isArray(raw) ? raw : DEFAULT_WIDGET_SPEC.textureSlots
  const out = []
  const seen = new Set()
  for (let i = 0; i < list.length && out.length < 6; i++) {
    const entry = list[i]
    if (!entry || typeof entry !== 'object') continue
    const label = singleLine(entry.label || entry.name || entry.key, 32)
    let key = safeKey(entry.key || label, 'slot-' + (i + 1))
    if (!key) continue
    let uniqueKey = key
    let suffix = 2
    while (seen.has(uniqueKey)) { uniqueKey = key.slice(0, 28) + '-' + suffix++ }
    seen.add(uniqueKey)
    const slot = {
      key: uniqueKey,
      label: label || uniqueKey,
      description: singleLine(entry.description || '', 160)
    }
    if (entry.media && typeof entry.media === 'object' && typeof entry.media.digest === 'string') {
      slot.media = {
        digest: entry.media.digest,
        mime: String(entry.media.mime || 'image/png'),
        width: Number(entry.media.width) || 0,
        height: Number(entry.media.height) || 0
      }
    }
    if (entry.upload && typeof entry.upload === 'string') {
      slot.upload = entry.upload
    } else if (entry.clearMedia === true) {
      slot.clearMedia = true
    }
    out.push(slot)
  }
  return out
}

export function normalizeWidgetLabels(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const out = {}
  for (const key of ['header', 'stamp', 'seal', 'tape', 'sub', 'subtitle']) {
    if (src[key] !== undefined && src[key] !== null) {
      const val = singleLine(src[key], 48)
      if (val) out[key] = val
    }
  }
  return out
}

export function normalizeWidgetSpec(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const fieldNamesRaw = Array.isArray(src.fieldNames) ? src.fieldNames : DEFAULT_WIDGET_SPEC.fieldNames
  const fieldNames = fieldNamesRaw.map(f => cleanFieldText(f, 24)).filter(Boolean).slice(0, 6)
  const finalFields = fieldNames.length ? fieldNames : [...DEFAULT_WIDGET_SPEC.fieldNames]
  const minFields = Math.max(1, Math.min(finalFields.length, Math.trunc(Number(src.minFields) || Math.min(2, finalFields.length))))
  const sampleRaw = Array.isArray(src.sample) ? src.sample : []
  const sample = finalFields.map((name, idx) => {
    const val = cleanFieldText(sampleRaw[idx], 240)
    if (val) return val
    if (idx < minFields) return DEFAULT_WIDGET_SPEC.fieldNames[idx] === name ? DEFAULT_WIDGET_SPEC.sample[idx] : ('示例' + name)
    return ''
  }).slice(0, finalFields.length)
  // 去掉末尾空可选值（保留必填位）
  while (sample.length > minFields && !sample[sample.length - 1]) sample.pop()

  // 位置字段不能跳位。后面仍有示例时为中间空位补上对应字段名。
  sample.forEach((value, i) => { if (!value) sample[i] = finalFields[i] })

  const skinPresets = normalizeSkinPresets(src.skinPresets)
  const rawDefaultSkin = singleLine(src.defaultSkin, 32)
  const defaultSkin = skinPresets.some(p => p.key === rawDefaultSkin)
    ? rawDefaultSkin
    : (skinPresets.find(p => p.label === rawDefaultSkin)?.key || skinPresets[0]?.key || '')

  const rawEmblem = singleLine(src.defaultEmblem, 24)
  const defaultEmblem = Object.hasOwn(WIDGET_EMBLEM_PRESETS, rawEmblem) ? rawEmblem : 'none'

  const name = cleanFieldText(src.name, 48) || DEFAULT_WIDGET_SPEC.name
  const trigger = cleanFieldText(src.trigger, 24) || name.slice(0, 12)
  const aliases = [...new Set((Array.isArray(src.aliases) ? src.aliases : []).map(a => cleanFieldText(a, 24)).filter(a => a && a !== trigger))]

  return {
    id: typeof src.id === 'string' ? src.id.trim() : '',
    name,
    trigger,
    aliases,
    note: singleLine(src.note, 200),
    morph: singleLine(src.morph, 120) || name,
    interaction: singleLine(src.interaction, 240) || DEFAULT_WIDGET_SPEC.interaction,
    fieldNames: finalFields,
    minFields,
    sample,
    skinPresets,
    defaultSkin,
    defaultEmblem,
    labels: normalizeWidgetLabels(src.labels),
    textureSlots: normalizeTextureSlots(src.textureSlots),
    sampleTheme: singleLine(src.sampleTheme, 80) || DEFAULT_WIDGET_SPEC.sampleTheme,
    extraRequirements: String(src.extraRequirements ?? '').trim().slice(0, 2000)
  }
}

// 单文件交换只携带可移植配置。库 ID、版本、上传内容和媒体引用均由本地管理。
function portableWidgetSpec(raw) {
  const { id, textureSlots, ...spec } = normalizeWidgetSpec(raw)
  return { ...spec, textureSlots: textureSlots.map(({ key, label, description }) => ({ key, label, description })) }
}

function appearanceInstructions(spec) {
  const lines = [
    '围绕道具的用途和核心动作设计一种完整、可信的外观。用结构、比例、光影和磨损表现实物质感。宿主接口的可选字段不代表需要画出对应元素。',
    '仅实现清单明确配置的外观功能。不要自行添加徽章、印章、封条、装饰库或材质选择器。未启用的功能在道具本体、演示控件、标记示例和提示文案中都不出现。器物可以完全无可见文字，不添加没有实际用途的内容区。'
  ]
  if (spec.skinPresets.length > 1) lines.push('按 skin.preset 支持清单中的多套外观，匹配键名和中文名。仅在独立预览提供切换，未知值回退到默认外观。')
  else lines.push('每种器物使用固定外观，不提供换肤选项。')
  if (spec.defaultEmblem !== 'none') lines.push('仅在符合器物结构的位置绘制清单指定的 ' + WIDGET_EMBLEM_PRESETS[spec.defaultEmblem] + '，skin.emblem 为 none 时隐藏，不扩展成图标库。')
  if (Object.keys(spec.labels).length) lines.push('仅渲染清单声明的 skin.labels 标签，留空时隐藏。')
  if (spec.textureSlots.length) lines.push('仅为清单中的纹理槽位读取 props.textures，独立预览可替换、清除相应图片。缺图时保留完整外观。')
  return lines.join('\n')
}

function widgetImportInstructions(spec) {
  const manifest = JSON.stringify({ version: 1, ...portableWidgetSpec(spec) }, null, 2).replace(/</g, '\\u003c')
  return `## 直接导入纸上剧场（必需）

${appearanceInstructions(spec)}

同一份 UTF-8 HTML 要能离线双击预览，也能从「导入素材」直接注册为原生互动道具。请把下面整个数据块原样放入 <head> 一次，替换旧清单。它是严格 JSON，不加注释、尾逗号或占位符，不写入本地 ID、上传图片或路径。

<script type="application/json" id="paper-theater-widget">
${manifest}
</script>

- 独立预览从该节点的 textContent 解析默认数据。字段顺序、必填数量、示例、材质键和纹理键均以清单为准。器物属性、状态及已配置的文字完全以宿主传入的 props 为准，不用示例补齐剧情，也不把每个 fields 值直接显示成文字。
- 用内联经典脚本同步导出 window.mountComponent = mountComponent，返回 { update, dispose }。只有 if (!window.__PAPER_HOST_BRIDGE__) 分支内可以创建预览外框、控件和示例实例。组件仅操作 root 内的节点，样式限定在组件内，组件本体不依赖演示 DOM、网络、存储或父页面。
- 交付前检查清单可被 JSON.parse 读取、桥接模式无重复挂载、替换 fields 后其对应物理表现或必要文字更新、dispose 后可重挂。未实际运行的测试不要声称已通过。`
}

// 顺序扫描内联脚本，遇到未闭合的标签即停止，避免对长文件反复回溯。
function* widgetScripts(source) {
  const open = /<!--|<script\b([^<>]*)>/gi
  const close = /<\/script\s*>/gi
  let match
  while ((match = open.exec(source))) {
    if (match[0] === '<!--') {
      const end = source.indexOf('-->', open.lastIndex)
      if (end < 0) break
      open.lastIndex = end + 3
      continue
    }
    close.lastIndex = open.lastIndex
    const end = close.exec(source)
    if (!end) break
    yield { attrs: match[1], body: source.slice(open.lastIndex, end.index) }
    open.lastIndex = close.lastIndex
  }
}

// 只读取数据节点，绝不在导入进程执行文件内的脚本。旧版无清单文件仍可由工坊手动配置。
export function readWidgetManifest(html) {
  const start = /<head\b[^>]*>/i.exec(html)
  if (!start) return null
  const content = html.slice(start.index + start[0].length)
  const end = content.search(/<\/head\s*>/i)
  if (end < 0) return null
  const blocks = [...widgetScripts(content.slice(0, end))]
    .filter(({ attrs }) => /\sid\s*=\s*["']paper-theater-widget["']/i.test(attrs))
  if (!blocks.length) return null
  if (blocks.length !== 1 || !/\stype\s*=\s*["']application\/json["']/i.test(blocks[0].attrs)) {
    throw new Error('须有且仅有一个 application/json 格式的 paper-theater-widget 清单')
  }
  let data
  try { data = JSON.parse(blocks[0].body) } catch { throw new Error('道具清单 JSON 格式错误') }
  if (data?.version !== 1) throw new Error('不支持的道具清单版本，请使用 version 1')
  const valid = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max &&
    v === v.trim() && !/[【】｜|\r\n]/.test(v)
  const { fieldNames, sample, minFields, aliases = [], skinPresets = [], textureSlots = [] } = data
  if (!valid(data.name, 48) || !valid(data.trigger, 24) || !Array.isArray(aliases) || !aliases.every(a => valid(a, 24))) {
    throw new Error('道具清单的名称、触发词或别名无效')
  }
  if (!Array.isArray(fieldNames) || !fieldNames.length || fieldNames.length > 6 || !fieldNames.every(f => valid(f, 24)) ||
      !Number.isInteger(minFields) || minFields < 1 || minFields > fieldNames.length ||
      !Array.isArray(sample) || sample.length < minFields || sample.length > fieldNames.length || !sample.every(s => valid(s, 240))) {
    throw new Error('道具清单须有 1～6 个合法字段，示例数量须在必填数与字段总数之间')
  }
  for (const [list, max] of [[skinPresets, 12], [textureSlots, 6]]) {
    if (!Array.isArray(list) || list.length > max || !list.every(item =>
      typeof item?.key === 'string' && /^[a-z0-9_-]{1,32}$/.test(item.key) &&
      !['__proto__', 'constructor', 'prototype'].includes(item.key) && typeof item.label === 'string' && item.label.trim()
    ) || new Set(list.map(item => item.key)).size !== list.length) throw new Error('道具清单的材质或纹理槽位无效，请检查键名、重复项和标签')
  }
  if (data.defaultSkin && !skinPresets.some(p => p.key === data.defaultSkin)) {
    throw new Error('道具清单的默认材质键无效')
  }
  return portableWidgetSpec({ ...data, textureSlots })
}

export function inspectWidgetHtml(html) {
  if (html.length > MAX_WIDGET_HTML_BYTES) throw new Error('道具 HTML 超过 1 MiB 上限')
  const spec = readWidgetManifest(html)
  if (!spec) throw new Error('缺少 <head> 中的 paper-theater-widget 道具清单。旧版 HTML 请在小组件设计工坊导入并补全组件设置。')
  const audit = auditWidgetHtml(html)
  const error = audit.checks.find(c => c.level === 'error' && !c.ok)
  if (error) throw new Error(error.message)
  const scripts = [...widgetScripts(html)]
    .filter(({ attrs }) => !/\ssrc\s*=/i.test(attrs) &&
      (!/\stype\s*=/i.test(attrs) || /\stype\s*=\s*["'](?:text|application)\/javascript["']/i.test(attrs)))
    .map(({ body }) => body).join('\n')
  if (!/window\.mountComponent\s*=(?!=)/.test(scripts) || !/window\.__PAPER_HOST_BRIDGE__/.test(scripts)) {
    throw new Error('HTML 须导出 window.mountComponent 并判断 window.__PAPER_HOST_BRIDGE__')
  }
  return { ...spec, html }
}

const contentGuidance = `### 先设计器物，不为器物硬添正文（必需）

先从真实器物、自然使用方式和玩家需要的互动出发，决定哪些信息确实属于这个物件。先画出器物、设计交互，再选择最少必要的字段；**正文、标题、说明、注释、铭文不是每个道具的通用组成部分，允许零叙事字段、完全无可见文字。**
- 按信息的实际用途分类：器物种类用于选择独立素材；物理参数或状态用于驱动形态、颜色、动作、计量、指针等；只有真实器物本来承载的文字（如信件正文、文件内容、菜单条目、票据日期）或玩家明确要求的文字，才属于可见内容。字段名、标记值和组件元数据不等于应显示在器物上的文案。
- 对腕表、打火机、头盔、酒杯、香水等非阅读型器物，默认仅实现与本体有关的视觉和物理反馈，例如时间指针、开关/点火、系扣、液位、喷雾；不强加故事标题、通用留言、背面铭文、名牌、描述区、外框说明或空白文字板。刻度、瓶身必要规格或读数等不是叙事正文，仅在真实结构与用途需要时提供。不要为了让每件器物有字而改变其真实设计。
- 现有宿主清单要求 fieldNames 为 1～6 个位置字段，minFields 至少为 1；无需叙事内容时，仅使用必要的器物种类、物理参数或初始状态作为字段，即可零叙事字段，不要求把值排成文字。单一形态且没有外部物理参数时，用一个真实的初始状态字段（如“闭合”），驱动物理表现；不要创建假的正文/备注字段，也不要使用空字段数组或零必填值。
- 只渲染合理且确实存在的文本；无对应内容时隐藏整个区块，不为未来可选数据预留可见空洞。无字道具不额外造标题、说明面板、卡片标签或翻页器。必要的操作 ARIA 标签、语义与无障碍支持不受限制；演示、调试、测试、使用方法提示仅放在独立预览外框（宿主中不出现），实际物件必需的操作控件除外。保留明确指定的内容和现有合法配置，不自行增加或删减清单字段。`

const drawingGuidance = `根据用户想要的外观、动作和已有素材，逐个部件判断用生图、程序绘制还是直接复用。可以全用程序，也可以混合制作。考虑哪些细节值得保留、哪些位置必须精确、哪些内容会变化。例如浮雕表盖可以用整张透明图，由程序控制翻转。刻度、指针等实际动态信息可由程序精确绘制；只有确需文字的部件才排字。`

const performanceRequirements = `### 部件绘制与适配

${drawingGuidance}
按部件的实际轮廓和转轴对齐图层，图片、程序图形与触控热区共用坐标变换。检查不同宽度和拖动中途的接缝与触点。

### 器物种类与剧情示例

有多种真实且有意义的器物形态或明确不同型号时（也包括同一奇幻世界观的具体型号，如光轮2000、光轮2001、火弩箭），制作期在同一图集中批量生成各类独立素材，按种类取用对应区域。不同型号应体现真实轮廓、结构、部件和材质差异，不能把同一造型换色当不同种类。玩家明确指定单一具体器物或确无合理变体时才省略多款，不生造无意义变种。器物种类属于剧情字段，不属于材质换肤。独立预览必须单独列出全部受支持的真实器物种类，只有单一形态的道具才省略种类控件。
切换种类时仅更新种类字段，保留其他剧情内容，包括手动编辑的文字。切换剧情示例时保留当前种类。两组剧情示例仅用于验证实际用途或物理数据变化（如不同时间、液位、开关状态；若本道具确有文字则验证不同内容与布局），不是必须填写两段故事文字。若只有种类字段，固定种类用两组实际操作/状态路径验证；不为示例额外发明字段。不得限制可预览的器物种类数量，也不得从示例推断种类清单。

### 交付验收（硬性要求）

1. 在宿主 1800px 高度上限内保持完整器物与控件。仅当器物真实承载可变长正文时，按实际可用空间按需分页，计入固定部件和翻页控件，窄屏及改宽后逐页核对至末字，不得裁切、漏字或使用内滚动条；短读数、短标签仅按需排版，无字器物不设计正文区域或分页器。
2. 开合、翻页、抽拉都必须检查往返运动的中间帧，核对转轴、遮挡和运动轨迹，禁止穿透固定部件或在同一行程中方向反转。
3. 必须用项目实际导入器 inspectWidgetHtml 检查最终 HTML，再通过 mountWidgetSandbox 在受限 iframe（sandbox="allow-scripts"）中挂载，验证字段更新、交互与重开。仅验证 JSON 和独立网页不能通过验收。未实测的项目明确标为未验收。

### 性能与集成（硬性要求）

保留物理骨架、表面材质、动态器物数据（含可选文字）三层解耦，精美实物质感、五态、离线单 HTML 和现有宿主接口。示例仅作数据。在文件内部用简短注释说明像素预算、缓存失效和释放时机。

1. **制作期预制固定美术，运行时只更新实际物理数据与互动，按需排字。** 用压缩的无字底图、透明部件或静态矢量图交付纸纤维、磨损、雕花和固定阴影。裁掉多余透明边并记回原位置，共用相同素材。保留原始精度、细线、透明边缘和物理细节。首次打开、滚动回看、换字和首次互动都禁止现场生成固定美术，包括放进 Worker 延后生成。只解码当前状态所需素材。
   - 比较无损 WebP 和 PNG，对不透明连续色调图再试高质量 WebP 或 JPEG。检查明暗背景上的细线、齿孔、透明边和拖拽中间帧，选通过画质检查且字节最少的版本。单文件 HTML 上限 1 MiB，单张上传图上限 8 MiB。大图放在纹理槽位，避免按皮肤或实例重复内嵌。
   - 仅为本体真实存在的文字标明 fields 或 skin.labels 的排字框、对齐、裁切和揭示时机。文字随所属部件运动，隐藏线索不得出现在封面。其他字段只与物理图层、状态或交互参数相连，不需要文字框。固定器物种类后，用两组不同有效数据/操作状态验证固定图一致、实际变化正确；若有正文再验证换字。
2. **沿用 window.mountComponent(root, props)，返回 update(nextProps) 与 dispose()。** 宿主提供可选 props.frames，读取 frames.visible，用 frames.onVisibility(fn) 订阅变化并保存其返回的退订函数。仅有真实变化时用 frames.requestAnimationFrame(fn) 排一帧，用 frames.cancelAnimationFrame(id) 撤销。每实例最多一个待绘回调。旧宿主和独立 Demo 缺少此能力时用轻量共享适配器。离屏、后台或折叠即取消动画和排队，保存逻辑状态，恢复只画当前状态。静止时无持续 RAF、计时器或绘制，时钟只在可见且读数变化时低频更新。禁止自建永久循环、每卡 Worker 或成批观察器。
3. **分开缓存固定底图、动态数据与实际排版。** 固定图按素材版本和尺寸档共享，不含动态字段。实例状态独立；只有实际文字才按所属部件、内容、字体和排版宽度缓存。update 仅重做变更部分。按宿主提供的 frames.maxPixels（若有，为单层建议上限）、DPR 和面积分档，ResizeObserver 合并通知，避免一像素抖动触发重制。另设总像素和字节预算，引用计数或 LRU 淘汰闲置项。RGBA 每像素 4 字节只是下限，计入中间板、双缓冲、ImageBitmap 和 GPU 副本。优先保障当前操作、最终画面和实际存在的信息。禁止复制全图库或同时解码所有皮肤。
4. **静止时直接显示当前状态的成图（确有文字时可选中）。** 首次操作需要变形时才合成相关部件。滚动和换肤保留可用画面，缺图时用内置静态样式保留必要信息和操作。缩略图和互动首帧共用相同数据与失效规则。尺寸、状态、主题、纹理或版本变化时取消或丢弃过期结果。手势开始只读一次布局，pointermove 仅记录最新输入并请求帧，合并同帧事件，优先当前触点，非热区允许阅读滚动。完成后才调用 onStateChange。plain 仅以可复制文字表达已有字段及实际状态，无需造新的正文或说明区，零画布。dispose 取消帧、计时器、后台任务，解除监听和观察，关闭位图并释放缓冲。
5. **验证重点。** 独立 Demo 默认 390px，另测 320/680px。固定器物种类后，用两组实际数据或操作状态检查底图复用、物理反馈；只有确有文字才检查文字换行与揭示时机，再测触控、减少动效和纯文本，仅对已启用的功能测试换肤和缺图回退。能访问真实宿主时用 40 张混合卡测试滚动、拖拽和重复挂卸，检查帧耗时、内存和离屏资源释放。测试结果仅写入 HTML 注释。`

export function buildWidgetDesignPrompt(rawSpec) {
  const spec = normalizeWidgetSpec(rawSpec)
  const fieldSyntaxCols = spec.fieldNames.map((n, i) => i >= spec.minFields ? `${n}(可选)` : n)
  const syntaxLine = `【${[spec.trigger, ...fieldSyntaxCols].join('｜')}】`
  const extraBlock = spec.extraRequirements
    ? `\n- **补充要求**：${spec.extraRequirements}`
    : ''

  return `# 纸上剧场 · 通用物理互动道具组件 Demo HTML 生成提示词

你是一名资深前端图形与交互工程师，正在为「DSH Tavern · 纸上剧场」设计一款**通用物理互动道具组件**的独立单文件 Demo HTML。

${contentGuidance}

${widgetImportInstructions(spec)}

## 本次要制作的组件需求

- **组件类型与物理形态**：${spec.morph}
- **核心物理交互**：${spec.interaction}
- **LLM 触发字段（位置字段）**：\`${syntaxLine}\`（触发词：\`${spec.trigger}\`，默认示例：\`【${[spec.trigger, ...spec.sample].join('｜')}】\`）
- **默认示例场景/用法（仅用于默认预览数据，不是必需正文，绝不写死在渲染逻辑中）**：${spec.sampleTheme}${extraBlock}

---

## 一、核心架构要求：严格三层解耦

必须将组件清晰拆分为 **「物理交互骨架 × 表面材质与纹理 × 动态器物数据（可含剧情文字）」** 三层，**严禁将任何特定世界观、人名、地名、机构名或固定全文硬编码进渲染逻辑**：

### 1. 物理交互骨架层（通用、与题材无关）

- 按阅读和操作分配工作，保留完整物理反馈。
  - **静止阶段**直接显示当前状态的预制图与必要动态信息（无字器物只呈现实物）。需要变形时才将参与动作的图层及其已有文字合成局部纹理。
  - **交互阶段**：通过真实物理反馈呈现器物手感（如折纸/翻页弯曲、撕裂、抽拉阻尼、旋转/拨动卡顿感、翻面透视、暗房显影、按压回弹、随视角/拖拽移动的材质高光与阴影）。
- 支持**完整五态**：初始态、拖拽/操作中、完成态、已读重开态、纯文本/减少动效降级态。
- 交互同时支持 **鼠标/触控拖拽、点击快捷触发、键盘操作（\`Enter\`/\`Space\`/方向键/\`Escape\` 复原）**，并提供语义化 ARIA 标签。

### 2. 道具外观与内容

- 先确定这个物件如何使用、哪些部件可以移动、各字段有什么功能。只有本体真实承载或明确要求的文字才排在所属部件上，跟随其遮挡、裁切、撕裂或弯折；其他字段仅驱动物理表现或状态。
- 固定外观与动态数据分开。若有文字，换字只重排受影响区域；若无文字，不创建排版区或文字控件。不为装饰增加额外操作。

### 3. 动态器物数据与按需排版层（适配 LLM 输出）

- **兼容纸上剧场行内语法**：演示页需内置极简解析器，支持从单行文本解析：
  \`${syntaxLine}\`，也支持半角 \`|\`。仅解析道具实际支持的可选属性。
- **确有文本内容时，禁止硬编码字库或固定换行**：
  - 严禁手写矢量笔画表拼汉字（换字必缺字）。
  - 严禁依赖手工断行符或固定字数排版。
  - 需要显示的可变中英文与标点必须通过真实宽度测量（Canvas \`measureText\` 自动折行，或静止态使用可选中的 DOM 文字层）实现合理自动换行；仅存在长正文时才分页，短读数/真实短标签按用途排版，空可选字段自动隐藏对应元素。无文字的组件无需实现正文排版引擎或分页。
- **纯文本降级**：当传入 \`plain: true\` 时，不渲染 Canvas，仅将已有字段值、真实物理状态与已配置文字按逻辑顺序输出为可复制文本，不凭空添加故事、标题、留言或解说；无正文的道具仍可用这种方式表达必要状态。

---

## 二、宿主集成与移动端硬约束

1. **零外部依赖、单文件可运行**：不引入任何外部 CDN 脚本、样式或网络字体，单 \`.html\` 文件离线可开。
2. **组件本体与演示外框严格隔离（兼顾宿主受限 iframe 桥接）**：
   - 组件本体封装为独立的 \`mountComponent(root, initialProps) -> { update(nextProps), dispose() }\`，**并同步挂载到 \`window.mountComponent = mountComponent\`**。
   - **宿主桥接约定**：初始化独立预览沙盒/控制台时必须判断 \`if (!window.__PAPER_HOST_BRIDGE__)\`——当纸上剧场正文在受限 iframe 中运行本文件时，宿主会提前注入 \`window.__PAPER_HOST_BRIDGE__ = true\` 并直接调用 \`window.mountComponent(root, props)\`，因此桥接模式下不得渲染测试控制台和演示外框。
   - 统一输入契约：
     \`\`\`ts
     {
       fields: string[],
       skin?: { preset?: string, emblem?: string, labels?: Record<string, string> }, // 仅按清单使用
       textures?: Record<string, string | HTMLImageElement | null>,
       state?: Record<string, any>,
       frames?: { visible: boolean, maxPixels?: number, onVisibility(fn): () => void, requestAnimationFrame(fn): number, cancelAnimationFrame(id): void },
       mode?: 'book' | 'quiet' | 'stream',
       dark?: boolean,
       reducedMotion?: boolean,
       plain?: boolean,
       onStateChange?: (nextState) => void // 仅在用户完成交互时上报，禁止在组件内直接读写 localStorage
     }
     \`\`\`
3. **手机端触摸与手势隔离**：
   - 适配 \`320px ~ 680px\` 宽度，\`ResizeObserver\` 响应式重排，禁止横向溢出。
   - 仅在命中拖拽/拨动热区时调用 \`preventDefault()\` 与 \`setPointerCapture\`，非交互区保持 \`touch-action: pan-y\`（不拦截阅读器滚动与翻页）。
   - 遵循 \`reducedMotion\`（及 \`prefers-reduced-motion: reduce\`）：开启时跳过复杂过渡动画，点击即直达目标状态。
   - 自适应 \`book\`（亮/暗）、\`quiet\`（夜读深灰）、\`stream\`（清透连读）三种背景环境，阴影和轮廓在明暗底色下均有层次感。

---

${performanceRequirements}

---

## 三、独立预览沙盒（仅在 \`!window.__PAPER_HOST_BRIDGE__\` 时挂载）

在组件下方提供一个简洁的**测试控制台**（明确注释为“仅独立预览使用，不属组件本体”）：

1. **模拟 LLM 标记输入框**：直接编辑 \`${syntaxLine}\` 驱动组件，提供两组独立的实际数据/操作场景，固定器物类别验证状态或物理参数变化，只有确有文字才验证换字。说明仅在独立预览外框中，不能移入宿主。
2. **按需显示控件**：遵循上方清单，省略所有未配置的选项和空分区。
3. **环境与降级开关**：切换 390px 手机窄屏 / 宽屏、明暗主题（书卷/夜读/连读）、减少动效（\`reducedMotion\`）、纯文本模式（\`plain\`），以及一键重置状态。

---

## 四、输出要求

- 只交付一个完整的 .html 文件，首行为 <!doctype html>，末行为 </html>。若只能输出文本，直接给原始 HTML，不用 Markdown 围栏、前后说明或省略号占位。
- 实现与测试说明使用简体中文注释放在文件内部。确保完整文件不超过 1 MiB，优先保证清单、组件本体与桥接接口完整。`
}

export function buildWidgetIteratePrompt(rawSpec, currentHtml, instruction) {
  const spec = normalizeWidgetSpec(rawSpec)
  return `你正在迭代优化「DSH Tavern · 纸上剧场」的自定义物理互动小组件 Demo HTML。

## 当前组件规范摘要
- 名称 / 触发词：${spec.name} / \`${spec.trigger}\`
- 物理形态：${spec.morph}
- 核心交互：${spec.interaction}
- 字段：${spec.fieldNames.join('｜')}（最少 ${spec.minFields} 个）

## 本次修改要求
${String(instruction || '').trim()}

${contentGuidance}

${widgetImportInstructions(spec)}

## 硬约束（务必保留）
1. 零外部依赖，单文件可离线运行，严禁任何外部 CDN/字体链接。
2. 保留 \`window.mountComponent = mountComponent\` 导出及 \`if (!window.__PAPER_HOST_BRIDGE__)\` 判断（桥接模式下不渲染独立控制台）。
3. 保留完整 \`onStateChange\`、\`reducedMotion\`、\`plain\`、\`ResizeObserver\` 支持，已配置纹理时保留 \`textures\`，禁止在组件本体内读写 \`localStorage\`。
4. 只交付修改后的完整原始 HTML，从 <!doctype html> 到 </html>，不加 Markdown 围栏或文件外说明，不省略实现。

${performanceRequirements}

## 当前 HTML
\`\`\`html
${String(currentHtml || '')}
\`\`\``
}

export function buildWidgetSpecAssistPrompt(idea) {
  return `你是「DSH Tavern · 纸上剧场」的小组件策划助手。请根据用户的一句话想法，补全一份适合生成通用物理互动道具组件的 JSON 需求配置。

严禁将具体人名、地名、机构名硬编码为组件通用名或标签（只可按实际用途放在 sample 和 sampleTheme 预览示例里）。

${contentGuidance}
默认每种器物采用一种固定外观。同类器物有多种真实形态或明确不同型号（含奇幻世界观里的不同真实设定）时，在 fieldNames 中设置器物种类字段，在 note 中列出全部支持的种类，sample 只填写其中一种；只有单一具体器物才不设种类控件。种类不写入 skinPresets，多个种类的独立素材共用同一图集。仅在用户明确要求切换外观时填写 skinPresets（每项包含 key 和 label）和 defaultSkin。仅在明确要求徽章时设置 defaultEmblem。不要自行添加印章、抬头、封条或通用装饰。

${drawingGuidance}
只为需要生成或替换的底图和部件分配 textureSlots，最多 6 个。每个 description 描述一张预制无字素材，包含构图、固定细节和边缘要求；只有确有文字承载区才说明排字留白位置，可改文字由已有 fields 或已声明 labels 提供。无字部件不留文字空洞。
未指定可替换素材时 textureSlots 留空。

请只输出严格合法的 JSON 对象（不要附加解释文字），字段结构如下：
{
  "name": "组件中文名称（2~8字）",
  "trigger": "简洁触发词（2~6字）",
  "morph": "组件类型与物理形态",
  "interaction": "核心物理交互步骤（用 → 连接）",
  "fieldNames": ["初始状态"],
  "minFields": 1,
  "sample": ["闭合"],
  "skinPresets": [],
  "defaultSkin": "",
  "defaultEmblem": "none",
  "labels": {},
  "textureSlots": [],
  "sampleTheme": "默认使用场景",
  "note": "给剧情模型的一行使用说明"
}

上述 fieldNames / minFields / sample 仅演示单一无字器物的最小有效配置，请按实际物件的种类、参数、状态或真实文字用途替换，不必沿用示例的初始状态，也不添加没有用途的字段。

用户想法：${String(idea || '').trim()}`
}

export function extractHtmlFromModelReply(text) {
  const raw = String(text ?? '')
  if (!raw.trim()) return { html: '', truncated: false }

  const fenced = raw.match(/```(?:html|htm)?\s*\r?\n([\s\S]*?)```/i)
  if (fenced && /<html|<!doctype/i.test(fenced[1])) {
    const html = fenced[1].trim()
    return { html, truncated: !/<\/html\s*>/i.test(html) }
  }

  // 若代码块未闭合（常见于长输出被截断），提取其后内容并标记 truncated
  const openFence = raw.match(/```(?:html|htm)?\s*\r?\n([\s\S]+)$/i)
  if (openFence && /<html|<!doctype/i.test(openFence[1])) {
    const html = openFence[1].trim()
    return { html, truncated: !/<\/html\s*>/i.test(html) }
  }

  const startIdx = raw.search(/<!doctype\s+html|<html[\s>]/i)
  if (startIdx >= 0) {
    const endMatch = raw.slice(startIdx).match(/<\/html\s*>/i)
    if (endMatch) {
      const html = raw.slice(startIdx, startIdx + endMatch.index + endMatch[0].length).trim()
      return { html, truncated: false }
    }
    return { html: raw.slice(startIdx).trim(), truncated: true }
  }

  return { html: '', truncated: false }
}

export function auditWidgetHtml(html, _spec) {
  const source = String(html ?? '')
  const bytes = typeof TextEncoder === 'function'
    ? new TextEncoder().encode(source).byteLength
    : source.length
  const checks = []
  const add = (id, ok, level, message) => checks.push({ id, ok, level, message })

  const hasContent = source.trim().length > 0
  add('non-empty', hasContent, 'error', hasContent ? '已包含 HTML 内容' : '尚未提供 HTML 内容')

  const hasHtmlOpen = /<html[\s>]/i.test(source)
  const hasHtmlClose = /<\/html\s*>/i.test(source)
  add('html-structure', hasHtmlOpen && hasHtmlClose, 'error',
    hasHtmlOpen && hasHtmlClose ? 'HTML 文档结构完整（含 <html> 与 </html>）'
      : !hasHtmlOpen ? '缺少 <html> 根标签'
        : '缺少 </html> 闭合标签（可能输出被截断）')

  const sizeOk = bytes <= MAX_WIDGET_HTML_BYTES
  add('size-limit', sizeOk, 'error',
    sizeOk ? `体积 ${(bytes / 1024).toFixed(1)} KiB（限制 1 MiB）`
      : `体积 ${(bytes / 1024).toFixed(1)} KiB 超过 1 MiB 上限`)

  const externalPatterns = [
    /<script[^>]+src\s*=\s*["']?https?:\/\//i,
    /<link[^>]+href\s*=\s*["']?https?:\/\//i,
    /@import\s+(?:url\()?["']?https?:\/\//i
  ]
  const hasExternal = externalPatterns.some(re => re.test(source))
  add('no-external-cdn', !hasExternal, 'error',
    hasExternal ? '检测到外部 HTTP(S) 脚本、样式表或字体引用，须改为零外部依赖离线单文件'
      : '未检测到外部 CDN 或网络字体引用')

  const hasMountExport = /window\.mountComponent\s*=|function\s+mountComponent\s*\(|(?:const|let|var)\s+mountComponent\s*=/.test(source)
  add('mount-component', hasMountExport, 'error',
    hasMountExport ? '已检测到 mountComponent 导出'
      : '缺少 mountComponent 函数或 window.mountComponent 挂载，宿主无法在正文沙盒中驱动组件')

  const hasBridgeGuard = /__PAPER_HOST_BRIDGE__/.test(source)
  add('bridge-guard', hasBridgeGuard, 'warn',
    hasBridgeGuard ? '已支持 __PAPER_HOST_BRIDGE__ 宿主无外框挂载约定'
      : '建议加入 if (!window.__PAPER_HOST_BRIDGE__) 判断，避免独立预览控制台出现在正文中')

  const contractHints = [
    ['onStateChange', '状态上报（onStateChange）'],
    ['reducedMotion', '减少动效降级（reducedMotion）'],
    ['plain', '纯文本降级（plain）'],
    ['ResizeObserver', '响应式重排（ResizeObserver）'],
    ['textures', '外部纹理槽位（textures）']
  ]
  for (const [token, label] of contractHints) {
    const present = source.includes(token)
    add('contract-' + token, present, 'info',
      present ? `检测到 ${label}` : `未检测到 ${label}`)
  }

  const ok = hasContent && checks.every(c => c.level !== 'error' || c.ok)
  return { ok, bytes, checks }
}
