// data.js + games.js'i yükleyip Games.voiceTexts() listesini JSON olarak yazar (node tools/voice-texts.js)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
const src = ['js/data.js', 'js/games.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
vm.runInContext(src + '\n;globalThis.__t = Games.voiceTexts();', ctx);
process.stdout.write(JSON.stringify(ctx.__t, null, 1));
