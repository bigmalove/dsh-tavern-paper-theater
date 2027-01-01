import castle from './ornaments/castle.svg'
import { HOGWARTS_STYLE } from '../../shared/layout.js'

const castleMask = 'url("data:image/svg+xml,' + encodeURIComponent(castle) + '")'

// React 的酒馆正文和原生 DOM 预览共享这一份 HTML 骨架。正文始终只有一个挂载点。
export function renderFolio(h, layout, content) {
  if (layout !== HOGWARTS_STYLE) return content
  return h('article', { className: 'pt-folio', 'data-pt-layout': layout },
    h('div', { className: 'pt-leaf' },
      h('div', { className: 'pt-running-head', 'aria-hidden': 'true' },
        h('span', { className: 'pt-bookmark' }, 'H'),
        h('span', { lang: 'en' }, 'Hogwarts Library'),
        h('i', null), h('span', null, '霍格沃茨藏书')),
      h('div', { className: 'pt-typeset' }, content),
      h('div', { className: 'pt-colophon', 'aria-hidden': 'true' },
        h('div', { className: 'pt-castle', style: { maskImage: castleMask, WebkitMaskImage: castleMask } }),
        h('span', { lang: 'la' }, 'Draco dormiens nunquam titillandus'))
    )
  )
}
