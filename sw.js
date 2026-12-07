// Çevrimdışı çalışma: dosyalar önbellekte. Değişiklikten sonra VERSION'ı artır.
const VERSION = 'pitir-v2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css?v=2',
  'js/data.js?v=2', 'js/store.js?v=2', 'js/pics.js?v=2', 'js/speech.js?v=2',
  'js/games.js?v=2', 'js/parent.js?v=2', 'js/app.js?v=2',
  'icons/icon-192.png', 'icons/icon-512.png',
  'img/bathroom.webp', 'img/be_quiet.webp', 'img/boy.webp', 'img/canteen.webp', 'img/classroom.webp', 'img/close_door.webp', 'img/colour_it.webp', 'img/come_board.webp', 'img/draw_cat.webp', 'img/excuse_me.webp', 'img/friend.webp', 'img/garden.webp', 'img/girl.webp', 'img/good_morning.webp', 'img/headmaster.webp', 'img/headmistress.webp', 'img/hello.webp', 'img/how_are_you.webp', 'img/hurry_up.webp', 'img/im_fine.webp', 'img/library.webp', 'img/listen.webp', 'img/look_at_me.webp', 'img/look_board.webp', 'img/lunch_hall.webp', 'img/my_name_is.webp', 'img/nice_to_meet.webp', 'img/open_books.webp', 'img/pass_pencil.webp', 'img/playground.webp', 'img/point_window.webp', 'img/pupil.webp', 'img/raise_hand.webp', 'img/repeat.webp', 'img/school.webp', 'img/sit_down.webp', 'img/sports_hall.webp', 'img/stand_up.webp', 'img/teacher.webp', 'img/teachers_room.webp', 'img/whats_your_name.webp',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // sözlük kayıtları vb. ağdan
  // Önce ağ (güncel kalsın), olmazsa önbellek
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
