import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  DEFAULT_WIDGET_SPEC,
  auditWidgetHtml,
  buildWidgetDesignPrompt,
  buildWidgetIteratePrompt,
  buildWidgetSpecAssistPrompt,
  extractHtmlFromModelReply
} from '../src/shared/widget-prompt.js'
import { createPaperWidgetStore } from '../src/shared/widget-store.js'

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
  'base64'
)

const VALID_WIDGET_HTML = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>Demo</title></head>
<body>
<div id="app"></div>
<script>
function mountComponent(root, props) {
  root.textContent = (props.fields || []).join(' / ');
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {}) : null;
  if (props.plain) root.dataset.plain = '1';
  if (props.reducedMotion) root.dataset.reduced = '1';
  void props.textures;
  void props.onStateChange;
  return { update() {}, dispose() { ro && ro.disconnect(); } };
}
window.mountComponent = mountComponent;
if (!window.__PAPER_HOST_BRIDGE__) {
  mountComponent(document.getElementById('app'), { fields: ['预览'] });
}
</script>
</body>
</html>`

function createMemoryStore() {
  const json = new Map()
  const bytes = new Map()
  return {
    async readJson(p) { return json.has(p) ? structuredClone(json.get(p)) : null },
    async writeJson(p, v) { json.set(p, structuredClone(v)) },
    async updateJson(p, updater) {
      const next = await updater(json.has(p) ? structuredClone(json.get(p)) : null)
      json.set(p, structuredClone(next))
      return next
    },
    async readBytes(p) { return bytes.get(p) || null },
    async writeBytes(p, b) { bytes.set(p, Buffer.from(b)) },
    async remove(p) { json.delete(p); bytes.delete(p) }
  }
}

test('paper-widget Skill 文件结构正确且指向 paper_theater_widget 工具', async () => {
  const content = await readFile(new URL('../skills/paper-widget/SKILL.md', import.meta.url), 'utf8')
  assert.match(content, /^name:\s*paper-widget\s*$/m)
  assert.match(content, /paper_theater_widget/)
  assert.doesNotMatch(content, /tavern_paper_widget/)
  assert.match(content, /__PAPER_HOST_BRIDGE__/)
  assert.match(content, /background: "transparent"/)
})

test('widget-prompt 支持占位符替换、HTML 提取与静态体检', () => {
  const prompt = buildWidgetDesignPrompt({
    ...DEFAULT_WIDGET_SPEC,
    name: '黄铜罗盘',
    trigger: '罗盘',
    sampleTheme: '雾港夜航'
  })
  assert.match(prompt, /黄铜罗盘/)
  assert.match(prompt, /`罗盘`/)
  assert.match(prompt, /window\.mountComponent = mountComponent/)
  for (const text of [prompt, buildWidgetIteratePrompt(DEFAULT_WIDGET_SPEC, VALID_WIDGET_HTML, '换肤')]) {
    assert.match(text, /frames.onVisibility/)
    assert.match(text, /frames.maxPixels/)
  }
  assert.match(buildWidgetSpecAssistPrompt('罗盘'), /排字留白位置/)

  const extracted = extractHtmlFromModelReply('说明如下：\n```html\n' + VALID_WIDGET_HTML + '\n```')
  assert.equal(extracted.truncated, false)
  assert.match(extracted.html, /window\.mountComponent/)

  assert.equal(auditWidgetHtml(VALID_WIDGET_HTML).ok, true)
  const badAudit = auditWidgetHtml('<html><head><script src="https://cdn.example.com/a.js"></script></head><body>x</body></html>')
  assert.equal(badAudit.ok, false)
  assert.ok(badAudit.checks.some(c => c.id === 'no-external-cdn' && !c.ok))
})

test('widget-store 支持保存、纹理校验读取、版本追加与回退', async () => {
  const store = createMemoryStore()
  const ws = createPaperWidgetStore({ store })
  const saved = await ws.save({
    id: 'brass-compass',
    name: '黄铜罗盘',
    trigger: '罗盘',
    fieldNames: ['方位', '备注'],
    sample: ['北偏东', '海风渐起'],
    textureSlots: [{ key: 'body', label: '表盘', upload: TINY_PNG.toString('base64') }],
    html: VALID_WIDGET_HTML
  }, { summary: '初版' })
  assert.equal(saved.widget.version, 1)
  assert.equal(saved.audit.ok, true)
  const digest = saved.widget.textureSlots[0].media.digest
  assert.deepEqual(await ws.readMedia(digest), TINY_PNG)

  const v2 = await ws.save({
    id: 'brass-compass',
    name: '古铜罗盘',
    html: VALID_WIDGET_HTML.replace('Demo', 'Demo V2')
  }, { summary: '改名并更新 HTML' })
  assert.equal(v2.widget.version, 2)
  const restored = await ws.restoreVersion('brass-compass', 1)
  assert.match(restored.widget.html, /<title>Demo<\/title>/)
  assert.equal(restored.widget.version, 3)
})

test('新建小组件由工作台追问，草稿只带玩家的想法', async () => {
  const { widgetConversation } = await import('../src/client/paper/widget-studio.js')
  const empty = widgetConversation('  ')
  assert.match(empty.promptText, /先问我一个/)
  const idea = '撕开一张车票\n票根背面有暗号'
  const draft = widgetConversation(' ' + idea + ' ')
  assert.equal(draft.widgetId, '')
  assert.ok(draft.promptText.endsWith(idea))
  assert.equal(draft.title, '小组件 · 撕开一张车票')
  for (const item of [empty, draft]) assert.doesNotMatch(item.promptText, /罗盘|mountComponent|tavern_paper_widget/)
})
