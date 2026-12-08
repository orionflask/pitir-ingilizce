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
 }
};
