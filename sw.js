// Çevrimdışı çalışma: dosyalar önbellekte. Değişiklikten sonra VERSION'ı artır.
const VERSION = 'pitir-v23';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css?v=23',
  'js/data.js?v=23', 'js/store.js?v=23', 'js/pics.js?v=23', 'js/voice-clips.js?v=23', 'js/speech.js?v=23', 'js/games.js?v=23', 'js/songs.js?v=23',
  'js/firebase-config.js?v=23', 'js/friends.js?v=23', 'js/parent.js?v=23', 'js/app.js?v=23',
  'icons/icon-192.png', 'icons/icon-512.png',
  'img/ant.webp', 'img/apple.webp', 'img/bag.webp', 'img/ball.webp', 'img/bathroom.webp', 'img/be_quiet.webp', 'img/bear.webp', 'img/birthday_cake.webp', 'img/board.webp', 'img/body_arm.webp', 'img/body_body.webp', 'img/body_ear.webp', 'img/body_eye.webp', 'img/body_face.webp', 'img/body_hair.webp', 'img/body_hand.webp', 'img/body_head.webp', 'img/body_leg.webp', 'img/body_mouth.webp', 'img/body_nose.webp', 'img/book.webp', 'img/bookcase.webp', 'img/boy.webp', 'img/bread.webp', 'img/canteen.webp', 'img/cap.webp', 'img/car.webp', 'img/cat.webp', 'img/chair.webp', 'img/chalk.webp', 'img/classroom.webp', 'img/clock.webp', 'img/close_door.webp', 'img/coat.webp', 'img/colour_black.webp', 'img/colour_blue.webp', 'img/colour_brown.webp', 'img/colour_green.webp', 'img/colour_it.webp', 'img/colour_orange.webp', 'img/colour_pink.webp', 'img/colour_purple.webp', 'img/colour_red.webp', 'img/colour_white.webp', 'img/colour_yellow.webp', 'img/coloured_pencils.webp', 'img/come_board.webp', 'img/computer.webp', 'img/crayon.webp', 'img/cut/board.webp', 'img/cut/bookcase.webp', 'img/cut/chair.webp', 'img/cut/clock.webp', 'img/cut/coat.webp', 'img/cut/computer.webp', 'img/cut/desk.webp', 'img/cut/door.webp', 'img/cut/dress.webp', 'img/cut/dress_kid.webp', 'img/cut/glasses.webp', 'img/cut/gloves.webp', 'img/cut/gloves_l.webp', 'img/cut/gloves_r.webp', 'img/cut/hat.webp', 'img/cut/jacket.webp', 'img/cut/scarf.webp', 'img/cut/shirt.webp', 'img/cut/shoes.webp', 'img/cut/table.webp', 'img/cut/tshirt.webp', 'img/cut/umbrella.webp', 'img/cut/window.webp', 'img/day_friday.webp', 'img/day_monday.webp', 'img/day_saturday.webp', 'img/day_sunday.webp', 'img/day_thursday.webp', 'img/day_tuesday.webp', 'img/day_wednesday.webp', 'img/desk.webp', 'img/doctor.webp', 'img/door.webp', 'img/draw_cat.webp', 'img/dress.webp', 'img/dress_kid.webp', 'img/duck.webp', 'img/egg.webp', 'img/elephant.webp', 'img/excuse_me.webp', 'img/five_books.webp', 'img/friend.webp', 'img/frog.webp', 'img/garden.webp', 'img/giraffe.webp', 'img/girl.webp', 'img/glasses.webp', 'img/gloves.webp', 'img/glue.webp', 'img/good_morning.webp', 'img/hat.webp', 'img/headmaster.webp', 'img/headmistress.webp', 'img/hello.webp', 'img/how_are_you.webp', 'img/hurry_up.webp', 'img/im_fine.webp', 'img/ink.webp', 'img/insect.webp', 'img/jacket.webp', 'img/juice.webp', 'img/kid_1.webp', 'img/kid_2.webp', 'img/kid_3.webp', 'img/kid_4.webp', 'img/kid_5.webp', 'img/kid_6.webp', 'img/library.webp', 'img/listen.webp', 'img/look_at_me.webp', 'img/look_board.webp', 'img/lunch_hall.webp', 'img/monster_1.webp', 'img/monster_2.webp', 'img/monster_3.webp', 'img/monster_4.webp', 'img/monster_5.webp', 'img/monster_6.webp', 'img/my_name_is.webp', 'img/nice_to_meet.webp', 'img/notebook.webp', 'img/open_books.webp', 'img/pass_pencil.webp', 'img/pencil.webp', 'img/pencil_case.webp', 'img/pitir.webp', 'img/playground.webp', 'img/point_window.webp', 'img/pupil.webp', 'img/raise_hand.webp', 'img/repeat.webp', 'img/rubber.webp', 'img/scarf.webp', 'img/school.webp', 'img/scissors.webp', 'img/sharpener.webp', 'img/shirt.webp', 'img/shoes.webp', 'img/sit_down.webp', 'img/smart_board.webp', 'img/sports_hall.webp', 'img/stand_up.webp', 'img/table.webp', 'img/tablet.webp', 'img/teacher.webp', 'img/teachers_room.webp', 'img/three_pencils.webp', 'img/tshirt.webp', 'img/umbrella.webp', 'img/weather_cold.webp', 'img/weather_hot.webp', 'img/weather_raining.webp', 'img/weather_snowing.webp', 'img/whats_your_name.webp', 'img/window.webp',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // sözlük kayıtları vb. ağdan
  // Önce ağ (güncel kalsın; tarayıcının HTTP önbelleğini de atla), olmazsa önbellek
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.status !== 200) return r; // ör. şarkılardaki kısmi (206) yanıtlar önbelleğe konamaz
    const copy = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, copy)).catch(() => {});
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
