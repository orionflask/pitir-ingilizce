// Ollie: kanatları, gözleri ve gagası ayrı oynayan baykuş (img/pitir.webp çiziminin SVG hâli).
// Ollie.html() emoji gibi yazı boyuna göre büyür (1em). Hareketler CSS'te: .ollie[data-act="…"].
const Ollie = (() => {
  // ad: süre (ms); 0 = kendisi bitmez (loop ile açılıp kapanır)
  const ACTS = { wave: 1800, jump: 1000, flap: 1800, spin: 1100, dance: 3200, clap: 1600, nod: 1100, no: 900, think: 2200, wink: 900, love: 2000, stretch: 1600, sleep: 0 };
  const L = '#4a2a1c', B = '#a5673f', D = '#8a5030', C = '#fde8c8';
  const wing = `<path d="M192 306C150 318 112 350 106 392c-3 22 6 36 14 34 2 16 14 24 24 18 8 16 24 14 30-2 20-14 30-60 18-136z" fill="${B}" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M124 372c8 14 22 14 28 2 8 12 20 10 26-2M134 402c8 10 18 10 24 0" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`;
  const foot = x => [0, 21, 42].map(d => `<ellipse cx="${x + d}" cy="533" rx="12" ry="18" fill="#fb9a3c" stroke="${L}" stroke-width="6"/>`).join('');
  const eye = (x, dx) => `<circle cx="${x}" cy="240" r="36" fill="#fff" stroke="${L}" stroke-width="6"/>
    <g class="o-pupil"><circle cx="${x + dx}" cy="242" r="25" fill="#3b1d14"/><circle cx="${x + dx - 9}" cy="232" r="8.5" fill="#fff"/><circle cx="${x + dx + 9}" cy="253" r="4.5" fill="#fff"/></g>`;
  const lid = (x, side) => `<g class="o-lid ${side}"><circle cx="${x}" cy="240" r="43" fill="${C}"/><path class="o-shut" d="M${x - 32} 242q32 24 64 0"/><path class="o-smile" d="M${x - 32} 254q32 -36 64 0"/></g>`;
  const SVG = `<g class="o-all">
      ${foot(230)}${foot(368)}
      <g class="o-body">
        <path d="M232 130C215 125 203 115 197 108c-9-2-13 8-9 20-8-6-16 0-10 14-4 3-2 16 12 24-20 29-30 69-32 109-18 55-20 125 7 180 25 50 85 73 155 73s130-23 155-73c27-55 25-125 7-180-2-40-12-80-32-109 14-8 16-21 12-24 6-14-2-20-10-14 4-12 0-22-9-20-6 7-18 17-35 22-28-15-58-20-88-20s-60 5-88 20z" fill="${B}" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M320 327c-70 0-120 48-120 113 2 50 40 80 120 82 80-2 118-32 120-82 0-65-50-113-120-113z" fill="${C}"/>
        <path d="M240 374c5 18 29 18 34 0M302 378c5 20 33 20 38 0M368 374c5 18 29 18 34 0M260 416c6 20 34 20 40 2 6 18 34 18 40 0 6 18 34 18 40-2M306 468c5 13 24 13 29 0" fill="none" stroke="#ebc89c" stroke-width="6" stroke-linecap="round"/>
        <g class="o-face">
          <path d="M320 210c-15-30-40-43-65-43-40 0-65 33-65 68 0 40 30 68 68 68 32 0 54-13 62-33 8 20 30 33 62 33 38 0 68-28 68-68 0-35-25-68-65-68-25 0-50 13-65 43z" fill="${C}" stroke="${D}" stroke-width="3"/>
          <g class="o-brows"><path d="M228 192q10-9 20-5M392 187q10-4 20 5" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/></g>
          ${eye(256, 4)}${eye(384, -4)}${lid(256, 'l')}${lid(384, 'r')}
          <ellipse class="o-mouth" cx="320" cy="280" rx="12" ry="15" fill="#d84315" stroke="${L}" stroke-width="5"/>
          <path d="M320 249c-13 0-19 10-16 19 3 10 10 15 16 19 6-4 13-9 16-19 3-9-3-19-16-19z" fill="#fb9a3c" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
        </g>
        <g class="o-wing-l">${wing}</g><g transform="matrix(-1 0 0 1 640 0)"><g class="o-wing-r">${wing}</g></g>
      </g>
    </g>
    <g class="o-fx o-zzz"><text x="440" y="150">z</text><text x="478" y="108">z</text><text x="520" y="60">Z</text></g>
    <g class="o-fx o-notes"><text x="96" y="170">♪</text><text x="500" y="130">♫</text></g>
    <g class="o-fx o-hearts"><text x="110" y="180">♥</text><text x="470" y="110">♥</text><text x="520" y="210">♥</text></g>`;

  let loopAct = '', timer = 0, talkers = 0;
  const all = () => document.querySelectorAll('.ollie:not(.still)');
  const html = (cls = '') => `<svg class="ollie ${cls}" viewBox="80 84 480 480" aria-hidden="true" ${loopAct && !cls.includes('still') ? `data-act="${loopAct}"` : ''}>${SVG}</svg>`;
  function set(name) {
    all().forEach(o => {
      delete o.dataset.act;
      if (name) { void o.getBoundingClientRect(); o.dataset.act = name; }
    });
  }
  // Bir hareketi bir kez yap, sonra (varsa) süren harekete dön
  function act(name) {
    if (!(name in ACTS)) return;
    clearTimeout(timer);
    set(name);
    if (ACTS[name]) timer = setTimeout(() => set(loopAct), ACTS[name]);
  }
  // Süren hareket: şarkı çalarken dans, uzun süre dokunulmayınca uyku
  function loop(name) {
    if (loopAct === name) return;
    loopAct = name;
    clearTimeout(timer);
    set(name);
  }
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  let last = '';
  function surprise() { // dokununca her seferinde başka hareket
    const list = ['wave', 'jump', 'flap', 'spin', 'dance', 'clap', 'wink', 'love'].filter(x => x !== last);
    act(last = rnd(list));
    return last;
  }
  // Konuşurken gaga oynar
  function talk(on) {
    talkers = Math.max(0, talkers + (on ? 1 : -1));
    document.documentElement.classList.toggle('ollie-talks', talkers > 0);
  }
  // Oyun sesleri: doğruda sevinir, yanlışta kafasını sallar
  const onSound = kind => { if (kind === 'ok') act(rnd(['jump', 'clap', 'nod'])); else if (kind === 'bad') act('no'); };

  // Kendi hâlinde: ara sıra kıpırdar; ana sayfada uzun süre dokunulmazsa uyur
  let quiet = 0;
  function tick() {
    if (document.hidden) return;
    quiet++;
    const big = document.querySelector('.mascot .ollie');
    if (!big || talkers || (loopAct && loopAct !== 'sleep')) return;
    if (quiet >= 6) loop('sleep'); // ~30 sn
    else if (quiet % 2 === 0) act(rnd(['think', 'wink', 'stretch', 'nod']));
  }
  function touched(e) {
    quiet = 0;
    if (loopAct === 'sleep') { loop(''); act('stretch'); }
    // Gözleri dokunulan yere baksın
    all().forEach(o => {
      const r = o.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2), d = Math.hypot(x, y) || 1;
      o.style.setProperty('--lx', (9 * x / d).toFixed(1) + 'px');
      o.style.setProperty('--ly', (8 * y / d).toFixed(1) + 'px');
    });
  }
  function init() {
    setInterval(tick, 5000);
    document.addEventListener('pointerdown', touched, true);
    // Sayfa değişince uyku sürmesin
    window.addEventListener('hashchange', () => { quiet = 0; if (loopAct === 'sleep') loop(''); });
    document.querySelectorAll('[data-ollie]').forEach(n => { n.innerHTML = html(); });
  }
  return { html, act, loop, surprise, talk, onSound, init, ACTS };
})();
