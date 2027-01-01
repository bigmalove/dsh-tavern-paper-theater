// 《页间印记》原稿的六个静态 SVG。只解析随客户端构建的图形，正文一律用文本节点。
import wingedBook from './ornaments/winged-book.svg'
import starTrail from './ornaments/star-trail.svg'
import quotation from './ornaments/quotation.svg'
import vine from './ornaments/vine.svg'
import quill from './ornaments/quill.svg'
import engraving from './ornaments/engraving.svg'

const artwork = { 'winged-book': wingedBook, 'star-trail': starTrail, quotation, vine, quill, engraving }
const originals = new Map()

export function ornamentThumb(name) {
  if (!Object.hasOwn(artwork, name)) return ''
  return 'data:image/svg+xml,' + encodeURIComponent(artwork[name].replaceAll('currentColor', '#885924'))
}

function ornamentNode(name) {
  if (!originals.has(name)) {
    const svg = new DOMParser().parseFromString(artwork[name], 'image/svg+xml').documentElement
    originals.set(name, document.importNode(svg, true))
  }
  return originals.get(name).cloneNode(true)
}

export function ornamentBody(el, { item, fields, ornament }, art) {
  const svg = ornamentNode(ornament)
  const [a, b, c] = fields
  switch (item.template) {
    case 'chapter':
      return el('header', null, svg, el('small', null, a), el('h2', null, b), c && el('span', null, c))
    case 'divider':
      return el('figure', null, svg, a && el('figcaption', null, a))
    case 'quote':
      return el('blockquote', null, svg, el('div', null, el('p', null, a), el('cite', null, b)))
    case 'aside':
      return el('aside', null, svg, art, el('strong', null, a), el('p', null, b))
  }
}
