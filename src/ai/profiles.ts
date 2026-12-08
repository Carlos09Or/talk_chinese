// Un perfil por NPC del mapa (mismo id). Para añadir otro: registrarlo aquí y en world/map.ts.
// PENDIENTE: revisar el chino con una persona nativa.
import type { NpcProfile } from './types.ts'

export const PROFILES: Record<string, NpcProfile> = {
  escuela: {
    id: 'escuela', name: 'Yīngyīng', nameZh: '鹰鹰', species: '角雕',
    identity: '村里学校的老师', personality: '认真、直接、热心', interests: '看书、学生', knowledge: '学校在广场北边。你认识很多学生。',
    backstory: '', voice: { rate: 0.85, pitch: 1.15 }, allowedActions: [],
    lines: {
      greet: { zh: '你好！很高兴认识你。', es: '¡Hola! Mucho gusto.' },
      self: { zh: '我叫鹰鹰，我是老师。', es: 'Me llamo Yīngyīng, soy docente.' },
      likes: { zh: '我喜欢看书。你呢？', es: 'Me gusta leer. ¿Y a ti?' },
      doing: { zh: '我在学校看书。', es: 'Estoy leyendo en la escuela.' },
      fallback: [{ zh: '对不起，我不太明白。请再说一次。', es: 'Perdón, no entendí bien. Dilo otra vez.' }, { zh: '你喜欢看书吗？', es: '¿Te gusta leer?' }],
    },
  },
  fonda: {
    id: 'fonda', name: 'Lǎnlǎn', nameZh: '懒懒', species: '树懒',
    identity: '村里小饭馆的老板', personality: '安静、友好、耐心', interests: '米饭、咖啡', knowledge: '饭馆做米饭和菜。你认识村里的农民。',
    backstory: '', voice: { rate: 0.7, pitch: 0.85 }, allowedActions: [],
    lines: {
      greet: { zh: '你好！请坐。', es: '¡Hola! Siéntate.' },
      self: { zh: '我叫懒懒，我开饭馆。', es: 'Me llamo Lǎnlǎn, tengo la fonda.' },
      likes: { zh: '我喜欢米饭和咖啡。你呢？', es: 'Me gustan el arroz y el café. ¿Y a ti?' },
      doing: { zh: '我在做米饭。', es: 'Estoy haciendo arroz.' },
      fallback: [{ zh: '嗯……请再说一次。', es: 'Mmm… dilo otra vez.' }, { zh: '你想喝水吗？', es: '¿Quieres agua?' }],
    },
  },
  minisuper: {
    id: 'minisuper', name: 'Zuǐzuǐ', nameZh: '嘴嘴', species: '巨嘴鸟',
    identity: '村里小超市的售货员', personality: '活泼、爱说话', interests: '唱歌、跳舞', knowledge: '超市卖种子，也买村民种的东西。',
    backstory: '', voice: { rate: 1, pitch: 1.3 }, allowedActions: ['open_shop'],
    lines: {
      greet: { zh: '你好你好！欢迎！', es: '¡Hola, hola! ¡Adelante!' },
      self: { zh: '我叫嘴嘴，我在超市工作。', es: 'Me llamo Zuǐzuǐ, trabajo en el minisúper.' },
      likes: { zh: '我喜欢唱歌和跳舞！', es: '¡Me gusta cantar y bailar!' },
      doing: { zh: '我在超市卖东西。', es: 'Estoy vendiendo en el minisúper.' },
      fallback: [{ zh: '什么？请再说一次！', es: '¿Qué? ¡Dilo otra vez!' }, { zh: '你想买什么？', es: '¿Qué quieres comprar?' }],
    },
  },
}
