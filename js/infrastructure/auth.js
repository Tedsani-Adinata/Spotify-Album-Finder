// Ganti nilai ini dengan Client ID dari Spotify Developer Dashboard.
export const CLIENT_ID = "1d2eaf7bff9247da8ec9ab55708f05ec";

// Harus sama persis dengan Redirect URI di dashboard, wajib memakai 127.0.0.1.
export const REDIRECT_URI = "http://127.0.0.1:5500/";

const SPOTIFY_AUTH_URL = "https://accounts.spotify.com/authorize";
const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
// Perbarui token 60 detik sebelum kedaluwarsa agar request tidak gagal di tengah jalan.
const REFRESH_BUFFER_MS = 60_000;

const STORAGE_KEYS = {
  accessToken: "spotify_access_token",
  refreshToken: "spotify_refresh_token",
  expiresAt: "spotify_expires_at",
  codeVerifier: "spotify_code_verifier",
  authState: "spotify_auth_state",
};

// Karakter 64-simbol valid RFC 7636 agar pembagian modulo 64 bebas bias.
const PKCE_CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

let inFlightRefresh = null;

const PLACEHOLDER_CLIENT_IDS = new Set([
  "ISI_CLIENT_ID_ANDA",
  "YOUR_SPOTIFY_CLIENT_ID",
]);

function isClientIdConfigured() {
  return Boolean(CLIENT_ID) && !PLACEHOLDER_CLIENT_IDS.has(CLIENT_ID);
}

function generateRandomString(length) {
  const randomBytes = new Uint8Array(length);
  window.crypto.getRandomValues(randomBytes);

  let result = "";
  for (const byte of randomBytes) {
    result += PKCE_CHARSET[byte % PKCE_CHARSET.length];
  }
  return result;
}

async function createCodeChallenge(verifier) {
  const encoded = new TextEncoder().encode(verifier);
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  const base64 = btoa(String.fromCharCode(...new Uint8Array(digest)));
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function clearTempAuthData() {
  sessionStorage.removeItem(STORAGE_KEYS.codeVerifier);
  sessionStorage.removeItem(STORAGE_KEYS.authState);
}

function clearSession() {
  for (const key of Object.values(STORAGE_KEYS)) {
    sessionStorage.removeItem(key);
  }
}

function saveTokenSession(tokenData) {
  const expiresInSeconds = Number(tokenData.expires_in) || 3600;
  const expiresAt = Date.now() + expiresInSeconds * 1000;

  sessionStorage.setItem(STORAGE_KEYS.accessToken, tokenData.access_token);
  sessionStorage.setItem(STORAGE_KEYS.expiresAt, String(expiresAt));

  // Spotify tidak selalu mengirim refresh_token baru saat refresh, jadi simpan yang lama bila kosong.
  if (tokenData.refresh_token) {
    sessionStorage.setItem(STORAGE_KEYS.refreshToken, tokenData.refresh_token);
  }
}

function cleanAuthParamsFromUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete("code");
  url.searchParams.delete("state");
  url.searchParams.delete("error");
  window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
}

export async function loginWithSpotify() {
  if (!isClientIdConfigured()) {
    throw new Error(
      "Client ID is not set. Open js/infrastructure/auth.js and replace CLIENT_ID with your Client ID from the Spotify Developer Dashboard."
    );
  }

  // Web Crypto API (SHA-256) hanya tersedia di konteks aman seperti http://127.0.0.1 atau HTTPS.
  if (!window.crypto?.subtle) {
    throw new Error(
      "Web Crypto API is not available on this address. Open the app via http://127.0.0.1 or HTTPS."
    );
  }

  const codeVerifier = generateRandomString(64);
  const state = generateRandomString(16);
  const codeChallenge = await createCodeChallenge(codeVerifier);

  sessionStorage.setItem(STORAGE_KEYS.codeVerifier, codeVerifier);
  sessionStorage.setItem(STORAGE_KEYS.authState, state);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    code_challenge_method: "S256",
    code_challenge: codeChallenge,
    state,
  });

  window.location.assign(`${SPOTIFY_AUTH_URL}?${params.toString()}`);
}

export async function handleAuthCallback() {
  const params = new URLSearchParams(window.location.search);
  const error = params.get("error");
  const code = params.get("code");
  const returnedState = params.get("state");

  if (error) {
    clearTempAuthData();
    cleanAuthParamsFromUrl();

    const message =
      error === "access_denied"
        ? "Login was canceled on Spotify. Click the button to try again."
        : `Spotify login was declined (${error}). Please try again.`;

    return { handled: true, ok: false, error: message };
  }

  if (!code) {
    return { handled: false, ok: true };
  }

  const savedState = sessionStorage.getItem(STORAGE_KEYS.authState);
  const codeVerifier = sessionStorage.getItem(STORAGE_KEYS.codeVerifier);

  clearTempAuthData();
  cleanAuthParamsFromUrl();

  if (!savedState || returnedState !== savedState || !codeVerifier) {
    return {
      handled: true,
      ok: false,
      error: "Your login session is invalid or expired. Please log in again.",
    };
  }

  try {
    const body = new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: "authorization_code",
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: codeVerifier,
    });

    const response = await fetch(SPOTIFY_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.access_token) {
      return {
        handled: true,
        ok: false,
        error:
          "Could not exchange the login code for a Spotify token. Make sure CLIENT_ID and REDIRECT_URI in js/infrastructure/auth.js match your Spotify Dashboard exactly.",
      };
    }

    saveTokenSession(data);
    return { handled: true, ok: true };
  } catch {
    return {
      handled: true,
      ok: false,
      error:
        "Connection failed while finishing Spotify login. Check your internet connection and try again.",
    };
  }
}

export async function refreshAccessToken() {
  const refreshToken = sessionStorage.getItem(STORAGE_KEYS.refreshToken);
  if (!refreshToken || !isClientIdConfigured()) {
    clearSession();
    return null;
  }

  // Satukan panggilan refresh yang terjadi bersamaan agar refresh_token tidak terpakai ganda.
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = (async () => {
    const body = new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    });

    const response = await fetch(SPOTIFY_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.access_token) {
      clearSession();
      return null;
    }

    saveTokenSession(data);
    return data.access_token;
  })();

  try {
    return await inFlightRefresh;
  } finally {
    inFlightRefresh = null;
  }
}

export async function getValidAccessToken() {
  const accessToken = sessionStorage.getItem(STORAGE_KEYS.accessToken);
  const expiresAt = Number(sessionStorage.getItem(STORAGE_KEYS.expiresAt) || 0);

  if (!accessToken) {
    return null;
  }

  if (Date.now() >= expiresAt - REFRESH_BUFFER_MS) {
    return refreshAccessToken();
  }

  return accessToken;
}

export function isLoggedIn() {
  return Boolean(sessionStorage.getItem(STORAGE_KEYS.accessToken));
}

export function logout() {
  clearSession();
}
