// Ebeveyn ekranı: ilerleme, zorlanılan kelimeler, ayarlar.
const Parent = (() => {
  function last7() {
    const act = Store.get('activity', {});
    const out = [];
    const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      out.push({ label: days[d.getDay()], plays: (act[k] || {}).plays || 0 });
    }
    return out;
  }

  function render(el) {
    const s = Store.settings();
    const total = Store.totalStars();
    const maxAll = THEMES.reduce((a, t) => a + Store.themeStars(t).max, 0);
    const words = Store.get('words', {});
    const hard = Object.entries(words).filter(([, v]) => v.bad > 0)
      .sort((a, b) => (b[1].bad - b[1].ok / 2) - (a[1].bad - a[1].ok / 2)).slice(0, 12);
    const learned = Object.values(words).filter(v => v.ok >= 2 && v.ok > v.bad).length;
    const week = last7();
    const wmax = Math.max(1, ...week.map(d => d.plays));
    const voices = Speech.voices();

    el.innerHTML = `
      <h1 class="page-title" style="--c:#90a4ae"><span>👨‍👩‍👦</span> Ebeveyn bölümü</h1>

      <section class="panel">
        <h2>Özet</h2>
        <div class="kpis">
          <div><b>${total}</b><span>/ ${maxAll} yıldız</span></div>
          <div><b>${learned}</b><span>iyi bilinen kelime</span></div>
          <div><b>${week.reduce((a, d) => a + d.plays, 0)}</b><span>oyun (son 7 gün)</span></div>
        </div>
        <div class="week">${week.map(d => `<div class="wk"><span class="wk-bar" style="height:${Math.round(100 * d.plays / wmax)}%" title="${d.plays} oyun"></span><small>${d.label}</small><i>${d.plays || ''}</i></div>`).join('')}</div>
      </section>

      <section class="panel">
        <h2>Konulara göre</h2>
        <p class="note">İlk sütun: çocuğun kendi değerlendirmesi ("Nasıl gidiyor?" ekranı) — 😊 çok iyi, 😐 biraz, ☹️ zor.</p>
        ${THEMES.map(t => `
          <h3>Tema ${t.no} · ${t.title} ${window.OLLIE_APP ? '' : `<small>(kitapta ${t.pages})</small>`}</h3>
          <table class="prog">
            ${t.topics.map(id => {
              const tp = TOPICS[id];
              const sv = Store.selfRate(id);
              return `<tr><td>${tp.title}</td><td title="Kendi değerlendirmesi">${sv ? ['', '😊', '😐', '☹️'][sv] : '·'}</td>${tp.games.map(g => `<td title="${GAMES[g].title}">${GAMES[g].icon} ${App.starRow(Store.stars(id + ':' + g), GAMES[g].max)}</td>`).join('')}</tr>`;
            }).join('')}
            <tr><td>Konuşalım</td><td></td><td>💬 ${App.starRow(Store.stars('talk:' + t.id))}</td></tr>
          </table>`).join('')}
      </section>

      <section class="panel">
        <h2>Zorlandığı kelimeler</h2>
        ${hard.length ? `<div class="hard">${hard.map(([en, v]) => `<button class="chip" data-en="${App.esc(en)}">🔊 ${App.esc(en)} <small>✗${v.bad} ✓${v.ok}</small></button>`).join('')}</div>
          <p class="note">✗ ilk denemede yanlış, ✓ ilk denemede doğru sayısı. Birlikte tekrar etmek için dokunun.</p>`
          : '<p class="note">Henüz yok. Oyun oynadıkça burada görünür.</p>'}
      </section>

      <section class="panel">
        <h2>Ayarlar</h2>
        <label class="row">Çocuğun adı <input id="setName" value="${App.esc(s.name)}" maxlength="14"></label>
        <label class="row">Konuşma hızı
          <select id="setRate">
            ${[[0.65, 'Yavaş'], [0.8, 'Normal'], [0.95, 'Hızlı']].map(([v, l]) => `<option value="${v}" ${s.rate == v ? 'selected' : ''}>${l}</option>`).join('')}
          </select></label>
        <label class="row">Türkçe anlamları göster <input type="checkbox" id="setTr" ${s.showTr ? 'checked' : ''}></label>
        <label class="row">Oyun sesleri <input type="checkbox" id="setSfx" ${s.sfx ? 'checked' : ''}></label>
        <label class="row">Aşamalı ilerleme (bir konu/oyun bitmeden sonraki açılmaz) <input type="checkbox" id="setStep" ${s.stepped ? 'checked' : ''}></label>
        <label class="row">Anlatıcı sesi
          <span><select id="setNarr">
            ${Object.entries(Speech.NARRATORS).map(([k, l]) => `<option value="${k}" ${(s.narrator || 'libby') === k ? 'selected' : ''}>${l}</option>`).join('')}
            <option value="device" ${s.narrator === 'device' ? 'selected' : ''}>Cihazın kendi sesi</option>
          </select> <button class="btn small" id="testNarr">Dene</button></span></label>
        ${voices.length ? `<label class="row">Cihaz sesi (kayıtta olmayan cümleler için)
          <select id="setVoice"><option value="">Otomatik (${App.esc((Speech.pick() || {}).name || '')})</option>
            ${voices.map(v => `<option ${s.voice === v.name ? 'selected' : ''}>${App.esc(v.name)}</option>`).join('')}
          </select> <button class="btn small" id="testVoice">Dene</button></label>`
          : window.OLLIE_APP ? `<p class="note">Kaydı olmayan sözler (ör. çocuğun adı) telefonun kendi sesiyle okunur. Ses çıkmazsa telefonun “Metin okuma” ayarlarından İngilizce sesi indirin.</p>`
          : `<p class="note warn">Bu cihazda İngilizce ses yok. Windows'ta: Ayarlar → Saat ve dil → Konuşma → "Ses ekle" → English (United Kingdom). Telefonda Google'ın "Metin okuma" ayarlarından İngilizce sesi indirin. Edge tarayıcısında doğal sesler hazır gelir.</p>`}
      </section>

      ${window.OLLIE_APP ? '' : `<section class="panel">
        <h2>Arkadaşlar (çevrimiçi)</h2>
        <div id="frPanel"></div>
      </section>`}

      <section class="panel">
        <h2>Bilgi</h2>
        <p class="note">Konular 2. sınıf İngilizce dersine uygun seçildi. İngiliz yazımı (colour, rubber) ve İngiliz aksanlı ses kullanılır. İlerleme yalnız bu cihazda saklanır.</p>
        ${window.OLLIE_APP ? `<p class="note"><b>Gizlilik:</b> Uygulama internet kullanmaz ve hiçbir bilgi toplamaz. Çocuğun adı, yıldızları ve ayarlar yalnız bu cihazda durur; uygulama silinince onlar da silinir. Reklam ve satın alma yoktur. Resimler, sesler ve şarkılar yapay zekâ araçlarıyla hazırlanmıştır. Uygulama Millî Eğitim Bakanlığı’nın resmî uygulaması değildir.</p>` : ''}
        <button class="btn danger" id="reset">İlerlemeyi sıfırla</button>
      </section>`;

    const s2 = (k, v) => { Store.setSetting(k, v); App.toast('Kaydedildi'); };
    el.querySelector('#setName').onchange = e => s2('name', e.target.value.trim());
    el.querySelector('#setRate').onchange = e => { s2('rate', +e.target.value); Speech.say('Hello! How are you?'); };
    el.querySelector('#setTr').onchange = e => s2('showTr', e.target.checked);
    el.querySelector('#setSfx').onchange = e => s2('sfx', e.target.checked);
    el.querySelector('#setStep').onchange = e => s2('stepped', e.target.checked);
    el.querySelector('#setNarr').onchange = e => { s2('narrator', e.target.value); Speech.say('Hello! I am Ollie.'); };
    el.querySelector('#testNarr').onclick = e => { e.preventDefault(); Speech.say('Hello! What colour is the pencil? It is red.'); };
    const v = el.querySelector('#setVoice');
    if (v) {
      v.onchange = e => { s2('voice', e.target.value); Speech.stop(); Speech.device('Hello! I am Ollie.'); };
      el.querySelector('#testVoice').onclick = e => { e.preventDefault(); Speech.stop(); Speech.device('Hello! What colour is the pencil? It is red.'); };
    }
    if (!window.OLLIE_APP) Friends.parentPanel(el.querySelector('#frPanel'));
    el.querySelectorAll('.chip').forEach(c => c.onclick = () => Speech.say(c.dataset.en));
    el.querySelector('#reset').onclick = () => {
      if (confirm('Tüm yıldızlar, çıkartmalar ve kelime istatistikleri silinecek. Emin misiniz?')) {
        Store.reset(); App.toast('İlerleme sıfırlandı'); App.render();
      }
    };
  }
  return { render };
})();
