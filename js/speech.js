// Sesli okuma: tarayıcının İngilizce sesi (İngiliz aksanı önce, doğal sesler öncelikli).
// İngilizce ses yoksa tek kelimeler için sözlükteki gerçek kayıt denenir. İngilizce metin asla Türkçe sesle okunmaz.
const Speech = (() => {
  const synth = window.speechSynthesis || null;
  let voices = [];
  let audio = null;

  function load() { voices = synth ? synth.getVoices().filter(v => v.lang && /^en[-_]/i.test(v.lang)) : []; }
  const ready = new Promise(resolve => {
    if (!synth) return resolve();
    load();
    if (voices.length) return resolve();
    const t = setTimeout(resolve, 1500);
    synth.addEventListener('voiceschanged', () => { load(); clearTimeout(t); resolve(); }, { once: true });
  });
  if (synth) synth.addEventListener('voiceschanged', load);

  function score(v) {
    const lang = v.lang.replace('_', '-').toLowerCase();
    let s = lang === 'en-gb' ? 30 : lang === 'en-us' ? 20 : 10;
    if (/natural|online|neural/i.test(v.name)) s += 25;
    if (/google/i.test(v.name)) s += 15;
    if (/libby|sonia|maisie|female/i.test(v.name)) s += 3; // çocuklara yumuşak kadın sesi
    return s;
  }
  function pick() {
    const want = Store.settings().voice;
    return (want && voices.find(v => v.name === want)) || voices.slice().sort((a, b) => score(b) - score(a))[0] || null;
  }

  function stop() {
    if (synth) synth.cancel();
    if (audio) { audio.pause(); audio = null; }
  }

  async function recording(word) {
    const key = word.toLowerCase().replace(/[!?.,]/g, '').trim();
    const cache = Store.get('audioCache', {});
    if (key in cache) return cache[key];
    let url = null;
    try {
      const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(key));
      if (r.ok) {
        const list = (await r.json()).flatMap(e => e.phonetics || []).map(p => p.audio).filter(Boolean);
        url = list.find(u => /-uk\./.test(u)) || list[0] || null;
      } else if (r.status !== 404) return null;
    } catch (e) { return null; }
    cache[key] = url;
    Store.set('audioCache', cache);
    return url;
  }

  // Metni okur; bittiğinde çözülür
  async function say(text, opts = {}) {
    stop();
    await ready;
    if (voices.length) {
      return new Promise(resolve => {
        const u = new SpeechSynthesisUtterance(text);
        const v = pick();
        u.voice = v; u.lang = v.lang;
        u.rate = opts.slow ? 0.55 : Store.settings().rate;
        u.pitch = 1.05;
        let done = false;
        const fin = () => { if (!done) { done = true; resolve(true); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 1200 + text.length * 160); // bazı tarayıcılar onend göndermiyor
        synth.speak(u);
      });
    }
    if (text.trim().split(/\s+/).length <= 2) {
      const url = await recording(text);
      if (url) {
        return new Promise(resolve => {
          audio = new Audio(url);
          audio.playbackRate = opts.slow ? 0.75 : 1;
          audio.onended = audio.onerror = audio.onpause = () => resolve(true);
          audio.play().catch(() => resolve(false));
        });
      }
    }
    App.noVoice();
    return false;
  }

  return { ready, say, stop, voices: () => voices, pick, has: () => voices.length > 0 };
})();

// Küçük ses efektleri (dosya yok, Web Audio ile üretiliyor)
const Sfx = (() => {
  let ctx = null;
  function tone(freq, start, dur, type = 'sine', vol = 0.18) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
  }
  function play(kind) {
    if (!Store.settings().sfx) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      if (kind === 'ok') { tone(660, 0, 0.15); tone(880, 0.1, 0.25); }
      else if (kind === 'bad') { tone(220, 0, 0.25, 'triangle', 0.15); }
      else if (kind === 'flip') { tone(520, 0, 0.08, 'triangle', 0.1); }
      else if (kind === 'win') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3)); }
      else if (kind === 'sticker') { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.25, 'triangle')); }
    } catch (e) { /* ses yok */ }
  }
  return { play };
})();
