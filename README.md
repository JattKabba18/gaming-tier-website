# GGOAT

Pick the greatest game of all time, two at a time, then browse a library of about 10,000 games with a page for each one, reviews, loadouts and personal game lists.

Live at https://sidhucoding.github.io/gaming-tier-website/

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

## 3. Turn on accounts

Until you do this, reviews, lists and loadouts work but are saved only in each visitor's own browser.

1. Create a free project at https://supabase.com. Save the database password somewhere safe. The site never needs it.
2. Open **SQL Editor**, paste in everything from `supabase/schema.sql`, and press **Run**.
3. Open **Authentication > URL Configuration**. Set **Site URL** to `https://sidhucoding.github.io/gaming-tier-website/` and add `https://sidhucoding.github.io/gaming-tier-website/**` under **Redirect URLs**.
4. Choose how people log in, under **Authentication > Sign In / Providers**. The site shows a button only for what you turn on.
   - **Twitch:** you can use the Twitch application you already made. Turn on Twitch in Supabase, paste in the Client ID and Client Secret, and copy the **Callback URL** Supabase shows. In the Twitch console, add that address to the application's OAuth Redirect URLs.
   - **Email and password:** Supabase's built-in email only reaches your own team, so other people would never get a confirmation email. Either turn off **Confirm email**, or connect your own email service under **Authentication > Emails**. With it off, people can sign up with an address they don't own, and nobody can reset a forgotten password.
5. Open **Settings > API Keys** and copy the **Publishable key** (it starts with `sb_publishable_`). Copy the project address too: `https://YOURPROJECT.supabase.co`.
6. Paste both into `config.js` on GitHub and commit. Both are meant to be public. Never put a key that starts with `sb_secret_` in this repository.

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
