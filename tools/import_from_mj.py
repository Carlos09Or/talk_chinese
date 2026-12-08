"""Copia (solo lectura) lo que chinese_app reutiliza de Mandarin Journey.
Uso: python3 tools/import_from_mj.py <repo mandarin-deploy>"""
import json, shutil, sys
from pathlib import Path

MJ = Path(sys.argv[1])
P = Path(__file__).resolve().parent.parent
VOICE = 'zh-CN-XiaoxiaoNeural'
WANTED = '你 好 我 是 叫 什么 名字 吗 很 谢谢 再见 老师 学生 朋友 一 二 三 四 五 六 七 八 九 十 个 钱 块 买 多少 吃 喝 水 茶 米饭 菜 喜欢 家 爸爸 妈妈 书 中国 人 今天 天气 热'.split()

data = json.loads((MJ / 'app/src/data/hsk1.json').read_text())
by = {w['hanzi']: w for w in data['words']}
words = [{k: by[h][k] for k in ('n', 'hanzi', 'pinyin', 'es')} | {'example': {k: by[h]['example'][k] for k in ('hanzi', 'pinyin', 'es')}} for h in WANTED if h in by]
print('faltan en HSK1:', [h for h in WANTED if h not in by])
(P / 'src/content/words.json').write_text(json.dumps(words, ensure_ascii=False, indent=1))
for w in words:
    for kind in 'ws':
        f = MJ / f"app/public/audio/{VOICE}/{kind}{w['n']:03d}.mp3"
        if f.exists(): shutil.copy(f, P / 'public/audio' / f.name)
    for c in w['hanzi']:
        f = MJ / f'app/public/hanzi/{c}.json'
        if f.exists(): shutil.copy(f, P / 'public/hanzi' / f.name)
shutil.copy(MJ / 'app/src/fonts/NotoSansSC.woff2', P / 'public/fonts/')

for f in (MJ / 'app/public/journey/characters').glob('*.svg'):
    shutil.copy(f, P / 'references/characters' / f.name)
    shutil.copy(MJ / f'design/references/{f.stem}.png', P / 'references/characters')
shutil.copy(MJ / 'design/references/characters-lineup.png', P / 'references/characters')
