import { compileReading, fieldsForTemplate, marker } from '../../shared/contract.js'
import { FEEDBACK, FREQUENCIES, playerPreferences, validateInteractionNodes } from '../../shared/interaction-nodes.js'
import { applyPreset, createPreset, isCard, loadPresets, savePresets } from './player-presets.js'

const categories = { reveal: '揭示', browse: '浏览', operate: '操作', info: '信息', resolve: '结算', decide: '决策' }
const ferry = {
  id: 'last-ferry', asset: 'harbor/ferry-ticket', triggerAction: 'select', feedback: 'submit', flow: 'wait', once: true, enabled: true,
  options: [{ id: 'board', label: '登上渡轮' }, { id: 'stay', label: '留在岸上' }]
}

export function createInteractionEditor({ React, SwitchRow, Switch, Demo, Thumb }) {
  const { createElement: h, useState } = React
  const button = (text, onClick, style = '', disabled = false) => h('button', {
    type: 'button', className: 'pt-mgr-btn ' + style, onClick, disabled
  }, text)
  const input = (label, value, set, maxLength = 64) => h('input', {
    className: 'pt-mgr-input', 'aria-label': label, placeholder: label, value, maxLength, onChange: e => set(e.target.value)
  })
  const select = (label, value, set, options) => h('label', { className: 'pt-choice-field' }, label,
    h('select', { className: 'pt-mgr-select', value, onChange: e => set(e.target.value) },
      Object.entries(options).map(([key, title]) => h('option', { key, value: key }, title))))
  const note = text => h('p', { className: 'pt-mgr-note' }, text)
  const alert = text => text && h('p', { className: 'pt-mgr-alert', role: 'alert' }, text)

  function Player({ catalog, save, preview }) {
    const [presets, setPresets] = useState(loadPresets)
    const [name, setName] = useState('')
    const [category, setCategory] = useState('')
    const [groupId, setGroup] = useState('')
    const [search, setSearch] = useState('')
    const [kind, setKind] = useState('')
    const [notice, setNotice] = useState('')
    const preferences = playerPreferences(catalog.preferences)
    const patch = change => save({ ...catalog, preferences: { ...preferences, ...change } })
    function store(list) {
      try {
        savePresets(list)
        setPresets(list)
        setName('')
        setNotice('本机预设已更新。')
      } catch { setNotice('本机存储不可用，未更改预设。') }
    }
    function add() {
      const preset = createPreset(catalog, name)
      if (!preset.name) return
      if (presets.some(p => p.name === preset.name) && !window.confirm('更新同名预设「' + preset.name + '」？')) return
      store([...presets.filter(p => p.name !== preset.name), preset])
    }
    function apply(preset) {
      try {
        const { next, missing } = applyPreset(catalog, preset)
        const message = missing.length ? '有 ' + missing.length + ' 项素材未安装，将跳过。' : ''
        if (!window.confirm(message + '用「' + preset.name + '」替换本卡的互动卡片选择和阅读偏好？总开关、组件包开关、回传授权和节点保持不变。')) return
        save(next)
        setNotice('已应用「' + preset.name + '」。' + message)
      } catch (error) { setNotice(error.message) }
    }
    function toggle(item) {
      const selected = catalog.selected.includes(item.key) ? catalog.selected.filter(k => k !== item.key) : [...catalog.selected, item.key]
      const next = { ...catalog, selected }
      const { conflicts } = compileReading(next)
      if (conflicts.length) return setNotice('触发词重复，请先取消其他同名素材：' + conflicts.join('、'))
      save(next)
      setNotice('')
    }
    const groups = catalog.groups.filter(g => g.items.some(isCard))
    const items = groups.filter(g => !groupId || g.id === groupId).flatMap(g => g.items.filter(isCard))
      .filter(item => (!category || item.category === category) && (!kind || (item.template === 'widget') === (kind === 'widget')) &&
        [item.name, item.trigger, item.note, ...(item.aliases || [])].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
    return h(React.Fragment, null,
      h(SwitchRow, { label: '启用纸上剧场', checked: catalog.enabled, onChange: enabled => save({ ...catalog, enabled }) }),
      select('使用建议', preferences.frequency, frequency => patch({ frequency }), FREQUENCIES),
      note('只影响写作建议。普通卡片默认自由阅读，拆信、检票和翻页都不会发送行动。'),
      h(SwitchRow, { label: '允许确认回传和填写草稿', checked: preferences.feedback, onChange: feedback => patch({ feedback }) }),
      note('关闭后只在本地抽牌，暂停需要回传或填写草稿的节点。'),
      h(SwitchRow, { label: '减少动画', checked: preferences.reducedMotion, onChange: reducedMotion => patch({ reducedMotion }) }),
      h(SwitchRow, { label: '使用文字卡片', checked: preferences.plain, onChange: plain => patch({ plain }) }),
      h('div', { className: 'pt-mgr-sec' }, '个人预设'),
      note('在本机跨人物卡复用已启用的互动素材、使用建议和显示偏好。'),
      h('div', { className: 'pt-choice-row' }, input('预设名称', name, setName, 40), button('保存预设', add, 'pt-mgr-btn-pill', !name.trim())),
      presets.map(p => h('div', { className: 'pt-choice-row', key: p.name },
        h('span', { className: 'pt-mgr-row-text' }, p.name + ' · ' + p.keys.length + ' 项'),
        button('应用', () => apply(p)), button('删除', () => { if (window.confirm('删除预设「' + p.name + '」？')) store(presets.filter(other => other !== p)) }, 'pt-mgr-btn-danger'))),
      h('div', { className: 'pt-mgr-sec' }, '互动素材 · ' + items.length),
      input('搜索名称、题材或触发词', search, setSearch),
      h('div', { className: 'pt-choice-filters' },
        select('功能', category, setCategory, { '': '全部', ...categories }),
        select('来源', groupId, setGroup, { '': '全部', ...Object.fromEntries(groups.map(g => [g.id, g.name])) }),
        select('实现方式', kind, setKind, { '': '全部', native: '原版', widget: 'Widget' })),
      notice && h('p', { role: 'status', className: 'pt-mgr-note' }, notice),
      items.map(item => {
        const paused = catalog.off.includes(item.group)
        const bindings = catalog.nodes.filter(n => n.enabled && n.asset === item.key && (preferences.feedback || n.feedback === 'local'))
        const mode = [...new Set(bindings.map(n => FEEDBACK[n.feedback]))].join(' / ') || (item.template === 'tarot' && preferences.feedback ? '可抽牌并续写' : '仅本地')
        return h('div', { className: 'pt-mgr-row', key: item.key },
          h('button', { type: 'button', className: 'pt-mgr-row-main', onClick: () => preview(item) },
            h(Thumb, { item }), h('span', { className: 'pt-mgr-row-text' }, h('strong', null, item.name),
              h('small', null, [categories[item.category], mode, paused && '组件包已暂停'].filter(Boolean).join(' · ')))),
          h(Switch, { label: '选择' + item.name, checked: catalog.selected.includes(item.key), onChange: () => toggle(item) }))
      }))
  }

  function Author({ catalog, save }) {
    const [draft, setDraft] = useState(null)
    const [index, setIndex] = useState(-1)
    const [plain, setPlain] = useState(false)
    const [sample, setSample] = useState('')
    const [scenario, setScenario] = useState('normal')
    const items = catalog.groups.flatMap(g => g.items.filter(isCard))
    const compiled = compileReading(catalog)
    const patch = change => setDraft({ ...draft, ...change })
    function edit(node, i = -1) {
      setDraft(node)
      setIndex(i)
      setSample('')
      setScenario('normal')
    }
    if (!draft) return h(React.Fragment, null,
      note('节点仅绑定当前人物卡。普通标记仍可自由阅读。只有已选中且所在组件包已开启的素材才会生成节点提示。'),
      button('新建节点', () => edit({ ...ferry, asset: items.find(it => compiled.active.has(it.key))?.key || items[0].key,
        id: '', feedback: 'local', flow: 'free', options: [{ id: '', label: '' }] }), 'pt-mgr-btn-primary', !items.length),
      button('套用末班渡轮示例', () => edit(ferry), 'pt-mgr-btn-pill'),
      catalog.nodes.map((node, i) => h('div', { key: node.id, className: 'pt-mgr-card' },
        h('strong', null, node.id + (compiled.nodes.has(node.id) ? ' · 生效中' : ' · 已暂停')),
        note(node.asset + ' · ' + FEEDBACK[node.feedback] + (node.flow === 'wait' ? ' · 等待决策' : ' · 自由阅读')),
        button('编辑与试演', () => edit(node, i)),
        button(node.enabled ? '停用' : '启用', () => save({ ...catalog, nodes: catalog.nodes.map(n => n === node ? { ...n, enabled: !n.enabled } : n) })),
        button('删除', () => { if (window.confirm('删除节点「' + node.id + '」？')) save({ ...catalog, nodes: catalog.nodes.filter(n => n !== node) }) }, 'pt-mgr-btn-danger'))))

    const item = items.find(i => i.key === draft.asset)
    const ticket = draft.triggerAction === 'consume'
    const options = draft.options || []
    const setOption = (i, change) => patch({ options: options.map((o, k) => i === k ? { ...o, ...change } : o) })
    const choose = () => ({ triggerAction: 'select', options: options.length ? options : [{ id: '', label: '' }] })
    let nodes, problem
    try {
      const pending = [...catalog.nodes]
      pending[index < 0 ? pending.length : index] = draft
      nodes = validateInteractionNodes(pending, items, catalog.nodes)
    } catch (error) { problem = error.message }
    const standard = item ? marker(item).slice(0, -1) + '｜节点=' + draft.id + '】' : ''
    const source = sample || standard
    const demo = { ...catalog, enabled: true, selected: [draft.asset], off: [], preferences: { ...catalog.preferences, feedback: true },
      nodes: nodes?.map(n => ({ ...n, enabled: true })) || [] }
    const valid = nodes && item && (!ticket || item.template === 'ticket')
    return h(React.Fragment, null,
      select('互动素材', draft.asset, asset => { patch({ asset, ...choose() }); setSample('') },
        { ...(!item && { [draft.asset]: '素材已缺失 · ' + draft.asset }), ...Object.fromEntries(items.map(i => [i.key, i.name + ' · ' + i.key])) }),
      (!item || (ticket && item.template !== 'ticket')) && note('原素材已缺失或不支持此动作，请重新选择互动素材。'),
      h('label', { className: 'pt-choice-field' }, '节点 ID', input('节点 ID', draft.id, id => { patch({ id }); setSample('') })),
      select('完成动作', draft.triggerAction, action => patch(action === 'select' ? choose()
        : { triggerAction: 'consume', field: 'to', options: undefined, feedback: 'draft', flow: 'free' }),
        { select: '选择选项', ...(item?.template === 'ticket' ? { consume: '检票后提供草稿' } : {}) }),
      ticket ? select('草稿字段', draft.field, field => patch({ field }), { from: '出发地', to: '目的地', time: '时间' }) : h(React.Fragment, null,
        h('div', { className: 'pt-mgr-sec' }, '选项与发送文字'),
        options.map((option, i) => h('div', { className: 'pt-choice-row', key: i },
          input('选项 ID ' + (i + 1), option.id, id => setOption(i, { id })),
          input('选项文字 ' + (i + 1), option.label, label => setOption(i, { label }), 160),
          button('移除', () => patch({ options: options.filter((_, k) => k !== i) }), '', options.length === 1))),
        button('添加选项', () => patch({ options: [...options, { id: '', label: '' }] }), 'pt-mgr-btn-pill', options.length >= 12),
        select('反馈方式', draft.feedback, feedback => patch({ feedback, flow: feedback === 'local' ? 'free' : draft.flow }), FEEDBACK),
        select('剧情流程', draft.flow, flow => patch({ flow }), { free: '自由阅读', ...(draft.feedback === 'local' ? {} : { wait: '等待决策' }) })),
      draft.feedback === 'submit' ? note('发送成功后本轮选择自动关闭。') :
        h(SwitchRow, { label: '每个实例限一次', checked: draft.once, onChange: once => patch({ once }) }),
      h(SwitchRow, { label: '启用节点', checked: draft.enabled, onChange: enabled => patch({ enabled }) }),
      note(ticket || draft.feedback === 'draft' ? '需宿主支持读写草稿。写入前询问是否追加，无法写入时提供复制。'
        : draft.feedback === 'submit' ? '需宿主支持玩家行动。确认后只发送所选文字并续写，缺少接口时提供复制。' : '仅在本机记录选择。'),
      draft.flow === 'wait' && note('每轮最多一个等待节点，必须在正文末尾。玩家也可以直接发言。'),
      !compiled.active.has(draft.asset) && note('此素材尚未启用，请在互动卡片中选择并开启对应组件包。'),
      alert(problem),
      button('保存节点', () => { save({ ...catalog, nodes }); setDraft(null) }, 'pt-mgr-btn-primary', !valid),
      button('取消编辑', () => setDraft(null)),
      valid && h('div', { className: 'pt-mgr-card' },
        h('strong', null, '试演'), note('字段来自正文，按顺序填写' + fieldsForTemplate(item.template, item).map(f => f.label).join('、') + '。试演仅在当前页面有效。'),
        h('textarea', { 'aria-label': '试演样例', className: 'pt-mgr-textarea', value: source, onChange: e => setSample(e.target.value) }),
        select('试演情形', scenario, setScenario, { normal: '正常', skip: '跳过选择', failure: '无效节点' }),
        h(SwitchRow, { label: '纯文字试演', checked: plain, onChange: setPlain }),
        h(Demo, { catalog: demo, plain, source: scenario === 'skip' ? marker(item) : scenario === 'failure' ? source.replace('节点=' + draft.id, '节点=无效') : source })))
  }
  return { Player, Author }
}
