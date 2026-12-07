// Emoji'si olmayan şeyler için basit SVG çizimler (viewBox 0 0 100 100) ve resim çizici.
const Pics = (() => {
  const S = 'stroke="#37474f" stroke-width="3" stroke-linejoin="round"';
  const SVG = {
    classroom: `<rect x="14" y="10" width="72" height="34" rx="3" fill="#2e7d32" stroke="#6d4c41" stroke-width="5"/>
      <text x="50" y="34" font-size="16" text-anchor="middle" fill="#fff" font-family="Comic Sans MS,sans-serif">ABC</text>
      <rect x="10" y="60" width="34" height="8" rx="2" fill="#ffb74d" ${S}/><path d="M16 68v20M38 68v20" ${S}/>
      <rect x="56" y="60" width="34" height="8" rx="2" fill="#ffb74d" ${S}/><path d="M62 68v20M84 68v20" ${S}/>`,
    rubber: `<g transform="rotate(-18 50 50)"><rect x="14" y="34" width="72" height="32" rx="7" fill="#64b5f6" ${S}/>
      <path d="M14 41a7 7 0 0 1 7-7h29v32H21a7 7 0 0 1-7-7z" fill="#f48fb1" ${S}/></g>`,
    sharpener: `<rect x="18" y="28" width="64" height="48" rx="9" fill="#ff8a65" ${S}/>
      <circle cx="42" cy="52" r="12" fill="#455a64" ${S}/><circle cx="42" cy="52" r="4" fill="#90a4ae"/>
      <rect x="62" y="36" width="10" height="32" rx="2" fill="#cfd8dc" ${S}/>`,
    glue: `<path d="M40 36 45 20h10l5 16z" fill="#ff7043" ${S}/><rect x="47" y="10" width="6" height="10" rx="2" fill="#ff7043" ${S}/>
      <rect x="30" y="36" width="40" height="52" rx="9" fill="#fff" ${S}/><rect x="31.5" y="52" width="37" height="18" fill="#ffca28"/>
      <text x="50" y="66" font-size="11" text-anchor="middle" fill="#5d4037" font-family="Comic Sans MS,sans-serif" font-weight="bold">GLUE</text>`,
    chalk: `<rect x="8" y="12" width="84" height="76" rx="6" fill="#2e7d32" stroke="#6d4c41" stroke-width="5"/>
      <g transform="rotate(-25 50 50)"><rect x="22" y="36" width="56" height="13" rx="6" fill="#fafafa" ${S}/></g>
      <g transform="rotate(15 50 50)"><rect x="26" y="58" width="48" height="12" rx="6" fill="#fff59d" ${S}/></g>`,
    board: `<rect x="6" y="16" width="88" height="58" rx="4" fill="#2e7d32" stroke="#6d4c41" stroke-width="6"/>
      <text x="50" y="52" font-size="22" text-anchor="middle" fill="#fff" font-family="Comic Sans MS,sans-serif">ABC</text>
      <rect x="18" y="77" width="64" height="6" rx="2" fill="#8d6e63" ${S}/>`,
    smartBoard: `<rect x="6" y="14" width="88" height="56" rx="5" fill="#263238" ${S}/>
      <rect x="12" y="20" width="76" height="44" rx="2" fill="#4fc3f7"/>
      <circle cx="32" cy="42" r="10" fill="#ffeb3b"/><path d="M52 50l10-16 10 16z" fill="#66bb6a"/>
      <path d="M50 70v14M36 88h28" ${S}/>`,
    desk: `<rect x="10" y="34" width="80" height="12" rx="3" fill="#ffb74d" ${S}/>
      <rect x="16" y="46" width="68" height="14" fill="#90a4ae" ${S}/>
      <path d="M20 60v28M80 60v28M14 88h12M74 88h12" ${S} fill="none"/>`,
    table: `<rect x="8" y="34" width="84" height="12" rx="4" fill="#a1887f" ${S}/>
      <path d="M18 46v40M82 46v40M30 46v30M70 46v30" ${S} fill="none"/>`,
    bookcase: `<rect x="18" y="8" width="64" height="84" rx="3" fill="#8d6e63" ${S}/>
      <rect x="24" y="14" width="52" height="22" fill="#5d4037"/><rect x="24" y="42" width="52" height="22" fill="#5d4037"/><rect x="24" y="70" width="52" height="16" fill="#5d4037"/>
      <rect x="27" y="17" width="8" height="19" fill="#e53935"/><rect x="36" y="20" width="7" height="16" fill="#1e88e5"/><rect x="44" y="17" width="9" height="19" fill="#fdd835"/><rect x="55" y="21" width="7" height="15" fill="#43a047"/>
      <rect x="28" y="45" width="9" height="19" fill="#8e24aa"/><rect x="39" y="48" width="7" height="16" fill="#fb8c00"/><rect x="48" y="45" width="8" height="19" fill="#26c6da"/>
      <rect x="28" y="73" width="10" height="13" fill="#f06292"/><rect x="40" y="75" width="8" height="11" fill="#7cb342"/>`,
    pencilCase: `<rect x="10" y="34" width="80" height="40" rx="18" fill="#26a69a" ${S}/>
      <path d="M22 40h56" stroke="#37474f" stroke-width="3" stroke-dasharray="4 3"/>
      <circle cx="82" cy="40" r="5" fill="#ffd54f" ${S}/>`,
    colouredPencils: [['#e53935', -24], ['#fdd835', -8], ['#1e88e5', 8], ['#43a047', 24]].map(([c, r]) =>
      `<g transform="rotate(${r} 50 90)"><rect x="44" y="26" width="12" height="58" fill="${c}" ${S}/>
       <path d="M44 26l6-16 6 16z" fill="#ffe0b2" ${S}/><path d="M48 15l2-5 2 5z" fill="${c}"/></g>`).join(''),
  };

  const DAY_COLORS = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#7e57c2', '#ec407a'];
  const DAY_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const COUNT_OBJ = ['apple', 'duck', 'ball', 'cat', 'car', 'frog', 'bear', 'book', 'cap', 'crayon'];
  const DAY_EN = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const DAY_FULL = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

  function svg(name) {
    return `<svg viewBox="0 0 100 100" class="pic-svg" aria-hidden="true">${SVG[name] || ''}</svg>`;
  }

  // Bir resim tanımını HTML'e çevirir
  function html(pic, pic2) {
    if (!pic) return '';
    let out;
    if (pic.startsWith('img:')) out = `<img class="pic-img" src="img/${pic.slice(4)}.webp" alt="" draggable="false">`;
    else if (pic.startsWith('svg:')) out = svg(pic.slice(4));
    else if (pic.startsWith('color:')) {
      const c = pic.slice(6);
      out = `<svg viewBox="0 0 100 100" class="pic-svg" aria-hidden="true">
        <path d="M50 8c22 0 40 14 40 36 0 14-10 18-18 18-7 0-10 5-6 11 5 8-2 19-16 19C28 92 10 74 10 50 10 26 28 8 50 8z" fill="${c}" stroke="#37474f" stroke-width="3"/>
        <circle cx="34" cy="34" r="6" fill="#fff" opacity=".35"/></svg>`;
    } else if (pic.startsWith('num:')) {
      const n = pic.slice(4);
      out = `<span class="pic-num" style="--h:${(n * 37) % 360}">${n}</span>`;
    } else if (pic.startsWith('count:')) {
      // Sayı + o kadar resimli nesne (10'dan büyükse iki onluk çerçeve: 5'li sıralar)
      const n = +pic.slice(6), obj = COUNT_OBJ[(n - 1) % COUNT_OBJ.length];
      const one = `<img src="img/${obj}.webp" alt="" draggable="false">`;
      out = `<span class="pic-count${n > 10 ? ' tens' : ''}"><span class="pic-num" style="--h:${(n * 37) % 360}">${n}</span>
        <span class="cnt-grid">${n > 10 ? `<span class="ten">${one.repeat(10)}</span><span class="ten">${one.repeat(n - 10)}</span>` : one.repeat(n)}</span></span>`;
    } else if (pic.startsWith('day:')) {
      // Günün resmi (Can'ın o günkü etkinliği) + altta gün adı ve hafta şeridi
      const d = +pic.slice(4) - 1;
      out = `<span class="pic-dayimg"><img src="img/day_${DAY_EN[d]}.webp" alt="" draggable="false"><span class="pic-week"><span class="wd-name" style="--dc:${DAY_COLORS[d]}">${DAY_FULL[d]}</span>
        <span class="wd-strip">${DAY_TR.map((t, i) => `<i class="${i === d ? 'on' : ''}" style="--dc:${DAY_COLORS[i]}"></i>`).join('')}</span></span></span>`;
    } else if (pic.startsWith('letter:')) {
      out = `<span class="pic-letter">${pic.slice(7)}</span>`;
    } else {
      // Birden çok emoji yan yana ise küçült ki kutuya sığsın
      const n = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(pic)].length : Math.ceil([...pic].length / 2);
      out = `<span class="pic-emoji ${n >= 3 ? 'multi3' : n === 2 ? 'multi' : ''}">${pic}</span>`;
    }
    if (pic2) out = `<span class="pic-pair">${out}${html(pic2)}</span>`;
    return out;
  }

  return { html, svg };
})();
