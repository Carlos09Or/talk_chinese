import type { NpcMemory } from './memory.ts'
import type { ChatMessage, NpcProfile, WorldView } from './types.ts'

const LABEL = { player_name: '对方的名字', likes: '对方喜欢', dislikes: '对方不喜欢' }

/** Contexto compacto: perfil, hora, hasta 4 recuerdos y los últimos 2 intercambios. */
export function buildMessages(p: NpcProfile, memory: NpcMemory, world: WorldView, text: string): ChatMessage[] {
  const hour = world.hour()
  const facts = memory.facts.slice(-4).map((f) => `${LABEL[f.key]}：${f.value}`).join('；')
  const system = [
    `你是${p.nameZh}，一只${p.species}，${p.identity}。你住在巴拿马的一个村子。`,
    `性格：${p.personality}。喜欢：${p.interests}。${p.knowledge}`,
    `现在是${hour < 12 ? '早上' : hour < 18 ? '下午' : '晚上'}，地点：${world.place(p.id)}。`,
    facts && `你记得：${facts}。`,
    '用很简单的中文回答，像跟刚学中文的人说话。只说一两句，不超过20个字。不要编造钱和东西。不要替对方说话。',
  ].filter(Boolean).join('\n')
  return [
    { role: 'system', content: system },
    ...memory.turns.slice(-4).map((t): ChatMessage => ({ role: t.who === 'player' ? 'user' : 'assistant', content: t.zh })),
    { role: 'user', content: text },
  ]
}
