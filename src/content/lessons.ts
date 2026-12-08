import raw from './words.json' with { type: 'json' }

export type Word = (typeof raw)[number]
export const WORDS: Word[] = raw
export const byHanzi = (h: string) => WORDS.find((w) => w.hanzi === h)!
export const byN = (n: number) => WORDS.find((w) => w.n === n)!

export type Lesson = { id: string; title: string; unlocks: string; words: string[]; trace: string }
export const LESSONS: Lesson[] = [
  { id: 'saludos', title: 'Saludos y presentaciones', unlocks: 'Presentarte en la escuela', words: ['你', '好', '我', '叫', '名字', '谢谢'], trace: '好' },
  { id: 'compras', title: 'Números y compras', unlocks: 'Comprar y vender en el minisúper', words: ['一', '二', '三', '五', '钱', '买'], trace: '三' },
  { id: 'comida', title: 'Comida y gustos', unlocks: 'Pedir en la fonda', words: ['吃', '喝', '水', '米饭', '菜', '喜欢'], trace: '水' },
  { id: 'familia', title: 'Familia y hogar', unlocks: 'Hablar de tu familia en casa', words: ['家', '爸爸', '妈妈', '书', '朋友', '人'], trace: '人' },
]
