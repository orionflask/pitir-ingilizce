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

  const settings = () => Object.assign({ name: '', rate: 0.8, sfx: true, showTr: true, voice: '' }, get('settings', {}));
  const setSetting = (k, v) => { const s = settings(); s[k] = v; set('settings', s); };

  function reset() {
    ['stars', 'words', 'activity', 'stickersSeen', 'self'].forEach(k => localStorage.removeItem(P + k));
  }

  return { get, set, stars, saveStars, totalStars, topicStars, themeStars, markWord, selfRate, setSelfRate, settings, setSetting, reset, today };
})();
