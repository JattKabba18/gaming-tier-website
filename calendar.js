/* Tournaments, shows and famous players for news.html. Add a line when something new is announced.
   Checked 23 December 2026 against organisers' calendars, esports.gg, HLTV, TalkEsport, gaming.net and Wikipedia.
   EVENTS: first day | last day | name | game | where | e = esports, s = show or convention | note
   PLAYERS: name | real name | country | game | cover (IGDB slug) | what they are known for | where they stream (Twitch, Kick, SOOP or Huya) | Instagram (X if none) | Twitch name, for the Live now button | p = pro, s = streamer.
   Accounts were checked on 24 December 2026 against Wikidata, the players' own pages and Esports Charts.
   Pictures: put a photo you are allowed to use in the players folder, named after the player, such as faker.jpg or kai-cenat.png. Without one, the card shows their game. */
window.EVENTS = `
2027-01-03|2027-01-10|Awesome Games Done Quick 2027|Speedrunning for charity|Atlanta, United States, and online|s
2027-01-11|2027-01-31|VCT 2027 Kickoffs|Valorant|Bangkok, São Paulo, Berlin and Hangzhou|e|Dates are for the Pacific league
2027-01-14|2027-01-23|MLBB M8 World Championship knockouts|Mobile Legends: Bang Bang|Istanbul, Türkiye|e
2027-01-14|2027-01-24|BLAST Bounty 2027 Season 1|Counter-Strike 2|Attard, Malta|e
2027-01-15|2027-01-17|Evo Singapore 2027|Fighting games|Singapore|e
2027-01-17|2027-01-24|PGL Bucharest 2027|Counter-Strike 2|Bucharest, Romania|e
2027-01-21|2027-01-24|Taipei Game Show 2027|All kinds of games|Taipei, Taiwan|s
2027-01-27|2027-02-07|IEM Kraków 2027|Counter-Strike 2|Kraków, Poland|e
2027-02-13|2027-02-21|PGL Cluj-Napoca 2027|Counter-Strike 2|Cluj-Napoca, Romania|e
2027-02-19|2027-02-21|gamescom lan 2027|All kinds of games|Cologne, Germany|s
2027-02-20|2027-03-07|Valorant Masters Seoul 2027|Valorant|Seoul, South Korea|e
2027-03-06|2027-03-14|ESL Pro League Season 25|Counter-Strike 2|Stockholm, Sweden|e
2027-03-10|2027-03-14|Capcom Cup 13|Street Fighter 6|Tokyo, Japan|e
2027-03-19|2027-03-28|BLAST Open Singapore 2027|Counter-Strike 2|Singapore|e
2027-03-20|2027-03-28|PGL Łódź 2027|Counter-Strike 2|Łódź, Poland|e
2027-03-26|2027-03-28|Evo Brazil 2027|Fighting games|São Paulo, Brazil|e
2027-04-02|2027-04-04|DreamHack Birmingham 2027|LAN party and esports|Birmingham, United Kingdom|s
2027-04-05|2027-04-11|IEM USA 2027|Counter-Strike 2|United States|e
2027-04-12|2027-04-19|London Games Festival 2027|All kinds of games|London, United Kingdom|s
2027-04-17|2027-04-25|PGL Ulaanbaatar 2027|Counter-Strike 2|Ulaanbaatar, Mongolia|e
2027-04-22|2027-04-25|PAX East 2027|All kinds of games|Boston, United States|s
2027-04-22|2027-04-25|gamescom latam 2027|All kinds of games|São Paulo, Brazil|s
2027-04-29|2027-05-01|Evo Japan 2027|Fighting games|Tokyo, Japan|e
2027-05-03|2027-05-09|IEM Rio 2027|Counter-Strike 2|Rio de Janeiro, Brazil|e
2027-05-10|2027-05-23|BLAST Open Ulaanbaatar 2027|Counter-Strike 2|Ulaanbaatar, Mongolia|e
2027-05-21|2027-05-23|BitSummit 2027|Indie games|Kyoto, Japan|s
2027-05-31|2027-06-20|FiRe Major Buenos Aires 2027|Counter-Strike 2|Buenos Aires, Argentina|e|The first of the year’s two Majors
2027-06-05|2027-06-20|Valorant Masters Valencia 2027|Valorant|Valencia, Spain|e
2027-06-18|2027-06-20|DreamHack Anaheim 2027|LAN party and esports|Anaheim, United States|s
2027-07-20|2027-08-01|Esports World Cup 2027|Many games|Riyadh, Saudi Arabia|e|Dates are for Counter-Strike 2. The full schedule is still to come
2027-08-12|2027-08-15|IEM Cologne 2027 finals|Counter-Strike 2|Cologne, Germany|e
2027-08-17|2027-08-29|CS Asia Championships 2027|Counter-Strike 2|China|e
2027-08-25|2027-08-29|gamescom 2027|All kinds of games|Cologne, Germany|s
2027-09-03|2027-09-06|PAX West 2027|All kinds of games|Seattle, United States|s
2027-09-16|2027-09-20|Tokyo Game Show 2027|All kinds of games|Chiba, Japan|s
2027-09-16|2027-10-10|Valorant Champions 2027|Valorant|Austin, United States|e|The Valorant world championship
2027-10-08|2027-10-10|PAX Aus 2027|All kinds of games|Melbourne, Australia|s
2027-10-08|2027-10-17|BLAST Open Malta 2027|Counter-Strike 2|Attard, Malta|e
2027-10-09|2027-10-17|PGL Singapore 2027|Counter-Strike 2|Singapore|e
2027-10-21|2027-10-24|gamescom asia x Thailand Game Show 2027|All kinds of games|Bangkok, Thailand|s
2027-10-28|2027-10-31|Paris Games Week 2027|All kinds of games|Paris, France|s
2027-11-08|2027-11-14|BLAST Rivals Hong Kong 2027|Counter-Strike 2|Hong Kong|e
2027-11-22|2027-12-12|Perfect World Shanghai Major 2027|Counter-Strike 2|Shanghai, China|e|The second of the year’s two Majors
2027-12-03|2027-12-05|DreamHack Stockholm 2027|LAN party and esports|Stockholm, Sweden|s`.trim().split('\n').map(l => { const [a, b, n, g, w, k, x] = l.split('|'); return {a, b, n, g, w, k, x} });
/* announced, but without days yet */
window.LATER = ['Mid-Season Invitational 2027, League of Legends, in Valencia, Spain', 'League of Legends World Championship 2027, in Japan and South Korea', 'First Stand 2027, League of Legends, in China', 'Esports Nations Cup, in Riyadh, November 2027', 'PUBG Mobile World Cup 2027, in summer'];
window.PLAYERS = `
Faker|Lee Sang-hyeok|South Korea|League of Legends|league-of-legends|Six world titles, more than any other player, and a record ten Korean league titles.|SOOP https://www.sooplive.com/station/leesh2148|Instagram https://www.instagram.com/faker/||p
ZywOo|Mathieu Herbaut|France|Counter-Strike 2|counter-strike-2|The first player HLTV has named the best in the world four times: 2019, 2020, 2023 and 2025.|Twitch https://www.twitch.tv/cs_zywoo|Instagram https://www.instagram.com/cs_zywoo/|cs_zywoo|p
s1mple|Oleksandr Kostyliev|Ukraine|Counter-Strike|counter-strike-global-offensive|Three-time HLTV player of the year, and the star of the 2021 Stockholm Major winners.|Twitch https://www.twitch.tv/s1mple|Instagram https://www.instagram.com/s1mpleo/|s1mple|p
donk|Danil Kryshkovets|Russia|Counter-Strike 2|counter-strike-2|The youngest HLTV player of the year, at 17, after winning the 2024 Shanghai Major.|Twitch https://www.twitch.tv/donk1437|Instagram https://www.instagram.com/donk1221/|donk1437|p
NiKo|Nikola Kovač|Bosnia and Herzegovina|Counter-Strike 2|counter-strike-2|Ten years in a row in HLTV’s top 20, and a first Major title in Cologne in 2026.|Twitch https://www.twitch.tv/niko|Instagram https://www.instagram.com/csgoniko/|niko|p
FalleN|Gabriel Toledo|Brazil|Counter-Strike 2|counter-strike-2|Won two Majors in 2016 and a third in 2026, ten years later.|Twitch https://www.twitch.tv/gafallen|Instagram https://www.instagram.com/fallen/|gafallen|p
Caps|Rasmus Winther|Denmark|League of Legends|league-of-legends|Eighteen European titles and two world finals. In 2026 he joined Faker and Uzi in the Hall of Legends.|Twitch https://www.twitch.tv/caps|Instagram https://www.instagram.com/g2.caps_/|caps|p
Uzi|Jian Zihao|China|League of Legends|league-of-legends|Many people’s pick for the greatest bot laner ever, and the 2018 Mid-Season Invitational champion.|Huya https://www.huya.com/100|X https://x.com/UziQ4Q||p
TenZ|Tyson Ngo|Canada|Valorant|valorant|Won Valorant’s first international event, Masters Reykjavík 2021, with Sentinels.|Twitch https://www.twitch.tv/tenz|Instagram https://www.instagram.com/tenzofficial/|tenz|p
N0tail|Johan Sundstein|Denmark|Dota 2|dota-2|Won The International two years running, 2018 and 2019, with OG.|Twitch https://www.twitch.tv/bigdaddy|Instagram https://www.instagram.com/og_n0tail/|bigdaddy|p
SumaiL|Syed Sumail Hassan|Pakistan|Dota 2|dota-2|Won The International 2015 at 16, in his first year as a pro.|Twitch https://www.twitch.tv/sumayyl|Instagram https://www.instagram.com/ssumayl/|sumayyl|p
Daigo|Daigo Umehara|Japan|Street Fighter|street-fighter-6|“The Beast”: six Evo titles, and many people’s pick for the greatest Street Fighter player.|Twitch https://www.twitch.tv/daigothebeastv|Instagram https://www.instagram.com/daigothebeast/|daigothebeastv|p
MenaRD|Saul Leonardo Mena|Dominican Republic|Street Fighter 6|street-fighter-6|Two Capcom Cups and four Evo titles.|Twitch https://www.twitch.tv/mena_rdonline|Instagram https://www.instagram.com/saulmenard/|mena_rdonline|p
Arslan Ash|Arslan Siddique|Pakistan|Tekken|tekken-8|Came out of Lahore to win eight Evo titles.|Twitch https://www.twitch.tv/arslanash95|Instagram https://www.instagram.com/arslan.ash/|arslanash95|p
SonicFox|Dominique McLean|United States|Mortal Kombat and more|mortal-kombat-1|Eight Evo titles across five fighting game series.|Twitch https://www.twitch.tv/sonicfox|X https://x.com/SonicFox|sonicfox|p
Serral|Joona Sotala|Finland|StarCraft II|starcraft-ii-wings-of-liberty|The first world champion from outside Korea, in 2018. He has won it twice more since.|Twitch https://www.twitch.tv/serral|Instagram https://www.instagram.com/serral_sc2/|serral|p
Bugha|Kyle Giersdorf|United States|Fortnite|fortnite|Won the solo Fortnite World Cup in 2019, at 16.|Twitch https://www.twitch.tv/bugha|Instagram https://www.instagram.com/bugha/|bugha|p
Scump|Seth Abner|United States|Call of Duty|call-of-duty-warzone|The face of OpTic for much of his career, and the 2017 Call of Duty world champion.|Twitch https://www.twitch.tv/scump|Instagram https://www.instagram.com/scumpabner/|scump|p
ImperialHal|Phillip Dosen|United States|Apex Legends|apex-legends|Won three Apex Legends Global Series events with TSM before moving to Team Falcons.|Twitch https://www.twitch.tv/imperialhal__|Instagram https://www.instagram.com/imperialhal/|imperialhal__|p
Hungrybox|Juan DeBiedma|United States and Argentina|Super Smash Bros. Melee|super-smash-bros-melee|One of Melee’s “Five Gods”, and the best Jigglypuff there has been.|Twitch https://www.twitch.tv/hungrybox|Instagram https://www.instagram.com/liquidhbox/|hungrybox|p
Ninja|Tyler Blevins|United States|Fortnite|fortnite|Broke Twitch’s viewing record in 2018, playing Fortnite with Drake and Travis Scott.|Twitch https://www.twitch.tv/ninja|Instagram https://www.instagram.com/ninja/|ninja|s
shroud|Michael Grzesiek|Canada|Shooters of every kind|valorant|A Counter-Strike pro who became a full-time streamer with one of Twitch’s biggest followings.|Twitch https://www.twitch.tv/shroud|Instagram https://www.instagram.com/shroud/|shroud|s
Kai Cenat|Kai Cenat|United States|Variety|grand-theft-auto-v|The most followed and most subscribed streamer on Twitch in 2026.|Twitch https://www.twitch.tv/kaicenat|Instagram https://www.instagram.com/kaicenat/|kaicenat|s
Ibai|Ibai Llanos|Spain|Variety and esports|league-of-legends|Went from casting esports to running La Velada del Año, the most watched broadcast on Twitch.|Twitch https://www.twitch.tv/ibai|Instagram https://www.instagram.com/ibaillanos/|ibai|s
xQc|Félix Lengyel|Canada|Overwatch, then everything|overwatch|Played in the first Overwatch League season, then became one of the biggest streamers anywhere.|Kick https://kick.com/xqc|Instagram https://www.instagram.com/xqcow1/|xqc|s
Pokimane|Imane Anys|Morocco and Canada|Valorant and Fortnite|valorant|The most followed woman on Twitch, and a founder of OfflineTV.|Twitch https://www.twitch.tv/pokimane|Instagram https://www.instagram.com/pokimanelol/|pokimane|s
Valkyrae|Rachell Hofstetter|United States|Among Us and Fortnite|among-us|Content Creator of the Year at The Game Awards 2020, and a co-owner of 100 Thieves.|Twitch https://www.twitch.tv/valkyrae|Instagram https://www.instagram.com/valkyrae/|valkyrae|s
summit1g|Jaryd Lazar|United States|Variety|sea-of-thieves|A Counter-Strike pro turned streamer, at home in Tarkov, GTA and Sea of Thieves.|Twitch https://www.twitch.tv/summit1g|Instagram https://www.instagram.com/realsummit1g/|summit1g|s`.trim().split('\n').map(l => { const [n, r, c, g, k, x, l1, l2, t, y] = l.split('|'); return {n, r, c, g, k, x, l: [l1, l2].filter(Boolean).map(s => s.split(' ')), t, y} });
