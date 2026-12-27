"""Bir temanın bütün resimlerini numaralı tek sayfada toplar. Çalıştır: python tools/resim_sayfasi.py t2 <çıktı.png>"""
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

JS = r'''const s=require("fs").readFileSync("js/data.js","utf8");const [T,H,K]=new Function(s+";return [TOPICS,THEMES,TALKS]")();
const th=H.find(t=>t.id===process.argv[1]),seen=new Set(),out=[];
const add=(t,en,p)=>{if(p&&p.startsWith("img:")&&!seen.has(p)){seen.add(p);out.push([t,en,p.slice(4)]);}};
th.topics.forEach(id=>T[id].items.forEach(i=>add(T[id].title,i.en,i.pic)));
(K[th.id]||[]).forEach(q=>add("Konuşalım",q.q,q.pic));
process.stdout.write(JSON.stringify(out));'''
L = json.loads(subprocess.check_output(['node', '-e', JS, sys.argv[1]], encoding='utf-8'))
f = lambda n, b='b': ImageFont.truetype(f'C:/Windows/Fonts/segoeui{b}.ttf', n)
W, H, C = 290, 360, 6
sh = Image.new('RGB', (W * C, H * -(-len(L) // C)), 'white')
d = ImageDraw.Draw(sh)
for n, (t, en, p) in enumerate(L):
    x, y = n % C * W, n // C * H
    sh.paste(Image.open(f'img/{p}.webp').convert('RGB').resize((270, 270), Image.LANCZOS), (x + 10, y + 28))
    d.rectangle((x, y, x + W - 1, y + H - 1), outline='#bbb')
    d.rounded_rectangle((x + 6, y + 6, x + 52, y + 42), 10, fill='#c62828')
    d.text((x + 29, y + 24), str(n + 1), font=f(26), fill='white', anchor='mm')
    d.text((x + 10, y + 302), en[:26], font=f(21), fill='#222')
    d.text((x + 10, y + 330), t, font=f(16, ''), fill='#666')
    print(n + 1, en, p, sep=' | ')
sh.save(sys.argv[2])
