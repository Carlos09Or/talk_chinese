// Diálogos deterministas. `zh` usa sobre todo vocabulario de las lecciones; lo nuevo se explica en `note`.
// PENDIENTE: revisión por una persona nativa de mandarín y por alguien que conozca cada tradición.
export type Line = { zh: string; py: string; es: string; note?: string }
export type Turn = Line & { options: { zh: string; py: string; es: string; ok: boolean }[] }
export type Talk = { id: string; lesson: string | null; turns: Turn[] }

const o = (zh: string, py: string, es: string, ok = false) => ({ zh, py, es, ok })

export const TALKS: Record<string, Talk> = {
  escuela: { id: 'escuela', lesson: 'saludos', turns: [
    { zh: '你好！你叫什么名字？', py: 'Nǐ hǎo! Nǐ jiào shénme míngzi?', es: '¡Hola! ¿Cómo te llamas?', options: [o('我叫蛙蛙。', 'Wǒ jiào Wāwā.', 'Me llamo Wāwa.', true), o('谢谢！', 'Xièxie!', '¡Gracias!'), o('再见！', 'Zàijiàn!', '¡Adiós!')] },
    { zh: '你是学生吗？', py: 'Nǐ shì xuéshēng ma?', es: '¿Eres estudiante?', options: [o('是，我是学生。', 'Shì, wǒ shì xuéshēng.', 'Sí, soy estudiante.', true), o('我叫学生。', 'Wǒ jiào xuéshēng.', 'Me llamo estudiante.')] },
  ] },
  minisuper: { id: 'minisuper', lesson: 'compras', turns: [
    { zh: '你好！你买什么？', py: 'Nǐ hǎo! Nǐ mǎi shénme?', es: '¡Hola! ¿Qué vas a comprar?', note: 'En muchos minisúper de Panamá atiende la comunidad chino-panameña, presente en el país desde el siglo XIX.', options: [o('我买玉米。', 'Wǒ mǎi yùmǐ.', 'Compro maíz.', true), o('我喝玉米。', 'Wǒ hē yùmǐ.', 'Bebo maíz.')] },
    { zh: '五块钱。', py: 'Wǔ kuài qián.', es: 'Son cinco (balboas).', note: '块 (kuài) es la forma hablada de la unidad de dinero.', options: [o('好，谢谢！', 'Hǎo, xièxie!', 'Bien, ¡gracias!', true), o('我叫五。', 'Wǒ jiào wǔ.', 'Me llamo cinco.')] },
  ] },
  fonda: { id: 'fonda', lesson: 'comida', turns: [
    { zh: '你喜欢吃什么？', py: 'Nǐ xǐhuan chī shénme?', es: '¿Qué te gusta comer?', note: 'El sancocho es una sopa de gallina con ñame y culantro, muy querida en Panamá.', options: [o('我喜欢吃米饭。', 'Wǒ xǐhuan chī mǐfàn.', 'Me gusta comer arroz.', true), o('我喜欢喝米饭。', 'Wǒ xǐhuan hē mǐfàn.', 'Me gusta beber arroz.')] },
    { zh: '你喝水吗？', py: 'Nǐ hē shuǐ ma?', es: '¿Tomas agua?', options: [o('喝，谢谢。', 'Hē, xièxie.', 'Sí, gracias.', true), o('吃，谢谢。', 'Chī, xièxie.', 'Como, gracias.')] },
  ] },
  casa: { id: 'casa', lesson: 'familia', turns: [
    { zh: '你家有几个人？', py: 'Nǐ jiā yǒu jǐ ge rén?', es: '¿Cuántas personas hay en tu familia?', note: '有 (yǒu) = tener, haber. 几 (jǐ) = cuántos.', options: [o('我家有三个人。', 'Wǒ jiā yǒu sān ge rén.', 'En mi familia hay tres personas.', true), o('我家三块钱。', 'Wǒ jiā sān kuài qián.', 'Mi casa tres balboas.')] },
  ] },
}

export type Reading = { id: string; title: string; lines: Line[]; question: string; options: string[]; answer: number }
export const READINGS: Reading[] = [
  { id: 'chinos', title: 'Chinos en Panamá', lines: [
    { zh: '很多中国人的家在巴拿马。', py: 'Hěn duō Zhōngguó rén de jiā zài Bānámǎ.', es: 'Muchas personas chinas tienen su hogar en Panamá.', note: '巴拿马 (Bānámǎ) = Panamá.' },
    { zh: '三月三十号是一个节日。', py: 'Sān yuè sānshí hào shì yí ge jiérì.', es: 'El 30 de marzo es una fecha conmemorativa.', note: 'Recuerda la llegada de trabajadores chinos en 1854, para la construcción del ferrocarril.' },
  ], question: '¿Qué se recuerda el 30 de marzo?', options: ['La llegada de trabajadores chinos', 'La apertura del Canal', 'El inicio de clases'], answer: 0 },
  { id: 'sombrero', title: 'El sombrero pintao', lines: [
    { zh: '这个帽子很好看。', py: 'Zhège màozi hěn hǎokàn.', es: 'Este sombrero es muy bonito.', note: '帽子 (màozi) = sombrero. 好看 = bonito.' },
    { zh: '很多巴拿马人喜欢它。', py: 'Hěn duō Bānámǎ rén xǐhuan tā.', es: 'A muchos panameños les gusta.', note: 'La UNESCO inscribió en 2017 las técnicas artesanales de su tejido como patrimonio inmaterial.' },
  ], question: '¿Qué reconoció la UNESCO en 2017?', options: ['Una receta', 'Las técnicas de tejido del sombrero', 'Un baile'], answer: 1 },
]
