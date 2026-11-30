# Album Finder

![JavaScript](https://img.shields.io/badge/javascript-ES_Modules-3776AB?style=flat&logo=javascript&logoColor=white)
![Spotify API](https://img.shields.io/badge/spotify_api-PKCE-1DB954?style=flat&logo=spotify&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen?style=flat)
![GitHub stars](https://img.shields.io/github/stars/Tedsani-Adinata/Spotify-Album-Finder?style=flat&logo=github&color=blue)
![Last commit](https://img.shields.io/github/last-commit/Tedsani-Adinata/Spotify-Album-Finder?style=flat&color=brightgreen)

Search any artist on Spotify and browse every album and single they have released, all on one page. It runs straight in the browser with vanilla HTML, CSS, and ES Modules, with no build step or backend server.

## What It Does

Log in with Spotify using Authorization Code with PKCE, type an artist name, and pick the match you want. If Spotify returns a single artist, the app skips the picker and loads their releases right away.

Because Spotify caps album responses in Development Mode, the app pages through results 10 at a time until the full discography arrives. You can watch the count tick up while it loads, and clicking another artist mid-load drops the previous request. Clicking any cover opens that release on Spotify in a new tab.

You can also pick your own background photo from the header icon. The browser resizes the photo on a `<canvas>` so it fits in `localStorage`, then places a scrim over it to keep text readable. One click on the reset icon brings the default backdrop back. The interface defaults to dark slate glassmorphism and switches automatically if your device uses light mode.

## Setup on Spotify Dashboard

Before running the app locally, register a Spotify app so you have your own Client ID:

1. Sign in to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard). Make sure the owner account has an active Spotify Premium subscription, which Spotify requires for Development Mode apps.
2. Create a new app and check Web API under APIs/SDKs.
3. Under Redirect URIs, add `http://127.0.0.1:5500/` and save. Use `127.0.0.1` instead of `localhost`, keeping the exact port and trailing slash.
4. Copy the Client ID from Basic Information. Keep the Client Secret private and never put it in client-side code.
5. If you want others to test your app, add their Spotify emails under User Management. Development Mode allows up to 5 accounts in total.

## Running Locally

Open `js/auth.js` and update the two constants at the top of the file to match your dashboard app:

```js
export const CLIENT_ID = "YOUR_SPOTIFY_CLIENT_ID";
export const REDIRECT_URI = "http://127.0.0.1:5500/";
```

Serve the repository root on `127.0.0.1:5500`. In VS Code, right-click `index.html` and choose Open with Live Server, then make sure the address bar reads `http://127.0.0.1:5500/`. If you prefer the terminal:

```bash
npx serve -l tcp://127.0.0.1:5500
```

Open `http://127.0.0.1:5500/`, click Log in with Spotify, approve access, and start searching.

## Deploying as a Static Site

Since there is nothing to compile, you can host the repository as-is on GitHub Pages or Netlify.

- On GitHub Pages, open Settings -> Pages, deploy from `main` at `/ (root)`, and copy the live URL (for example, `https://tedsani-adinata.github.io/Spotify-Album-Finder/`).
- On Netlify, import the repository, leave the build command empty, and set the publish directory to `.`.

After deploying, add your live HTTPS URL (including the trailing slash) to Redirect URIs in the Spotify Developer Dashboard, update `REDIRECT_URI` in `js/auth.js` to match, and push the change.

## Project Files

```text
.
├── index.html          # Main page markup
├── css/
│   └── style.css       # Theme tokens, glassmorphism styles, responsive grid
├── js/
│   ├── auth.js         # Client config, PKCE login (SHA-256), token refresh
│   ├── api.js          # Artist search and paginated album requests
│   ├── background.js   # Local image compression (<canvas>) and storage
│   ├── ui.js           # DOM rendering via textContent (no innerHTML)
│   └── main.js         # App startup, OAuth callback, event handlers
├── docs/
│   ├── prd.md          # Product requirements
│   └── design.md       # Visual specification
├── .env.example        # Config reference notes
├── .gitignore
└── README.md
```

## Good to Know

- Tokens stay in `sessionStorage` while your tab is open, refresh automatically before they expire, and clear as soon as you log out.
- The app writes all Spotify data with `textContent` instead of `innerHTML` and verifies that external links use `https://`.
- Spotify's Development Mode applies a tight rate limit. Clicking through several artists with big discographies back to back can trigger a `429 Too Many Requests` response. Wait a moment and click Try again.
