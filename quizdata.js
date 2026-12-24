/* Written quiz questions. A line that starts with # names the games (IGDB addresses) that share the questions below it.
   Each question: s = gives away story, f = safe | question | right answer | three wrong answers | a short note shown afterwards.
   Any game without written questions still gets a quiz made from its own details. GTA VI was checked against Wikipedia in December 2026. */
window.QUIZ = {};
for (const block of `
# grand-theft-auto-vi
f|Which state is GTA VI set in?|Leonida|San Andreas|Liberty State|North Yankton|Leonida is Rockstar’s take on Florida.
f|Which real city is Vice City based on?|Miami|Los Angeles|New Orleans|Tampa|
f|Who are the two playable leads?|Jason and Lucia|Franklin and Lucia|Jason and Mia|Niko and Lucia|Jason Duval and Lucia Caminos.
f|What can you do with the in-game app WAiNK?|Scan cars for locks, alarms and trackers|Order food|Call the police off|Trade stocks|
f|The Grassrivers are based on which real place?|The Everglades|The Florida Keys|Lake Okeechobee|Mount Rushmore|
f|What is the highest wanted level?|Six stars|Five stars|Four stars|Ten stars|
s|What is the name of Jason and Lucia’s son?|Tomás|Rafa|Raul|Mateo|
s|What was Lucia robbing when she was arrested?|A payday loan shop|A jewellery store|An armoured van|A casino|
s|Who is Jason’s landlord and boss in the Leonida Keys?|Brian Heder|Cal Hampton|Boobie Ike|Raul Bautista|
s|Which hero of an older GTA turns up in the final chapter?|Niko Bellic|Tommy Vercetti|Carl Johnson|Trevor Philips|Michael Hollick came back to voice him.
s|What does Lucia’s mother, Mia, do for a living?|She sells real estate|She runs a diner|She is a nurse|She is a lawyer|
s|What was in the bag along with the hard drive?|A bronze statuette|A gold watch|A stack of passports|A diamond necklace|
s|Which corrupt officer frames the couple for a massacre?|Aldo Méndez|Kordell Grant|Giorgio Gallo|Mattia Tauro|
s|What is Jason’s friend Cal Hampton known for?|Conspiracy theories|Racing boats|Cooking|Singing|
# grand-theft-auto-v, grand-theft-auto-v--1
f|How many playable leads does the story have?|Three|One|Two|Four|Michael, Franklin and Trevor.
f|Which city is the game set in?|Los Santos|Vice City|Liberty City|San Fierro|
f|What breed of dog is Chop?|Rottweiler|Bulldog|German shepherd|Pit bull|
f|Which real city is Los Santos based on?|Los Angeles|San Diego|Las Vegas|Phoenix|
s|What was Michael’s last name before he became De Santa?|Townley|Clinton|Philips|Weston|
s|Where does the opening robbery take place?|Ludendorff, North Yankton|Paleto Bay|Sandy Shores|Downtown Los Santos|
s|What does the crew rob first in Los Santos?|A jewellery store|The Union Depository|A train|A casino|
s|Which billionaire causes trouble for all three leads?|Devin Weston|Lester Crest|Dave Norton|Solomon Richards|
s|Which ending choice keeps all three leads alive?|Deathwish|Something Sensible|The Time’s Come|Deal|
# grand-theft-auto-san-andreas, grand-theft-auto-san-andreas-the-definitive-edition
f|What does CJ stand for?|Carl Johnson|Chris Jackson|Calvin James|Curtis Jones|
f|What are the three big cities?|Los Santos, San Fierro and Las Venturas|Los Santos, Vice City and Las Venturas|San Fierro, Carcer City and Los Santos|Liberty City, San Fierro and Los Santos|
f|Which gang does CJ belong to?|Grove Street Families|Ballas|Vagos|Lost MC|
f|Who voices Officer Tenpenny?|Samuel L. Jackson|Ray Liotta|Ice-T|James Woods|
s|Why does CJ come home at the start?|His mother has been killed|He is out of money|Sweet is getting married|He is on the run|
s|Which friend turns out to have betrayed the family?|Big Smoke|Cesar|Woozie|The Truth|Ryder sold them out as well.
s|What is unusual about Woozie, the Triad leader?|He is blind|He never speaks|He is an undercover cop|He is CJ’s cousin|
# grand-theft-auto-iv
f|Who is the main character?|Niko Bellic|Tommy Vercetti|Johnny Klebitz|Claude|
f|Which city is it set in?|Liberty City|Vice City|Los Santos|Carcer City|
f|Which activity does Niko’s cousin keep calling about?|Bowling|Fishing|Golf|Karaoke|
s|How does Niko arrive in the city?|By cargo ship|By plane|By train|In a prison van|The ship is the Platypus.
s|What is his cousin’s name?|Roman|Dimitri|Vlad|Brucie|
s|Which man from Niko’s war days is he searching for?|Darko Brevic|Mikhail Faustin|Playboy X|Ray Boccino|
s|What are the two final choices called?|Deal and Revenge|Mercy and Justice|Trust and Betray|Stay and Leave|
# grand-theft-auto-vice-city, grand-theft-auto-vice-city-the-definitive-edition
f|Who do you play as?|Tommy Vercetti|Victor Vance|Toni Cipriani|Niko Bellic|
f|Which year is the story set in?|1986|1979|1992|2001|
f|Which actor voices the lead?|Ray Liotta|Burt Reynolds|Dennis Hopper|Robert De Niro|
s|Which boss sends Tommy to Vice City?|Sonny Forelli|Salvatore Leone|Ricardo Diaz|Avery Carrington|
s|What is the name of Tommy’s nervous lawyer?|Ken Rosenberg|Kent Paul|Phil Cassidy|Steve Scott|
s|Who betrays Tommy near the end?|Lance Vance|Umberto Robina|Ken Rosenberg|Colonel Cortez|
# red-dead-redemption-2
f|Who is the main character for most of the game?|Arthur Morgan|John Marston|Dutch van der Linde|Jack Marston|
f|Which year does the story begin in?|1899|1911|1865|1923|
f|What are you riding most of the time?|A horse|A motorbike|A mule cart|A train|
s|Who leads the gang?|Dutch van der Linde|Hosea Matthews|Colm O’Driscoll|Bill Williamson|
s|Which illness does Arthur catch?|Tuberculosis|Smallpox|Cholera|Malaria|
s|Who did he catch it from?|Thomas Downes|Leopold Strauss|Uncle|Rains Fall|He was beating him to collect a debt.
s|Who turns out to be the rat?|Micah Bell|Javier Escuella|Sean MacGuire|Charles Smith|
s|Who do you play as in the epilogue?|John Marston|Sadie Adler|Charles Smith|Dutch van der Linde|
# the-witcher-3-wild-hunt, the-witcher-3-wild-hunt-remastered
f|What is Geralt’s horse called?|Roach|Epona|Shadow|Kelpie|
f|What is the card game people play everywhere?|Gwent|Caravan|Triad|Pazaak|
f|Which school did Geralt train at?|School of the Wolf|School of the Cat|School of the Bear|School of the Griffin|
f|Which expansion takes you to Toussaint?|Blood and Wine|Hearts of Stone|Wild Hunt|Songs of the Past|
s|Who is Geralt searching for?|Ciri|Triss|Anna|Keira|
s|Who is the King of the Wild Hunt?|Eredin|Imlerith|Caranthir|Emhyr|
s|What is the Bloody Baron’s real name?|Phillip Strenger|Sigismund Dijkstra|Vernon Roche|Olgierd von Everec|
s|Who is the villain with a mirror in Hearts of Stone?|Gaunter O’Dimm|Dettlaff|Whoreson Junior|Avallac’h|
# the-last-of-us, the-last-of-us-remastered, the-last-of-us-part-i
f|Which real kind of fungus is the infection based on?|Cordyceps|Penicillium|Truffle|Amanita|
f|Who are the two main characters?|Joel and Ellie|Nathan and Elena|Lee and Clementine|Booker and Elizabeth|
f|What sound do the blind infected make?|Clicks|Whistles|Laughter|Bells|They’re called Clickers.
s|What was Joel’s daughter called?|Sarah|Tess|Riley|Marlene|
s|Why does Ellie matter so much?|She is immune|She is a doctor’s child|She knows a code|She can control the infected|
s|Who leads the Fireflies?|Marlene|Tommy|David|Bill|
s|In which city is the final hospital?|Salt Lake City|Boston|Pittsburgh|Denver|
s|What does Joel do at the end?|Takes Ellie away and lies to her about it|Leaves Ellie with Tommy|Lets the doctors operate|Joins the Fireflies|
# god-of-war--1
f|What is the name of Kratos’s son?|Atreus|Baldur|Magni|Tyr|
f|What is Kratos’s new weapon?|The Leviathan Axe|The Blade of Olympus|Mjölnir|The Spear of Destiny|
f|Which myths is this game built on?|Norse|Greek|Egyptian|Celtic|
s|What are they carrying to the highest peak?|His wife’s ashes|A magic seed|Thor’s hammer|A map|
s|Who is the stranger that attacks at the start?|Baldur|Thor|Heimdall|Odin|
s|Whose head travels with them and tells stories?|Mimir’s|Tyr’s|Ymir’s|Surtr’s|
s|What name did the giants have for Atreus?|Loki|Fenrir|Vidar|Bragi|
# elden-ring
f|What is the world called?|The Lands Between|Lordran|Lothric|Yharnam|
f|Which author helped build its myths?|George R. R. Martin|Brandon Sanderson|Neil Gaiman|Stephen King|
f|What is your spirit horse called?|Torrent|Roach|Epona|Agro|
f|What are you called in this world?|Tarnished|Hunter|Ashen One|Chosen Undead|
s|Who calls herself the Blade of Miquella?|Malenia|Ranni|Rennala|Melina|
s|Who holds back the stars?|Radahn|Godrick|Morgott|Rykard|
s|Who does Radagon turn out to be?|Queen Marika herself|Godfrey’s brother|A giant|Miquella|
s|Which boss follows Radagon at the very end?|The Elden Beast|Maliketh|The Fire Giant|Mohg|
# minecraft--1, minecraft-java-edition
f|What do you build a Nether portal from?|Obsidian|Netherrack|Iron blocks|Glowstone|
f|Which mob blows up next to you?|Creeper|Zombie|Enderman|Witch|
f|Who first created the game?|Markus Persson|Jens Bergensten|Eric Barone|Gabe Newell|He’s known as Notch.
f|How many wither skeleton skulls do you need to summon the Wither?|Three|One|Two|Four|
f|Which company bought Mojang in 2014?|Microsoft|Sony|Google|Nintendo|
f|What makes an Enderman angry?|Looking it in the eye|Running past it|Playing music|Carrying food|
f|What lives in the End?|The Ender Dragon|The Wither|The Warden|The Elder Guardian|
# portal-2
f|Who are the two co-op robots?|Atlas and P-body|Wheatley and Rick|Dog and Alyx|Curly and Turret|
f|Who voices Wheatley?|Stephen Merchant|Ricky Gervais|J.K. Simmons|Simon Pegg|
f|Who founded Aperture Science?|Cave Johnson|Wallace Breen|Doug Rattmann|Isaac Kleiner|
s|What does GLaDOS get turned into?|A potato battery|A turret|A cube|A toaster|
s|Which person was GLaDOS once?|Caroline|Chell|Judith|Alyx|
s|What did Cave Johnson want to make from lemons?|Exploding lemons to burn life’s house down|Endless lemonade|Clean energy|A new gel|
s|Where does the last portal open?|On the moon|Under the sea|In Black Mesa|In a wheat field|
# half-life-2
f|Which city does the story begin in?|City 17|City 13|New Mombasa|Rapture|
f|What does the Gravity Gun do?|Picks up and throws objects|Freezes enemies|Turns off gravity|Opens portals|
f|What is Alyx’s robot called?|Dog|Buddy|Lamarr|Rex|
f|Which engine did it introduce to most players?|Source|Unreal|CryEngine|Unity|
s|Who runs the city for the Combine?|Dr. Wallace Breen|The G-Man|Eli Vance|Father Grigori|
s|Which town is full of zombies and traps?|Ravenholm|Nova Prospekt|White Forest|Black Mesa East|
s|Who guides you through that town?|Father Grigori|Barney|Odessa Cubbage|Dr. Kleiner|
# bioshock, bioshock--1, bioshock--2
f|What is the underwater city called?|Rapture|Columbia|Atlantis|Lemuria|
f|Who built it?|Andrew Ryan|Zachary Comstock|Augustus Sinclair|Sander Cohen|
f|Who protects the Little Sisters?|Big Daddies|Splicers|Houdini|Turrets|
f|What gives people in the city their powers?|ADAM and plasmids|Vigors|Nanites|Mako|
s|Which phrase controls the main character?|Would you kindly|If you please|Rise and shine|Follow the light|
s|Who is Atlas really?|Frank Fontaine|Andrew Ryan|Dr. Suchong|Dr. Steinman|
s|How does Jack get to the city?|His plane crashes nearby|By submarine|He is born there|He sails in|
# mass-effect-2, mass-effect-2--1
f|What is Shepard’s ship called?|Normandy|Tempest|Pillar of Autumn|Destiny Ascension|
f|What species is Garrus?|Turian|Salarian|Krogan|Quarian|
f|Who voices the Illusive Man?|Martin Sheen|Keith David|Lance Henriksen|Seth Green|
s|What happens to Shepard at the start?|Shepard dies|Shepard retires|Shepard is arrested|Shepard loses the ship to pirates|
s|Which group brings Shepard back?|Cerberus|The Alliance|The Spectres|The Shadow Broker|
s|Who is taking human colonists?|The Collectors|The Geth|The Rachni|The Batarians|
s|Which relay leads to the final mission?|Omega-4|Charon|Mu|Alpha|
# the-elder-scrolls-v-skyrim, the-elder-scrolls-v-skyrim--1, the-elder-scrolls-v-skyrim-special-edition
f|What are you called when your power is revealed?|Dragonborn|Nerevarine|Listener|Vault Dweller|
f|Which housecarl is “sworn to carry your burdens”?|Lydia|Serana|Aela|Jenassa|
f|What ended many guards’ days as adventurers?|An arrow to the knee|A dragon|Too much mead|A lost bet|
f|Who are the two sides of the civil war?|Stormcloaks and the Imperial Legion|Companions and Thieves|Thalmor and Blades|Nords and Falmer|
s|What saves you from being executed at the start?|A dragon attack|A royal pardon|A prison break|A storm|
s|Which dragon is the main enemy?|Alduin|Paarthurnax|Odahviing|Durnehviir|
s|Who lives at the top of the Throat of the World?|Paarthurnax|Arngeir|Ulfric|Delphine|
# the-legend-of-zelda-breath-of-the-wild
f|How long has Link been asleep?|100 years|7 years|10 years|1,000 years|
f|What does Link use to glide?|A paraglider|A cape|A leaf|A cloud|
f|What do you give Hestu to carry more?|Korok seeds|Rupees|Spirit orbs|Ancient cores|
f|How many shrines are in the main game?|120|64|90|200|
s|Who is the old man on the Great Plateau?|The ghost of King Rhoam|Impa’s brother|Ganon in disguise|A Sheikah monk|
s|Which champion belonged to the Zora?|Mipha|Urbosa|Revali|Daruk|
s|What had taken over the Divine Beasts?|Pieces of Ganon|The Yiga Clan|Twinrova|The Sheikah|
# the-legend-of-zelda-ocarina-of-time, the-legend-of-zelda-ocarina-of-time-3d
f|What is Link’s fairy called?|Navi|Tatl|Midna|Fi|
f|What is the horse called?|Epona|Roach|Agro|Torrent|
f|Where is the Master Sword kept?|The Temple of Time|The Water Temple|Lon Lon Ranch|Death Mountain|
s|How many years does Link sleep?|Seven|Three|Ten|One hundred|
s|Who is Sheik?|Princess Zelda|Impa|Nabooru|Malon|
s|Which people does Ganondorf come from?|Gerudo|Sheikah|Zora|Goron|
# cyberpunk-2077
f|Who plays Johnny Silverhand?|Keanu Reeves|Idris Elba|Norman Reedus|Mads Mikkelsen|
f|What is the city called?|Night City|Neo-Tokyo|Los Santos|Detroit|
f|Which of these is not a starting life path?|Netrunner|Nomad|Street Kid|Corpo|
f|Which expansion adds Dogtown?|Phantom Liberty|Edgerunners|Blood and Wine|Night Corp|
s|Who is V’s best friend in the first act?|Jackie Welles|Dexter DeShawn|Takemura|River Ward|
s|What is stuck in V’s head?|The Relic|A bullet|A tracker|The Blackwall|Johnny’s mind is stored on it.
s|Who kills Saburo Arasaka?|His son Yorinobu|Johnny Silverhand|Adam Smasher|V|
# baldurs-gate-iii
f|Which tabletop game are its rules based on?|Dungeons & Dragons|Pathfinder|Warhammer|Shadowrun|
f|Which studio made it?|Larian Studios|BioWare|Obsidian|Owlcat|
f|What is put into your head at the start?|A mind flayer tadpole|A chip|A curse mark|A crown shard|
s|What is Astarion?|A vampire spawn|A werewolf|A devil|A mind flayer|
s|Which goddess does Shadowheart serve at first?|Shar|Selûne|Mystra|Lolth|
s|What is wrong with Karlach’s heart?|It is an infernal engine that burns her up|It was stolen|It is made of stone|It is cursed to stop at dawn|
s|What is the Emperor?|A mind flayer|A dragon|A lich|A god|
# resident-evil-4, resident-evil-4--1, resident-evil-4--2, resident-evil-4--3
f|Who is the main character?|Leon S. Kennedy|Chris Redfield|Ethan Winters|Carlos Oliveira|
f|Which country is it set in?|Spain|Romania|Italy|Portugal|
f|Who sells and upgrades your weapons?|The Merchant|The Duke|The Trader|Ada|
s|Who is Leon sent to save?|Ashley Graham|Sherry Birkin|Claire Redfield|Jill Valentine|She’s the US president’s daughter.
s|Which cult has taken her?|Los Iluminados|Umbrella|The Order|Tricell|
s|What is controlling the villagers?|Las Plagas|The T-virus|The mold|The G-virus|
s|Which old comrade fights Leon with a knife?|Jack Krauser|Albert Wesker|Luis Serra|Hunk|
# dark-souls, dark-souls-remastered
f|What is the land called?|Lordran|Lothric|Boletaria|Drangleic|
f|Where do you rest and refill your flask?|At bonfires|At inns|At statues|At shrines|
f|Which knight praises the sun?|Solaire of Astora|Siegmeyer of Catarina|Black Iron Tarkus|Oscar of Astora|
s|Which pair of bosses waits in Anor Londo?|Ornstein and Smough|Pinwheel and Nito|Gargoyles|Sif and Artorias|
s|Who is the last boss?|Gwyn, Lord of Cinder|Seath the Scaleless|Manus|Kalameet|
s|What animal is Sif?|A wolf|A cat|A crow|A dragon|
s|What must you do twice before reaching Sen’s Fortress?|Ring a bell|Light a torch|Kill a king|Open a gate|
# call-of-duty-4-modern-warfare
f|Who is the captain with the famous moustache?|Captain Price|Captain MacTavish|Sergeant Foley|General Shepherd|
f|Which mission has you crawl through Pripyat in a ghillie suit?|All Ghillied Up|Crew Expendable|Death From Above|Shock and Awe|
f|What is the new recruit’s nickname?|Soap|Ghost|Roach|Gaz|
s|Which mission begins on a cargo ship?|Crew Expendable|Blackout|The Bog|Heat|
s|Who is the main villain?|Imran Zakhaev|Vladimir Makarov|Raul Menendez|General Shepherd|
s|What happens to Sergeant Jackson?|He dies after a nuclear blast|He is captured|He retires|He turns traitor|
# undertale
f|Who made it?|Toby Fox|Eric Barone|Edmund McMillen|Lucas Pope|
f|Which skeleton brothers do you meet?|Sans and Papyrus|Manny and Glottis|Dem and Bones|Arial and Courier|Both are named after fonts.
f|How can you win without killing anyone?|By acting and showing mercy|By running away every time|By paying gold|You can’t|
s|Who finds you in the Ruins and looks after you?|Toriel|Undyne|Alphys|Muffet|
s|Who is Flowey really?|Asriel|Asgore|Gaster|Chara|
s|Which skeleton is the hardest fight of the no-mercy route?|Sans|Papyrus|Gaster|Neither|
# hades--1
f|Who do you play as?|Zagreus|Orpheus|Achilles|Theseus|
f|Who is his father?|Hades|Zeus|Poseidon|Ares|
f|Which studio made it?|Supergiant Games|Team Cherry|Motion Twin|Klei|
f|What is the name of the three-headed dog?|Cerberus|Argos|Orthrus|Hydra|
s|Why is he trying to escape?|To find his mother|To steal a crown|To fight Zeus|To win a bet|
s|Who is his mother?|Persephone|Nyx|Demeter|Aphrodite|
# final-fantasy-vii, final-fantasy-vii--5, final-fantasy-vii--6
f|What is the main character’s name?|Cloud|Squall|Tidus|Zidane|
f|Which city does the story begin in?|Midgar|Zanarkand|Balamb|Lindblum|
f|What do you slot into weapons to use magic?|Materia|Espers|Junctions|Runes|
f|Which company drains the planet’s energy?|Shinra|Umbrella|Aperture|Abstergo|
s|Who kills Aerith?|Sephiroth|Rufus|Hojo|Reno|
s|Whose memories has Cloud mixed up with his own?|Zack’s|Vincent’s|Cid’s|Barret’s|
s|What is Red XIII’s real name?|Nanaki|Bugenhagen|Seto|Godo|
# metal-gear-solid
f|What is the hero’s code name?|Solid Snake|Big Boss|Raiden|Gray Fox|
f|Which island is it set on?|Shadow Moses|Mother Base|Zanzibar|Alcatraz|
f|Which boss seems to read your memory card?|Psycho Mantis|Vulcan Raven|Sniper Wolf|Decoy Octopus|
s|Who is Snake’s twin?|Liquid Snake|Solidus|Gray Fox|Otacon|
s|What is the giant machine called?|Metal Gear REX|Metal Gear RAY|Shagohod|Sahelanthropus|
s|Who is the cyborg ninja?|Gray Fox|Raiden|Master Miller|Ocelot|
s|What is the hidden virus called?|FOXDIE|FOXALIVE|FOXHOUND|Les Enfants|
# fallout-new-vegas
f|What job does your character have?|Courier|Doctor|Sheriff|Miner|
f|What do people use as money?|Bottle caps|Bullets|Water|Gold|
f|Which studio made it?|Obsidian Entertainment|Bethesda Game Studios|BioWare|inXile|
s|Who shoots you at the start?|Benny|Mr. House|Caesar|Victor|
s|Which place is everyone fighting over?|Hoover Dam|Area 51|The Grand Canyon|Vault 13|
s|Who rules the New Vegas Strip?|Mr. House|Caesar|Colonel Moore|Yes Man|
s|Which robot helps you if you go your own way?|Yes Man|ED-E|Victor|Fisto|
# stardew-valley
f|Who made the game on his own?|Eric Barone|Toby Fox|Markus Persson|Jonathan Blow|He goes by ConcernedApe.
f|What is the town called?|Pelican Town|Mineral Town|Zuzu City|Portia|
f|Which big company has a store there?|Joja|Shinra|Umbrella|Aperture|
f|Who gave you the farm?|Your grandfather|Your aunt|The mayor|A stranger|
f|Which little creatures fix up the Community Center?|Junimos|Koroks|Slimes|Moogles|
f|How many days are in a season?|28|30|14|31|
# among-us
f|What are the traitors called?|Impostors|Aliens|Saboteurs|Spies|
f|What is the first map called?|The Skeld|Polus|MIRA HQ|The Airship|
f|Which studio made it?|Innersloth|Mediatonic|Klei|Landfall|
f|How do impostors move around in secret?|Through vents|Through walls|By teleporting|Underground|
f|What do players say when someone looks guilty?|Sus|GG|Clutch|Camper|
# super-mario-odyssey
f|What is Mario’s hat friend called?|Cappy|Tiara|F.L.U.D.D.|Navi|
f|What is the ship called?|The Odyssey|The Comet|The Koopa Cruiser|The Starship|
f|Which city is full of ordinary-looking people?|New Donk City|Bonneton|Fossil Falls|Tostarena|
f|What do you collect to power the ship?|Power Moons|Stars|Shines|Coins|
s|What is Bowser planning?|A wedding with Peach|To sink the sun|To steal every hat|A kart race|
s|Who has been kidnapped along with Peach?|Cappy’s sister, Tiara|Luigi|Pauline|Toad|
# halo-combat-evolved, halo-combat-evolved-anniversary
f|Which AI travels with Master Chief?|Cortana|EDI|SHODAN|GLaDOS|
f|What shape is Halo?|A ring|A sphere|A cube|A pyramid|
f|Which ship does the game begin on?|The Pillar of Autumn|The Normandy|In Amber Clad|The Infinity|
s|Which parasite gets loose?|The Flood|The Beast|The Swarm|The Locust|
s|What is Halo really for?|Starving the Flood by killing all life it could feed on|Travelling through time|Making weapons|Growing food|
s|How is the ring destroyed?|By blowing up the ship’s engines|By a nuclear missile|By shutting it down|By another ring|
`.trim().split(/^# /m).filter(Boolean)) {
  const [head, ...L] = block.trim().split('\n'), Q = L.map(l => { const [k, q, a, b, c, d, why] = l.split('|'); return {s: k === 's', q, a, w: [b, c, d], why} });
  for (const s of head.split(', ')) QUIZ[s] = Q;
}
