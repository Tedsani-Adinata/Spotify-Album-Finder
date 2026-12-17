import { mapAlbum, mapArtist } from "../domain/catalog.js";

export function createCatalog(spotifyFetch) {
  async function searchArtists(query) {
    const params = new URLSearchParams({
      q: query,
      type: "artist",
      // Batas maksimal search Development Mode adalah 10; PRD menetapkan 5.
      limit: "5",
    });

    const data = await spotifyFetch(`/search?${params.toString()}`);
    const items = Array.isArray(data?.artists?.items) ? data.artists.items : [];

    // Hanya simpan field yang didukung Development Mode (tanpa popularity atau followers).
    return items.map(mapArtist);
  }

  async function getArtistAlbums(artistId, { signal, onProgress } = {}) {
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
        albums.push(mapAlbum(album));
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

  return { searchArtists, getArtistAlbums };
}
