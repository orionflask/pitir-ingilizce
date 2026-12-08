"""Kayıtlı anlatıcı sesleri: Microsoft Libby ve Ryan (edge-tts) ile tüm sabit metinleri kaydeder.
Çalıştır: python tools/voices.py   →  audio/<ses>/<anahtar>.mp3 + js/voice-clips.js
Anahtar: metnin (kırpılmış, boşlukları teklenmiş) UTF-8 FNV-1a 32 bit özeti, 8 hane hex — speech.js ile aynı."""
import asyncio, json, os, subprocess, sys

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


async def main():
    import edge_tts
    texts = json.loads(subprocess.check_output(["node", os.path.join(ROOT, "tools", "voice-texts.js")], text=True, encoding="utf-8"))
    keys = {}
    for t in texts:
        keys.setdefault(key(t), t)
    print(len(texts), "metin,", len(keys), "anahtar")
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


asyncio.run(main())
