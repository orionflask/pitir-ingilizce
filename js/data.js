// Kitaptan alınan içerik (2. sınıf İngilizce, Tema 1–2). Ayrıntı: kitap-icerik.md
// Resim alanı `pic`: emoji metni, 'svg:ad' (pics.js), 'color:#hex', 'img:ad', 'num:N' (konu simgesi), 'count:N' (sayı + nesneler), 'day:N', 'letter:X'
const THEMES = [
  {
    id: 't1', no: 1, title: 'Okul Hayatı', en: 'School Life', pic: '🏫', color: '#4fc3f7',
    pages: 's. 11–26',
    topics: ['greet', 'places', 'people', 'days', 'abc1'],
  },
  {
    id: 't2', no: 2, title: 'Sınıf Hayatı', en: 'Classroom Life', pic: '✏️', color: '#ffb74d',
    pages: 's. 27–42',
    topics: ['objects', 'furniture', 'colours', 'num1', 'num2', 'commands', 'abc2'],
  },
];

const TOPICS = {
  greet: {
    title: 'Merhaba!', en: 'Hello!', pic: '👋', phrases: true,
    games: ['learn', 'listen', 'read'],
    items: [
      { en: 'Hello!', tr: 'Merhaba!', pic: 'img:hello' },
      { en: 'Good morning!', tr: 'Günaydın!', pic: 'img:good_morning' },
      { en: "What's your name?", tr: 'Adın ne?', pic: 'img:whats_your_name' },
      { en: 'My name is Tom.', tr: 'Benim adım Tom.', pic: 'img:my_name_is' },
      { en: 'Nice to meet you.', tr: 'Tanıştığıma memnun oldum.', pic: 'img:nice_to_meet' },
      { en: 'How are you?', tr: 'Nasılsın?', pic: 'img:how_are_you' },
      { en: "I'm fine, thank you.", tr: 'İyiyim, teşekkür ederim.', pic: 'img:im_fine' },
      { en: 'Excuse me!', tr: 'Affedersiniz!', pic: 'img:excuse_me' },
    ],
  },
  places: {
    title: 'Okuldaki Yerler', en: 'Places at School', pic: '📚',
    games: ['learn', 'listen', 'memory', 'read'],
    items: [
      { en: 'school', tr: 'okul', pic: 'img:school' },
      { en: 'classroom', tr: 'sınıf', pic: 'img:classroom' },
      { en: 'library', tr: 'kütüphane', pic: 'img:library' },
      { en: 'canteen', tr: 'kantin', pic: 'img:canteen' },
      { en: "teacher's room", tr: 'öğretmenler odası', pic: 'img:teachers_room' },
      { en: 'garden', tr: 'bahçe', pic: 'img:garden' },
      { en: 'playground', tr: 'oyun alanı', pic: 'img:playground' },
      { en: 'lunch hall', tr: 'yemekhane', pic: 'img:lunch_hall' },
      { en: 'sports hall', tr: 'spor salonu', pic: 'img:sports_hall' },
    ],
  },
  people: {
    title: 'Okuldaki İnsanlar', en: 'People at School', pic: '🧑‍🏫',
    games: ['learn', 'listen', 'memory', 'read'],
    items: [
      { en: 'pupil', tr: 'öğrenci', pic: 'img:pupil' },
      { en: 'teacher', tr: 'öğretmen', pic: 'img:teacher' },
      { en: 'headmaster', tr: 'müdür (erkek)', pic: 'img:headmaster' },
      { en: 'headmistress', tr: 'müdire (kadın)', pic: 'img:headmistress' },
      { en: 'friend', tr: 'arkadaş', pic: 'img:friend' },
      { en: 'boy', tr: 'erkek çocuk', pic: 'img:boy' },
      { en: 'girl', tr: 'kız çocuk', pic: 'img:girl' },
    ],
  },
  days: {
    title: 'Haftanın Günleri', en: 'Days of the Week', pic: '📅',
    games: ['learn', 'listen', 'memory', 'read'],
    items: [
      { en: 'Monday', tr: 'Pazartesi', pic: 'day:1' },
      { en: 'Tuesday', tr: 'Salı', pic: 'day:2' },
      { en: 'Wednesday', tr: 'Çarşamba', pic: 'day:3' },
      { en: 'Thursday', tr: 'Perşembe', pic: 'day:4' },
      { en: 'Friday', tr: 'Cuma', pic: 'day:5' },
      { en: 'Saturday', tr: 'Cumartesi', pic: 'day:6' },
      { en: 'Sunday', tr: 'Pazar', pic: 'day:7' },
    ],
  },
  abc1: {
    title: 'Harfler A–B', en: 'Letters A and B', pic: 'letter:AB',
    games: ['learn', 'listen', 'letter'],
    items: [
      { en: 'apple', tr: 'elma', pic: 'img:apple', letter: 'A' },
      { en: 'ant', tr: 'karınca', pic: 'img:ant', letter: 'A' },
      { en: 'bear', tr: 'ayı', pic: 'img:bear', letter: 'B' },
      { en: 'boy', tr: 'erkek çocuk', pic: 'img:boy', letter: 'B' },
      { en: 'bread', tr: 'ekmek', pic: 'img:bread', letter: 'B' },
      { en: 'ball', tr: 'top', pic: 'img:ball', letter: 'B' },
    ],
  },
  objects: {
    title: 'Sınıf Eşyaları', en: 'Classroom Objects', pic: '🎒',
    games: ['learn', 'listen', 'memory', 'read'],
    items: [
      { en: 'book', tr: 'kitap', pic: 'img:book' },
      { en: 'notebook', tr: 'defter', pic: 'img:notebook' },
      { en: 'pencil', tr: 'kurşun kalem', pic: 'img:pencil' },
      { en: 'coloured pencil', say: 'colored pencil', tr: 'boya kalemi', pic: 'img:coloured_pencils' },
      { en: 'crayon', tr: 'pastel boya', pic: 'img:crayon' },
      { en: 'rubber', tr: 'silgi', pic: 'img:rubber' },
      { en: 'sharpener', tr: 'kalemtıraş', pic: 'img:sharpener' },
      { en: 'pencil case', tr: 'kalem kutusu', pic: 'img:pencil_case' },
      { en: 'scissors', tr: 'makas', pic: 'img:scissors' },
      { en: 'glue', tr: 'yapıştırıcı', pic: 'img:glue' },
      { en: 'chalk', tr: 'tebeşir', pic: 'img:chalk' },
      { en: 'bag', tr: 'çanta', pic: 'img:bag' },
    ],
  },
  furniture: {
    title: 'Sınıfımız', en: 'Our Classroom', pic: '🪑',
    games: ['learn', 'listen', 'memory', 'read'],
    items: [
      { en: 'desk', tr: 'sıra', pic: 'img:desk' },
      { en: 'chair', tr: 'sandalye', pic: 'img:chair' },
      { en: 'table', tr: 'masa', pic: 'img:table' },
      { en: 'board', tr: 'yazı tahtası', pic: 'img:board' },
      { en: 'Smart Board', tr: 'akıllı tahta', pic: 'img:smart_board' },
      { en: 'bookcase', tr: 'kitaplık', pic: 'img:bookcase' },
      { en: 'window', tr: 'pencere', pic: 'img:window' },
      { en: 'door', tr: 'kapı', pic: 'img:door' },
      { en: 'clock', tr: 'saat', pic: 'img:clock' },
      { en: 'computer', tr: 'bilgisayar', pic: 'img:computer' },
      { en: 'tablet', tr: 'tablet', pic: 'img:tablet' },
    ],
  },
  colours: {
    title: 'Renkler', en: 'Colours', pic: '🎨',
    games: ['learn', 'listen', 'memory', 'read'],
    items: [
      { en: 'red', tr: 'kırmızı', pic: 'img:colour_red' },
      { en: 'blue', tr: 'mavi', pic: 'img:colour_blue' },
      { en: 'yellow', tr: 'sarı', pic: 'img:colour_yellow' },
      { en: 'green', tr: 'yeşil', pic: 'img:colour_green' },
      { en: 'orange', tr: 'turuncu', pic: 'img:colour_orange' },
      { en: 'purple', tr: 'mor', pic: 'img:colour_purple' },
      { en: 'pink', tr: 'pembe', pic: 'img:colour_pink' },
      { en: 'brown', tr: 'kahverengi', pic: 'img:colour_brown' },
      { en: 'black', tr: 'siyah', pic: 'img:colour_black' },
      { en: 'white', tr: 'beyaz', pic: 'img:colour_white' },
    ],
  },
  num1: {
    title: 'Sayılar 1–10', en: 'Numbers 1–10', pic: 'num:5',
    games: ['learn', 'listen', 'memory', 'read'],
    items: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
      .map((en, i) => ({ en, tr: String(i + 1), pic: 'count:' + (i + 1) })),
  },
  num2: {
    title: 'Sayılar 11–20', en: 'Numbers 11–20', pic: 'num:15',
    games: ['learn', 'listen', 'memory', 'read'],
    items: ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
      .map((en, i) => ({ en, tr: String(i + 11), pic: 'count:' + (i + 11) })),
  },
  commands: {
    title: 'Öğretmen Diyor Ki', en: 'Classroom Instructions', pic: '🙋', phrases: true,
    games: ['learn', 'listen', 'read'],
    items: [
      { en: 'Stand up!', tr: 'Ayağa kalk!', pic: 'img:stand_up' },
      { en: 'Sit down!', tr: 'Otur!', pic: 'img:sit_down' },
      { en: 'Raise your hand!', tr: 'Parmak kaldır!', pic: 'img:raise_hand' },
      { en: 'Open your books!', tr: 'Kitaplarınızı açın!', pic: 'img:open_books' },
      { en: 'Close the door!', tr: 'Kapıyı kapat!', pic: 'img:close_door' },
      { en: 'Point to the window!', tr: 'Pencereyi göster!', pic: 'img:point_window' },
      { en: 'Look at the board!', tr: 'Tahtaya bak!', pic: 'img:look_board' },
      { en: 'Come to the board!', tr: 'Tahtaya gel!', pic: 'img:come_board' },
      { en: 'Look at me!', tr: 'Bana bak!', pic: 'img:look_at_me' },
      { en: 'Listen, please!', tr: 'Dinle lütfen!', pic: 'img:listen' },
      { en: 'Repeat, please!', tr: 'Tekrar et lütfen!', pic: 'img:repeat' },
      { en: 'Be quiet!', tr: 'Sessiz ol!', pic: 'img:be_quiet' },
      { en: 'Pass the pencil!', tr: 'Kalemi uzat!', pic: 'img:pass_pencil' },
      { en: 'Draw a cat!', tr: 'Bir kedi çiz!', pic: 'img:draw_cat' },
      { en: 'Colour it, please!', say: 'Color it, please!', tr: 'Boya lütfen!', pic: 'img:colour_it' },
      { en: 'Hurry up!', tr: 'Acele et!', pic: 'img:hurry_up' },
    ],
  },
  abc2: {
    title: 'Harfler C–D', en: 'Letters C and D', pic: 'letter:CD',
    games: ['learn', 'listen', 'letter'],
    items: [
      { en: 'cat', tr: 'kedi', pic: 'img:cat', letter: 'C' },
      { en: 'cap', tr: 'şapka', pic: 'img:cap', letter: 'C' },
      { en: 'car', tr: 'araba', pic: 'img:car', letter: 'C' },
      { en: 'door', tr: 'kapı', pic: 'img:door', letter: 'D' },
      { en: 'duck', tr: 'ördek', pic: 'img:duck', letter: 'D' },
      { en: 'doctor', tr: 'doktor', pic: 'img:doctor', letter: 'D' },
    ],
  },
};

