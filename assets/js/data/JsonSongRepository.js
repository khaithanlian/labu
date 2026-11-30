import { normalizeSong } from "../domain/song.js";

/**
 * JSON implementation of the repository contract.
 * The UI depends on this contract, not on JSON or fetch directly.
 */
export class JsonSongRepository {
  constructor(dataUrl) {
    this.dataUrl = dataUrl;
    this.cache = null;
  }

  async getAllSongs() {
    if (this.cache) return this.cache;
    const response = await fetch(this.dataUrl, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Song data request failed (${response.status}).`);
    const payload = await response.json();
    if (!payload || !Array.isArray(payload.songs)) {
      throw new Error("Song data is invalid: expected a 'songs' array.");
    }
    const songs = payload.songs.map(normalizeSong);
    const ids = new Set();
    for (const song of songs) {
      if (ids.has(song.song_id)) throw new Error(`Duplicate song ID found: ${song.song_id}`);
      ids.add(song.song_id);
    }
    this.cache = Object.freeze(songs);
    return this.cache;
  }

  async getSongById(songId) {
    const songs = await this.getAllSongs();
    return songs.find(song => song.song_id === songId) ?? null;
  }

  async getCollectionSummary() {
    const songs = await this.getAllSongs();
    return {
      entryCount: songs.length,
      songNumberCount: new Set(songs.map(song => song.number)).size
    };
  }
}
