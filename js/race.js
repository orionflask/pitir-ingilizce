// Araba Yarışı: çocuğun o ana kadar öğrendiği bütün konulardan iki şıklı sorular. Süre bitmeden hepsini geçen araba finişe varır.
const Race = (() => {
  const ROUNDS = 10, SEC_PER_Q = 4, MIN_POOL = 6;
  const GAP = 320;      // iki soru arasındaki yol (px)
  const SLIP_MS = 1200; // yanlışta araba kayar, bu kadar beklenir

  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sayOf = it => it.say || it.en;

  // ---- Soru seçimi ----
  // İki şıkta tek doğru olmalı: resmi öbür kelimeye de uyabilecek çiftler yan yana gelmez
  const CLASH = [
    ['boy', 'pupil'], ['girl', 'pupil'], ['kid', 'pupil'], ['kid', 'boy'], ['garden', 'school'], ['canteen', 'lunch hall'],
    ['pencil', 'coloured pencil'], ['board', 'Smart Board'], ['book', 'bookcase'], ['book', 'notebook'], ['coat', 'jacket'], ['hat', 'cap'], ['ant', 'insect'],
    ['Look at the board!', 'Come to the board!'], ['This is my family.', 'I love my family.'],
    ['He is handsome.', "He's got short hair."], ['He is handsome.', "He's got blue eyes."], ['He is handsome.', 'He is tall.'], ['He is handsome.', "He's got glasses."],
    ["He's got short hair.", 'He is tall.'], ["He's got short hair.", 'He is short.'], ["He's got short hair.", "He's got blue eyes."], ["He's got short hair.", "He's got glasses."],
    ['She is beautiful.', "She's got long hair."], ['She is beautiful.', "She's got green eyes."], ["She's got long hair.", "She's got green eyes."],
    ['dollhouse', 'sofa'], ['dollhouse', 'bed'], ['dollhouse', 'table'], ['dollhouse', 'chair'], ['dollhouse', 'coffee table'], ['doorbell', 'door'],
    ['coffee table', 'table'], ['coffee table', 'desk'], ['table', 'desk'], ['coffee table', 'book'], ['coffee table', 'notebook'], ['sofa', 'chair'],
    ['question', 'desk'], ['question', 'chair'], ['question', 'pencil'], ['question', 'table'], ['uniform', 'shirt'], ['uniform', 'T-shirt'], ['uniform', 'trousers'],
    ['van', 'car'], ['bird', 'duck'], ['bird', 'owl'], ['teacher', 'board'], ['teacher', 'chalk'], ['umbrella', "It's raining."],
  ];
  // Resminde başka kelimeler de görünenler yanlış şık olmaz
  const NOT_WRONG = ['family', 'This is my family.', 'I love my family.', 'friend', "They're my friends.", 'body', 'head', 'face'];
  // Yalnız kendi konusundan yanlış şık alanlar (kırmızı ↔ elma gibi karışmasın)
  const SOLO = ['colours', 'num1', 'num2', 'home', 'where'];
  // Tek nesneli resimler: başka konuların sorularına da yanlış şık olabilir
  const THINGS = ['objects', 'furniture', 'clothes', 'abc1', 'abc2', 'abc3', 'abc4', 'homethings', 'pets', 'abc5'];
  const NOT_THING = ['boy', 'kid', 'mum', 'pupil', 'doctor', 'listen', 'hair', 'head', 'nose', 'four', 'five', 'nine',
    'paw', 'claw', 'tail', 'beak', 'whiskers', 'question', 'quiet', 'teacher', 'red'];

  const learned = () => Object.keys(TOPICS).filter(id => Store.stars(id + ':learn') > 0);
  function pool() {
    const out = [], seen = new Set();
    learned().forEach(tid => TOPICS[tid].items.forEach(it => {
      if (seen.has(it.en)) return;
      seen.add(it.en);
      out.push(Object.assign({}, it, { tid, thing: THINGS.includes(tid) && !NOT_THING.includes(it.en) }));
    }));
    return out;
  }
  const clash = (a, b) => a.pic === b.pic || (a.not || []).includes(b.en) || (b.not || []).includes(a.en) ||
    CLASH.some(([x, y]) => (x === a.en && y === b.en) || (y === a.en && x === b.en));
  function wrongFor(t, all) {
    const ok = all.filter(x => x.en !== t.en && !clash(t, x) && !NOT_WRONG.includes(x.en));
    const same = ok.filter(x => x.tid === t.tid), other = SOLO.includes(t.tid) ? [] : ok.filter(x => x.tid !== t.tid && x.thing);
    const from = same.length && (!other.length || Math.random() < 0.5) ? same : other;
    return from.length ? from[Math.floor(Math.random() * from.length)] : null;
  }
  // Önce hiç sorulmamışlar gelir; hepsi sorulunca tur baştan başlar
  function pick(all, n) {
    let seen = Store.get('race', { seen: [] }).seen;
    const can = shuffle(all).filter(t => wrongFor(t, all));
    let fresh = can.filter(t => !seen.includes(t.en));
    if (!fresh.length) { Store.set('race', { seen: [] }); fresh = can; }
    return shuffle([...fresh, ...can.filter(t => !fresh.includes(t))].slice(0, n))
      .map(t => ({ t, opts: shuffle([t, wrongFor(t, all)]) }));
  }
  function remember(en) {
    const d = Store.get('race', { seen: [] });
    if (!d.seen.includes(en)) { d.seen.push(en); Store.set('race', d); }
  }

  const ready = () => pool().length >= MIN_POOL;
  // Yıldızlar gelinen temaya göre ayrı tutulur: yeni temaya geçince yeni yarış
  function stage() {
    const ids = learned();
    const th = THEMES.filter(t => t.topics.some(id => ids.includes(id))).pop() || THEMES[0];
    return { key: 'race:' + th.id, no: th.no };
  }

  const CAR = `<svg viewBox="0 0 60 100" aria-hidden="true">
    <g fill="#263238"><rect x="2" y="16" width="12" height="22" rx="4"/><rect x="46" y="16" width="12" height="22" rx="4"/><rect x="1" y="64" width="13" height="25" rx="4"/><rect x="46" y="64" width="13" height="25" rx="4"/></g>
    <path d="M30 2c9 0 13 9 14 22l3 34c1 14 1 26-3 34H16c-4-8-4-20-3-34l3-34C17 11 21 2 30 2z" fill="#e53935" stroke="#7f1d1d" stroke-width="2.5"/>
    <path d="M26 4h8v88h-8z" fill="#fff"/>
    <path d="M19 40c6-5 16-5 22 0l-2 14H21z" fill="#4fc3f7" stroke="#263238" stroke-width="2"/>
    <circle cx="30" cy="66" r="9" fill="#ffca28" stroke="#263238" stroke-width="2"/>
    <rect x="8" y="89" width="44" height="8" rx="3" fill="#b71c1c" stroke="#7f1d1d" stroke-width="2"/>
    <circle cx="22" cy="14" r="3" fill="#fff59d"/><circle cx="38" cy="14" r="3" fill="#fff59d"/></svg>`;

  // done({ win, right, rounds, mistakes, time })
  function play(el, done) {
    const all = pool(), qs = pick(all, Math.min(ROUNDS, all.length)), n = qs.length, total = n * SEC_PER_Q;
    qs.forEach(q => q.opts.forEach(o => { if (o.pic.startsWith('img:')) new Image().src = `img/${o.pic.slice(4)}.webp`; }));
    el.innerHTML = `
      <div class="race">
        <div class="race-world"></div>
        <div class="race-car"><div class="race-spin">${CAR}</div></div>
        <div class="race-hud"><b class="race-time">${total}</b><span class="race-bar"><i></i><em>🏎️</em><u>🏁</u></span></div>
        <div class="race-over">
          <h2>🏁 Araba Yarışı</h2>
          <p>Şimdiye kadar öğrendiklerinden <b>${n} soru</b> gelecek.<br>Süre <b>${total} saniye</b>. Doğru resme dokun, araban ilerlesin!</p>
          <button class="btn primary big-btn">Yarışa başla!</button>
        </div>
      </div>`;
    const box = el.querySelector('.race'), world = box.querySelector('.race-world'), carEl = box.querySelector('.race-car');
    const spin = box.querySelector('.race-spin'), timeEl = box.querySelector('.race-time'), over = box.querySelector('.race-over');
    const W = box.clientWidth, H = box.clientHeight, roadW = Math.round(W * 0.84), amp = W * 0.055, base = 66;
    const len = n * GAP, finishAt = len + 230;
    const roadX = s => amp * Math.sin(s / 210);
    const lanes = []; // geçilen sorularda arabanın girdiği taraf (-1 sol, 1 sağ)
    const carX = s => {
      const i = Math.floor((s - 60) / GAP), u = (s - 60 - i * GAP) / 230;
      return roadX(s) + (lanes[i] && u > 0 && u < 1 ? lanes[i] * roadW * 0.23 * Math.sin(Math.PI * u) : 0);
    };

    // Yol
    let d = '';
    for (let s = -160; s <= finishAt + H + 100; s += 20) d += `${d ? 'L' : 'M'}${(W / 2 + roadX(s)).toFixed(1)} ${-s}`;
    const line = (w, c, dash) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
    const top = finishAt + H + 100;
    world.style.top = H - base + 'px';
    world.innerHTML = `
      <svg class="race-road" style="top:${-top}px" width="${W}" height="${top + 160}" viewBox="0 ${-top} ${W} ${top + 160}">
        ${line(roadW + 16, '#fff')}${line(roadW + 16, '#e53935', '26 26')}${line(roadW, '#546e7a')}${line(5, '#cfd8dc', '26 24')}
      </svg>
      <div class="race-finish" style="top:${-finishAt - 44}px;left:${W / 2 + roadX(finishAt)}px;width:${roadW}px"></div>
      ${qs.map((q, i) => `
        <div class="race-gate" data-i="${i}" style="bottom:${i * GAP + 66}px;left:${W / 2 + roadX(i * GAP + 150)}px;width:${roadW - 14}px">
          <div class="race-q">Hangisi <b>${App.esc(q.t.en)}</b>${/[?!.]$/.test(q.t.en) ? '' : '?'}</div>
          <div class="race-opts">${q.opts.map((o, k) => `<button class="choice race-opt" data-k="${k}">${Pics.html(o.pic, o.pic2)}</button>`).join('')}</div>
        </div>`).join('')}`;
    const gates = [...world.querySelectorAll('.race-gate')];

    let dead = false, running = false, locked = true, cur = 0, right = 0, mistakes = 0, missed = false;
    let left = total, s = 0, goal = 0, last = 0, raf = 0, shownSec = total;
    const timers = [];
    const later = (f, ms) => timers.push(setTimeout(() => { if (!dead) f(); }, ms));

    function draw() {
      world.style.transform = `translate3d(0,${s.toFixed(1)}px,0)`;
      const a = Math.atan2(carX(s + 4) - carX(s - 4), 8) * 57.3;
      carEl.style.transform = `translate3d(${(W / 2 + carX(s) - 29).toFixed(1)}px,0,0) rotate(${a.toFixed(1)}deg)`;
      box.style.backgroundPositionY = (s % 120).toFixed(1) + 'px';
      box.style.setProperty('--p', Math.min(1, s / finishAt));
    }
    function frame(t) {
      if (dead) return;
      const dt = Math.min(0.1, (t - (last || t)) / 1000); last = t; // ekran arkadayken süre akmaz
      s += (goal - s) * Math.min(1, dt * (goal > finishAt ? 1.5 : 4.5)); // son düzlükte bitiş çizgisi görülsün
      if (running) {
        left -= dt;
        const sec = Math.max(0, Math.ceil(left));
        if (sec !== shownSec) {
          shownSec = sec; timeEl.textContent = sec;
          if (sec <= 10) { timeEl.classList.add('low'); if (sec) Sfx.play('tick'); }
        }
        if (left <= 0) end(false);
      }
      draw();
      raf = requestAnimationFrame(frame);
    }
    const speak = () => { if (!dead && running) Speech.say(sayOf(qs[cur].t)); };
    function open() {
      locked = false; missed = false;
      gates.forEach((g, i) => g.classList.toggle('on', i === cur));
      speak();
    }
    function end(win) {
      running = false; locked = true;
      if (win) { goal = finishAt + 190; Sfx.play('win'); }
      else { Sfx.play('bad'); timeEl.textContent = '0'; later(() => Speech.stop(), 0); }
      later(() => done({ win, right, rounds: n, mistakes, time: Math.max(1, Math.round(total - left)) }), win ? 2400 : 900);
    }
    world.addEventListener('click', e => {
      const q = e.target.closest('.race-q'), b = e.target.closest('.race-opt'), g = e.target.closest('.race-gate');
      if (!g || +g.dataset.i !== cur || !running) return;
      if (q) return speak();
      if (!b || locked || b.disabled) return;
      const { t, opts } = qs[cur], o = opts[+b.dataset.k];
      if (o.en === t.en) {
        locked = true; right++;
        b.classList.add('right'); g.classList.add('done');
        Sfx.play('ok');
        Store.markWord(t.en, !missed); remember(t.en);
        lanes[cur] = b.dataset.k === '0' ? -1 : 1;
        cur++;
        if (cur >= n) return end(true);
        goal = cur * GAP;
        later(open, 260);
      } else {
        locked = true;
        if (!missed) mistakes++;
        missed = true;
        b.classList.add('wrong'); b.disabled = true;
        Sfx.play('bad');
        spin.classList.remove('slip'); void spin.offsetWidth; spin.classList.add('slip');
        later(speak, 350);
        later(() => { locked = false; }, SLIP_MS);
      }
    });

    over.querySelector('button').onclick = () => {
      over.innerHTML = '<div class="race-lights"><i></i><i></i><i></i></div>';
      over.classList.add('count');
      const L = over.querySelectorAll('i');
      Speech.say('Ready, steady, go!');
      [0, 1].forEach(k => later(() => { L[k].className = 'red'; Sfx.play('tick'); }, 100 + k * 700));
      later(() => {
        L.forEach(x => { x.className = 'green'; });
        Sfx.play('go');
        later(() => { over.remove(); running = true; open(); }, 450);
      }, 1600);
    };
    draw();
    raf = requestAnimationFrame(frame);
    return () => { dead = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }

  return { play, ready, stage, pool, pick, wrongFor, ROUNDS };
})();