// Konuşalım: Pıtır soruyor, çocuk cevabı seçiyor. `pic` sorunun yanında gösterilen resim.
// `a` doğru cevap; `wrong` çeldiriciler (yoksa diğer soruların cevaplarından seçilir).
const TALKS = {
  t1: [
    { q: 'Hello! My name is Pıtır. What\'s your name?', qSay: 'Hello! My name is Pitir. What\'s your name?', tr: 'Merhaba! Benim adım Pıtır. Senin adın ne?', pic: 'img:pitir', a: 'My name is {name}.', aTr: 'Benim adım {name}.' },
    { q: 'Nice to meet you.', tr: 'Tanıştığıma memnun oldum.', pic: 'img:nice_to_meet', a: 'Nice to meet you, too.', aTr: 'Ben de memnun oldum.' },
    { q: 'How are you?', tr: 'Nasılsın?', pic: 'img:how_are_you', a: "I'm fine, thank you.", aTr: 'İyiyim, teşekkür ederim.' },
    { q: 'What is this?', tr: 'Bu ne?', pic: 'img:library', a: "It's a library.", aTr: 'Bu bir kütüphane.' },
    { q: 'What is this?', tr: 'Bu ne?', pic: 'img:playground', a: "It's a playground.", aTr: 'Bu bir oyun alanı.' },
    { q: 'Is this a sports hall?', tr: 'Burası spor salonu mu?', pic: 'img:sports_hall', a: 'Yes, it is.', aTr: 'Evet, öyle.', wrong: ['No, it isn\'t.'] },
    { q: 'Is this a canteen?', tr: 'Burası kantin mi?', pic: 'img:library', a: 'No, it isn\'t.', aTr: 'Hayır, değil.', wrong: ['Yes, it is.'] },
    { q: 'Who is this?', tr: 'Bu kim?', pic: 'img:teacher', a: 'This is a teacher.', aTr: 'Bu bir öğretmen.' },
    { q: 'Where is the headmaster?', tr: 'Müdür nerede?', pic: 'img:headmaster', a: "He is in the teacher's room.", aTr: 'Öğretmenler odasında.' },
    { q: 'Good morning!', tr: 'Günaydın!', pic: 'img:good_morning', a: 'Good morning!', aTr: 'Günaydın!', wrong: ['Nice to meet you, too.', "It's a school."] },
    { q: "What's his name?", tr: 'Onun adı ne?', pic: 'img:my_name_is', a: 'His name is Tom.', aTr: 'Onun adı Tom.', wrong: ["I'm fine, thank you.", "It's a garden."] },
    { q: 'What is this?', tr: 'Bu ne?', pic: 'img:school', a: "It's a school.", aTr: 'Bu bir okul.', wrong: ["It's a canteen.", "It's a garden."] },
    { q: 'What is this?', tr: 'Bu ne?', pic: 'img:canteen', a: "It's a canteen.", aTr: 'Bu bir kantin.', wrong: ["It's a library.", "It's a classroom."] },
    { q: 'What is this?', tr: 'Bu ne?', pic: 'img:lunch_hall', a: "It's a lunch hall.", aTr: 'Bu bir yemekhane.', wrong: ["It's a sports hall.", "It's a playground."] },
    { q: 'Is it a classroom?', tr: 'Burası sınıf mı?', pic: 'img:classroom', a: 'Yes, it is.', aTr: 'Evet, öyle.', wrong: ["No, it isn't."] },
    { q: 'Is it a classroom?', tr: 'Burası sınıf mı?', pic: 'img:garden', a: "No, it isn't.", aTr: 'Hayır, değil.', wrong: ['Yes, it is.'] },
    { q: 'Is this a garden?', tr: 'Burası bahçe mi?', pic: 'img:garden', a: 'Yes, it is.', aTr: 'Evet, öyle.', wrong: ["No, it isn't."] },
    { q: 'Is this a library?', tr: 'Burası kütüphane mi?', pic: 'img:playground', a: "No, it isn't.", aTr: 'Hayır, değil.', wrong: ['Yes, it is.'] },
    { q: 'Who is this?', tr: 'Bu kim?', pic: 'img:headmistress', a: 'This is the headmistress.', aTr: 'Bu müdire.', wrong: ['This is a pupil.', 'This is a boy.'] },
    { q: 'Who is this?', tr: 'Bu kim?', pic: 'img:girl', a: 'This is a girl.', aTr: 'Bu bir kız.', wrong: ['This is a boy.', 'This is a teacher.'] },
    { q: 'Who is this?', tr: 'Bu kim?', pic: 'img:boy', a: 'This is a boy.', aTr: 'Bu bir erkek çocuk.', wrong: ['This is a girl.', 'This is the headmaster.'] },
    { q: 'Who is this?', tr: 'Bu kim?', pic: 'img:pupil', a: 'This is a pupil.', aTr: 'Bu bir öğrenci.', wrong: ['This is a teacher.', 'This is the headmistress.'] },
    { q: 'Excuse me! Where is the library?', tr: 'Affedersiniz! Kütüphane nerede?', pic: 'img:library', a: 'It is here. Come here, please.', aTr: 'Burada. Buraya gel lütfen.', wrong: ["It's Monday today.", 'This is a girl.'] },
    { q: 'What day is it today?', tr: 'Bugün günlerden ne?', pic: 'day:6', a: "It's Saturday today.", aTr: 'Bugün cumartesi.', wrong: ["It's Tuesday today.", "It's Thursday today."] },
    { q: 'What day is it today?', tr: 'Bugün günlerden ne?', pic: 'day:1', a: "It's Monday today.", aTr: 'Bugün pazartesi.', wrong: ["It's Friday today.", "It's Wednesday today."] },
    { q: 'What day is it today?', tr: 'Bugün günlerden ne?', pic: 'day:5', a: "It's Friday today.", aTr: 'Bugün cuma.', wrong: ["It's Monday today.", "It's Sunday today."] },
  ],
  t2: [
    { q: 'Good morning!', tr: 'Günaydın!', pic: 'img:good_morning', a: 'Good morning!', aTr: 'Günaydın!' },
    { q: 'What colour is the apple?', qSay: 'What color is the apple?', tr: 'Elma ne renk?', pic: 'img:apple', a: "It's red.", aTr: 'Kırmızı.', wrong: ["It's blue.", "It's green."] },
    { q: 'What colour is the frog?', qSay: 'What color is the frog?', tr: 'Kurbağa ne renk?', pic: 'img:frog', a: "It's green.", aTr: 'Yeşil.', wrong: ["It's pink.", "It's red."] },
    { q: 'How many pencils?', tr: 'Kaç tane kalem?', pic: 'img:three_pencils', a: 'Three pencils.', aTr: 'Üç kalem.', wrong: ['Five pencils.', 'Ten pencils.'] },
    { q: 'How many books?', tr: 'Kaç tane kitap?', pic: 'img:five_books', a: 'Five books.', aTr: 'Beş kitap.', wrong: ['Two books.', 'Four books.'] },
    { q: 'What is this?', tr: 'Bu ne?', pic: 'img:chair', a: "It's a chair.", aTr: 'Bu bir sandalye.', wrong: ["It's a door.", "It's a clock."] },
    { q: 'Is it a clock?', tr: 'Bu bir saat mi?', pic: 'img:clock', a: 'Yes, it is.', aTr: 'Evet, öyle.', wrong: ["No, it isn't."] },
    { q: 'Is it a book?', tr: 'Bu bir kitap mı?', pic: 'img:scissors', a: "No, it isn't.", aTr: 'Hayır, değil.', wrong: ['Yes, it is.'] },
    { q: 'Can I go to the bathroom, please?', tr: 'Tuvalete gidebilir miyim lütfen?', pic: 'img:bathroom', a: 'Yes, you can.', aTr: 'Evet, gidebilirsin.' },
    { q: 'Open your books, please!', tr: 'Kitaplarınızı açın lütfen!', pic: 'img:open_books', a: 'OK!', aTr: 'Tamam!', wrong: ['Good morning!', 'Five books.'] },
  ],
};

