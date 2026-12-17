export class SpotifyApiError extends Error {
  constructor(message, { status = 0, code = "UNKNOWN" } = {}) {
    super(message);
    this.name = "SpotifyApiError";
    this.status = status;
    this.code = code;
  }
}
