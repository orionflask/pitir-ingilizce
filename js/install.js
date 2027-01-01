// "Telefona yükle" düğmesi: yalnız tarayıcıdan girenlere görünür, yüklü uygulamada görünmez.
// Android/Chrome: tarayıcının kendi yükleme penceresi (beforeinstallprompt). iPhone ve ötekiler: adım adım anlatım.
const Install = (() => {
  let prompt = null, slot = null;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const inApp = /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|; wv\)/.test(ua); // başka uygulamanın içindeki tarayıcı yükleyemez
  const phone = ios || android;

  const running = () => ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
  const needed = () => !window.OLLIE_APP && location.protocol.startsWith('http') && !running() && !Store.get('installed', false);

  function draw() {
    if (!slot || !slot.isConnected) return;
    slot.innerHTML = needed() ? `<button class="install-btn"><img src="icons/ollie-192.png" alt=""><span><b>📲 ${phone ? 'Telefona yükle' : 'Uygulamayı yükle'}</b><small>Ana ekrandan tek dokunuşla aç.</small></span></button>` : '';
    const b = slot.querySelector('button');
    if (b) b.onclick = start;
  }
  function mount(el) { slot = el; draw(); }

  async function start() {
    if (!prompt) return guide();
    const p = prompt;
    prompt = null; // aynı pencere yalnız bir kez açılabilir
    try {
      p.prompt();
      await p.userChoice;
    } catch (e) { guide(); }
  }

  const SHARE = '<svg class="share-ico" viewBox="0 0 24 24" aria-label="Paylaş simgesi"><path d="M12 3v12M8 6.5 12 2.5l4 4M7 10H5v11h14V10h-2" fill="none" stroke="#1e88e5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function steps() {
    const url = App.esc(location.origin + location.pathname);
    if (inApp) return { list: [`Sağ üstteki <b>⋯</b> ya da <b>⋮</b> menüsüne dokun.`, `<b>${ios ? 'Safari’de aç' : 'Chrome’da aç'}</b> (ya da “Tarayıcıda aç”) seçeneğini seç.`, `Açılan sayfada yine <b>Telefona yükle</b> düğmesine dokun.`],
      note: 'Şu an başka bir uygulamanın içindesin; yükleme yalnız tarayıcıda yapılabiliyor.' };
    if (ios) return { list: [`Tarayıcının <b>Paylaş</b> simgesine dokun: ${SHARE} <small>Göremezsen önce <b>⋯</b> menüsünü aç.</small>`, 'Listeyi kaydır, <b>Ana Ekrana Ekle</b>’ye dokun.', 'Sağ üstte <b>Ekle</b>’ye dokun. Ollie ana ekranda! 🦉'],
      note: Store.totalStars() > 0 ? 'iPhone ve iPad’de yüklenen uygulama yıldızları sıfırdan başlatır; buradaki yıldızlar tarayıcıda kalır.' : '' };
    if (android) return { list: ['Tarayıcının menüsünü aç: <b>⋮</b> ya da <b>☰</b>', '<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>’ye dokun.', '<b>Yükle</b>’ye dokun. Ollie ana ekranda! 🦉'],
      note: 'Menüde “Uygulamayı aç” yazıyorsa Ollie zaten yüklü demektir.' };
    return { list: [`<b>Telefona yüklemek için:</b> telefonun tarayıcısında bu adresi aç: <span class="install-url">${url}</span>`, '<b>Bilgisayara yüklemek için:</b> Chrome ya da Edge’de adres çubuğunun sağındaki yükleme simgesine tıkla.'], note: '' };
  }
  function guide() {
    const s = steps(), d = document.createElement('dialog');
    d.className = 'install-guide';
    d.setAttribute('aria-labelledby', 'installTitle');
    d.innerHTML = `<h2 id="installTitle"><img src="icons/ollie-192.png" alt=""> Ollie’yi yükle</h2>
      <ol>${s.list.map(x => `<li><span>${x}</span></li>`).join('')}</ol>
      ${s.note ? `<p class="note">${s.note}</p>` : ''}
      <button class="btn primary">Tamam</button>`;
    const close = () => d.close();
    d.querySelector('.btn').onclick = close;
    d.onclick = e => { if (e.target === d) close(); };
    d.onclose = () => { window.removeEventListener('popstate', close); d.remove(); };
    window.addEventListener('popstate', close);
    document.body.appendChild(d);
    d.showModal();
  }

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    prompt = e;
    Store.set('installed', false); // tarayıcı yükleme öneriyorsa yüklü değil (ör. sonradan kaldırılmış)
    draw();
  });
  window.addEventListener('appinstalled', () => {
    prompt = null;
    Store.set('installed', true);
    draw();
    App.toast('Yüklendi! Ollie artık ana ekranda. 🦉', 4000);
  });

  return { mount };
})();
