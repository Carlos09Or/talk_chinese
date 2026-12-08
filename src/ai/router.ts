// Ruta determinista. Devuelve null cuando debe responder el modelo.
import type { Fact } from './memory.ts'
import type { ActionName, NpcProfile, Reply, WorldView } from './types.ts'

export type Routed = Reply & { intent: string; action?: ActionName }

export function route(text: string, p: NpcProfile, facts: Fact[], world: WorldView): Routed | null {
  const t = text.replace(/[\s。！？!?，,.~～]/g, '')
  const is = (re: RegExp) => re.test(t)
  const say = (intent: string, r: Reply, action?: ActionName): Routed => ({ ...r, intent, action })
  const likes = facts.filter((f) => f.key === 'likes').map((f) => f.value)

  if (!/\p{Script=Han}/u.test(t)) return say('not_chinese', { zh: '请说中文。', es: 'Háblame en chino, por favor. Prueba con «你好».' })
  if (is(/^(你好+|您好|早上好|晚上好|嗨)(啊|呀)?$/)) return say('greet', p.lines.greet)
  if (is(/^(再见|拜拜|明天见)/)) return say('bye', { zh: '再见！明天见。', es: '¡Adiós! Hasta mañana.' })
  if (is(/^(谢谢|多谢)/)) return say('thanks', { zh: '不客气！', es: 'De nada.' })
  if (is(/我叫什么|我的名字是什么|你记得我(的名字)?吗/)) {
    const name = facts.find((f) => f.key === 'player_name')?.value
    return say('recall_name', name ? { zh: `你叫${name}。`, es: `Te llamas ${name}.` } : { zh: '你还没告诉我。你叫什么名字？', es: 'Aún no me lo dices. ¿Cómo te llamas?' })
  }
  if (is(/我喜欢什么/)) return say('recall_likes', likes.length ? { zh: `你喜欢${likes.join('和')}。`, es: `Te gusta: ${likes.join(', ')}.` } : { zh: '我还不知道。你喜欢什么？', es: 'Todavía no lo sé. ¿Qué te gusta?' })
  if (is(/你(叫什么|是谁)|你的名字/)) return say('self', p.lines.self)
  if (is(/你喜欢(什么|做什么)/)) return say('likes', p.lines.likes)
  if (is(/你在做什么|你做什么/)) return say('doing', p.lines.doing)
  const name = t.match(/^我叫(.{1,12})$/)?.[1]
  if (name) return say('introduce', { zh: `${name}，很高兴认识你！`, es: `${name}, ¡mucho gusto!` })
  if (is(/我有多少钱|我的钱/)) return say('coins', { zh: `你有${world.coins()}块钱。`, es: `Tienes ${world.coins()} monedas.` })
  if (is(/我有什么|我的东西|背包/)) return say('inventory', { zh: '看看你的东西。', es: world.inventory() })
  if (is(/我的(地|菜|庄稼)|种得怎么样/)) return say('crops', { zh: '看看你的地。', es: world.crops() })
  if (is(/任务|今天做什么/)) return say('missions', { zh: '这是今天的任务。', es: world.missions() })
  if (is(/(我(想|要)?买|卖东西|我(想|要)?卖|种子)/)) {
    if (p.allowedActions.includes('open_shop')) {
      return world.can('open_shop') ? say('shop', { zh: '好的！请看。', es: '¡Claro! Mira.' }, 'open_shop')
        : say('shop_locked', { zh: '你先学数字和买东西吧。', es: 'Primero aprende la lección «Números y compras».' })
    }
    return say('shop_elsewhere', { zh: '买东西请去超市。', es: 'Para comprar, ve al minisúper.' })
  }
  return null
}
