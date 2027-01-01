import { HOGWARTS_STYLE } from './layout.js'
import { marker } from './contract.js'

export const magicLayout = {
  format: 'dsh.paper-theater/1',
  styles: [HOGWARTS_STYLE],
  items: [
    { id: 'winged-book', template: 'chapter', ornament: 'winged-book', name: '翼书章首', trigger: '魔法章首',
      sample: ['第七章', '明天的借书卡', '霍格沃茨 · 禁书区'] },
    { id: 'star-trail', template: 'divider', ornament: 'star-trail', name: '星轨分隔', trigger: '星轨分隔',
      sample: ['午夜 · 西塔楼'] },
    { id: 'quotation', template: 'quote', ornament: 'quotation', name: '藏书引文符', trigger: '藏书引文',
      sample: ['如果一本书先借走了你，请在天亮以前，找人念出你的名字。', '《图书馆夜间借阅守则》第七条'] },
    { id: 'vine', template: 'divider', ornament: 'vine', name: '枝叶分隔', trigger: '枝叶分隔', sample: [] },
    { id: 'quill', template: 'aside', ornament: 'quill', name: '羽笔旁注', trigger: '页边注',
      sample: ['平斯夫人的批注', '本馆从未设过第七条。请把这张卡留给明晚的值班生。'] },
    { id: 'engraving', template: 'divider', ornament: 'engraving', name: '刻线收束', trigger: '篇末收束',
      sample: [] }
  ]
}

// 试读时使用本卡的触发词和示例，预览不改变玩家的选择。
export function magicLayoutScene(items) {
  const entries = new Map(items.map(item => [item.ornament, item]))
  const part = id => entries.has(id) ? marker(entries.get(id)) : ''
  return {
    id: 'demo-hogwarts-library',
    shortTitle: '藏书版',
    keys: items.map(item => item.key),
    text: [
      part('winged-book'),
      '闭馆铃响过三遍，诺拉才从旧书里抽出那张借书卡。最后一栏是她的签名，墨迹还没干，日期却是明天。',
      part('star-trail'),
      '一只雪鸮落在窗台上。它用喙敲了敲玻璃，借书卡便在她手里翻了个面。',
      part('quotation'),
      part('vine'),
      '她听见有人在书架尽头小声念她的名字。每念一遍，卡上的笔画便淡去一分。等最后一点墨水褪净，空白处浮出一行红字。',
      part('quill'),
      part('engraving')
    ].filter(Boolean).join('\n\n')
  }
}
