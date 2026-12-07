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
  function choicesFor(target, items, n) {
    return shuffle([target, ...shuffle(items.filter(x => x !== target)).slice(0, n - 1)]);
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

  // ---------- Hafıza ----------
  function memory(el, tp, done) {
    const pairs = shuffle(tp.items).slice(0, 6);
    const cards = shuffle(pairs.flatMap((it, k) => [{ k, kind: 'pic', it }, { k, kind: 'word', it }]));
    const body = header(el, '🃏 Hafıza');
    body.innerHTML = `<p class="hint center">Kartları çevir: <b>resmi</b> ve <b>yazısını</b> eşleştir!</p>
      <div class="memory">${cards.map((c, i) => `
        <button class="mem" data-i="${i}">
          <span class="mem-back">🦉</span>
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
    const rounds = shuffle(tp.items);
    const body = header(el, '🔤 Harfi Bul', rounds.length);
    const topicLetters = [...new Set(tp.items.map(x => x.letter))];
    let r = 0, mistakes = 0;
    function round() {
      const target = rounds[r];
      const extra = shuffle('ABCD'.split('').filter(l => !topicLetters.includes(l)))[0];
      const opts = shuffle([...topicLetters, extra]);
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
      const m = add('bot', `<span class="who">🦉</span><span class="txt"><span class="q-pic">${Pics.html(q.pic)}</span>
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

  return { learn, listen, read, memory, letter, talk };
})();
