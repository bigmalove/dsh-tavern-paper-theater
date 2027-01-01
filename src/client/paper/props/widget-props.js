import { isReducedMotion } from './surface.js'

export function parseSavedState(raw) {
  if (!raw) return {}
  if (typeof raw === 'object') return raw
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function buildWidgetProps(opts, resolvedTextures = {}) {
  const { block, dark = false, readingMode = 'book', reducedMotion, progress } = opts
  const item = block?.item || {}
  const props = block?.props || {}
  const labels = {
    ...(item.labels || {}),
    ...(props.header ? { header: props.header } : {}),
    ...(props.stamp ? { stamp: props.stamp } : {}),
    ...(props.seal ? { seal: props.seal } : (props.tape ? { seal: props.tape, tape: props.tape } : {})),
    ...(props.sub ? { subtitle: props.sub, sub: props.sub } : {}),
    ...(props.subtitle ? { subtitle: props.subtitle } : {})
  }
  return {
    fields: Array.isArray(block?.fields) ? [...block.fields] : [],
    skin: {
      preset: props.skin || item.skin || item.skinPresets?.[0]?.key || '',
      emblem: props.emblem || item.emblem || 'none',
      labels
    },
    textures: resolvedTextures,
    state: parseSavedState(progress?.get?.()),
    mode: readingMode || 'book',
    dark: Boolean(dark),
    reducedMotion: typeof reducedMotion === 'boolean' ? reducedMotion : isReducedMotion(),
    plain: false
  }
}
