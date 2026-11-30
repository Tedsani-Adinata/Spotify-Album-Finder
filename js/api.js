import { getValidAccessToken, refreshAccessToken } from "./auth.js";

const SPOTIFY_API_BASE = "https://api.spotify.com/v1";

export class SpotifyApiError extends Error {
  constructor(message, { status = 0, code = "UNKNOWN" } = {}) {
    super(message);
    this.name = "SpotifyApiError";
    this.status = status;
    this.code = code;
  }
}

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

export async function searchArtists(query) {
  const params = new URLSearchParams({
    q: query,
    type: "artist",
    // Batas maksimal search Development Mode adalah 10; PRD menetapkan 5.
    limit: "5",
  });

  const data = await spotifyFetch(`/search?${params.toString()}`);
  const items = Array.isArray(data?.artists?.items) ? data.artists.items : [];

  // Hanya simpan field yang didukung Development Mode (tanpa popularity atau followers).
  return items.map((artist) => ({
    id: artist.id,
    name: artist.name || "Untitled artist",
    images: Array.isArray(artist.images) ? artist.images : [],
    genres: Array.isArray(artist.genres) ? artist.genres : [],
  }));
}

export async function getArtistAlbums(artistId, { signal, onProgress } = {}) {
  const limit = 10;
  let offset = 0;
  const albums = [];

  // Ambil seluruh halaman album sampai Spotify mengembalikan next bernilai null.
  while (true) {
    const params = new URLSearchParams({
      include_groups: "album,single",
      limit: String(limit),
      offset: String(offset),
    });

    const data = await spotifyFetch(
      `/artists/${encodeURIComponent(artistId)}/albums?${params.toString()}`,
      { signal }
    );

    const items = Array.isArray(data?.items) ? data.items : [];
    for (const album of items) {
      // Hanya simpan field yang didukung Development Mode (tanpa label atau popularity).
      albums.push({
        id: album.id,
        name: album.name || "Untitled release",
        album_type: album.album_type || "",
        release_date: album.release_date || "",
        total_tracks: Number(album.total_tracks) || 0,
        images: Array.isArray(album.images) ? album.images : [],
        external_urls: {
          spotify: album.external_urls?.spotify || "",
        },
      });
    }

    if (typeof onProgress === "function") {
      onProgress(albums.length);
    }

    if (!data?.next || items.length === 0) {
      break;
    }

    offset += limit;
  }

  return albums;
}
