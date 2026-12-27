"""Eski (img/*.webp) ve yeni (<klasör>/*.jpg) resimleri numaralı tek sayfada yan yana koyar.
Çalıştır: python tools/karsilastir.py <yeni klasör> <çıktı.png> 2:good_morning 3:whats_your_name ..."""
import sys
from PIL import Image, ImageDraw, ImageFont

src, out, pairs = sys.argv[1], sys.argv[2], [a.split(':') for a in sys.argv[3:]]
F = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 22)
W = 330
sh = Image.new('RGB', (W * 4 + 40, -(-len(pairs) // 2) * (W + 44)), 'white')
d = ImageDraw.Draw(sh)
for i, (n, f) in enumerate(pairs):
    x, y = (i % 2) * (2 * W + 40), i // 2 * (W + 44)
    for k, (p, label, c) in enumerate([(f'img/{f}.webp', 'eski', '#888'), (f'{src}/{f}.jpg', 'YENİ', '#2e7d32')]):
        sh.paste(Image.open(p).convert('RGB').resize((W, W), Image.LANCZOS), (x + k * W, y + 40))
        d.text((x + k * W + 8, y + 6), f'{n}. {label}', font=F, fill=c)
sh.save(out)
