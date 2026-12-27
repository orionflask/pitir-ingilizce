// Kayıt (localStorage, 'cocuk.' önekli) ve ilerleme hesapları.
const Store = (() => {
  const P = 'cocuk.';
  function get(k, def) {
    try { const v = localStorage.getItem(P + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
  }
  function set(k, v) {
    try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { /* dolu ya da kapalı */ }
  }

  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // stars: { "topicId:gameId": 0..3 }  (konuşma: "talk:t1")
  function stars(key) { return get('stars', {})[key] || 0; }

  // Yeni yıldız daha iyiyse kaydeder; kazanılan ek yıldızı döndürür
  function saveStars(key, n) {
    const all = get('stars', {});
    const gained = Math.max(0, n - (all[key] || 0));
    if (gained) { all[key] = n; set('stars', all); }
    const act = get('activity', {});
    const t = today();
    act[t] = act[t] || { plays: 0, stars: 0 };
    act[t].plays++;
    act[t].stars += gained;
    set('activity', act);
    return gained;
  }

  function totalStars() { return Object.values(get('stars', {})).reduce((a, b) => a + b, 0); }

  function topicStars(topicId) {
    const t = TOPICS[topicId];
    let got = 0, max = 0;
    for (const g of t.games) { got += stars(topicId + ':' + g); max += GAMES[g].max; }
    return { got, max };
  }

  function themeStars(theme) {
    let got = 0, max = 0;
    for (const id of theme.topics) { const s = topicStars(id); got += s.got; max += s.max; }
    got += stars('talk:' + theme.id); max += 3;
    return { got, max };
  }

  // Kelime istatistiği (ebeveyn ekranı için)
  function markWord(en, ok) {
    const w = get('words', {});
    w[en] = w[en] || { ok: 0, bad: 0 };
    w[en][ok ? 'ok' : 'bad']++;
    set('words', w);
  }

  // Çocuğun kendi değerlendirmesi (kitaptaki "What about you?"): { topicId: { v: 1 iyi | 2 orta | 3 zor, d: gün } }
  const selfRate = id => (get('self', {})[id] || {}).v || 0;
  function setSelfRate(id, v) { const all = get('self', {}); all[id] = { v, d: today() }; set('self', all); }

  const settings = () => Object.assign({ name: '', rate: 0.8, sfx: true, showTr: true, voice: '', narrator: 'libby', stepped: true }, get('settings', {}));
  const setSetting = (k, v) => { const s = settings(); s[k] = v; set('settings', s); };

  // ---- Aşamalı ilerleme: bir şey bitmeden sonrakine geçilmez (ebeveyn ayarından kapatılabilir) ----
  // Oyun "bitti" = en az 1 yıldız; konu bitti = tüm oyunları bitti.
  const stepped = () => settings().stepped !== false;
  const gameDone = (tid, g) => stars(tid + ':' + g) > 0;
  const topicDone = tid => TOPICS[tid].games.every(g => gameDone(tid, g));
  const themeOf = tid => THEMES.find(t => t.topics.includes(tid));
  // Kilitliyse önce bitirilmesi gereken şeyin adını, açıksa null döndürür
  // Tema: bir önceki temanın tüm konuları ve Konuşalım'ı bitince açılır
  function themeLock(th) {
    if (!stepped()) return null;
    const i = THEMES.indexOf(th);
    for (let k = 0; k < i; k++) {
      const p = THEMES[k];
      if (!p.topics.every(topicDone) || !stars('talk:' + p.id)) return `Tema ${p.no}${['', "'i", "'yi", "'ü", "'ü", "'i", "'yı"][p.no] || "'i"}`; // Tema 1'i, Tema 2'yi…
    }
    return null;
  }
  function topicLock(tid) {
    if (!stepped()) return null;
    const th = themeOf(tid), tl = themeLock(th);
    if (tl) return tl;
    const ts = th.topics, i = ts.indexOf(tid);
    for (let k = 0; k < i; k++) if (!topicDone(ts[k])) return `“${TOPICS[ts[k]].title}” konusunu`;
    return null;
  }
  function gameLock(tid, g) {
    const t = topicLock(tid);
    if (t) return t;
    if (!stepped()) return null;
    const gs = TOPICS[tid].games, i = gs.indexOf(g);
    for (let k = 0; k < i; k++) if (!gameDone(tid, gs[k])) return `“${GAMES[gs[k]].title}” oyununu`;
    return null;
  }
  // Konuşalım: temanın tüm konuları bitince; Nasıl gidiyor?: Konuşalım da bitince
  function talkLock(th) {
    if (!stepped()) return null;
    const tl = themeLock(th);
    if (tl) return tl;
    const t = th.topics.find(id => !topicDone(id));
    return t ? `“${TOPICS[t].title}” konusunu` : null;
  }
  function selfLock(th) {
    return talkLock(th) || (stepped() && !stars('talk:' + th.id) ? '“Konuşalım”ı' : null);
  }

  function reset() {
    ['stars', 'words', 'activity', 'stickersSeen', 'self', 'race'].forEach(k => localStorage.removeItem(P + k));
  }

  return { get, set, stars, saveStars, totalStars, topicStars, themeStars, markWord, selfRate, setSelfRate, settings, setSetting, reset, today,
    themeLock, topicLock, gameLock, talkLock, selfLock };
})();
