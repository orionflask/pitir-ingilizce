// tools/song_align.py üretir. Tema şarkıları: songs/<tema>.mp3, satır başlangıç saniyeleri.
const SONGS = {
 "t1": {
  "title": "Hello, School!",
  "lines": [
   {
    "t": 0.0,
    "text": "Hello! Hello!"
   },
   {
    "t": 1.64,
    "text": "Hello! Hello! Good morning, friend!"
   },
   {
    "t": 7.34,
    "text": "What's your name? My name is Tom."
   },
   {
    "t": 11.9,
    "text": "Nice to meet you! How are you?"
   },
   {
    "t": 16.78,
    "text": "I'm fine, thank you! I'm fine, thank you!"
   },
   {
    "t": 21.0,
    "text": "This is my school, my happy school!"
   },
   {
    "t": 26.02,
    "text": "Classroom, library, garden — cool!"
   },
   {
    "t": 30.7,
    "text": "Playground, canteen, lunch hall, too,"
   },
   {
    "t": 35.66,
    "text": "Hello, school! Hello to you!"
   },
   {
    "t": 40.72,
    "text": "Teacher, teacher, hello to you!"
   },
   {
    "t": 45.22,
    "text": "Headmaster, headmistress, hello, too!"
   },
   {
    "t": 49.58,
    "text": "A boy, a girl, a pupil — me!"
   },
   {
    "t": 54.62,
    "text": "We are friends at school, you see!"
   },
   {
    "t": 59.76,
    "text": "Monday, Tuesday, Wednesday — go!"
   },
   {
    "t": 62.44,
    "text": "Thursday, Friday — hello, hello!"
   },
   {
    "t": 64.64,
    "text": "Saturday, Sunday — play and play,"
   },
   {
    "t": 67.16,
    "text": "Monday morning — school today!"
   },
   {
    "t": 69.38,
    "text": "This is my school, my happy school!"
   },
   {
    "t": 73.94,
    "text": "Classroom, library, garden — cool!"
   },
   {
    "t": 78.62,
    "text": "Playground, canteen, lunch hall, too,"
   },
   {
    "t": 83.7,
    "text": "Hello, school! Hello to you!"
   },
   {
    "t": 88.5,
    "text": "A is for apple, B is for ball,"
   },
   {
    "t": 93.14,
    "text": "Goodbye, school! Goodbye to all!"
   }
  ]
 },
 "t2": {
  "title": "My Classroom",
  "lines": [
   {
    "t": 2.14,
    "text": "One, two, three — let's go!"
   },
   {
    "t": 5.22,
    "text": "In my bag, what can I see?"
   },
   {
    "t": 9.64,
    "text": "A book, a notebook — one, two, three!"
   },
   {
    "t": 14.04,
    "text": "A pencil, a rubber, a sharpener, too,"
   },
   {
    "t": 18.7,
    "text": "Crayons — red and yellow and blue!"
   },
   {
    "t": 23.48,
    "text": "Stand up! (Stand up!)"
   },
   {
    "t": 26.06,
    "text": "Sit down! (Sit down!)"
   },
   {
    "t": 28.32,
    "text": "Raise your hand! (Raise your hand!)"
   },
   {
    "t": 30.74,
    "text": "Look at the board! Look at me!"
   },
   {
    "t": 33.24,
    "text": "Listen, please! Repeat, please!"
   },
   {
    "t": 38.32,
    "text": "Be quiet... shh... one, two, three!"
   },
   {
    "t": 42.82,
    "text": "A desk, a chair, a table, a door,"
   },
   {
    "t": 45.78,
    "text": "A window, a clock, a board — and more!"
   },
   {
    "t": 48.12,
    "text": "A computer, a tablet, a bookcase, too,"
   },
   {
    "t": 50.54,
    "text": "This is my classroom — hello to you!"
   },
   {
    "t": 53.29,
    "text": "One, two, three, four, five,"
   },
   {
    "t": 56.04,
    "text": "Six, seven, eight, nine, ten!"
   },
   {
    "t": 58.78,
    "text": "Eleven, twelve, thirteen, fourteen, fifteen,"
   },
   {
    "t": 61.53,
    "text": "Sixteen, seventeen, eighteen, nineteen... twenty!"
   },
   {
    "t": 64.28,
    "text": "Stand up! (Stand up!)"
   },
   {
    "t": 66.7,
    "text": "Sit down! (Sit down!)"
   },
   {
    "t": 69.08,
    "text": "Raise your hand! (Raise your hand!)"
   },
   {
    "t": 71.44,
    "text": "Look at the board! Look at me!"
   },
   {
    "t": 73.84,
    "text": "Listen, please! Repeat, please!"
   },
   {
    "t": 79.08,
    "text": "Be quiet... shh... one, two, three!"
   },
   {
    "t": 84.04,
    "text": "Red and blue and yellow and green,"
   },
   {
    "t": 88.42,
    "text": "Orange, purple, pink and brown,"
   },
   {
    "t": 93.04,
    "text": "Black and white — colour it, please!"
   },
   {
    "t": 98.36,
    "text": "C is for cat, D is for duck — sit down!"
   }
  ]
 },
 "t3": {
  "title": "Head and Hair",
  "lines": [
   {
    "t": 7.22,
    "text": "Clap, clap, clap!"
   },
   {
    "t": 9.84,
    "text": "Head and hair, face and nose,"
   },
   {
    "t": 12.56,
    "text": "Eyes and ears — and here it goes!"
   },
   {
    "t": 14.98,
    "text": "Mouth and arms, hands and legs,"
   },
   {
    "t": 17.18,
    "text": "This is my body — clap, clap, clap!"
   },
   {
    "t": 21.54,
    "text": "Touch your head! Touch your nose!"
   },
   {
    "t": 25.0,
    "text": "Touch your ears, your eyes — here it goes!"
   },
   {
    "t": 30.02,
    "text": "Hands up high! Arms out wide!"
   },
   {
    "t": 34.74,
    "text": "This is my body — side to side!"
   },
   {
    "t": 39.76,
    "text": "It's cold! It's cold! Put on your coat!"
   },
   {
    "t": 45.0,
    "text": "Your scarf, your hat, your gloves — let's go!"
   },
   {
    "t": 49.12,
    "text": "It's snowing, snowing, white and slow,"
   },
   {
    "t": 54.48,
    "text": "Coat and scarf and gloves — let's go!"
   },
   {
    "t": 58.76,
    "text": "It's raining! Raining! Drip, drop, drip!"
   },
   {
    "t": 63.54,
    "text": "Take your umbrella! Jacket — quick!"
   },
   {
    "t": 68.2,
    "text": "It's hot! It's hot! A sunny day,"
   },
   {
    "t": 73.26,
    "text": "T-shirt and glasses — let's play, play, play!"
   },
   {
    "t": 78.62,
    "text": "Touch your head! Touch your nose!"
   },
   {
    "t": 84.08,
    "text": "Touch your ears, your eyes — here it goes!"
   },
   {
    "t": 89.0,
    "text": "Hands up high! Arms out wide!"
   },
   {
    "t": 92.62,
    "text": "This is my body — side to side!"
   },
   {
    "t": 97.62,
    "text": "E is for egg and elephant,"
   },
   {
    "t": 101.52,
    "text": "G is for giraffe, H for head,"
   },
   {
    "t": 107.26,
    "text": "I is for insect, J for juice,"
   },
   {
    "t": 111.42,
    "text": "Goodbye! Goodbye! It's time for bed!"
   }
  ]
 },
 "t4": {
  "title": "This Is My Family",
  "lines": [
   {
    "t": 0.0,
    "text": "Who is she? Who is she?"
   },
   {
    "t": 3.02,
    "text": "She's my mum! She's my mum!"
   },
   {
    "t": 5.58,
    "text": "Who is he? Who is he?"
   },
   {
    "t": 8.02,
    "text": "He's my dad! He's my dad!"
   },
   {
    "t": 10.58,
    "text": "This is my family,"
   },
   {
    "t": 13.34,
    "text": "my lovely family!"
   },
   {
    "t": 16.58,
    "text": "Mum and Dad and you and me,"
   },
   {
    "t": 18.38,
    "text": "I love my family!"
   },
   {
    "t": 20.12,
    "text": "Who is he? Who is he?"
   },
   {
    "t": 22.76,
    "text": "He's my brother! He's my brother!"
   },
   {
    "t": 25.36,
    "text": "Who is she? Who is she?"
   },
   {
    "t": 27.96,
    "text": "She's my sister! She's my sister!"
   },
   {
    "t": 30.97,
    "text": "This is my family,"
   },
   {
    "t": 33.0,
    "text": "my lovely family!"
   },
   {
    "t": 34.94,
    "text": "Mum and Dad and you and me,"
   },
   {
    "t": 38.12,
    "text": "I love my family!"
   },
   {
    "t": 39.8,
    "text": "Who is she? Who is she?"
   },
   {
    "t": 42.8,
    "text": "She's my grandma! She's my grandma!"
   },
   {
    "t": 43.9,
    "text": "Who is he? Who is he?"
   },
   {
    "t": 47.76,
    "text": "He's my grandpa! He's my grandpa!"
   },
   {
    "t": 50.34,
    "text": "And who is this? A little baby!"
   },
   {
    "t": 55.5,
    "text": "He's my baby brother, Max!"
   },
   {
    "t": 60.14,
    "text": "This is my family,"
   },
   {
    "t": 62.58,
    "text": "my lovely family!"
   },
   {
    "t": 65.76,
    "text": "Mum and Dad and you and me,"
   },
   {
    "t": 67.96,
    "text": "I love my family!"
   },
   {
    "t": 69.36,
    "text": "This is my family,"
   },
   {
    "t": 72.46,
    "text": "my lovely family!"
   },
   {
    "t": 75.6,
    "text": "Mum and Dad and you and me,"
   },
   {
    "t": 77.56,
    "text": "I love my family!"
   }
  ]
 },
 "t5": {
  "title": "Where Is My Cat?",
  "lines": [
   {
    "t": 6.74,
    "text": "Is it in the kitchen? No, no, no!"
   },
   {
    "t": 11.56,
    "text": "Is it in the bedroom? No, no, no!"
   },
   {
    "t": 16.44,
    "text": "Where is my cat? Where is my cat?"
   },
   {
    "t": 21.72,
    "text": "Look, look, look! Where is my cat?"
   },
   {
    "t": 26.54,
    "text": "Where is my cat? Where is my cat?"
   },
   {
    "t": 31.24,
    "text": "Meow, meow, meow! Where is my cat?"
   },
   {
    "t": 36.16,
    "text": "Is it in the bathroom? No, no, no!"
   },
   {
    "t": 40.28,
    "text": "Is it in the garden? No, no, no!"
   },
   {
    "t": 45.12,
    "text": "Where is my cat? Where is my cat?"
   },
   {
    "t": 50.28,
    "text": "Look, look, look! Where is my cat?"
   },
   {
    "t": 55.5,
    "text": "Where is my cat? Where is my cat?"
   },
   {
    "t": 60.0,
    "text": "Meow, meow, meow! Where is my cat?"
   },
   {
    "t": 64.9,
    "text": "Shh! Be quiet! Look at that!"
   },
   {
    "t": 70.08,
    "text": "It's on the sofa! It's my cat!"
   },
   {
    "t": 73.8,
    "text": "Here is my cat! Here is my cat!"
   },
   {
    "t": 78.7,
    "text": "On the sofa! Here is my cat!"
   },
   {
    "t": 83.6,
    "text": "Here is my cat! Here is my cat!"
   },
   {
    "t": 88.7,
    "text": "Meow, meow, meow! I love my cat!"
   }
  ]
 }
};
