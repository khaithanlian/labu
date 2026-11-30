import { getSongSearchText } from "./song.js";

export function searchSongs(songs, query) {
  const term = query.trim().toLocaleLowerCase();
  if (!term) return [...songs];
  return songs.filter(song => getSongSearchText(song).includes(term));
}

export function sortSongs(songs, sortBy) {
  return [...songs].sort((a, b) => {
    if (sortBy === "title") {
      return a.title.localeCompare(b.title) || a.number - b.number || a.song_id.localeCompare(b.song_id);
    }
    return a.number - b.number || a.song_id.localeCompare(b.song_id);
  });
}
