import { getValidAccessToken, refreshAccessToken } from "./auth.js";
import { SpotifyApiError } from "../application/errors.js";

const SPOTIFY_API_BASE = "https://api.spotify.com/v1";

async function fetchWithToken(path, token, signal) {
  try {
    return await fetch(`${SPOTIFY_API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }
    throw new SpotifyApiError(
      "Could not reach Spotify. Check your internet connection and try again.",
      { code: "NETWORK" }
    );
  }
}

function buildHttpError(status, retryAfterHeader = null) {
  if (status === 401) {
    return new SpotifyApiError(
      "Your Spotify session has expired. Please log in again.",
      { status, code: "UNAUTHORIZED" }
    );
  }
  if (status === 403) {
    return new SpotifyApiError(
      "Spotify denied access (403). Make sure your account is listed under User Management in the dashboard and has Spotify Premium.",
      { status, code: "FORBIDDEN" }
    );
  }
  if (status === 429) {
    const seconds = Number(retryAfterHeader);
    const waitHint =
      Number.isFinite(seconds) && seconds > 0
        ? `Wait about ${Math.ceil(seconds)} seconds and try again.`
        : "Wait a moment and try again.";
    return new SpotifyApiError(
      `Too many requests to Spotify (429). ${waitHint}`,
      { status, code: "RATE_LIMIT" }
    );
  }
  return new SpotifyApiError(
    `Spotify request failed (status ${status}). Please try again.`,
    { status, code: "HTTP_ERROR" }
  );
}

export async function spotifyFetch(path, { signal } = {}) {
  let token;
  try {
    token = await getValidAccessToken();
  } catch {
    throw new SpotifyApiError(
      "Connection failed while refreshing your Spotify session. Check your internet connection and try again.",
      { code: "NETWORK" }
    );
  }

  if (!token) {
    throw buildHttpError(401);
  }

  let response = await fetchWithToken(path, token, signal);

  // Coba refresh token satu kali jika Spotify menolak token lama dengan 401.
  if (response.status === 401) {
    try {
      token = await refreshAccessToken();
    } catch {
      throw new SpotifyApiError(
        "Connection failed while refreshing your Spotify session. Check your internet connection and try again.",
        { code: "NETWORK" }
      );
    }

    if (!token) {
      throw buildHttpError(401);
    }

    response = await fetchWithToken(path, token, signal);
  }

  if (!response.ok) {
    const retryAfter = response.headers?.get?.("Retry-After") ?? null;
    throw buildHttpError(response.status, retryAfter);
  }

  return response.json();
}
