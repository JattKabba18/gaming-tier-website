import fs from 'node:fs';
const w = {}; new Function('window', fs.readFileSync(new URL('../util.js', import.meta.url), 'utf8'))(w);
console.log(['grand-theft-auto-vi', 'elden-ring', 'call-of-duty-warzone', 'the-witcher-3-wild-hunt', 'minecraft', 'valorant', 'hollow-knight', 'red-dead-redemption-2'].map(s => w.shard(s)).join(' '));
