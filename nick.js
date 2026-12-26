/* Search by the short names players use. "gta" finds Grand Theft Auto, "gta 5" finds Grand Theft Auto V, "nfs mw" finds Need for Speed: Most Wanted.
   Each line is: short names (commas) = what they mean. With more than one meaning (after |) the first shows first.
   Games that aren't listed still work: when no title has a word that starts with what was typed, it's compared with the first letters of each title. */
{
const NICK = {};
`gta=grand theft auto
gtasa=grand theft auto san andreas
gtavc,gta vc=grand theft auto vice city
gtao,gta o=grand theft auto online
sa=san andreas
vc=vice city
cod=call of duty
codm,cod mobile=call of duty mobile
mw=modern warfare|most wanted|mechwarrior
bo,blops=black ops
bocw,cod cw,cod cold war=black ops cold war
wz,cod wz,warzone=call of duty warzone
waw,cod waw=world at war
rdr=red dead redemption
rdo,rdr online=red dead online
tlou,tlou1,last of us=the last of us
tlou2,tloup2=the last of us part ii
gow=god of war|gears of war
er=elden ring
ds=dark souls|death stranding|dead space
des=demon s souls
bb=bloodborne
tw=the witcher|total war
w3,tw3,witcher3=the witcher 3
cp,cp77,cp2077=cyberpunk 2077
bg=baldur s gate
dos=divinity original sin
da=dragon age
dao=dragon age origins
dai=dragon age inquisition
me=mass effect
mele=mass effect legendary edition
tes=the elder scrolls
eso=the elder scrolls online
oblv=oblivion
fo=fallout
fnv,fonv=fallout new vegas
kcd=kingdom come deliverance
kotor,swkotor=knights of the old republic
swtor=star wars the old republic
swbf=star wars battlefront
jfo=star wars jedi fallen order
hl=half life
hla=half life alyx
cs=counter strike
csgo,cs go=counter strike global offensive
css=counter strike source
tf=team fortress|titanfall
l4d=left 4 dead
dota,dota2=dota 2
lol=league of legends
lor=legends of runeterra
tft=teamfight tactics
val,valo=valorant
ow=overwatch|outer wilds
r6,r6s,rss,r6siege=rainbow six siege
rb6=rainbow six
fn=fortnite
stw=save the world
apex,alegends=apex legends
pubg,playerunknown,playerunknowns=pubg
rl=rocket league
mc=minecraft
mcd=minecraft dungeons
rblx=roblox
tr=tomb raider
rottr=rise of the tomb raider
sottr=shadow of the tomb raider
uc=uncharted
ac=assassin s creed|animal crossing|ace combat|armored core
acnh,ac nh=animal crossing new horizons
acnl=animal crossing new leaf
acv,ac valhalla=assassin s creed valhalla
aco=assassin s creed odyssey|assassin s creed origins
acbf,ac4bf=assassin s creed iv black flag
wd=watch dogs
fc=far cry|ea sports fc
eafc,easportsfc=ea sports fc
fifa=fifa|ea sports fc
pes=pro evolution soccer|efootball
nba=nba 2k|nba live|nba jam
nfl=madden nfl
mlb=mlb the show
fm=football manager|forza motorsport
fh=forza horizon
gt=gran turismo
nfs=need for speed
bp=burnout paradise
gt sport=gran turismo sport
bf=battlefield
bfbc=battlefield bad company
bc=bad company
moh=medal of honor
re=resident evil
sh=silent hill
mgs=metal gear solid
mgsv=metal gear solid v
mgr,mgrr=metal gear rising
dmc=devil may cry
sf=street fighter|star fox
usf=ultra street fighter
mk=mortal kombat|mario kart
mk8d,mk8dx=mario kart 8 deluxe
mkwii,mkw=mario kart wii|mario kart world
umk3=ultimate mortal kombat 3
t7=tekken 7
t8=tekken 8
kof=the king of fighters
sc=starcraft|splinter cell|soulcalibur|star citizen
scbw=starcraft brood war
mvc,umvc=marvel vs capcom
dbz=dragon ball z
dbfz=dragon ball fighterz
dbx=dragon ball xenoverse
gg=guilty gear
ggst=guilty gear strive
smash,ssb=super smash bros
ssbu,smashu=super smash bros ultimate
ssbm=super smash bros melee
ssbb=super smash bros brawl
smb=super mario bros|super meat boy
smw=super mario world
sm64=super mario 64
smg=super mario galaxy
sms=super mario sunshine
smo=super mario odyssey
nsmb=new super mario bros
loz,tloz=the legend of zelda
botw=breath of the wild
totk=tears of the kingdom
oot=ocarina of time
alttp=a link to the past
ww=wind waker
tp=twilight princess
ss=skyward sword|system shock
pkmn,poke=pokemon
pogo=pokemon go
pla=pokemon legends arceus
dk=donkey kong
dkc=donkey kong country
mp=metroid prime|max payne|mario party
fe=fire emblem
fe3h=fire emblem three houses
xc,xbc=xenoblade chronicles
kh=kingdom hearts
ff=final fantasy
ffx2=final fantasy x 2
fft=final fantasy tactics
dq=dragon quest
p=persona
d2=diablo ii|destiny 2
d3=diablo iii
d4=diablo iv
p5r=persona 5 royal
p4g=persona 4 golden
p3r=persona 3 reload
smt=shin megami tensei
ct=chrono trigger
mh=monster hunter
mhw=monster hunter world|monster hunter wilds
mhr,mhrise=monster hunter rise
dd=dragon s dogma|darkest dungeon
nier,na=nier automata|nier
hzd=horizon zero dawn
hfw=horizon forbidden west
got=ghost of tsushima
goy=ghost of yotei
rc=ratchet and clank
ic=infamous
tlg=the last guardian
sotc=shadow of the colossus
rtr=returnal
msm=marvel s spider man
spidey=spider man
bak=batman arkham knight
bac=batman arkham city
baa=batman arkham asylum
hk=hollow knight
sdv=stardew valley
nms=no man s sky
sot=sea of thieves
dbd=dead by daylight
fnaf=five nights at freddy s
tboi,isaac=the binding of isaac
etg=enter the gungeon
rimw=rimworld
sts=slay the spire
ror=risk of rain
drg=deep rock galactic
dst=don t starve together
ut=undertale|unreal tournament
dr=deltarune|danganronpa|dead rising
ksp=kerbal space program
eft,tarkov=escape from tarkov
hd=helldivers|heavy rain
7dtd,7d2d=7 days to die
tw wh=total war warhammer
dl=dying light
di=dead island|diablo immortal
rs=runescape
osrs=old school runescape
wow=world of warcraft
wc=warcraft
hots=heroes of the storm
hs=hearthstone
poe=path of exile|pillars of eternity
d2r=diablo ii resurrected
gw=guild wars
bdo=black desert
hsr=honkai star rail
gi=genshin impact
zzz=zenless zone zero
wuwa=wuthering waves
civ=civilization
aoe=age of empires
aom=age of mythology
hoi=hearts of iron
eu=europa universalis
ck=crusader kings
coh=company of heroes
cnc,c and c=command and conquer
ra=red alert
homm=heroes of might and magic
sims=the sims
ts=the sims|toy story
pz,zomboid=project zomboid
rct=rollercoaster tycoon
cities,csl=cities skylines
fs=farming simulator|flight simulator
msfs=microsoft flight simulator
ets=euro truck simulator
ats=american truck simulator
halo mcc,mcc=halo the master chief collection
tony hawk,thps=tony hawk s pro skater
thug=tony hawk s underground
sr=saints row
jc=just cause
bl=borderlands
bio=bioshock
dh=dishonored
dxhr=deus ex human revolution
itt=it takes two
aw=alan wake|advanced warfare|advance wars
sb=stellar blade|sleeping dogs
wukong,bmw=black myth wukong
coe33,e33,exp33,expedition 33=clair obscur expedition 33
lop=lies of p
aot=attack on titan
sao=sword art online
pvz=plants vs zombies
ab=angry birds
coc=clash of clans|call of cthulhu
cr=clash royale
bs=brawl stars
mlbb=mobile legends bang bang
gd=geometry dash
ddr=dance dance revolution
gh=guitar hero
tmnt=teenage mutant ninja turtles
sfiii=street fighter iii
hm=hotline miami|hitman|harvest moon
pop=prince of persia
sp=south park|spider man
stalker=s t a l k e r
kz=killzone
arc=arc raiders
mr,rivals=marvel rivals
sf6=street fighter 6`.split('\n').forEach(l => { const [a, b] = l.split('='); for (const k of a.split(',')) NICK[k] = b.split('|') });
const ROMAN = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi'], SMALL = new Set(['the', 'of', 'and', 'a', 'an', 'in', 'to', 'for', 'at', 'on', 's']);
const number = w => ROMAN.indexOf(w) > 0 ? ROMAN.indexOf(w) : /^[1-9]\d*$/.test(w) ? +w : 0, both = n => [String(n), ROMAN[n]].filter(Boolean), clean = q => slug(q).replace(/-/g, ' ');
/* "cod mw3" becomes [{names: ['call of duty']}, {names: ['modern warfare', …]}, {n: 3}] */
function read(q, starts) {
  const W = clean(q).split(' ').filter(Boolean), T = [];
  for (let i = 0; i < W.length;) {
    let k = 3, w = ''; for (; k; k--) { w = W.slice(i, i + k).join(' '); if (i + k <= W.length && Object.hasOwn(NICK, w) && (w.length > 1 || number(W[i + 1] || ''))) break }
    if (k) { T.push({w, names: NICK[w]}); i += k; continue }
    w = W[i++]; const m = /^([a-z]+)(\d+)$/.exec(w) || /^([a-z]{2,}?)(x?(?:ix|iv|v?i{1,3}|v)|x)$/.exec(w);
    if (m && Object.hasOwn(NICK, m[1]) && number(m[2]) && !starts(w)) T.push({w: m[1], names: NICK[m[1]]}, {w: m[2], n: number(m[2]), whole: 1});
    else T.push({w, n: number(w)});
  }
  return T;
}
/* the first letters of a title: all of them, without the small words, and for the part after a colon */
const letters = g => g.a ??= [...new Set([g.n, ...g.n.split(/: | [-–] /).slice(1)].flatMap(t => { const W = clean(t).split(' ').filter(w => w !== 's'), f = L => L.map(w => number(w) > 1 ? number(w) : /^\d/.test(w) ? w : w[0]).join(''); return [f(W), f(W.filter(w => !SMALL.has(w)))] }))];
/* every game that fits, best first: [[game, score], …] */
window.matchGames = (d, q) => {
  const seen = {}, starts = w => seen[w] ??= d.games.some(g => (' ' + g.k).includes(' ' + w)), T = read(q, starts), all = clean(q); if (!T.length) return [];
  for (const t of T) t.first = !t.names && t.w.length > 2 && !t.n && !starts(t.w);
  const named = T.some(t => t.names);
  const run = f => d.games.map(g => { const s = f(g); return s < 0 ? null : [g, s + (named ? 0 : g.k === all ? 60 : g.k.startsWith(all) ? 24 : (' ' + g.k).includes(' ' + all) ? 12 : 0) + Math.log10(g.v + g.h + 1) * 9] }).filter(Boolean).sort((a, b) => b[1] - a[1]);
  const R = run(g => {
    const K = ' ' + g.k + ' '; let s = 0;
    for (const t of T) {
      if (t.names) { const i = t.names.findIndex(n => K.includes(' ' + n + ' ')); if (i >= 0) s += 50 - i * 5 + (K.startsWith(' ' + t.names[i] + ' ') ? 6 : 0); else if (K.includes(' ' + t.w + ' ') || t.w.length > 2 && K.includes(' ' + t.w)) s += 0; else return -1 }
      else if (t.n) { if (both(t.n).some(n => K.includes(' ' + n + ' '))) s += 14; else if (T.length > 1 && t.n === g.y) s += 10; else if (T.length > 1 && t.n === 1 && !g.k.split(' ').some(number)) s += T.some(x => x.names ? x.names.includes(g.k) : x.w === g.k) ? 40 : 8; else if (t.whole || !K.includes(' ' + t.w)) return -1 }
      else if (K.includes(t.w)) s += K.includes(' ' + t.w + ' ') ? 6 : 0;
      else if (t.first && letters(g).some(a => a === t.w)) s += 30;
      else if (t.first && letters(g).some(a => a.startsWith(t.w))) s += 14;
      else if (t.w.length > 4 && g.k.replace(/ /g, '').includes(t.w)) s += 0;
      else return -1;
    }
    return s;
  });
  if (R.length) return R;
  const less = all.replace(/ (remake|remaster|remastered|game|games)$/, ''); if (less !== all) return matchGames(d, less);
  const one = all.replace(/ /g, ''); return one.length > 4 ? run(g => g.k.replace(/ /g, '').includes(one) ? 0 : -1) : [];
};
/* what a search means in full: "gta" gives ["grand theft auto"]. Empty when nothing in it is a short name */
window.fullNames = q => { const T = read(q, () => false); return T.some(t => t.names) ? T.reduce((A, t) => A.flatMap(a => (t.names || [t.w]).map(n => (a + ' ' + n).trim())), ['']).slice(0, 12) : [] };
}
