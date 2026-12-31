// 短 ID 校验与断言工具（独立插件自包含实现）。
export const SHORT_ID_PATTERN = '^[a-z0-9][a-z0-9_-]{0,63}$'
const RESERVED = new Set(['__proto__', 'prototype', 'constructor'])

export function check(ok, path = '$', message = 'Invalid value', code = 'INVALID_VALUE') {
  if (!ok) {
    throw Object.assign(new Error(message), { path, code })
  }
}

export function validateShortId(value, path = '$') {
  check(
    typeof value === 'string' && new RegExp(SHORT_ID_PATTERN).test(value) && !RESERVED.has(value),
    path,
    'Invalid short ID',
    'INVALID_REF'
  )
  return value
}
