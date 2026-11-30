/**
 * Small predictable state container. State transitions are centralised here.
 */
export class LibraryState {
  constructor() {
    this.songs = [];
    this.visibleSongs = [];
    this.selectedSongId = null;
    this.query = "";
    this.sortBy = "number";
  }

  setSongs(songs) { this.songs = [...songs]; }
  setQuery(query) { this.query = query; }
  setSortBy(sortBy) { this.sortBy = sortBy; }
  setVisibleSongs(songs) { this.visibleSongs = [...songs]; }
  selectSong(songId) { this.selectedSongId = songId; }

  get selectedSong() {
    return this.songs.find(song => song.song_id === this.selectedSongId) ?? null;
  }

  get selectedVisibleIndex() {
    return this.visibleSongs.findIndex(song => song.song_id === this.selectedSongId);
  }
}
