# GGOAT

Pick the greatest game of all time, two at a time. This version runs on GitHub Pages and loads game covers from IGDB.

Everything here is free. Parts 1 to 3 put the site online with covers. Part 4 (shared votes) is optional.

## 1. Get your IGDB keys

IGDB uses a Twitch login.

1. Sign in at https://dev.twitch.tv/console (make a Twitch account first if you need one) and turn on two-factor authentication in your Twitch security settings.
2. Choose **Register Your Application**. Name: anything, such as `ggoat-yourname`. OAuth Redirect URL: `http://localhost`. Category: Website Integration. Client Type: **Confidential**.
3. Open the application with **Manage**. Copy the **Client ID**, then press **New Secret** and copy the **Client Secret**.

Keep the secret private. It goes only into GitHub's secret store in the next part, never into a file.

## 2. Set up the GitHub repository

1. On https://github.com choose **New repository**. Name it (this one is `gaming-tier-website`) and make it **Public** (free Pages sites need that).
2. In the repository open **Settings > Secrets and variables > Actions > New repository secret** and add two secrets:
   - `IGDB_CLIENT_ID`
   - `IGDB_CLIENT_SECRET`
3. Open **Settings > Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.

## 3. Upload and publish

1. Unzip this folder. In the repository's **Code** tab choose **Add file > Upload files** and drag in everything inside the folder. Press **Commit changes**.
2. The publishing recipe is in a hidden folder that uploads often skip. If you don't see `.github` in the repository, choose **Add file > Create new file**, type `.github/workflows/publish.yml` as the name, paste in the contents of `publish-copy.txt`, and commit.
3. Open the **Actions** tab. The "Publish GGOAT" run takes a few minutes. When it turns green, the site is at `https://jattkabba18.github.io/gaming-tier-website/`.

Click the finished run to see how many covers were found and which are missing.

**A cover is missing or wrong?** Edit `tools/fixes.json` on GitHub: use the key from the report and the game's exact name on igdb.com. Saving the file publishes again.

## 4. Share votes between players (optional)

Without this, each person sees only their own champions.

1. Make a new Google Sheet, then open **Extensions > Apps Script**.
2. Delete what is there, paste in `votes/Code.gs`, and save.
3. Choose **Deploy > New deployment**, type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Press **Deploy** and allow access when Google asks. Google may warn that the app is unverified: it is your own script.
4. Copy the web app address (it ends in `/exec`), paste it between the quotes in `config.js` on GitHub, and commit.

The Sheet stores a random player number, their champions and a time. Anyone with the site can send votes, so treat the results as fun, not a secure poll.

## Good to know

- **Changing the games:** edit `data.js`. New games get covers at the next publish.
- **Weekly refresh:** covers are looked up again every Monday. GitHub pauses scheduled runs after 60 days without activity in a repository. Press **Enable workflow** in the Actions tab to resume.
- **Your own domain:** add it under **Settings > Pages > Custom domain**.
- **Moving from the Claude version:** champions saved there stay there. Each browser starts fresh here.
- **Picture sources:** covers and character pictures come from IGDB.com and belong to their publishers. Keep the IGDB credit in the footer. IGDB asks commercial projects to contact partner@igdb.com. Gun and console photos are listed under **Photo credits** on the site.