// Çıkartma albümü: her 5 yıldızda bir yenisi açılır
// Dokununca İngilizce adı okunur
const STICKERS = [['🐶', 'dog'], ['🐱', 'cat'], ['🐰', 'rabbit'], ['🦊', 'fox'], ['🐼', 'panda'], ['🐨', 'koala'],
  ['🐯', 'tiger'], ['🦁', 'lion'], ['🐮', 'cow'], ['🐷', 'pig'], ['🐸', 'frog'], ['🐵', 'monkey'],
  ['🐧', 'penguin'], ['🐤', 'chick'], ['🦄', 'unicorn'], ['🐝', 'bee'], ['🦋', 'butterfly'], ['🐢', 'turtle'],
  ['🐙', 'octopus'], ['🦀', 'crab'], ['🐬', 'dolphin'], ['🐳', 'whale'], ['🦖', 'dinosaur'], ['🐲', 'dragon'],
  ['🦒', 'giraffe'], ['🦓', 'zebra'], ['🦔', 'hedgehog'], ['🦩', 'flamingo']];
const STARS_PER_STICKER = 5;

const GAMES = {
  learn: { title: 'Tanış', icon: '👀', desc: 'Resimlere dokun, dinle', max: 1 },
  listen: { title: 'Dinle ve Bul', icon: '👂', desc: 'Duyduğunu bul', max: 3 },
  memory: { title: 'Hafıza', icon: '🃏', desc: 'Eşleri bul', max: 3 },
  read: { title: 'Oku ve Bul', icon: '📖', desc: 'Doğru yazıyı seç', max: 3 },
  letter: { title: 'Harfi Bul', icon: '🔤', desc: 'Hangi harfle başlıyor?', max: 3 },
};
