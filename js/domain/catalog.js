export function mapArtist(artist) {
  return {
    id: artist.id,
    name: artist.name || "Untitled artist",
    images: Array.isArray(artist.images) ? artist.images : [],
    genres: Array.isArray(artist.genres) ? artist.genres : [],
  };
}

export function mapAlbum(album) {
  return {
    id: album.id,
    name: album.name || "Untitled release",
    album_type: album.album_type || "",
    release_date: album.release_date || "",
    total_tracks: Number(album.total_tracks) || 0,
    images: Array.isArray(album.images) ? album.images : [],
    external_urls: {
      spotify: album.external_urls?.spotify || "",
    },
  };
}
