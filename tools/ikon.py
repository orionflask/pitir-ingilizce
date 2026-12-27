"""Uygulama simgelerini Ollie'nin SVG çiziminden üretir: python tools/ikon.py  (Edge/Chrome + Pillow gerekir)"""
import os, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
EXE = next(p for p in (r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Google\Chrome\Application\chrome.exe') if os.path.exists(p))
SHOTS = {'yuvarlak': 'k=yuvarlak&b=650&y=112', 'tam': 'k=tam&b=650&y=112', 'maske': 'k=tam&b=500&y=78'}
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    def shot(n):
        out = os.path.join(tmp, n + '.png')
        subprocess.run([EXE, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--default-background-color=00000000',
                        '--window-size=512,512', '--virtual-time-budget=2000', '--user-data-dir=' + os.path.join(tmp, 'p' + n), '--screenshot=' + out,
                        (ROOT / 'tools/ikon.html').as_uri() + '?' + SHOTS[n]], capture_output=True, timeout=50)
        return n, Image.open(out).convert('RGBA')
    im = dict(ThreadPoolExecutor(3).map(shot, SHOTS))
def save(i, name, size): i.resize((size, size), Image.LANCZOS).save(ROOT / 'icons' / name, optimize=True)
save(im['yuvarlak'], 'ollie-192.png', 192)
save(im['yuvarlak'], 'ollie-512.png', 512)
save(im['maske'].convert('RGB'), 'ollie-maskable-512.png', 512)
save(im['tam'].convert('RGB'), 'ollie-apple-180.png', 180)  # iPhone köşeleri kendi yuvarlar
