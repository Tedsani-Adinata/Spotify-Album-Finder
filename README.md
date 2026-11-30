# Album Finder

![JavaScript](https://img.shields.io/badge/javascript-ES_Modules-3776AB?style=flat&logo=javascript&logoColor=white)
![Spotify API](https://img.shields.io/badge/spotify_api-PKCE-1DB954?style=flat&logo=spotify&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen?style=flat)
![GitHub stars](https://img.shields.io/github/stars/Tedsani-Adinata/Spotify-Album-Finder?style=flat&logo=github&color=blue)
![Last commit](https://img.shields.io/github/last-commit/Tedsani-Adinata/Spotify-Album-Finder?style=flat&color=brightgreen)

A lightweight client-side web app for searching artists via the Spotify Web API and browsing their complete discography of albums and singles with cover art, release year, and track counts.

Built with vanilla HTML, CSS, and ES Modules without frameworks, build tools, or a backend server.

## Preview

![Album Finder preview](docs/preview.png)

*Live app screenshots with a custom background photo. Spotify Development Mode limits live OAuth login to 5 allowlisted accounts.*

## Features

- **Spotify OAuth (Authorization Code with PKCE)**: browser-safe login flow without a Client Secret, paired with automatic token refresh stored in `sessionStorage`.
- **Artist search & picker**: searches artists via Spotify Search (`limit=5`) and lets you pick the right match from a clean vertical list.
- **Full album pagination**: fetches every album and single for the selected artist in batches of 10 (`offset`) until `next` is `null`, with live loading progress and abortable requests when switching artists quickly.
- **Direct Spotify links**: every album card opens the release directly on Spotify in a new tab (`rel="noopener noreferrer"`).
- **Monochrome slate glassmorphism UI**: dark theme by default with automatic light theme support (`prefers-color-scheme: light`), Poppins typography, responsive layout from phone to desktop, and full keyboard accessibility.
- **Custom photo background (no database)**: upload any personal image from the header icon button. The photo is resized locally via `<canvas>` and saved in `localStorage` behind a contrast scrim, with a one-click reset to the default monochrome background.
- **Resilient states & error handling**: skeleton loading, empty states, broken-image placeholders, and clear recovery actions for empty input, expired sessions (`401`), denied access (`403`), rate limits (`429` with `Retry-After`), and offline failures.

## Project Structure

```text
.
├── index.html          # Semantic HTML entrypoint
├── css/
│   └── style.css       # Design tokens, glassmorphism surfaces, responsive grid, accessibility fallbacks
├── js/
│   ├── auth.js         # CLIENT_ID & REDIRECT_URI constants, PKCE (SHA-256), auto-refresh token
│   ├── api.js          # Spotify Web API client (searchArtists, paginated getArtistAlbums)
│   ├── background.js   # Client-side custom background compression (<canvas>) & localStorage
│   ├── ui.js           # Safe DOM rendering using textContent (no innerHTML)
│   └── main.js         # App initialization, OAuth callback handling, and event wiring
├── docs/
│   ├── preview.png     # UI preview screenshot
│   ├── prd.md          # Product requirements document
│   └── design.md       # Visual design specification
├── .env.example        # Reference configuration notes
├── .gitignore
└── README.md
```

## Spotify Developer Setup

1. Open the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and sign in.
2. Make sure the **app owner account** has an active **Spotify Premium** subscription (required for Spotify Development Mode apps).
3. Click **Create app** and fill in:
   - **App name**: `Album Finder`
   - **App description**: short description of the app.
   - **Redirect URIs**: add `http://127.0.0.1:5500/` and click **Add**. Use the loopback IP `127.0.0.1` instead of `localhost`, matching the exact port and trailing slash.
   - **APIs/SDKs**: check **Web API**.
4. Accept the terms and click **Save**.
5. Open **Settings** (Basic Information) and copy the **Client ID**. Never expose or commit the **Client Secret**.
6. To let up to 4 other people test the app, add their Spotify email addresses under **User Management** (Development Mode allows up to 5 users total).

## Running Locally

1. Open `js/auth.js` and verify the constants at the top of the file match your Spotify Dashboard app:

   ```js
   export const CLIENT_ID = "YOUR_SPOTIFY_CLIENT_ID";
   export const REDIRECT_URI = "http://127.0.0.1:5500/";
   ```

2. Serve the project root on `127.0.0.1` with the same port as `REDIRECT_URI`:
   - **VS Code Live Server**: right-click `index.html` and select **Open with Live Server**, then verify the address bar shows `http://127.0.0.1:5500/` (not `localhost:5500`).
   - **Node (`npx serve`)**:

     ```bash
     npx serve -l tcp://127.0.0.1:5500
     ```

3. Open `http://127.0.0.1:5500/`, click **Log in with Spotify**, approve access, and search for any artist.

## Deploying (GitHub Pages or Netlify)

Because there is no build step, the repository deploys directly as static files.

### GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings -> Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
3. Copy your live URL (for example, `https://tedsani-adinata.github.io/Spotify-Album-Finder/`).

### Netlify

1. Import the GitHub repository in [Netlify](https://app.netlify.com/).
2. Leave **Build command** empty and set **Publish directory** to `.`.
3. Deploy and copy your live URL (for example, `https://<site-name>.netlify.app/`).

### Required Post-Deploy Step

1. In the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), open your app **Settings -> Edit**.
2. Add your production URL to **Redirect URIs** (exact match including `https://` and trailing `/`), click **Add**, and save.
3. Update `REDIRECT_URI` at the top of `js/auth.js` to match that exact production URL, then commit and push.

## Security & API Notes

- **Client-side OAuth safety**: uses Authorization Code with PKCE and a random `state` parameter. `CLIENT_ID` is public by design, while Client Secret is never used. Access and refresh tokens stay in `sessionStorage` and are cleared on log out.
- **XSS protection**: all API text is inserted with `textContent`, never `innerHTML`, and external URLs are verified to use `https://`.
- **Spotify Development Mode constraints**: Search `limit` is capped at 10 (this app uses 5), albums paginate 10 items per request until `next` is `null`, and removed Development Mode fields (`popularity`, `followers`, `label`, top tracks) are not used.
