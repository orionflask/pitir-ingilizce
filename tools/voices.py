"""Kayıtlı anlatıcı sesleri: Microsoft Libby ve Ryan (edge-tts) ile tüm sabit metinleri kaydeder.
Çalıştır: python tools/voices.py   →  audio/<ses>/<anahtar>.mp3 + js/voice-clips.js
Anahtar: metnin (kırpılmış, boşlukları teklenmiş) UTF-8 FNV-1a 32 bit özeti, 8 hane hex — speech.js ile aynı.

Ticari/mağaza sürümü: python tools/voices.py --azure   →  ../OllieAndroid/ses/<ses>/<anahtar>.mp3
Aynı iki ses, Microsoft'un resmî Azure Speech hizmetiyle. Anahtar çalışırken sorulur, hiçbir yere kaydedilmez.
Ücretsiz paket (F0) dakikada 20 istek verir: 1400 kayıt ~75 dk. Yarıda kesilirse yeniden çalıştırınca kaldığı yerden sürer."""
import asyncio, getpass, json, os, re, subprocess, sys, time, urllib.error, urllib.request
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES = {"libby": "en-GB-LibbyNeural", "ryan": "en-GB-RyanNeural"}
RATE = "-10%"


def norm(s):
    return " ".join(s.split())


def key(s):
    h = 0x811C9DC5
    for b in norm(s).encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def load_texts():
    texts = json.loads(subprocess.check_output(["node", os.path.join(ROOT, "tools", "voice-texts.js")], text=True, encoding="utf-8"))
    keys = {}
    for t in texts:
        keys.setdefault(key(t), t)
    print(len(texts), "metin,", len(keys), "anahtar")
    return keys


def ssml(vid, t):
    return (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-GB"><voice name="{vid}">'
            f'<prosody rate="{RATE}">{escape(t)}</prosody></voice></speak>').encode("utf-8")


def azure():
    keys = load_texts()
    out = os.path.join(os.path.dirname(ROOT), "OllieAndroid", "ses")
    jobs = [(f, v, k, t) for f, v in VOICES.items() for k, t in keys.items()
            if not (os.path.exists(p := os.path.join(out, f, k + ".mp3")) and os.path.getsize(p) > 0)]
    print(len(jobs), "kayıt eksik")
    if not jobs:
        return
    region = input("Azure bölgesi (ör. westeurope): ").strip().lower()
    if not re.fullmatch(r"[a-z0-9]+", region):
        sys.exit("Bölge adı geçersiz.")
    secret = getpass.getpass("Azure Speech anahtarı (ekranda görünmez): ").strip()
    url = f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1"
    for n, (f, v, k, t) in enumerate(jobs, 1):
        req = urllib.request.Request(url, data=ssml(v, t), headers={
            "Ocp-Apim-Subscription-Key": secret, "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "voices"})
        for attempt in range(6):
            try:
                data = urllib.request.urlopen(req, timeout=30).read()
                break
            except urllib.error.HTTPError as e:
                if e.code in (401, 403):
                    sys.exit("Anahtar ya da bölge yanlış.")
                if e.code != 429 and e.code < 500:
                    sys.exit(f"Hata {e.code}: {t}")
                time.sleep(5 * (attempt + 1))  # dakikalık sınır doldu
            except OSError:
                time.sleep(5)
        else:
            sys.exit("Bağlantı kurulamadı; yeniden çalıştırınca kaldığı yerden sürer.")
        if not data:
            sys.exit(f"Boş ses geldi: {t}")
        os.makedirs(os.path.join(out, f), exist_ok=True)
        with open(os.path.join(out, f, k + ".mp3"), "wb") as fh:
            fh.write(data)
        if n % 20 == 0 or n == len(jobs):
            print(f"{n}/{len(jobs)}", flush=True)
        time.sleep(3.05)  # F0: dakikada 20 istek


async def main():
    import edge_tts
    keys = load_texts()
    sem = asyncio.Semaphore(6)

    async def one(folder, vid, k, t):
        out = os.path.join(ROOT, "audio", folder, k + ".mp3")
        if os.path.exists(out) and os.path.getsize(out) > 0:
            return
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(t, vid, rate=RATE).save(out)
                    return
                except Exception as e:  # ağ hatası: tekrar dene
                    await asyncio.sleep(2 + attempt * 2)
            print("HATA", folder, t, file=sys.stderr)

    for folder, vid in VOICES.items():
        os.makedirs(os.path.join(ROOT, "audio", folder), exist_ok=True)
        await asyncio.gather(*(one(folder, vid, k, t) for k, t in keys.items()))
    ok = [k for k in keys if all(os.path.exists(os.path.join(ROOT, "audio", f, k + ".mp3")) for f in VOICES)]
    with open(os.path.join(ROOT, "js", "voice-clips.js"), "w", encoding="utf-8") as f:
        f.write("// tools/voices.py üretir — elle düzenleme. Kaydı olan metinlerin anahtarları.\n")
        f.write("const VOICE_CLIPS = new Set(" + json.dumps(sorted(ok)) + ");\n")
    print(len(ok), "kayıt hazır")


if __name__ == "__main__":
    azure() if "--azure" in sys.argv else asyncio.run(main())
