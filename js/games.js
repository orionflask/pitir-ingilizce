// Oyunlar. Her oyun: (el, konu, bitince(yıldız)) → temizlik fonksiyonu
const Games = (() => {
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sayOf = it => it.say || it.en;
  const starsFor = (mistakes, rounds) => mistakes === 0 ? 3 : mistakes <= Math.max(2, Math.round(rounds / 4)) ? 2 : 1;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function header(el, title, rounds) {
    el.innerHTML = `
      <div class="game-head"><b>${title}</b>
        ${rounds ? `<span class="dots">${Array.from({ length: rounds }, () => '<i></i>').join('')}</span>` : ''}
      </div>
      <div class="game-body"></div>`;
    return el.querySelector('.game-body');
  }
  function markDot(el, i, ok) {
    const d = el.querySelectorAll('.dots i')[i];
    if (d) d.className = ok ? 'ok' : 'bad';
  }
  const shake = n => { n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake'); };
  // Ekrandan çıkıldıysa (başka sayfaya geçildiyse) oyunu durdurmak için
  const alive = el => document.body.contains(el);

  // Seçenek sayısı: az kelimede 3, çokta 4
  const nChoices = items => items.length >= 8 ? 4 : 3;
  // `not`: birbirine karışan öğeler (brother/son, sister/daughter) aynı turda seçenek olmasın
  const clash = (a, b) => (a.not || []).includes(b.en) || (b.not || []).includes(a.en);
  function choicesFor(target, items, n) {
    return shuffle([target, ...shuffle(items.filter(x => x !== target && !clash(x, target))).slice(0, n - 1)]);
  }

  // ---------- Tanış: kartlar ----------
  function learn(el, tp, done) {
    const items = tp.items;
    let i = 0;
    const seen = new Set();
    el.innerHTML = `
      <div class="game-head"><b>👀 Tanış</b><span class="count"></span></div>
      <div class="learn">
        <button class="nav prev" aria-label="Önceki">◀</button>
        <div class="card-big" tabindex="0"></div>
        <button class="nav next" aria-label="Sonraki">▶</button>
      </div>
      <div class="learn-btns">
        <button class="btn round" data-a="say" aria-label="Dinle">🔊</button>
        <button class="btn round" data-a="slow" aria-label="Yavaş dinle">🐢</button>
      </div>
      <div class="learn-finish" hidden><button class="btn primary big-btn">✅ Hepsini gördüm!</button></div>`;
    const card = el.querySelector('.card-big');
    const showTr = Store.settings().showTr;
    function show() {
      const it = items[i];
      seen.add(i);
      card.innerHTML = `<div class="card-pic">${Pics.html(it.pic, it.pic2)}</div>
        <div class="card-en ${tp.phrases ? 'phrase' : ''}">${App.esc(it.en)}</div>
        ${showTr ? `<div class="card-tr">${App.esc(it.tr)}</div>` : ''}`;
      card.classList.remove('flip-in'); void card.offsetWidth; card.classList.add('flip-in');
      el.querySelector('.count').textContent = `${i + 1} / ${items.length}`;
      el.querySelector('.prev').disabled = i === 0;
      el.querySelector('.next').disabled = i === items.length - 1;
      el.querySelector('.learn-finish').hidden = seen.size < items.length;
      Speech.say(sayOf(it));
    }
    card.onclick = () => { card.classList.add('tap'); setTimeout(() => card.classList.remove('tap'), 200); Speech.say(sayOf(items[i])); };
    el.querySelector('.prev').onclick = () => { if (i > 0) { i--; show(); } };
    el.querySelector('.next').onclick = () => { if (i < items.length - 1) { i++; show(); } };
    el.querySelector('[data-a=say]').onclick = () => Speech.say(sayOf(items[i]));
    el.querySelector('[data-a=slow]').onclick = () => Speech.say(sayOf(items[i]), { slow: true });
    el.querySelector('.learn-finish button').onclick = () => done(1);
    // Kaydırma ile geçiş
    let x0 = null;
    card.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (dx < -50) el.querySelector('.next').click();
      if (dx > 50) el.querySelector('.prev').click();
    });
    const key = e => {
      if (e.key === 'ArrowRight') el.querySelector('.next').click();
      if (e.key === 'ArrowLeft') el.querySelector('.prev').click();
      if (e.key === ' ') { e.preventDefault(); Speech.say(sayOf(items[i])); }
    };
    document.addEventListener('keydown', key);
    show();
    return () => document.removeEventListener('keydown', key);
  }

  // ---------- Dinle ve Bul ----------
  function listen(el, tp, done) {
    const rounds = shuffle(tp.items).slice(0, Math.min(8, tp.items.length));
    const body = header(el, '👂 Dinle ve Bul', rounds.length);
    let r = 0, mistakes = 0;
    function round() {
      const target = rounds[r];
      const opts = choicesFor(target, tp.items, nChoices(tp.items));
      let missed = false, locked = false;
      body.innerHTML = `
        <div class="ask"><button class="btn round huge speak-btn" aria-label="Tekrar dinle">🔊</button><span>Ne duydun? Resmine dokun!</span></div>
        <div class="choices n${opts.length}">
          ${opts.map((o, k) => `<button class="choice" data-k="${k}">${Pics.html(o.pic, o.pic2)}</button>`).join('')}
        </div>`;
      const speak = () => Speech.say(sayOf(target));
      body.querySelector('.speak-btn').onclick = speak;
      body.querySelectorAll('.choice').forEach(b => b.onclick = async () => {
        if (locked) return;
        const o = opts[+b.dataset.k];
        if (o === target) {
          locked = true;
          b.classList.add('right');
          Sfx.play('ok');
          Store.markWord(target.en, !missed);
          markDot(el, r, !missed);
          b.insertAdjacentHTML('beforeend', `<span class="choice-label">${App.esc(target.en)}</span>`);
          await Speech.say(sayOf(target));
          await wait(350);
          if (!alive(body)) return;
          r++;
          if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b);
          Sfx.play('bad');
          setTimeout(speak, 500);
        }
      });
      setTimeout(speak, 250);
    }
    round();
  }

  // ---------- Oku ve Bul ----------
  function read(el, tp, done) {
    const rounds = shuffle(tp.items).slice(0, Math.min(8, tp.items.length));
    const body = header(el, '📖 Oku ve Bul', rounds.length);
    let r = 0, mistakes = 0;
    function round() {
      const target = rounds[r];
      const opts = choicesFor(target, tp.items, 3);
      let missed = false, locked = false;
      body.innerHTML = `
        <div class="read-pic">${Pics.html(target.pic, target.pic2)}</div>
        <p class="read-q">Bu resmin yazısı hangisi?</p>
        <div class="word-choices">
          ${opts.map((o, k) => `<button class="word-choice ${tp.phrases ? 'phrase' : ''}" data-k="${k}">${App.esc(o.en)}</button>`).join('')}
        </div>
        <button class="btn small help">🔊 İpucu: dinle</button>`;
      body.querySelector('.help').onclick = () => Speech.say(sayOf(target));
      body.querySelectorAll('.word-choice').forEach(b => b.onclick = async () => {
        if (locked) return;
        const o = opts[+b.dataset.k];
        if (o === target) {
          locked = true;
          b.classList.add('right');
          Sfx.play('ok');
          Store.markWord(target.en, !missed);
          markDot(el, r, !missed);
          await Speech.say(sayOf(target));
          await wait(350);
          if (!alive(body)) return;
          r++;
          if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b);
          Sfx.play('bad');
          Speech.say(sayOf(o)); // yanlış seçtiği yazının nasıl okunduğunu duysun
        }
      });
    }
    round();
  }

  // ---------- Çıkartma Testi (albüm): bir soru dinle → çıkartmayı bul, bir soru çıkartmaya bak → yazısını bul ----------
  function stickerQuiz(el, tp, done) {
    const rounds = shuffle(tp.items).slice(0, 8);
    const body = header(el, '🎯 Çıkartma Testi', rounds.length);
    let r = 0, mistakes = 0;
    function round() {
      const target = rounds[r], byEar = r % 2 === 0;
      const opts = choicesFor(target, tp.items, byEar ? 4 : 3);
      let missed = false, locked = false;
      body.innerHTML = byEar ? `
        <div class="ask"><button class="btn round huge speak-btn" aria-label="Tekrar dinle">🔊</button><span>Ne duydun? Çıkartmasına dokun!</span></div>
        <div class="choices n4">${opts.map((o, k) => `<button class="choice quiz-opt" data-k="${k}">${Pics.html(o.pic)}</button>`).join('')}</div>` : `
        <div class="read-pic">${Pics.html(target.pic)}</div>
        <p class="read-q">Bu çıkartmanın adı hangisi?</p>
        <div class="word-choices">${opts.map((o, k) => `<button class="word-choice quiz-opt" data-k="${k}">${App.esc(o.en)}</button>`).join('')}</div>`;
      const speak = () => { if (alive(body) && !locked) Speech.say(target.en); };
      if (byEar) { body.querySelector('.speak-btn').onclick = speak; setTimeout(speak, 250); }
      body.querySelectorAll('.quiz-opt').forEach(b => b.onclick = async () => {
        if (locked) return;
        const o = opts[+b.dataset.k];
        if (o === target) {
          locked = true;
          b.classList.add('right');
          if (byEar) b.insertAdjacentHTML('beforeend', `<span class="choice-label">${App.esc(target.en)}</span>`);
          Sfx.play('ok');
          Store.markWord(target.en, !missed);
          markDot(el, r, !missed);
          await Speech.say(target.en);
          await wait(350);
          if (!alive(body)) return;
          r++;
          if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b); Sfx.play('bad');
          if (byEar) setTimeout(speak, 500); else Speech.say(o.en);
        }
      });
    }
    round();
  }

  // ---------- Hafıza ----------
  function memory(el, tp, done) {
    const pairs = shuffle(tp.items).reduce((a, it) => a.length < 6 && !a.some(x => clash(x, it)) ? [...a, it] : a, []);
    const cards = shuffle(pairs.flatMap((it, k) => [{ k, kind: 'pic', it }, { k, kind: 'word', it }]));
    const body = header(el, '🃏 Hafıza');
    body.innerHTML = `<p class="hint center">Kartları çevir: <b>resmi</b> ve <b>yazısını</b> eşleştir!</p>
      <div class="memory">${cards.map((c, i) => `
        <button class="mem" data-i="${i}">
          <span class="mem-back">${Ollie.html('still')}</span>
          <span class="mem-front">${c.kind === 'pic' ? Pics.html(c.it.pic, c.it.pic2) : `<span class="mem-word">${App.esc(c.it.en)}</span>`}</span>
        </button>`).join('')}</div>
      <p class="moves">Hamle: <b>0</b></p>`;
    let open = [], moves = 0, found = 0, busy = false;
    body.querySelectorAll('.mem').forEach(b => b.onclick = async () => {
      if (busy || b.classList.contains('open')) return;
      const c = cards[+b.dataset.i];
      b.classList.add('open');
      Sfx.play('flip');
      Speech.say(sayOf(c.it));
      open.push([b, c]);
      if (open.length < 2) return;
      moves++;
      body.querySelector('.moves b').textContent = moves;
      const [[b1, c1], [b2, c2]] = open;
      open = [];
      if (c1.k === c2.k) {
        b1.classList.add('match'); b2.classList.add('match');
        Sfx.play('ok');
        found++;
        if (found === pairs.length) {
          await wait(900);
          if (!alive(body)) return;
          const extra = moves - pairs.length;
          done(extra <= 3 ? 3 : extra <= 7 ? 2 : 1);
        }
      } else {
        busy = true;
        await wait(1100);
        b1.classList.remove('open'); b2.classList.remove('open');
        busy = false;
      }
    });
  }

  // ---------- Harfi Bul ----------
  function letter(el, tp, done) {
    const rounds = shuffle(tp.items).slice(0, 8);
    const body = header(el, '🔤 Harfi Bul', rounds.length);
    const topicLetters = [...new Set(tp.items.map(x => x.letter))];
    let r = 0, mistakes = 0;
    function round() {
      const target = rounds[r];
      // Hedef + konudan en çok 2 harf + dışarıdan harflerle 4 seçenek
      const mates = shuffle(topicLetters.filter(l => l !== target.letter)).slice(0, 2);
      const extra = shuffle('ABCDEFGHIJ'.split('').filter(l => !topicLetters.includes(l))).slice(0, 3 - mates.length);
      const opts = shuffle([target.letter, ...mates, ...extra]);
      let missed = false, locked = false;
      const rest = App.esc(target.en.slice(1));
      body.innerHTML = `
        <div class="read-pic" role="button">${Pics.html(target.pic)}</div>
        <div class="letter-word"><span class="gap">?</span>${rest}</div>
        <div class="letter-choices">${opts.map(l => `<button class="letter-choice" data-l="${l}">${l}</button>`).join('')}</div>`;
      const speak = () => Speech.say(target.en);
      body.querySelector('.read-pic').onclick = speak;
      body.querySelectorAll('.letter-choice').forEach(b => b.onclick = async () => {
        if (locked) return;
        if (b.dataset.l === target.letter) {
          locked = true;
          b.classList.add('right');
          body.querySelector('.gap').textContent = target.en[0];
          body.querySelector('.gap').classList.add('filled');
          Sfx.play('ok');
          markDot(el, r, !missed);
          Store.markWord(target.en, !missed);
          await Speech.say(target.en);
          await wait(400);
          if (!alive(body)) return;
          r++;
          if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b); Sfx.play('bad');
        }
      });
      setTimeout(speak, 250);
    }
    round();
  }

  // ---------- Kilit ve Anahtar (kitap s. 42: işlemi yap, sayının adını bul) ----------
  const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const LOCK_SUMS = [[5, 5], [9, 2], [7, 9], [6, 9], [11, 6], [8, 4], [10, 10], [7, 6]];
  const LOCK_COLORS = ['#f48fb1', '#81c784', '#ffb74d', '#f06292', '#4dd0e1', '#ce93d8', '#fff176', '#aed581'];
  const lockSvg = (txt, c) => `<svg class="lock-svg" viewBox="0 0 120 150" aria-hidden="true">
      <path class="shackle" d="M32 72V44a28 28 0 0 1 56 0v28" fill="none" stroke="#546e7a" stroke-width="11" stroke-linecap="round"/>
      <rect x="10" y="66" width="100" height="78" rx="14" fill="${c}" stroke="#37474f" stroke-width="4"/>
      <circle cx="60" cy="88" r="7" fill="#37474f"/><path d="M57 92h6l2 12h-10z" fill="#37474f"/>
      <text x="60" y="131" text-anchor="middle" font-size="${txt.length > 7 ? 18 : 22}" font-weight="900" fill="#263238" font-family="Nunito,Arial,sans-serif">${txt}</text></svg>`;
  const keySvg = `<svg class="key-svg" viewBox="0 0 120 50" aria-hidden="true">
      <circle cx="22" cy="25" r="16" fill="#fff" stroke="#6d4c41" stroke-width="6"/>
      <path d="M38 25h72M96 25v13M108 25v10" fill="none" stroke="#6d4c41" stroke-width="7" stroke-linecap="round"/></svg>`;

  function keys(el, tp, done) {
    const rounds = shuffle(LOCK_SUMS.map((ab, i) => ({ a: ab[0], b: ab[1], c: LOCK_COLORS[i] })));
    const body = header(el, '🔑 Kilit ve Anahtar', rounds.length);
    let r = 0, mistakes = 0;
    function round() {
      const q = rounds[r], n = q.a + q.b;
      const near = shuffle([n - 3, n - 2, n - 1, n + 1, n + 2, n + 3].filter(x => x >= 10 && x <= 20 && x !== n));
      const opts = shuffle([n, ...near.slice(0, 3)]);
      let missed = false, locked = false;
      body.innerHTML = `
        <div class="lock-wrap"><button class="lock" aria-label="Dinle">${lockSvg(`${q.a} + ${q.b} =`, q.c)}</button></div>
        <p class="read-q">Kilidi aç! İşlemi yap, doğru anahtarı bul.</p>
        <div class="keys">${opts.map(k => `<button class="key" data-n="${k}">${keySvg}<b>${NUM_WORDS[k]}</b></button>`).join('')}</div>`;
      const ask = () => Speech.say(`${NUM_WORDS[q.a]} plus ${NUM_WORDS[q.b]}?`);
      body.querySelector('.lock').onclick = ask;
      body.querySelectorAll('.key').forEach(b => b.onclick = async () => {
        if (locked) return;
        const k = +b.dataset.n;
        if (k === n) {
          locked = true;
          b.classList.add('right');
          body.querySelector('.lock').classList.add('open');
          Sfx.play('ok');
          Store.markWord(NUM_WORDS[n], !missed);
          markDot(el, r, !missed);
          await Speech.say(`${NUM_WORDS[q.a]} plus ${NUM_WORDS[q.b]} is ${NUM_WORDS[n]}.`);
          await wait(400);
          if (!alive(body)) return;
          r++;
          if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b); Sfx.play('bad');
          Speech.say(NUM_WORDS[k]);
        }
      });
      setTimeout(ask, 250);
    }
    round();
  }

  // ---------- Sınıfımı Kur (kitap s. 42 projesi: sınıfı eşyalarla kur, konuş) ----------
  // Yerleşim: sahnenin yüzdesi (sol, üst, genişlik); sıra = çiziliş sırası
  const BUILD = [
    ['window', 4, 7, 19], ['board', 29, 9, 35], ['clock', 69, 4, 9], ['door', 81, 27, 15],
    ['bookcase', 2, 40, 17], ['table', 60, 58, 23], ['computer', 64, 46, 14], ['desk', 21, 60, 25], ['chair', 46, 66, 11],
  ];
  function build(el, tp, done) {
    const byEn = Object.fromEntries(tp.items.map(it => [it.en, it]));
    const list = shuffle(BUILD.filter(([en]) => byEn[en]));
    const body = header(el, '🏫 Sınıfımı Kur', list.length);
    body.innerHTML = `
      <div class="room"><div class="room-wall"></div><div class="room-floor"></div></div>
      <div class="ask build-ask"><button class="btn round speak-btn" aria-label="Tekrar dinle">🔊</button><span>Dinle ve sınıfa koy!</span></div>
      <div class="tray"></div>`;
    const room = body.querySelector('.room'), tray = body.querySelector('.tray');
    const placed = new Set();
    let r = 0, mistakes = 0;
    const put = ([en, l, t, w]) => {
      const z = BUILD.findIndex(b => b[0] === en);
      room.insertAdjacentHTML('beforeend', `<button class="room-item pop-in" data-en="${en}" style="left:${l}%;top:${t}%;width:${w}%;z-index:${z + 1}" aria-label="${en}"><img src="img/cut/${en}.webp" alt="" draggable="false"></button>`);
      room.lastElementChild.onclick = () => Speech.say(`It's a ${en}.`);
    };
    function round() {
      const target = list[r];
      const rest = list.filter(b => !placed.has(b[0]) && b !== target);
      const opts = shuffle([target, ...shuffle(rest).slice(0, 2)]);
      let missed = false, locked = false;
      tray.innerHTML = opts.map((b, k) => `<button class="tray-item" data-k="${k}"><img src="img/cut/${b[0]}.webp" alt="" draggable="false"></button>`).join('');
      const speak = () => Speech.say(`The ${target[0]}, please!`);
      body.querySelector('.speak-btn').onclick = speak;
      tray.querySelectorAll('.tray-item').forEach(b => b.onclick = async () => {
        if (locked) return;
        const o = opts[+b.dataset.k];
        if (o === target) {
          locked = true;
          placed.add(target[0]);
          b.classList.add('gone');
          put(target);
          Sfx.play('ok');
          Store.markWord(target[0], !missed);
          markDot(el, r, !missed);
          await Speech.say(byEn[target[0]].say || target[0]);
          await wait(300);
          if (!alive(body)) return;
          r++;
          if (r < list.length) round(); else finale();
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b); Sfx.play('bad');
          setTimeout(speak, 500);
        }
      });
      setTimeout(speak, 250);
    }
    // Bitince: sınıfı gezsin, eşyalara dokunup konuşsun
    async function finale() {
      body.querySelector('.build-ask').innerHTML = '<span><b>This is my classroom!</b> Eşyalara dokun, adını duy.</span>';
      tray.innerHTML = '<button class="btn primary big-btn">✅ Bitti!</button>';
      tray.querySelector('button').onclick = () => done(starsFor(mistakes, list.length));
      Speech.say('This is my classroom!');
    }
    round();
  }

  // Çoktan seçmeli resimli tur iskeleti (Canavarı Bul, Kimim Ben?)
  function pickRounds(el, title, list, opt, done) {
    const rounds = shuffle(list).slice(0, opt.max || list.length);
    const body = header(el, title, rounds.length);
    let r = 0, mistakes = 0;
    function round() {
      const target = rounds[r];
      const opts = opt.choices ? opt.choices(target) : choicesFor(target, list, 3);
      let missed = false, locked = false;
      body.innerHTML = `
        <div class="ask"><button class="btn round huge speak-btn" aria-label="Tekrar dinle">🔊</button><span class="ask-txt">${opt.hint}</span></div>
        ${opt.extra ? opt.extra(target) : ''}
        <div class="choices n3">${opts.map((o, k) => `<button class="choice" data-k="${k}">${Pics.html(o.pic || 'img:' + o.img)}${o.label ? `<span class="part-label">${o.label}</span>` : ''}</button>`).join('')}</div>`;
      const speak = () => opt.speak(target, body);
      body.querySelector('.speak-btn').onclick = () => opt.speak(target, body, true);
      body.querySelectorAll('.choice').forEach(b => b.onclick = async () => {
        if (locked) return;
        if (opts[+b.dataset.k] === target) {
          locked = true;
          b.classList.add('right');
          Sfx.play('ok');
          markDot(el, r, !missed);
          Speech.stop && Speech.stop();
          await opt.right(target, body, !missed);
          await wait(450);
          if (!alive(body)) return;
          r++;
          if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b); Sfx.play('bad');
        }
      });
      setTimeout(speak, 250);
    }
    round();
  }

  // ---------- Canavarı Bul (kitap s.54: "I've got ...") ----------
  function monster(el, tp, done) {
    pickRounds(el, '👾 Canavarı Bul', MONSTERS, {
      max: 6,
      hint: 'Hangi canavar konuşuyor? Oku, dinle ve dokun!',
      // Konuşma tam anlaşılmayabilir: cümle yazılı da görünsün, 🐢 ile yavaş dinlensin
      extra: m => `<div class="say-bubble"><b>${App.esc(m.say)}</b>
        <button class="btn round slow-say" aria-label="Yavaş dinle">🐢</button></div>`,
      speak: (m, body) => {
        body.querySelector('.slow-say').onclick = () => Speech.say(m.say, { slow: true });
        return Speech.say(m.say);
      },
      right: async (m, body) => {
        body.querySelector('.ask-txt').innerHTML = '<b>Yes! Bravo!</b>';
        await Speech.say(m.say);
      },
    }, done);
  }

  // ---------- Kimim Ben? (kitap s.49: "I'm a girl. I've got brown hair. Who am I?") ----------
  function who(el, tp, done) {
    const showTr = Store.settings().showTr;
    pickRounds(el, '🕵️ Kimim Ben?', KIDS, {
      max: 6,
      hint: 'İpuçlarını dinle. Ben kimim?',
      extra: k => `<div class="clues">${k.clues.map(c => `<span class="clue">${App.esc(c)}</span>`).join('')}<span class="clue q">Who am I?</span></div>`,
      // İpuçları birer birer açılır ve okunur
      speak: async (k, body) => {
        const cl = [...body.querySelectorAll('.clue')];
        for (let i = 0; i < cl.length; i++) {
          if (!cl[i].isConnected || body.querySelector('.choice.right')) return;
          cl[i].classList.add('on');
          await Speech.say(i < k.clues.length ? k.clues[i] : 'Who am I?');
          await wait(250);
        }
      },
      right: async k => { await Speech.say('Yes! That\'s me!'); },
    }, done);
  }

  // ---------- Giydir (kitap s.50–51: hava durumu + giysiler) ----------
  const DRESS_EN = { tshirt: 'T-shirt', shirt: 'shirt', dress: 'dress', coat: 'coat', jacket: 'jacket', hat: 'hat', scarf: 'scarf', gloves: 'gloves', shoes: 'shoes', glasses: 'glasses', umbrella: 'umbrella' };
  // Giysinin çocuk resmi (img/cut/dress_kid.webp) kutusundaki yeri: [sol%, üst%, genişlik%, z]; eldiven iki ayrı parça
  const DRESS_POS = {
    tshirt: [[0, 26, 100, 2]], jacket: [[-7, 25, 114, 2]], coat: [[-5, 24.5, 110, 3]],
    scarf: [[20, 23, 60, 4]], hat: [[12, -19, 76, 5]], glasses: [[25, 12.5, 50, 5]],
    gloves: [[-3, 57, 22, 4, 'gloves_l'], [81, 57, 22, 4, 'gloves_r']], umbrella: [[20, -22, 160, 0]],
  };
  function dress(el, tp, done) {
    const steps = DRESS.flatMap((s, si) => s.items.map((it, k) => ({ s, si, it, first: k === 0 })));
    const body = header(el, '🧥 Giydir', steps.length);
    body.innerHTML = `
      <div class="dress-top"><span class="dress-weather"></span><span class="dress-say"></span></div>
      <div class="dress-stage"><div class="dress-body"><img class="dress-kid" src="img/cut/dress_kid.webp" alt="" draggable="false"></div></div>
      <div class="ask build-ask"><button class="btn round speak-btn" aria-label="Tekrar dinle">🔊</button><span>Dinle ve giydir!</span></div>
      <div class="tray"></div>`;
    const stage = body.querySelector('.dress-stage'), kid = body.querySelector('.dress-body'), tray = body.querySelector('.tray');
    const all = Object.keys(DRESS_EN);
    let r = 0, mistakes = 0, worn = new Set();
    const cmd = it => it === 'umbrella' ? 'Take your umbrella!' : `Put on your ${DRESS_EN[it]}!`;
    function round() {
      const st = steps[r];
      if (st.first) {
        kid.querySelectorAll('.worn').forEach(n => n.remove());
        worn = new Set();
        body.querySelector('.dress-weather').innerHTML = Pics.html('img:weather_' + st.s.weather);
        body.querySelector('.dress-say').textContent = st.s.say;
        stage.dataset.w = st.s.weather;
      }
      const opts = shuffle([st.it, ...shuffle(all.filter(x => x !== st.it && !worn.has(x) && !st.s.items.includes(x))).slice(0, 2)]);
      let missed = false, locked = false;
      tray.innerHTML = opts.map((o, k) => `<button class="tray-item" data-k="${k}" aria-label="${DRESS_EN[o]}"><img src="img/cut/${o}.webp" alt="" draggable="false"></button>`).join('');
      const speak = () => Speech.say(st.first && !locked ? `${st.s.say} ${cmd(st.it)}` : cmd(st.it));
      body.querySelector('.speak-btn').onclick = () => Speech.say(cmd(st.it));
      tray.querySelectorAll('.tray-item').forEach(b => b.onclick = async () => {
        if (locked) return;
        const o = opts[+b.dataset.k];
        if (o === st.it) {
          locked = true;
          worn.add(o);
          b.classList.add('gone');
          DRESS_POS[o].forEach(([l, t, w, z, src]) => kid.insertAdjacentHTML('beforeend',
            `<img class="worn pop-in" src="img/cut/${src || o}.webp" alt="" style="left:${l}%;top:${t}%;width:${w}%;z-index:${z}">`));
          Sfx.play('ok');
          Store.markWord(DRESS_EN[o], !missed);
          markDot(el, r, !missed);
          await Speech.say(o === 'umbrella' ? "I've got an umbrella." : `I've got a ${DRESS_EN[o]}.`.replace('a gloves', 'gloves').replace('a glasses', 'glasses'));
          await wait(350);
          if (!alive(body)) return;
          r++;
          if (r < steps.length) round(); else finale();
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b); Sfx.play('bad');
          Speech.say(DRESS_EN[o]).then(() => setTimeout(() => Speech.say(cmd(st.it)), 300));
        }
      });
      setTimeout(speak, 250);
    }
    function finale() {
      body.querySelector('.build-ask').innerHTML = '<span><b>Well done!</b> Hazırsın!</span>';
      tray.innerHTML = '<button class="btn primary big-btn">✅ Bitti!</button>';
      tray.querySelector('button').onclick = () => done(starsFor(mistakes, steps.length));
      Speech.say('Well done!');
    }
    round();
  }

  // ---------- Harfleri Diz (kitap s.65: karışık harflerden kelime) ----------
  function spell(el, tp, done) {
    const words = tp.items.filter(it => /^[a-z]+$/.test(it.en));
    const rounds = shuffle(words).slice(0, Math.min(6, words.length));
    const body = header(el, '🔠 Harfleri Diz', rounds.length);
    let r = 0, mistakes = 0;
    function round() {
      const target = rounds[r], w = target.en;
      let tiles = shuffle(w.split('').map((ch, k) => ({ ch, k })));
      // Karışık hâli kelimenin kendisiyle aynı çıkmasın
      while (w.length > 1 && tiles.map(t => t.ch).join('') === w) tiles = shuffle(tiles);
      let pos = 0, missed = false;
      body.innerHTML = `
        <div class="read-pic" role="button">${Pics.html(target.pic)}</div>
        <div class="spell-slots">${w.split('').map(() => '<span class="spell-slot"></span>').join('')}</div>
        <div class="spell-tiles">${tiles.map((t, k) => `<button class="letter-choice spell-tile" data-k="${k}">${t.ch.toUpperCase()}</button>`).join('')}</div>`;
      const speak = () => Speech.say(w);
      body.querySelector('.read-pic').onclick = speak;
      const slots = body.querySelectorAll('.spell-slot');
      body.querySelectorAll('.spell-tile').forEach(b => b.onclick = async () => {
        const t = tiles[+b.dataset.k];
        if (pos >= w.length) return;
        // Aynı harften iki tane olabilir (grandmother): sıradaki harf eşleşiyorsa doğru say
        if (t.ch === w[pos]) {
          slots[pos].textContent = t.ch.toUpperCase();
          slots[pos].classList.add('filled');
          b.classList.add('gone'); b.disabled = true;
          pos++;
          Sfx.play('flip');
          if (pos === w.length) {
            Sfx.play('ok');
            markDot(el, r, !missed);
            Store.markWord(w, !missed);
            await Speech.say(w);
            await wait(450);
            if (!alive(body)) return;
            r++;
            if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
          }
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); shake(b); Sfx.play('bad');
          setTimeout(() => b.classList.remove('wrong'), 500);
        }
      });
      setTimeout(speak, 250);
    }
    round();
  }

  // ---------- Soy Ağacı (kitap s.64, 66: "Who is Kenan? He's Sarp's grandfather.") ----------
  const treeOf = id => TREE.find(p => p.id === id);
  const treeQ = ([me, , rel]) => `I'm ${treeOf(me).name}. Where is my ${rel}?`;
  const treeA = ([, who, rel, he]) => `${he}'s my ${rel}. ${he === 'He' ? 'His' : 'Her'} name is ${treeOf(who).name}.`;
  function tree(el, tp, done) {
    const rounds = shuffle(TREE_ASK).slice(0, 8);
    const body = header(el, '🌳 Soy Ağacı', rounds.length);
    const rows = [0, 1, 2].map(rw => `<div class="tree-row">${TREE.filter(p => p.row === rw).map(p =>
      `<button class="tree-p" data-id="${p.id}"><span class="tree-pic">${Pics.html(p.pic)}</span><b>${p.name}</b></button>`).join('')}</div>`).join('');
    body.innerHTML = `
      <div class="ask"><button class="btn round huge speak-btn" aria-label="Tekrar dinle">🔊</button><span class="ask-txt"></span></div>
      <div class="tree">${rows}</div>`;
    const askTxt = body.querySelector('.ask-txt');
    let r = 0, mistakes = 0;
    function round() {
      const q = rounds[r];
      let missed = false, locked = false;
      body.querySelectorAll('.tree-p').forEach(b => { b.className = 'tree-p'; b.disabled = false; });
      body.querySelector(`.tree-p[data-id="${q[0]}"]`).classList.add('me');
      body.querySelector(`.tree-p[data-id="${q[0]}"]`).disabled = true;
      askTxt.innerHTML = `<b>${App.esc(treeQ(q))}</b>`;
      const speak = () => Speech.say(treeQ(q));
      body.querySelector('.speak-btn').onclick = speak;
      body.querySelectorAll('.tree-p').forEach(b => b.onclick = async () => {
        if (locked || b.disabled) return;
        if (b.dataset.id === q[1]) {
          locked = true;
          b.classList.add('right');
          Sfx.play('ok');
          markDot(el, r, !missed);
          Store.markWord(q[2], !missed);
          askTxt.innerHTML = `<b>${App.esc(treeA(q))}</b>`;
          await Speech.say(treeA(q));
          await wait(500);
          if (!alive(body)) return;
          r++;
          if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); shake(b); Sfx.play('bad');
          setTimeout(speak, 500);
        }
      });
      setTimeout(speak, 300);
    }
    round();
  }

  // ---------- Annemi Bul (kitap s.67: "My mum has got green eyes and black hair.") ----------
  function mum(el, tp, done) {
    pickRounds(el, '👩 Annemi Bul', MUMS, {
      max: MUMS.length,
      hint: 'Hangisi onun annesi? Dinle ve dokun!',
      extra: m => `<div class="say-bubble"><b>${App.esc(m.say)}</b>
        <button class="btn round slow-say" aria-label="Yavaş dinle">🐢</button></div>`,
      speak: (m, body) => {
        body.querySelector('.slow-say').onclick = () => Speech.say(m.say, { slow: true });
        return Speech.say(m.say);
      },
      right: async (m, body) => {
        body.querySelector('.ask-txt').innerHTML = "<b>Yes! That's my mum!</b>";
        await Speech.say("Yes! That's my mum!");
      },
    }, done);
  }

  // ---------- Konuşalım ----------
  function talk(el, theme, done) {
    const name = Store.settings().name || 'Tom';
    const fill = s => s.replace(/\{name\}/g, name);
    const all = TALKS[theme.id];
    const rounds = shuffle(all).slice(0, 8);
    const body = header(el, '💬 Konuşalım', rounds.length);
    body.innerHTML = '<div class="chat"></div><div class="answers"></div>';
    const chat = body.querySelector('.chat'), answers = body.querySelector('.answers');
    const showTr = Store.settings().showTr;
    let r = 0, mistakes = 0;

    function add(who, html) {
      chat.insertAdjacentHTML('beforeend', `<div class="msg ${who}">${html}</div>`);
      const m = chat.lastElementChild;
      m.scrollIntoView({ behavior: 'smooth', block: 'end' });
      return m;
    }

    async function round() {
      const q = rounds[r];
      const right = fill(q.a);
      let opts;
      const others = shuffle([...new Set(all.map(x => fill(x.a)).filter(a => a !== right))]);
      if (q.wrong) opts = shuffle([right, ...q.wrong.slice(0, 2)]);
      else opts = shuffle([right, ...others.slice(0, 2)]);
      chat.querySelectorAll('.msg').forEach(m => m.classList.add('old'));
      const m = add('bot', `<span class="who">${Ollie.html()}</span><span class="txt"><span class="q-pic">${Pics.html(q.pic)}</span>
        <b>${App.esc(q.q)}</b>${showTr ? `<small>${App.esc(q.tr)}</small>` : ''}
        <button class="mini-say" aria-label="Dinle">🔊</button></span>`);
      m.querySelector('.mini-say').onclick = () => Speech.say(q.qSay || q.q);
      answers.innerHTML = opts.map((o, k) => `<div class="answer" data-k="${k}"><button class="answer-txt">${App.esc(o)}</button><button class="mini-say" aria-label="Dinle">🔊</button></div>`).join('');
      let missed = false, locked = false;
      answers.querySelectorAll('.answer').forEach(a => {
        const text = opts[+a.dataset.k];
        a.querySelector('.mini-say').onclick = () => Speech.say(text);
        a.querySelector('.answer-txt').onclick = async () => {
          if (locked) return;
          if (text === right) {
            locked = true;
            a.classList.add('right');
            Sfx.play('ok');
            markDot(el, r, !missed);
            answers.innerHTML = '';
            add('me', `<span class="txt"><b>${App.esc(text)}</b>${showTr ? `<small>${App.esc(fill(q.aTr))}</small>` : ''}</span><span class="who">🧒</span>`);
            await Speech.say(text);
            await wait(500);
            if (!alive(body)) return;
            r++;
            if (r < rounds.length) round(); else done(starsFor(mistakes, rounds.length));
          } else {
            if (!missed) mistakes++;
            missed = true;
            a.classList.add('wrong');
            a.querySelector('.answer-txt').disabled = true;
            shake(a); Sfx.play('bad');
          }
        };
      });
      await wait(300);
      if (alive(body)) Speech.say(q.qSay || q.q);
    }
    round();
  }

  // ---------- Tema 5: açık ev ----------
  const px = (v, all) => (100 * v / all).toFixed(2) + '%';
  // [resim, orta x, alt y, genişlik] → evin içinde bir eşya
  const houseItem = (img, [x, b, w], cls = '', label = '') =>
    `<button class="room-item house-item ${cls}" ${label ? `aria-label="${label}"` : 'tabindex="-1" aria-hidden="true"'} style="left:${px(x - w / 2, HOUSE_W)};bottom:${px(HOUSE_H - b, HOUSE_H)};width:${px(w, HOUSE_W)}"><img src="img/cut/${img}.webp" alt="" draggable="false"></button>`;
  const houseHtml = inner => `<div class="house"><img class="house-bg" src="img/open_house.webp" alt="" draggable="false"><div class="house-items">${inner}</div>
    ${Object.entries(ROOMS).map(([id, [say, l, t, r, b]]) => `<button class="house-room" data-room="${id}" aria-label="${say}" style="left:${px(l, HOUSE_W)};top:${px(t, HOUSE_H)};width:${px(r - l, HOUSE_W)};height:${px(b - t, HOUSE_H)}"></button>`).join('')}</div>`;
  function wrongRoom(b) {
    b.classList.add('wrong'); shake(b); Sfx.play('bad');
    setTimeout(() => b.classList.remove('wrong'), 700);
  }

  // ---------- Evimi Kur: önce eşyayı seç, sonra odasına dokun ----------
  function myhouse(el, tp, done) {
    const used = [];
    const list = shuffle(MY_HOUSE.map(([en, img, rooms]) => {
      const free = Object.keys(rooms).filter(id => Object.keys(rooms).length === 1 || !used.includes(id));
      const room = shuffle(free)[0];
      if (Object.keys(rooms).length > 1) used.push(room);
      return { en, img, room, pos: rooms[room], not: (tp.items.find(it => it.en === en) || {}).not };
    }));
    const body = header(el, '🏠 Evimi Kur', list.length);
    body.innerHTML = `
      <div class="ask house-ask"><button class="btn round speak-btn" aria-label="Tekrar dinle">🔊</button><button class="btn round slow-btn" aria-label="Yavaş dinle">🐢</button><span class="ask-txt"></span></div>
      ${houseHtml('')}
      <div class="tray"></div>`;
    const house = body.querySelector('.house'), tray = body.querySelector('.tray'), txt = body.querySelector('.ask-txt');
    let r = 0, mistakes = 0;
    function round() {
      const target = list[r], say = `Put the ${target.en} ${ROOMS[target.room][0]}!`;
      const opts = shuffle([target, ...shuffle(list.filter(x => x !== target && !clash({ en: x.en, not: x.not }, target))).slice(0, 2)]);
      let missed = false, locked = false, held = false;
      const miss = () => { if (!missed) mistakes++; missed = true; };
      txt.textContent = 'Dinle, eşyayı seç!';
      tray.innerHTML = opts.map((o, k) => `<button class="tray-item" data-k="${k}" aria-label="${o.en}"><img src="img/cut/${o.img}.webp" alt="" draggable="false"></button>`).join('');
      const speak = () => Speech.say(say);
      body.querySelector('.speak-btn').onclick = speak;
      body.querySelector('.slow-btn').onclick = () => Speech.say(say, { slow: true });
      tray.querySelectorAll('.tray-item').forEach(b => b.onclick = () => {
        if (locked || held) return;
        if (opts[+b.dataset.k] === target) {
          held = true;
          b.classList.add('held');
          tray.querySelectorAll('.tray-item').forEach(x => { if (x !== b) x.disabled = true; });
          Sfx.play('flip');
          txt.innerHTML = 'Şimdi evde <b>odasına</b> dokun!';
        } else {
          miss();
          b.classList.add('wrong'); b.disabled = true;
          shake(b); Sfx.play('bad');
          setTimeout(() => { if (!held && alive(body)) speak(); }, 500);
        }
      });
      house.querySelectorAll('.house-room').forEach(b => b.onclick = async () => {
        if (locked) return;
        if (!held) { shake(tray); txt.innerHTML = 'Önce <b>eşyayı</b> seç!'; return; }
        if (b.dataset.room !== target.room) { miss(); wrongRoom(b); setTimeout(() => { if (!locked && alive(body)) speak(); }, 500); return; }
        locked = true;
        tray.querySelector('.held').classList.add('gone');
        house.querySelector('.house-items').insertAdjacentHTML('beforeend', houseItem(target.img, target.pos, 'pop-in', target.en));
        const line = `The ${target.en} is ${ROOMS[target.room][0]}.`;
        house.querySelector('.house-items').lastElementChild.onclick = () => Speech.say(line);
        Sfx.play('ok');
        Store.markWord(target.en, !missed);
        markDot(el, r, !missed);
        txt.innerHTML = `<b>${line}</b>`;
        await Speech.say(line);
        await wait(400);
        if (!alive(body)) return;
        r++;
        if (r < list.length) round(); else finale();
      });
      setTimeout(() => { if (alive(body)) speak(); }, 250);
    }
    function finale() {
      house.classList.add('ready');
      body.querySelector('.house-ask').innerHTML = '<span><b>This is my house!</b> Eşyalara dokun, dinle.</span>';
      tray.innerHTML = '<button class="btn primary big-btn">✅ Bitti!</button>';
      tray.querySelector('button').onclick = () => done(starsFor(mistakes, list.length));
      Speech.say('This is my house!');
    }
    round();
  }

  // ---------- Kedi Nerede?: cümleyi dinle, evde doğru yere dokun ----------
  function petwhere(el, tp, done) {
    const N = 8;
    const pets = shuffle(['cat', 'dog', 'rabbit', 'bird', 'cat', 'dog', 'rabbit', 'bird']);
    const rounds = shuffle(PET_SPOTS).slice(0, N - 1).map(([say, room, x, b], k) => ({ pet: pets[k], say, room, x, b }));
    rounds.push({ pet: 'goldfish', say: "It's on the table.", room: 'dining', x: 265, b: 618 });
    const list = shuffle(rounds);
    const body = header(el, '🐈 Kedi Nerede?', list.length);
    const base = MY_HOUSE.slice(0, 3).map(([, img, rooms]) => houseItem(img, Object.values(rooms)[0])).join('');
    body.innerHTML = `<div class="ask house-ask"></div>${houseHtml(base + '<span class="pet-slot"></span>')}`;
    const ask = body.querySelector('.ask'), slot = body.querySelector('.pet-slot');
    let r = 0, mistakes = 0;
    function round() {
      const t = list[r], q = `Where is the ${t.pet}?`;
      let missed = false, locked = false;
      slot.innerHTML = '';
      ask.innerHTML = `<button class="btn round speak-btn" aria-label="Tekrar dinle">🔊</button><button class="btn round slow-btn" aria-label="Yavaş dinle">🐢</button>
        <img class="ask-pet" src="img/cut/${t.pet}.webp" alt=""><span class="ask-txt"><b>${q}</b><small>Dinle, evde yerine dokun!</small></span>`;
      const small = ask.querySelector('small');
      const speak = () => Speech.say(`${q} ${t.say}`);
      ask.querySelector('.speak-btn').onclick = speak;
      ask.querySelector('.slow-btn').onclick = () => Speech.say(t.say, { slow: true });
      body.querySelectorAll('.house-room').forEach(b => b.onclick = async () => {
        if (locked) return;
        if (b.dataset.room !== t.room) {
          if (!missed) mistakes++;
          missed = true;
          wrongRoom(b);
          small.innerHTML = `<b>${t.say}</b>`; // yanlışta cümle yazılı da görünür
          setTimeout(() => { if (!locked && alive(body)) Speech.say(t.say); }, 500);
          return;
        }
        locked = true;
        slot.innerHTML = houseItem(t.pet, [t.x, t.b, PET_SIZE[t.pet]], 'pop-in');
        small.innerHTML = `<b>${t.say}</b>`;
        Sfx.play('ok');
        markDot(el, r, !missed);
        await Speech.say(t.say);
        await wait(700);
        if (!alive(body)) return;
        r++;
        if (r < list.length) round(); else done(starsFor(mistakes, list.length));
      });
      setTimeout(() => { if (alive(body)) speak(); }, 250);
    }
    round();
  }

  // ---------- Veteriner: hayvanın hangi parçası var? ----------
  const vetQ = pet => `What has a ${pet} got?`;
  const vetA = (pet, part) => `A ${pet} has got ${VET_PARTS[part][1]}.`;
  function vet(el, tp, done) {
    const part = k => ({ key: k, pic: VET_PARTS[k][0], label: VET_PARTS[k][1] });
    pickRounds(el, '🩺 Veteriner', VET.map(([pet, k, wrong]) => Object.assign(part(k), { pet, wrong })), {
      max: 8,
      hint: 'Bu hayvanın nesi var? Doğru resme dokun!',
      choices: t => shuffle([t, ...shuffle(t.wrong).slice(0, 2).map(part)]),
      extra: t => `<div class="vet-card"><img src="img/cut/${t.pet}.webp" alt=""><b>A ${t.pet} has got <span class="blank">?</span></b></div>`,
      speak: t => Speech.say(vetQ(t.pet)),
      right: async (t, body, ok) => {
        body.querySelector('.blank').textContent = t.label;
        body.querySelector('.blank').classList.add('filled');
        Store.markWord(t.key, ok);
        await Speech.say(vetA(t.pet, t.key));
      },
    }, done);
  }

  // ---------- Doğru mu?: resim + cümle ----------
  function truefalse(el, tp, done) {
    const N = 8;
    const flags = shuffle(Array.from({ length: N }, (_, k) => k % 2 === 0));
    const list = shuffle(TRUE_FALSE).slice(0, N).map(([img, yes, no], k) => ({ img, yes, say: flags[k] ? yes : no, ok: flags[k] }));
    const body = header(el, '✅ Doğru mu?', list.length);
    let r = 0, mistakes = 0;
    function round() {
      const t = list[r];
      let missed = false, locked = false;
      body.innerHTML = `
        <div class="read-pic tf-pic">${Pics.html('img:' + t.img)}</div>
        <div class="say-bubble"><b>${App.esc(t.say)}</b><button class="btn round slow-say" aria-label="Dinle">🔊</button></div>
        <div class="tf-btns"><button class="tf-btn yes" data-v="1"><span>✔</span><b>True</b><small>Doğru</small></button><button class="tf-btn no" data-v="0"><span>✘</span><b>False</b><small>Yanlış</small></button></div>`;
      const speak = () => Speech.say(t.say);
      body.querySelector('.slow-say').onclick = speak;
      body.querySelector('.read-pic').onclick = speak;
      body.querySelectorAll('.tf-btn').forEach(b => b.onclick = async () => {
        if (locked) return;
        if ((b.dataset.v === '1') === t.ok) {
          locked = true;
          b.classList.add('right');
          Sfx.play('ok');
          markDot(el, r, !missed);
          // Yanlış cümlenin ardından doğrusu yazılır ve okunur
          if (!t.ok) body.querySelector('.say-bubble b').innerHTML = `<s>${App.esc(t.say)}</s><br>${App.esc(t.yes)}`;
          await Speech.say(t.yes);
          await wait(600);
          if (!alive(body)) return;
          r++;
          if (r < list.length) round(); else done(starsFor(mistakes, list.length));
        } else {
          if (!missed) mistakes++;
          missed = true;
          b.classList.add('wrong'); b.disabled = true;
          shake(b); Sfx.play('bad');
        }
      });
      setTimeout(() => { if (alive(body)) speak(); }, 250);
    }
    round();
  }

  // Kayıtlı sesler için: uygulamanın okuyabileceği tüm sabit metinler (tools/voices.py kullanır).
  // Yeni bir Speech.say metni eklenince buraya da ekle; ad gibi değişken metinler cihaz sesiyle okunur.
  function voiceTexts() {
    const out = new Set();
    const add = s => { if (s) out.add(s); };
    Object.values(TOPICS).forEach(tp => { add(tp.en); tp.items.forEach(it => { add(sayOf(it)); add(it.en); }); });
    NUM_WORDS.forEach(add);
    LOCK_SUMS.forEach(([a, b]) => { add(`${NUM_WORDS[a]} plus ${NUM_WORDS[b]}?`); add(`${NUM_WORDS[a]} plus ${NUM_WORDS[b]} is ${NUM_WORDS[a + b]}.`); });
    BUILD.forEach(([en]) => { add(`It's a ${en}.`); add(`The ${en}, please!`); });
    add('This is my classroom!');
    MONSTERS.forEach(m => add(m.say));
    KIDS.forEach(k => k.clues.forEach(add));
    add('Who am I?'); add("Yes! That's me!");
    TREE_ASK.forEach(q => { add(treeQ(q)); add(treeA(q)); });
    MUMS.forEach(m => add(m.say)); add("Yes! That's my mum!");
    DRESS.forEach(s => add(s.say));
    MY_HOUSE.forEach(([en, , rooms]) => Object.keys(rooms).forEach(id => { add(`Put the ${en} ${ROOMS[id][0]}!`); add(`The ${en} is ${ROOMS[id][0]}.`); }));
    add('This is my house!');
    Object.keys(PET_SIZE).forEach(p => { add(`Where is the ${p}?`); add(vetQ(p)); });
    PET_SPOTS.forEach(([s]) => add(s)); add("It's on the table.");
    VET.forEach(([p, k]) => add(vetA(p, k)));
    TRUE_FALSE.forEach(([, y, n]) => { add(y); add(n); });
    Object.entries(DRESS_EN).forEach(([k, en]) => {
      add(en);
      add(k === 'umbrella' ? 'Take your umbrella!' : `Put on your ${en}!`);
      add(k === 'umbrella' ? "I've got an umbrella." : `I've got a ${en}.`.replace('a gloves', 'gloves').replace('a glasses', 'glasses'));
    });
    Object.values(TALKS).forEach(list => list.forEach(q => {
      add(q.qSay || q.q);
      add(q.a.replace(/\{name\}/g, 'Tom'));
      (q.wrong || []).forEach(add);
    }));
    STICKERS.forEach(([, en]) => add(en));
    // app.js / parent.js
    ['Ready, steady, go!', 'Hello!', 'What about you?', 'Well done!', 'Great job!', 'Super!', 'Excellent!', 'Fantastic!', 'Good job!', 'Keep going!',
      'Hello! How are you?', 'Hello! I am Ollie.', 'Hello! What colour is the pencil? It is red.'].forEach(add);
    return [...out];
  }

  return { learn, listen, read, memory, letter, keys, build, monster, who, dress, spell, tree, mum, myhouse, petwhere, vet, truefalse, stickerQuiz, talk, voiceTexts };
})();
