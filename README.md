# KaaTia

Pick the greatest game of all time, two at a time, then browse a library of about 10,000 games with a page for each one, reviews, loadouts and personal game lists.

Address: https://kaatia.com (first published at https://sidhucoding.github.io/kaatia/, which forwards there once the domain is connected)

Every change on the `main` branch publishes the site again. It also publishes itself every Monday to pick up new games, scores and covers, and every hour to refresh the headlines, streams and schedules on the News and esports page. Tournaments, shows and famous players are lists in `calendar.js`; add a line when something new is announced.

## 1. IGDB keys (done)

Saved under **Settings > Secrets and variables > Actions**. They fill the library, covers and character pictures. If they ever stop working, make a new secret at https://dev.twitch.tv/console and update it there.

## 2. Where things are

| File | What it does |
|---|---|
| `data.js` | The arenas and their contenders |
| `tools/fixes.json` | Corrects a wrong or missing cover |
| `tools/build.mjs` | Builds the library from IGDB when the site publishes |
| `config.js` | Turns accounts on |
| `supabase/schema.sql` | The database and its rules |
| `site.css`, `home.css`, `pages.css` | The look |

After each publish, open the run in the **Actions** tab to see how many games and covers were found.

## 3. Accounts

Accounts run on the Supabase project `ggoat` (free plan, Canada). `supabase/schema.sql` is already installed, and its address and public key are in `config.js`. Never put a key that starts with `sb_secret_` in this repository.

Settings only you can change, at https://supabase.com/dashboard:

1. **Authentication > URL Configuration.** Set **Site URL** to `https://kaatia.com/` and add `https://kaatia.com/**` under **Redirect URLs**. Keep `https://sidhucoding.github.io/kaatia/**` there until the domain works.
2. **Authentication > Sign In / Providers > Email.** Supabase's built-in email only reaches your own team, so with **Confirm email** on, nobody else can finish signing up. Either:
   - turn **Confirm email** off. Anyone can sign up right away, but people can use an address they don't own, and a forgotten password can't be reset; or
   - keep it on and connect an email service under **Authentication > Emails > SMTP Settings**. The site then shows "Forgot your password?" by itself.
   Turn it back on, with an email service, before you add Google login.
3. **Steam.** Get a key at https://steamcommunity.com/dev/apikey (domain: `kaatia.com`). Save it under **Edge Functions > Secrets** with the name `STEAM_API_KEY`. Nowhere else: Steam's rules say to keep it secret. The code that uses it is `supabase/functions/steam/index.ts`.
4. **Google and Discord login.** Make an app at https://console.cloud.google.com/auth and https://discord.com/developers/applications, with this redirect address in both: `https://nuusqaloznxjunlszhzm.supabase.co/auth/v1/callback`. Paste each Client ID and Client Secret under **Sign In / Providers**. The button appears on the site by itself. The secrets go nowhere else. In Google, also add `https://kaatia.com/login.html` under **Authorized redirect URIs**: with `googleId` filled in in `config.js`, Google returns there, so people see this site's address and not Supabase's.

### Xbox (optional)
Until its key is saved, Xbox says "Coming soon" under Connections. Save the key under **Edge Functions > Secrets**, nowhere else. It works right away.
- **Xbox:** log in at https://xbl.io and create an API key. Name: `OPENXBL_API_KEY`. OpenXBL is independent, not Microsoft. The free plan answers 150 questions an hour, and linking or refreshing one person takes up to 8.

The code is `supabase/functions/platforms/index.ts`. It can also read RetroAchievements, but the site doesn't offer that. PlayStation, Nintendo, Epic and GOG have no official way to read someone's games, so people type those hours in.

### Addresses
Links leave out `.html`: GitHub Pages opens `profile.html` when someone asks for `profile`. Old links with `.html` still work.

### Login and sign up pages
`login.html` and `signup.html` hold the forms that `account.js` draws. Their moving background is in `backs.js`. `login.html` also takes people coming back from Google.
- `welcome.html`: new Google and Discord players choose a username (and a picture) here

### Short names in search
`nick.js` holds the short names players use (`gta=grand theft auto`), one line for each, and the matching for every search box. Add a line to teach it a new one.

### Blocked words
`words.js` checks while people type, and `supabase/schema.sql` checks again when it's saved. The lists are in ROT13. Change both together.

## 4. Looking after it

- **Feedback:** posts are in **Table Editor > feedback**. Change `status` to `planned`, `doing`, `done` or `closed` and it shows on the board.
- **Reports:** people can report a review, loadout, list or feedback post. Read them in Supabase under **Table Editor > reports**, and delete the row they point to if it breaks your rules.
- **Removing someone:** delete them under **Authentication > Users**. Everything they wrote goes with them.
- **Free plan:** Supabase can pause a free project that nobody uses for a while. Open the dashboard and press **Restore** to bring it back.
- **Scheduled publishing:** GitHub pauses it after 60 days without activity. Press **Enable workflow** in the Actions tab.
- **Your own domain:** add it under **Settings > Pages**, then update the addresses in step 3 above.

## Legal pages, changelog and footer

`terms.html`, `privacy.html` and `credits.html` are plain pages: edit the text and the date at the top. Put an email address in `contact` in `config.js` so people can reach you privately. Add news to the top of `changelog.js`. The footer links are in `shell.js` under `COLS`: give Discord or Cookie settings an address and the "Soon" label goes away. Keep Riot's notice on the credits page and on arenas that use Riot art, because its policy asks for it.

## Pictures of famous players

Put photos you are allowed to use in the `players` folder, named after the player in small letters: `faker.jpg`, `kai-cenat.png`. They appear on the News page after the next publish. A card without a photo shows the player's game.

## Credits

Game details, covers and character pictures come from [IGDB.com](https://www.igdb.com). Valorant art and League of Legends art belong to Riot Games and are used under its "Legal Jibber Jabber" policy, which allows free fan projects only. Pictures of guns, maps, cars and characters are listed in `pictures.js`: each line is an arena entry and the address its picture loads from, so one that stops working can be swapped there. Console photos are from Wikimedia Commons, credited on the site. The site uses [supabase-js](https://github.com/supabase/supabase-js) (MIT licence).
