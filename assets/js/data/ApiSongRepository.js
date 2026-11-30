/**
 * Future PostgreSQL-ready API adapter.
 *
 * Browser code must call a server API, never connect directly to PostgreSQL.
 * Implement these endpoints in a backend when the database migration happens:
 *   GET /api/songs
 *   GET /api/songs/:songId
 *
 * Keep credentials, SQL and database access on the server.
 */
import { normalizeSong } from "../domain/song.js";

export class ApiSongRepository {
  constructor(apiBaseUrl) {
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
  }

  async getAllSongs() {
    const response = await fetch(`${this.apiBaseUrl}/songs`, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error(`Song API request failed (${response.status}).`);
    const payload = await response.json();
    if (!Array.isArray(payload.songs)) throw new Error("Song API response is missing its songs array.");
    return payload.songs.map(normalizeSong);
  }

  async getSongById(songId) {
    const response = await fetch(`${this.apiBaseUrl}/songs/${encodeURIComponent(songId)}`, {
      headers: { Accept: "application/json" }
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Song API request failed (${response.status}).`);
    const payload = await response.json();
    return normalizeSong(payload.song);
  }

  async getCollectionSummary() {
    const songs = await this.getAllSongs();
    return { entryCount: songs.length, songNumberCount: new Set(songs.map(song => song.number)).size };
  }
}
