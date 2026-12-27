// Arkadaşlar: Firebase (anonim giriş + Firestore). Çocuk tam adıyla katılır, arkadaşını tam adıyla arar;
// arkadaşlar birbirinin yıldızını ve çıkartmalarını görür. SDK yalnız gerektiğinde yüklenir.
// Veri: profiles/{uid} {name, key, stars, stickers, theme, updated}
//       requests/{from_to} {from, to, fromName, toName, at}
//       friendships/{a_b} {members:[from,to], from, to}
const Friends = (() => {
  const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const KEY = 'cocuk.online'; // {name} — katıldıysa
  let ready = null, db = null, uid = null;

  const joined = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  // Arama anahtarı: küçük harf, ı/i farkı yok (SMITH ↔ smith, YILMAZ ↔ Yilmaz)
  const nameKey = s => String(s).trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr').replace(/ı/g, 'i');
  const cleanName = s => String(s).trim().replace(/\s+/g, ' ').slice(0, 40);
  const stickerCount = () => Math.min(STICKERS.length, Math.floor(Store.totalStars() / STARS_PER_STICKER));
  const pairId = (a, b) => a < b ? a + '_' + b : b + '_' + a;

  function loadScript(src) {
    return new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = () => fail(new Error('script'));
      document.head.appendChild(s);
    });
  }

  // SDK'yı yükle, anonim giriş yap
  function connect() {
    if (ready) return ready;
    ready = (async () => {
      if (!window.firebase) {
        await loadScript(SDK + 'firebase-app-compat.js');
        await Promise.all([loadScript(SDK + 'firebase-auth-compat.js'), loadScript(SDK + 'firebase-firestore-compat.js')]);
      }
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      const auth = firebase.auth();
      const user = auth.currentUser || await new Promise(r => { const u = auth.onAuthStateChanged(x => { u(); r(x); }); });
      uid = (user || (await auth.signInAnonymously()).user).uid;
      db = firebase.firestore();
      return uid;
    })();
    ready.catch(() => { ready = null; });
    return ready;
  }

  function currentTheme() {
    const open = THEMES.filter(t => !Store.themeLock(t));
    return open.length ? open[open.length - 1].no : 1;
  }

  // Kendi profilini güncelle (oyun sonunda çağrılır)
  let syncTimer = null;
  function sync() {
    const me = joined();
    if (!me) return Promise.resolve();
    clearTimeout(syncTimer);
    return new Promise(res => {
      syncTimer = setTimeout(async () => {
        try {
          await connect();
          await db.collection('profiles').doc(uid).set({
            name: me.name, key: nameKey(me.name), stars: Store.totalStars(), stickers: stickerCount(),
            theme: currentTheme(), updated: firebase.firestore.FieldValue.serverTimestamp(),
          });
        } catch (e) { /* çevrimdışı: sonra */ }
        res();
      }, 300);
    });
  }

  const esc = s => App.esc(s);
  const stickerRow = n => STICKERS.slice(0, n).map(([e]) => e).join('');

  // ---------- Ekran ----------
  async function render(el) {
    el.innerHTML = `<h1 class="page-title" style="--c:#26a69a"><span>👫</span> Arkadaşlarım <small>My friends</small></h1><div id="fr"></div>`;
    const box = el.querySelector('#fr');
    const me = joined();
    if (!me) return joinForm(box);
    box.innerHTML = '<p class="hint">Bağlanıyor… ⏳</p>';
    try { await connect(); await sync(); } catch (e) { return offline(box); }
    if (!box.isConnected) return;
    await draw(box, me);
  }

  function offline(box) {
    box.innerHTML = `<p class="hint">🌐 Arkadaşlar için internet gerekli.</p><div class="result-btns"><button class="btn" id="retry">🔁 Tekrar dene</button></div>`;
    box.querySelector('#retry').onclick = () => App.render();
  }

  function joinForm(box) {
    const guess = Store.settings().name || '';
    box.innerHTML = `
      <section class="fr-join">
        <div class="mascot">${Ollie.html()}</div>
        <p>Arkadaşlarınla yıldızlarını ve çıkartmalarını paylaş!<br>Arkadaşın seni <b>adın ve soyadınla</b> bulacak.</p>
        <form id="joinF" class="name-form">
          <input id="joinIn" maxlength="40" placeholder="Adın ve soyadın" autocomplete="off" value="${esc(guess)}">
          <button class="btn primary small">Katıl</button>
        </form>
      </section>`;
    box.querySelector('#joinF').onsubmit = async e => {
      e.preventDefault();
      const v = cleanName(box.querySelector('#joinIn').value);
      if (v.split(' ').length < 2) return App.toast('Adını ve soyadını yaz (ör. Tom Smith).');
      localStorage.setItem(KEY, JSON.stringify({ name: v }));
      App.render();
    };
  }

  async function draw(box, me) {
    let incoming, outgoing, friends;
    try {
      const [inS, outS, frS] = await Promise.all([
        db.collection('requests').where('to', '==', uid).get(),
        db.collection('requests').where('from', '==', uid).get(),
        db.collection('friendships').where('members', 'array-contains', uid).get(),
      ]);
      incoming = inS.docs.map(d => d.data());
      outgoing = outS.docs.map(d => d.data());
      const ids = [...new Set(frS.docs.map(d => d.data().members.find(m => m !== uid)))];
      friends = (await Promise.all(ids.map(id => db.collection('profiles').doc(id).get())))
        .filter(d => d.exists).map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => b.stars - a.stars);
    } catch (e) { return offline(box); }
    if (!box.isConnected) return;
    const n = stickerCount();
    box.innerHTML = `
      <div class="fr-me">
        <span class="fr-ava">${Ollie.html('still')}</span>
        <span class="fr-txt"><b>${esc(me.name)}</b><i>⭐ ${Store.totalStars()} · 📒 ${n}</i></span>
      </div>
      ${incoming.length ? `<h2 class="fr-h">📨 Arkadaşlık istekleri</h2>
        ${incoming.map(r => `<div class="fr-row req">
          <span class="fr-txt"><b>${esc(r.fromName)}</b><i>seninle arkadaş olmak istiyor</i></span>
          <button class="btn primary small" data-acc="${esc(r.from)}">✅ Kabul</button>
          <button class="btn small" data-dec="${esc(r.from)}">✖</button>
        </div>`).join('')}` : ''}
      <h2 class="fr-h">🔍 Arkadaş bul</h2>
      <form id="findF" class="name-form">
        <input id="findIn" maxlength="40" placeholder="Arkadaşının adı ve soyadı" autocomplete="off">
        <button class="btn small">Ara</button>
      </form>
      <div id="found"></div>
      ${outgoing.length ? `<p class="hint fr-wait">⏳ Bekleyen: ${outgoing.map(r => `<b>${esc(r.toName)}</b>`).join(', ')}</p>` : ''}
      <h2 class="fr-h">👫 Arkadaşlarım ${friends.length ? `<small>${friends.length}</small>` : ''}</h2>
      ${friends.length ? `<div class="fr-list">${friends.map(f => `
        <button class="fr-card" data-id="${esc(f.id)}">
          <span class="fr-top"><b>${esc(f.name)}</b><span>⭐ ${f.stars} · 📒 ${f.stickers}</span></span>
          <span class="fr-stk">${f.stickers ? stickerRow(f.stickers) : '<i>Henüz çıkartma yok</i>'}</span>
        </button>`).join('')}</div>`
        : '<p class="hint">Henüz arkadaşın yok. Yukarıdan arkadaşını adıyla ara!</p>'}`;

    box.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => accept(b.dataset.acc));
    box.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => decline(b.dataset.dec));
    box.querySelectorAll('.fr-card').forEach(b => b.onclick = () => {
      const f = friends.find(x => x.id === b.dataset.id);
      Speech.say(`${f.name.split(' ')[0]} has got ${f.stars} stars!`);
    });
    box.querySelector('#findF').onsubmit = e => {
      e.preventDefault();
      search(box.querySelector('#findIn').value, box.querySelector('#found'), me, incoming, outgoing, friends);
    };
  }

  async function search(q, out, me, incoming, outgoing, friends) {
    const key = nameKey(q);
    if (key.split(' ').length < 2) return App.toast('Arkadaşının adını ve soyadını yaz.');
    out.innerHTML = '<p class="hint">Aranıyor… ⏳</p>';
    let found;
    try {
      const s = await db.collection('profiles').where('key', '==', key).limit(10).get();
      found = s.docs.filter(d => d.id !== uid).map(d => ({ id: d.id, ...d.data() }));
    } catch (e) { out.innerHTML = '<p class="hint">🌐 İnternet gerekli.</p>'; return; }
    if (!found.length) { out.innerHTML = `<p class="hint">"${esc(cleanName(q))}" bulunamadı. Adı ve soyadı doğru mu?</p>`; return; }
    out.innerHTML = found.map(p => {
      const isFriend = friends.some(f => f.id === p.id);
      const sent = outgoing.some(r => r.to === p.id);
      const got = incoming.some(r => r.from === p.id);
      const btn = isFriend ? '<span class="fr-tag">👫 Arkadaşın</span>'
        : sent ? '<span class="fr-tag">⏳ İstek gönderildi</span>'
        : got ? `<button class="btn primary small" data-acc="${esc(p.id)}">✅ Kabul</button>`
        : `<button class="btn primary small" data-add="${esc(p.id)}">➕ Arkadaş ol</button>`;
      return `<div class="fr-row"><span class="fr-txt"><b>${esc(p.name)}</b><i>⭐ ${p.stars} · Tema ${p.theme || 1}</i></span>${btn}</div>`;
    }).join('');
    out.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => accept(b.dataset.acc));
    out.querySelectorAll('[data-add]').forEach(b => b.onclick = async () => {
      const p = found.find(x => x.id === b.dataset.add);
      b.disabled = true;
      try {
        await db.collection('requests').doc(uid + '_' + p.id).set({
          from: uid, to: p.id, fromName: me.name, toName: p.name, at: firebase.firestore.FieldValue.serverTimestamp(),
        });
        Sfx.play('ok');
        App.toast(`İstek gönderildi! ${p.name} kabul edince arkadaş olacaksınız.`);
        App.render();
      } catch (e) { b.disabled = false; App.toast('Gönderilemedi. İnterneti kontrol et.'); }
    });
  }

  async function accept(from) {
    try {
      await db.collection('friendships').doc(pairId(from, uid)).set({ members: [from, uid], from, to: uid });
      await db.collection('requests').doc(from + '_' + uid).delete();
      // Karşılıklı istek varsa onu da temizle
      await db.collection('requests').doc(uid + '_' + from).delete().catch(() => {});
      Sfx.play('sticker'); App.confetti();
      App.toast('Yeni arkadaşın var! 🎉');
      App.render();
    } catch (e) { App.toast('Olmadı. İnterneti kontrol et.'); }
  }

  async function decline(from) {
    try { await db.collection('requests').doc(from + '_' + uid).delete(); App.render(); }
    catch (e) { App.toast('Olmadı. İnterneti kontrol et.'); }
  }

  // ---------- Ebeveyn ekranı: ad değiştirme, arkadaş silme ----------
  async function parentPanel(box) {
    const me = joined();
    if (!me) {
      box.innerHTML = '<p class="note">Çocuk henüz "Arkadaşlarım" bölümüne katılmadı.</p>';
      return;
    }
    box.innerHTML = `
      <form id="frName" class="row">Arkadaşlarının gördüğü ad
        <span><input id="frNameIn" value="${esc(me.name)}" maxlength="40" autocomplete="off"> <button class="btn small">Kaydet</button></span>
      </form>
      <div id="frList"><p class="note">Arkadaşlar yükleniyor… ⏳</p></div>`;
    box.querySelector('#frName').onsubmit = async e => {
      e.preventDefault();
      const v = cleanName(box.querySelector('#frNameIn').value);
      if (v.split(' ').length < 2) return App.toast('Ad ve soyad yazın.');
      localStorage.setItem(KEY, JSON.stringify({ ...me, name: v }));
      me.name = v;
      await sync();
      App.toast(ready ? 'Ad değiştirildi' : 'Kaydedildi; internet gelince güncellenecek');
    };
    const list = box.querySelector('#frList');
    let friends;
    try {
      await connect();
      const fr = await db.collection('friendships').where('members', 'array-contains', uid).get();
      friends = await Promise.all(fr.docs.map(async d => {
        const other = d.data().members.find(m => m !== uid);
        const p = await db.collection('profiles').doc(other).get().catch(() => null);
        return { ref: d.ref, name: p && p.exists ? p.data().name : '(silinmiş hesap)' };
      }));
    } catch (e) { list.innerHTML = '<p class="note">Arkadaş listesi için internet gerekli.</p>'; return; }
    if (!list.isConnected) return;
    if (!friends.length) { list.innerHTML = '<p class="note">Henüz arkadaşı yok.</p>'; return; }
    list.innerHTML = `<div class="fr-plist">${friends.map((f, i) => `
      <div class="row"><span>👫 ${esc(f.name)}</span><button class="btn danger small" data-del="${i}">Arkadaşlıktan çıkar</button></div>`).join('')}</div>
      <p class="note">Çıkarılan arkadaş, çocuğunuzun yıldızlarını artık göremez; isterse yeniden istek gönderebilir.</p>`;
    list.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const f = friends[+b.dataset.del];
      if (!confirm(`${f.name} arkadaş listesinden çıkarılsın mı?`)) return;
      b.disabled = true;
      try {
        await f.ref.delete(); b.closest('.row').remove(); App.toast('Arkadaşlıktan çıkarıldı');
        if (!list.querySelector('[data-del]')) list.innerHTML = '<p class="note">Henüz arkadaşı yok.</p>';
      }
      catch (e) { b.disabled = false; App.toast('Olmadı. İnterneti kontrol edin.'); }
    });
  }

  return { render, sync, joined, parentPanel };
})();
