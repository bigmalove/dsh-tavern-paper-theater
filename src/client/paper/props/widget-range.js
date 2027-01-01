// 预加载与帧调度分开，进入缓冲区只挂载组件，实际可见性由 createFrames 判断。
const watches = new WeakMap()
const RECYCLE_DELAY = 4000
let observer

export function watchWidgetRange(el, onNear, onFar) {
  if (typeof IntersectionObserver !== 'function') {
    onNear()
    return () => {}
  }
  observer ||= new IntersectionObserver(entries => {
    for (const entry of entries) watches.get(entry.target)?.(entry.isIntersecting)
  }, { rootMargin: '480px', scrollMargin: '480px' })

  let mounted = false
  let timer = null
  function sync(near) {
    if (near) {
      clearTimeout(timer)
      timer = null
      if (mounted) return
      mounted = true
      onNear()
    } else if (mounted && timer === null) {
      timer = setTimeout(() => {
        timer = null
        mounted = false
        onFar()
      }, RECYCLE_DELAY)
    }
  }
  watches.set(el, sync)
  observer.observe(el)
  return () => {
    clearTimeout(timer)
    watches.delete(el)
    observer.unobserve(el)
  }
}
