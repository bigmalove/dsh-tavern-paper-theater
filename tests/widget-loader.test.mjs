import test from 'node:test'
import assert from 'node:assert/strict'
import { createWidgetLoader } from '../src/client/paper/widget-loader.js'

test('合并并发 HTML 请求，按版本和会话隔离，失效后的迟到响应不覆盖新缓存', async () => {
  const pending = Promise.withResolvers()
  let requests = 0
  const { loadWidgetHtml: load, clear } = createWidgetLoader(() => ++requests === 1 ? pending.promise : String(requests))
  const first = load('x', 1)
  assert.equal(first, load('x', 1))
  clear()
  assert.equal(await load('x', 1), '2')
  pending.resolve('old')
  await first
  assert.equal(await load('x', 1), '2')
  assert.equal(await load('x', 2), '3')
  assert.equal(await load('x', 2, 'other'), '4')
})

test('HTML 请求失败可重试，按体积和访问顺序淘汰', async () => {
  const calls = []
  const { loadWidgetHtml: load } = createWidgetLoader(id => {
    calls.push(id)
    if (calls.length === 1) throw Error('unavailable')
    return id.repeat(2 ** 20)
  })
  await assert.rejects(load('a'), /unavailable/)
  for (const id of 'abcdaeadb') await load(id)
  assert.equal(calls.join(''), 'aabcdeb')
})
