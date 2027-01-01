// 素材包只存已注册的书页和纹饰 ID，绘图与模板由插件提供。
export const HOGWARTS_STYLE = 'hogwarts-library'
export const LAYOUT_STYLES = {
  [HOGWARTS_STYLE]: { name: '霍格沃茨藏书版' }
}

const ornaments = {
  chapter: ['winged-book'],
  divider: ['star-trail', 'vine', 'engraving'],
  quote: ['quotation'],
  aside: ['quill']
}

export function isLayoutOrnament(template, ornament) {
  return Object.hasOwn(ornaments, template) && ornaments[template].includes(ornament)
}

export function activeLayout(catalog, preview = false) {
  if ((!preview && !catalog?.enabled) || !catalog?.layoutStyle) return ''
  for (const group of catalog.groups || []) {
    if (catalog.off?.includes(group.id)) continue
    for (const id of group.styles || []) {
      if (Object.hasOwn(LAYOUT_STYLES, id) && group.id + '/' + id === catalog.layoutStyle) return id
    }
  }
  return ''
}

export function layoutOrnament(item, layout) {
  if (isLayoutOrnament(item.template, item.ornament)) return item.ornament
  if (layout !== HOGWARTS_STYLE || item.image || item.art?.length) return ''
  return Object.hasOwn(ornaments, item.template) ? ornaments[item.template][0] : ''
}
