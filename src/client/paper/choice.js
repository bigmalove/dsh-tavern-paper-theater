import { mapTemplateFields } from '../../shared/interactive-registry.js'
import { nodeVersion, normalizeCardEvent } from '../../shared/interaction.js'
import { createEl as el } from './props/surface.js'

// 控件属于宿主页面。Widget iframe、动画结束和恢复进度都不能调用确认。
export function mountChoice(container, { block, card, instance, connectChoice, preview }, progress) {
  const { node } = block
  const issue = block.nodeIssue || instance?.marker?.issue
  if (issue) {
    const warning = el('small', { className: 'pt-choice-note', role: 'status', text: issue })
    container.append(warning)
    return { dispose: () => warning.remove() }
  }
  if (!node) return
  const local = node.feedback === 'local'
  const ticket = node.triggerAction === 'consume'
  const group = el('div', { className: 'pt-choice', role: 'group', 'aria-label': '互动选择' })
  const notice = el('div', { role: 'status' })
  const choices = el('div', { className: 'pt-choice-buttons' })
  const actions = el('div', { className: 'pt-choice-buttons' })
  const prompt = node.flow === 'wait' ? '请选择，也可以直接在输入框自由发言。' : '可选互动，随时可以继续阅读。'
  group.append(el('div', { text: (preview ? '试演 · ' : '') + prompt }), choices, actions, notice)
  container.append(group)
  let available = preview || local ? 'ready' : 'busy'
  let checked = progress.get() === 'checked'
  const options = ticket ? [{ id: node.field, label: mapTemplateFields(block.item, block.fields)[node.field] }] : node.options
  const binding = nodeVersion(card, node)
  const remember = !preview && (local || node.feedback === 'draft')
  function restored() {
    if (!remember) return
    const id = progress.getChoice(binding)
    return options.find(option => option.id === id)
  }
  let completed = restored()
  let disposed = false, pending = false, locked = Boolean(completed && node.once), retry = false, selected, bridge
  const label = { local: '确认选择', draft: '填入输入框', submit: '确认发送并续写' }[node.feedback]
  const button = (text, onClick) => el('button', { type: 'button', text, onClick })
  const confirm = button(label, send)
  const cancel = button('取消', () => { selected = null; update(); buttons[0].focus() })
  const buttons = options.map(option => button(option.label, () => {
    if (pending || locked || retry || available !== 'ready') return
    selected = option
    update()
    confirm.focus({ preventScroll: true })
  }))
  choices.append(...buttons)
  actions.append(confirm, cancel)

  function statusText() {
    if (pending) return '正在处理…'
    if (completed && !selected) {
      const result = preview ? '试演完成，未写入或发送' : { local: '本地选择', draft: '曾填入草稿', submit: '已发送' }[node.feedback]
      return result + ' · ' + completed.label
    }
    if (available === 'stale') return '本轮已结束或无法核对正文，仅供回看。'
    if (available === 'busy') return '等待本轮结算…'
    if (ticket && !checked) return '检票后可将票面文字填入输入框。'
    if (retry) return '尚未确认结果，请核对对话后再试。'
    if (selected) return '已选「' + selected.label + '」'
    if (preview) return '试演不会填写草稿或发送行动。'
    if (local) return '只在本机记录，不会发送。'
    return node.feedback === 'draft' ? '填入后可修改，由你发送。' : '只有确认后才会发送所选文字。'
  }

  function update(message = '') {
    if (disposed) return
    const disabled = available !== 'ready' || pending || locked || (ticket && !checked)
    buttons.forEach((button, index) => {
      button.disabled = disabled || retry
      button.setAttribute('aria-pressed', String(options[index] === (selected || completed)))
    })
    actions.hidden = !selected || locked || available === 'stale'
    confirm.disabled = disabled
    confirm.textContent = retry ? '重试同一选择' : label
    cancel.disabled = pending || retry
    notice.textContent = message || statusText()
  }

  async function send() {
    if (pending || locked || disposed || !selected || available !== 'ready' || (ticket && !checked)) return
    // 另一窗口可能已经选择。恢复时只更新显示，绝不重放输入或行动。
    const previous = node.once && restored()
    if (previous) {
      completed = previous
      locked = true
      selected = null
      return update()
    }
    pending = true
    update()
    const event = normalizeCardEvent(ticket ? { action: 'consume' } : { action: 'select', optionId: selected.id })
    let status
    try {
      status = preview ? 'preview' : local ? 'local' : await bridge.confirm(event, selected.label)
    } catch { status = 'unknown' }
    if (disposed) return
    pending = false
    if (status === 'stale' || available === 'stale' && status !== 'sent') { available = 'stale'; return update() }
    if (status === 'cancel') return update('已保留原草稿。')
    if (status === 'busy') return update('本轮正在处理，请稍后重试。')
    if (status === 'unknown') {
      retry = true
      return update()
    }
    if (status === 'copy') {
      update('无法安全写入或发送，请复制后手动发送。')
      const text = selected.label
      notice.append(el('div', { text }), button('复制', async () => {
        try { await navigator.clipboard.writeText(text); update('已复制，请自行发送。') }
        catch { update('请手动复制「' + text + '」') }
      }))
      return
    }
    retry = false
    if (status === 'local' || status === 'draft') progress.setChoice(binding, selected.id)
    locked = status === 'sent' || (status !== 'preview' && node.once)
    completed = selected
    selected = null
    update(status === 'draft' ? '已填入草稿，尚未发送 · ' + completed.label : '')
  }

  if (!preview && !local && !locked) {
    if (instance && connectChoice) bridge = connectChoice(instance, card, node, state => {
      available = state
      update()
    })
    else available = 'stale'
  }
  update()
  return {
    ticketChanged(value) { if (ticket) { checked = value; update() } },
    dispose() { disposed = true; bridge?.dispose(); group.remove() }
  }
}
