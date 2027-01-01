export function motionPreference(block) {
  if (block?.reducedMotion || document.documentElement.dataset.dshMotion === 'reduced') return { matches: true }
  return window.matchMedia('(prefers-reduced-motion: reduce)')
}
