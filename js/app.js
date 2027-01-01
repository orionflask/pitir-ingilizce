// Uygulama: yönlendirme (#/yol), ekranlar, ortak yardımcılar.
const App = (() => {
  const main = () => document.getElementById('main');
  let cleanup = null;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const starRow = (n, max = 3) => '<span class="stars">' + Array.from({ length: max }, (_, i) =>
    `<span class="star ${i < n ? 'on' : ''}">★</span>`).join('') + '</span>';
  const childName = () => Store.settings().name || '';
  const stickerCount = () => Math.min(STICKERS.length, Math.floor(Store.totalStars() / STARS_PER_STICKER));

  function toast(msg, ms = 2600) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), ms);
    setTimeout(() => t.remove(), ms + 400);
  }

  let warned = false;
  function noVoice() {
    if (warned) return;
    warned = true;
    toast('Bu cihazda İngilizce ses bulunamadı. Ebeveyn ekranındaki ses bölümüne bakın.', 5000);
  }

  function confetti() {
    const box = document.createElement('div');
    box.className = 'confetti';
    const colors = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc', '#ff7043'];
    for (let i = 0; i < 60; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.6 + 's';
      p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3600);
  }

  function updateTop() {
    document.getElementById('topStars').textContent = Store.totalStars();
  }

  // ---------------- Ekranlar ----------------
  const screens = {};

  screens.home = el => {
    const name = childName();
    el.innerHTML = `
      <section class="hello">
        <div class="mascot" id="mascot">${Ollie.html()}</div>
        <div class="bubble">
          ${name ? `Merhaba <b>${esc(name)}</b>! Ben <b>Ollie</b>. Hadi İngilizce oynayalım!`
                 : `Merhaba! Ben <b>Ollie</b>. Senin adın ne?
                    <form id="nameForm" class="name-form"><input id="nameIn" maxlength="14" placeholder="Adını yaz" autocomplete="off"><button class="btn small">Tamam</button></form>`}
        </div>
      </section>
      <div id="install"></div>
      <section class="theme-list">
        ${THEMES.map(t => {
          const s = Store.themeStars(t), lock = Store.themeLock(t);
          return `<a class="theme-card ${lockCls(lock)}" href="#/tema/${t.id}" style="--c:${t.color}" ${lockAttr(lock)}>
            <span class="theme-pic">${lock ? '🔒' : t.pic}</span>
            <span class="theme-txt"><small>Tema ${t.no}</small><b>${t.title}</b><i>${t.en}</i></span>
            <span class="theme-prog"><span class="bar"><span style="width:${Math.round(100 * s.got / s.max)}%"></span></span>⭐ ${s.got} / ${s.max}</span>
          </a>`;
        }).join('')}
        ${window.OLLIE_APP ? '' : `<div class="theme-card soon"><span class="theme-pic">🔒</span><span class="theme-txt"><small>Tema 6</small><b>Şehirde Yaşam ve Dünya</b><i>Life in the City &amp; the World</i></span><span class="theme-prog">Yakında</span></div>`}
      </section>
      <section class="home-links">
        ${(lock => `<a class="big-link ${lockCls(lock)}" href="#/yaris" ${lockAttr(lock)} style="--c:#e53935">🏎️ Araba Yarışı <b>${lock ? '🔒' : starRow(Store.stars(Race.stage().key))}</b></a>`)(raceLock())}
        <a class="big-link" href="#/album" style="--c:#f06292">📒 Çıkartma Albümüm <b>${stickerCount()} / ${STICKERS.length}</b></a>
        ${window.OLLIE_APP ? '' : '<a class="big-link" href="#/arkadas" style="--c:#26a69a">👫 Arkadaşlarım <b>➜</b></a>'}
      </section>`;
    Install.mount(el.querySelector('#install'));
    el.querySelector('#mascot').onclick = () => { Ollie.surprise(); Speech.say(name ? `Hello, ${name}!` : 'Hello!'); };
    setTimeout(() => { if (el.querySelector('#mascot')) Ollie.act('wave'); }, 400);
    const f = el.querySelector('#nameForm');
    if (f) f.onsubmit = e => {
      e.preventDefault();
      const v = el.querySelector('#nameIn').value.trim();
      if (!v) return;
      Store.setSetting('name', v);
      Speech.say(`Nice to meet you, ${v}!`);
      render();
    };
  };

  // Araba Yarışı: en az bir konunun Tanış'ı bitince açılır
  const raceLock = () => Race.ready() ? null : 'bir konunun “Tanış” oyununu';
  screens.race = el => {
    if (locked(raceLock(), '#/')) return;
    el.innerHTML = '<div class="game"></div>';
    return Race.play(el.firstChild, r => finish(Race.stage().key, !r.win ? 0 : r.mistakes <= 1 ? 3 : r.mistakes <= 3 ? 2 : 1, 3, '#/', location.hash, {
      icon: r.win ? '🏆' : '⏱️',
      note: r.win ? `Finişi geçtin! ${r.rounds} soruyu <b>${r.time} saniyede</b> bitirdin.` : `Süre bitti! <b>${r.right} / ${r.rounds}</b> soruyu geçtin. Bir daha dene, bu sefer finişe varırsın!`,
    }));
  };

  // Kilitli kart: dokununca "Önce … bitir!" der
  const lockMsg = what => `🔒 Önce ${what} bitir!`;
  const lockCls = lock => lock ? 'locked' : '';
  const lockAttr = lock => lock ? `data-lock="${esc(lockMsg(lock))}"` : '';
  // Adresle doğrudan kilitli sayfaya gelinirse üst sayfaya döndür
  function locked(lock, backHash) {
    if (!lock) return false;
    toast(lockMsg(lock));
    setTimeout(() => go(backHash), 0);
    return true;
  }

  screens.theme = (el, [id]) => {
    const t = THEMES.find(x => x.id === id);
    if (!t) return go('#/');
    if (locked(Store.themeLock(t), '#/')) return;
    const talkStars = Store.stars('talk:' + t.id), talkLock = Store.talkLock(t), selfLock = Store.selfLock(t);
    el.innerHTML = `
      <h1 class="page-title" style="--c:${t.color}"><span>${t.pic}</span> Tema ${t.no}: ${t.title} <small>${t.en}</small></h1>
      <div class="topic-grid">
        ${t.topics.map(tid => {
          const tp = TOPICS[tid], s = Store.topicStars(tid), lock = Store.topicLock(tid);
          return `<a class="topic-card ${s.got === s.max ? 'done' : ''} ${lockCls(lock)}" href="#/konu/${tid}" ${lockAttr(lock)}>
            <span class="topic-pic">${Pics.html(tp.pic)}</span>
            <b>${tp.title}</b><i>${tp.en}</i>
            <span class="topic-stars">${lock ? '🔒 Kilitli' : `⭐ ${s.got} / ${s.max}`}</span>
          </a>`;
        }).join('')}
        <a class="topic-card talk ${talkStars === 3 ? 'done' : ''} ${lockCls(talkLock)}" href="#/konus/${t.id}" ${lockAttr(talkLock)}>
          <span class="topic-pic"><span class="pic-emoji multi">${Ollie.html('still')}💬</span></span>
          <b>Konuşalım</b><i>Let's talk!</i>
          <span class="topic-stars">${talkLock ? '🔒 Kilitli' : starRow(talkStars)}</span>
        </a>
        ${SONGS[t.id] ? `<a class="topic-card song" href="#/sarki/${t.id}">
          <span class="topic-pic"><span class="pic-emoji">🎵</span></span>
          <b>Şarkı</b><i>${SONGS[t.id].title}</i>
          <span class="topic-stars">Dinle ve söyle!</span>
        </a>` : ''}
        <a class="topic-card self ${lockCls(selfLock)}" href="#/nasil/${t.id}" ${lockAttr(selfLock)}>
          <span class="topic-pic"><span class="pic-emoji multi">😊🤔</span></span>
          <b>Nasıl gidiyor?</b><i>What about you?</i>
          <span class="topic-stars">${selfLock ? '🔒 Kilitli' : `${t.topics.filter(id => Store.selfRate(id)).length} / ${t.topics.length}`}</span>
        </a>
      </div>`;
  };

  // Kitaptaki "What about you?": çocuk her konu için kendini değerlendirir (yüz seçer)
  const FACES = [[1, '😊', 'Çok iyi', '#66bb6a'], [2, '😐', 'Biraz', '#ffb300'], [3, '☹️', 'Zor', '#ef5350']];
  screens.self = (el, [id]) => {
    const t = THEMES.find(x => x.id === id);
    if (!t) return go('#/');
    if (locked(Store.selfLock(t), '#/tema/' + t.id)) return;
    el.innerHTML = `
      <h1 class="page-title" style="--c:${t.color}"><span class="title-pic"><span class="pic-emoji">😊</span></span> Nasıl gidiyor? <small>What about you?</small></h1>
      <p class="hint">Her konu için yüzlerden birine dokun: <b>😊 çok iyi</b>, <b>😐 biraz</b>, <b>☹️ zor</b>.</p>
      <div class="self-list">
        ${t.topics.map(tid => {
          const tp = TOPICS[tid], v = Store.selfRate(tid);
          return `<div class="self-row" data-id="${tid}">
            <span class="self-pic">${Pics.html(tp.pic)}</span>
            <span class="self-txt"><b>${tp.title}</b><i>${tp.en}</i></span>
            <span class="faces">${FACES.map(([n, f, l, c]) => `<button class="face ${v === n ? 'on' : ''}" data-v="${n}" style="--c:${c}" aria-label="${l}" title="${l}">${f}</button>`).join('')}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="result-btns"><a class="btn primary" href="#/tema/${t.id}">✅ Bitti</a></div>`;
    el.querySelectorAll('.self-row').forEach(row => {
      const tp = TOPICS[row.dataset.id];
      row.querySelector('.self-pic').onclick = () => Speech.say(tp.en);
      row.querySelectorAll('.face').forEach(b => b.onclick = () => {
        row.querySelectorAll('.face').forEach(x => x.classList.toggle('on', x === b));
        Store.setSelfRate(row.dataset.id, +b.dataset.v);
        Sfx.play(+b.dataset.v === 1 ? 'ok' : 'flip');
      });
    });
    Speech.say('What about you?');
  };

  screens.topic = (el, [id]) => {
    const tp = TOPICS[id];
    if (!tp) return go('#/');
    const theme = THEMES.find(t => t.topics.includes(id));
    if (locked(Store.topicLock(id), '#/tema/' + theme.id)) return;
    el.innerHTML = `
      <h1 class="page-title" style="--c:${theme.color}"><span class="title-pic">${Pics.html(tp.pic)}</span> ${tp.title} <small>${tp.en}</small></h1>
      <div class="game-list">
        ${tp.games.map((g, i) => {
          const G = GAMES[g], s = Store.stars(id + ':' + g), lock = Store.gameLock(id, g);
          return `<a class="game-card ${lockCls(lock)}" href="#/oyun/${id}/${g}" style="--i:${i}" ${lockAttr(lock)}>
            <span class="game-icon">${G.icon}</span>
            <span class="game-txt"><b>${G.title}</b><i>${G.desc}</i></span>
            ${lock ? '<span class="lock-ico">🔒</span>' : starRow(s, G.max)}
          </a>`;
        }).join('')}
      </div>
      <p class="hint">İpucu: Önce <b>Tanış</b> ile kelimeleri dinle, sonra oyunlara geç!</p>`;
  };

  screens.game = (el, [topicId, gameId]) => {
    const tp = TOPICS[topicId];
    if (!tp || !Games[gameId]) return go('#/');
    if (locked(Store.gameLock(topicId, gameId), '#/konu/' + topicId)) return;
    el.innerHTML = '<div class="game"></div>';
    return Games[gameId](el.firstChild, tp, stars => finish(topicId + ':' + gameId, stars, GAMES[gameId].max, '#/konu/' + topicId, location.hash));
  };

  screens.talk = (el, [themeId]) => {
    const t = THEMES.find(x => x.id === themeId);
    if (!t) return go('#/');
    if (locked(Store.talkLock(t), '#/tema/' + t.id)) return;
    el.innerHTML = '<div class="game"></div>';
    return Games.talk(el.firstChild, t, stars => finish('talk:' + t.id, stars, 3, '#/tema/' + t.id, location.hash));
  };

  // Tema şarkısı: çalar + satır satır sözler (karaoke) + satırdaki kelimenin resmi
  screens.song = (el, [id]) => {
    const t = THEMES.find(x => x.id === id), song = SONGS[id], fx = SONG_FX[id];
    if (!t || !song) return go('#/');
    // Satırda geçen tema kelimelerinin resimleri (en çok 4, satırdaki sırayla; "pencil case" varken "pencil" ayrıca sayılmaz)
    // `alt`: şarkıda geçen kısa adlar (dad, grandma…) aynı resmi göstersin
    const words = t.topics.flatMap(tid => TOPICS[tid].items).flatMap(it => [it, ...(it.alt || []).map(en => ({ en, pic: it.pic }))])
      .map(it => ({ key: it.en.replace(/[.!?,]/g, '').trim().toLowerCase(), pic: it.pic, en: it.en.replace(/[.,]$/, '') }))
      .filter(w => w.key.length > 1)
      .map(w => ({ ...w, re: new RegExp('\\b' + w.key.replace(/[-]/g, '.') + 's?\\b', 'g') }))
      .sort((a, b) => b.key.length - a.key.length);
    const picsOf = line => {
      const l = line.toLowerCase().replace(/[.!?,]/g, ''), used = [], found = [];
      for (const w of words) {
        for (const m of l.matchAll(w.re)) {
          const a = m.index, b = a + m[0].length;
          if (used.some(([x, y]) => a < y && b > x)) continue;
          used.push([a, b]);
          if (!found.some(f => f.w.pic === w.pic)) found.push({ i: a, w });
        }
      }
      return found.sort((x, y) => x.i - y.i).slice(0, 4).map(f => f.w);
    };
    el.innerHTML = `
      <h1 class="page-title" style="--c:${t.color}"><span>🎵</span> ${song.title} <small>Tema ${t.no} şarkısı</small></h1>
      <div class="song ${fx ? 'fx' : ''}">
        <div class="song-stage"><div class="song-pic"><span class="pic-emoji">${Ollie.html()}</span></div><div class="song-pops" aria-hidden="true"></div></div>
        <div class="song-ctrl">
          <button class="btn round primary" id="songPlay" aria-label="Çal">▶</button>
          <div class="song-bar"><span></span></div>
        </div>
        <ol class="song-lines">${song.lines.map((l, i) => `<li data-i="${i}">${esc(l.text)}</li>`).join('')}</ol>
        <p class="hint">Bir satıra dokun, şarkı oradan çalsın. Sen de söyle! 🎤</p>
      </div>`;
    const audio = new Audio();
    let blob = '', gone = false;
    if (window.OLLIE_APP) { // WebView'de ileri-geri sarma için şarkı belleğe alınır
      fetch(`songs/${id}.mp3`).then(r => r.blob()).then(b => { if (!gone) audio.src = blob = URL.createObjectURL(b); }).catch(() => toast('Şarkı yüklenemedi.'));
    } else audio.src = `songs/${id}.mp3`;
    const onHide = () => { if (window.OLLIE_APP && document.hidden) audio.pause(); };
    document.addEventListener('visibilitychange', onHide);
    const btn = el.querySelector('#songPlay'), bar = el.querySelector('.song-bar span'), pic = el.querySelector('.song-pic');
    const lis = [...el.querySelectorAll('.song-lines li')];
    let cur = -1, curPic = '';
    const show = i => {
      if (i === cur) return;
      cur = i;
      lis.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('past', k < i); });
      if (i >= 0) {
        // Yalnız söz kutusu kaysın; sayfa (resim, düğme) yerinde kalsın
        const box = lis[i].parentElement;
        box.scrollTo({ top: lis[i].offsetTop - box.clientHeight / 2 + lis[i].offsetHeight / 2, behavior: 'smooth' });
        const own = fx && fx.pics[i];
        const ws = own ? [{ pic: own[0], en: own[1] }] : picsOf(song.lines[i].text), key = ws.map(w => w.pic).join('|');
        if (ws.length && key !== curPic) {
          curPic = key;
          pic.dataset.n = ws.length;
          pic.classList.toggle('big', !!own);
          pic.innerHTML = ws.map(w => `<span class="song-pic-item"><span class="song-pic-box">${Pics.html(w.pic)}</span>${w.en ? `<b>${esc(w.en)}</b>` : ''}</span>`).join('');
          pic.classList.remove('pop'); void pic.offsetWidth; pic.classList.add('pop');
        }
      }
    };
    // Zıplayan yazılar (No! No! No!): tam söylendiği anda eklenir, satır bitince silinir
    const popBox = el.querySelector('.song-pops');
    let from = 0, popKey = '', popTimer = 0;
    const showPops = () => {
      const now = audio.currentTime + 0.05, l = song.lines[cur];
      const list = !fx || !l ? [] : fx.pops.filter(([s]) => s >= Math.max(l.t, from) && s <= now);
      const key = cur + ':' + list.length;
      if (key === popKey) return;
      popKey = key;
      while (popBox.children.length > list.length || (list.length && popBox.dataset.line !== String(cur) && popBox.children.length)) popBox.lastChild.remove();
      popBox.dataset.line = cur;
      list.slice(popBox.children.length).forEach(([, w]) => popBox.insertAdjacentHTML('beforeend', `<b class="song-popword ${w === 'No!' ? 'no' : 'meow'}">${esc(w)}</b>`));
    };
    audio.ontimeupdate = () => {
      const now = audio.currentTime + 0.15;
      let i = -1;
      song.lines.forEach((l, k) => { if (l.t <= now) i = k; });
      show(i);
      showPops();
      bar.style.width = (audio.duration ? 100 * audio.currentTime / audio.duration : 0) + '%';
    };
    audio.onplay = () => { Ollie.loop('dance'); btn.textContent = '⏸'; btn.setAttribute('aria-label', 'Durdur'); if (fx) { clearInterval(popTimer); popTimer = setInterval(() => audio.ontimeupdate && audio.ontimeupdate(), 60); } };
    audio.onpause = () => { Ollie.loop(''); btn.textContent = '▶'; btn.setAttribute('aria-label', 'Çal'); clearInterval(popTimer); };
    audio.onended = () => { audio.currentTime = from = 0; show(-1); showPops(); };
    audio.onerror = () => toast('Şarkı yüklenemedi. İnterneti kontrol et.');
    btn.onclick = () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); };
    lis.forEach((li, k) => li.onclick = () => { from = song.lines[k].t; audio.currentTime = Math.max(0, song.lines[k].t - 0.3); audio.play().catch(() => {}); });
    el.querySelector('.song-bar').onclick = e => {
      const r = e.currentTarget.getBoundingClientRect();
      if (audio.duration) audio.currentTime = from = audio.duration * (e.clientX - r.left) / r.width;
    };
    return () => { Ollie.loop(''); clearInterval(popTimer); audio.onerror = audio.ontimeupdate = null; audio.pause(); audio.removeAttribute('src'); audio.load(); gone = true; if (blob) URL.revokeObjectURL(blob); document.removeEventListener('visibilitychange', onHide); };
  };

  // Oyun sonu: yıldızları kaydet, kutla, yeni çıkartma varsa göster
  function finish(key, stars, max, backHash, againHash, { icon = '', note = '' } = {}) {
    const before = stickerCount();
    Store.saveStars(key, stars);
    Friends.sync();
    const after = stickerCount();
    updateTop();
    const el = main();
    const words = ['Well done!', 'Great job!', 'Super!', 'Excellent!', 'Fantastic!'];
    const word = stars >= max ? words[Math.floor(Math.random() * words.length)] : stars >= 2 ? 'Good job!' : 'Keep going!';
    const tr = { 'Well done!': 'Aferin!', 'Great job!': 'Harika iş!', 'Super!': 'Süper!', 'Excellent!': 'Mükemmel!', 'Fantastic!': 'Fantastik!', 'Good job!': 'İyi iş!', 'Keep going!': 'Devam et!' }[word];
    el.innerHTML = `
      <section class="result">
        <div class="mascot big ${icon ? 'jump' : ''}">${icon || Ollie.html()}</div>
        <h2>${word}</h2><p class="tr">${tr}</p>
        ${note ? `<p class="result-note">${note}</p>` : ''}
        <div class="result-stars">${Array.from({ length: max }, (_, i) => `<span class="star big ${i < stars ? 'on pop' : ''}" style="animation-delay:${0.2 + i * 0.25}s">★</span>`).join('')}</div>
        ${after > before ? `<div class="new-sticker"><span>${STICKERS[after - 1][0]}</span><b>Yeni çıkartma kazandın!</b></div>` : ''}
        <div class="result-btns">
          <a class="btn" href="${againHash}" id="again">🔁 Tekrar</a>
          <a class="btn primary" href="${backHash}">➡️ Devam</a>
        </div>
      </section>`;
    el.querySelector('#again').onclick = e => { e.preventDefault(); render(); };
    if (stars) Sfx.play(after > before ? 'sticker' : 'win');
    if (stars >= 2) confetti();
    // 3 yıldızda dans, 2'de uçuş, 1'de “haydi, olacak” alkışı
    Ollie.act(!stars ? 'think' : stars >= max ? 'dance' : stars === 2 ? 'flap' : 'clap');
    const owl = el.querySelector('.mascot');
    if (!icon) owl.onclick = () => Ollie.surprise();
    setTimeout(() => Speech.say(word), 300);
  }

  // Çıkartma Testi: yalnız açılmış çıkartmalar sorulur, seçeneklere yetsin diye en az 4 tane gerekir
  const QUIZ_MIN = 4;
  screens.stickerTest = el => {
    const n = stickerCount();
    if (n < QUIZ_MIN) return go('#/album');
    el.innerHTML = '<div class="game"></div>';
    const items = STICKERS.slice(0, n).map(([pic, en]) => ({ pic, en }));
    return Games.stickerQuiz(el.firstChild, { items }, stars => finish('stickers:test', stars, 3, '#/album', location.hash));
  };

  screens.album = el => {
    const n = stickerCount(), total = Store.totalStars();
    const next = (n + 1) * STARS_PER_STICKER - total;
    el.innerHTML = `
      <h1 class="page-title" style="--c:#f06292"><span>📒</span> Çıkartma Albümüm <small>${n} / ${STICKERS.length}</small></h1>
      <p class="hint">${n < STICKERS.length ? `Her <b>${STARS_PER_STICKER} yıldızda</b> yeni bir çıkartma! Sıradaki için <b>${next} yıldız</b> daha topla.` : 'Bütün çıkartmaları topladın! 🎉'} Çıkartmaya dokun, İngilizce adını duy.</p>
      ${n >= QUIZ_MIN
        ? `<a class="big-link quiz-link" href="#/cikartma-testi" style="--c:#f06292">🎯 Çıkartma Testi <b>${starRow(Store.stars('stickers:test'))}</b></a>`
        : `<div class="quiz-link quiz-soon">🔒 Çıkartma Testi <b>${QUIZ_MIN} çıkartman olunca açılır</b></div>`}
      <div class="album">
        ${STICKERS.map(([e, en], i) => i < n
          ? `<button class="sticker" data-en="${en}" style="--r:${(i * 47) % 13 - 6}deg"><span>${e}</span><small>${en}</small></button>`
          : `<div class="sticker locked"><span>?</span><small>⭐ ${(i + 1) * STARS_PER_STICKER}</small></div>`).join('')}
      </div>`;
    el.querySelectorAll('.sticker[data-en]').forEach(b => b.onclick = () => {
      b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
      Speech.say(b.dataset.en);
    });
  };

  screens.friends = el => { Friends.render(el); };

  // Ebeveyn ekranı: basit çarpma sorusuyla korunur
  screens.parent = el => {
    if (sessionStorage.getItem('cocuk.parentOk') !== '1') {
      const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
      el.innerHTML = `
        <section class="gate">
          <h1>👨‍👩‍👦 Ebeveyn bölümü</h1>
          <p>Devam etmek için işlemi çözün:</p>
          <form id="gate"><b>${a} × ${b} =</b> <input id="gateIn" inputmode="numeric" autocomplete="off"> <button class="btn small">Gir</button></form>
          <a href="#/" class="back-link">← Geri dön</a>
        </section>`;
      el.querySelector('#gateIn').focus();
      el.querySelector('#gate').onsubmit = e => {
        e.preventDefault();
        if (+el.querySelector('#gateIn').value === a * b) { sessionStorage.setItem('cocuk.parentOk', '1'); render(); }
        else { toast('Yanlış cevap.'); go('#/'); }
      };
      return;
    }
    Parent.render(el);
  };

  // ---------------- Yönlendirme ----------------
  const ROUTES = { '': 'home', tema: 'theme', konu: 'topic', oyun: 'game', konus: 'talk', nasil: 'self', sarki: 'song', yaris: 'race', album: 'album', 'cikartma-testi': 'stickerTest', arkadas: 'friends', ebeveyn: 'parent' };

  const partsOf = hash => (hash || '').replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const isHome = hash => (ROUTES[partsOf(hash)[0]] || 'home') === 'home';
  // Bir sayfanın "üst" sayfası: uygulamadaki geri oku ve telefonun geri tuşu buraya gider
  function parentOf(hash) {
    const parts = partsOf(hash), name = ROUTES[parts[0]] || 'home';
    if (name === 'topic') { const th = THEMES.find(t => t.topics.includes(parts[1])); return th ? '#/tema/' + th.id : '#/'; }
    if (name === 'stickerTest') return '#/album';
    if (name === 'game') return '#/konu/' + parts[1];
    if (name === 'talk' || name === 'self' || name === 'song') return '#/tema/' + parts[1];
    return '#/';
  }

  // Tarayıcı geçmişi hep en çok iki kayıt tutar: altta ana sayfa ("base"), üstte o anki sayfa ("top").
  // Telefonun geri tuşu "top"u siler → popstate'te üst sayfaya geçip "top"u yeniden koyarız.
  // Ana sayfadayken geri tuşu uygulamadan çıkar.
  let shown = location.hash, goingHome = false;
  function go(hash) {
    if (location.hash === hash || (isHome(hash) && isHome(location.hash))) return render();
    const top = history.state && history.state.app === 'top';
    if (isHome(hash)) { // alttaki "base" kayda dön
      if (top) { goingHome = true; history.back(); } else { history.replaceState({ app: 'base' }, '', '#/'); render(); }
      return;
    }
    if (top) history.replaceState({ app: 'top' }, '', hash);
    else { history.replaceState({ app: 'base' }, '', '#/'); history.pushState({ app: 'top' }, '', hash); }
    render();
  }
  function onPop() {
    const st = history.state && history.state.app;
    // Adres elle değiştirildi (yeni kayıt): geri tuşu değil, olduğu gibi aç
    if (!st && !isHome(location.hash)) { history.replaceState({ app: 'top' }, '', location.hash); goingHome = false; return render(); }
    // Telefonun geri tuşu: "top" silindi → ana sayfa yerine üst sayfaya git
    if (st !== 'top' && !goingHome && !isHome(shown)) {
      const up = parentOf(shown);
      if (!isHome(up)) history.pushState({ app: 'top' }, '', up);
    }
    goingHome = false;
    render();
  }

  let needReload = false;
  function render() {
    if (needReload) { needReload = false; return location.reload(); }
    shown = location.hash;
    if (cleanup) { try { cleanup(); } catch (e) { /* */ } cleanup = null; }
    Speech.stop();
    const parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    const name = ROUTES[parts[0]] || 'home';
    const el = main();
    el.className = 'main screen-' + name;
    el.scrollTop = 0; window.scrollTo(0, 0);
    document.getElementById('homeBtn').hidden = name === 'home';
    const back = document.getElementById('backBtn');
    back.hidden = name === 'home';
    back.onclick = () => go(parentOf(location.hash));
    const r = screens[name](el, parts.slice(1));
    if (typeof r === 'function') cleanup = r;
    updateTop();
  }

  function init() {
    Ollie.init();
    // Uygulama içi bağlantılar geçmişe yeni kayıt eklemesin: go() ile git
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (a.dataset.lock) { // kilitli: açma, nedenini söyle
        Sfx.play('bad'); toast(a.dataset.lock);
        a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake');
        return;
      }
      go(a.getAttribute('href'));
    });
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', () => { if (location.hash !== shown) render(); });
    document.getElementById('homeBtn').onclick = () => go('#/');
    // Başlangıç: ana sayfa değilse altına ana sayfa kaydı koy (geri tuşu üst sayfaya gitsin)
    if (isHome(location.hash)) history.replaceState({ app: 'base' }, '', location.hash || '#/');
    else if (!(history.state && history.state.app === 'top')) { const h = location.hash; history.replaceState({ app: 'base' }, '', '#/'); history.pushState({ app: 'top' }, '', h); }
    render();
    if (window.OLLIE_APP) document.addEventListener('visibilitychange', () => { if (document.hidden) Speech.stop(); });
    else if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      // Yeni sürüm yayınlanınca telefonda eskisi kalmasın: sw.js'i hep ağdan kontrol et,
      // uygulama öne geldikçe güncelleme ara; yeni sürüm devreye girince bir sonraki sayfa geçişinde yenile.
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
        document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
      }).catch(() => {});
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) needReload = true; });
    }
  }

  return { init, go, render, toast, noVoice, confetti, esc, starRow, updateTop };
})();
