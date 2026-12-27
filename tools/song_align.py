"""Şarkı satır zamanları: songs/<tema>.mp3'ü Whisper ile yazıya döker, sözlerle eşler, js/songs.js yazar.
Çalıştır: python tools/song_align.py   (sözler sarki-sozleri.md'deki kod bloklarından, sırayla t1, t2, t3…)
Yalnız bir şarkı: python tools/song_align.py t5   (ötekilerin zamanları olduğu gibi kalır)"""
import difflib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TITLES = {"t1": "Hello, School!", "t2": "My Classroom", "t3": "Head and Hair", "t4": "This Is My Family",
          "t5": "Where Is My Cat?"}
# Elle düzeltilen satır başları (satır sırası: saniye); kesit kesit dinletilerek bulundu
FIX = {"t5": {11: 60.0, 14: 73.8, 15: 78.7, 16: 83.6, 17: 88.7}}


def norm_words(s):
    return re.findall(r"[a-z0-9']+", s.lower().replace("’", "'"))


def lyrics():
    md = open(os.path.join(ROOT, "sarki-sozleri.md"), encoding="utf-8").read()
    blocks = re.findall(r"```\n(.*?)```", md, re.S)
    out = {}
    for i, b in enumerate(blocks):
        lines = [l.strip() for l in b.splitlines()]
        out[f"t{i + 1}"] = [l for l in lines if l and not l.startswith("[")]
    return out


def align(model, tid, lines):
    segs, _ = model.transcribe(os.path.join(ROOT, "songs", tid + ".mp3"), language="en", word_timestamps=True,
                               beam_size=5, condition_on_previous_text=False)
    heard = [(w.word, w.start) for s in segs for w in s.words]
    hw = [(n, t) for word, t in heard for n in norm_words(word)]
    lw, owner = [], []
    for i, l in enumerate(lines):
        for n in norm_words(l):
            lw.append(n); owner.append(i)
    sm = difflib.SequenceMatcher(None, lw, [n for n, _ in hw], autojunk=False)
    start = [None] * len(lines)
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            i = owner[a + k]
            if start[i] is None:
                start[i] = round(hw[b + k][1], 2)
    # eşleşmeyen satırlar: komşulardan doğrusal tahmin
    known = [i for i, t in enumerate(start) if t is not None]
    for i in range(len(lines)):
        if start[i] is None:
            prev = max([k for k in known if k < i], default=None)
            nxt = min([k for k in known if k > i], default=None)
            if prev is not None and nxt is not None:
                start[i] = round(start[prev] + (start[nxt] - start[prev]) * (i - prev) / (nxt - prev), 2)
            elif prev is not None:
                start[i] = round(start[prev] + 3 * (i - prev), 2)
            else:
                start[i] = 0.0
    for i, t in FIX.get(tid, {}).items():
        start[i] = t
    # sıra bozulmasın
    for i in range(1, len(start)):
        if start[i] < start[i - 1]:
            start[i] = start[i - 1]
    matched = sum(1 for i in range(len(lines)) if i in known)
    print(tid, f"{matched}/{len(lines)} satır eşleşti", file=sys.stderr)
    return [{"t": t, "text": l} for t, l in zip(start, lines)]


def main():
    from faster_whisper import WhisperModel
    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    path, only = os.path.join(ROOT, "js", "songs.js"), sys.argv[1:]
    songs = {}
    if only:
        old = open(path, encoding="utf-8").read()
        songs = json.loads(old[old.index("{"):old.rindex(";")])
    for tid, lines in lyrics().items():
        if (not only or tid in only) and os.path.exists(os.path.join(ROOT, "songs", tid + ".mp3")):
            songs[tid] = {"title": TITLES.get(tid, tid), "lines": align(model, tid, lines)}
    with open(path, "w", encoding="utf-8") as f:
        f.write("// tools/song_align.py üretir. Tema şarkıları: songs/<tema>.mp3, satır başlangıç saniyeleri.\n")
        f.write("const SONGS = " + json.dumps(songs, ensure_ascii=False, indent=1) + ";\n")


main()
