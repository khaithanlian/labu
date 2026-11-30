/**
 * Domain rules for a hymn record. Keep storage-specific details out of the UI.
 */
export function normalizeSong(raw) {
  if (!raw || typeof raw !== "object") throw new TypeError("Invalid song record.");
  const number = Number(raw.number);
  const songId = String(raw.song_id ?? "");
  if (!Number.isInteger(number) || number < 1) throw new TypeError(`Invalid song number: ${raw.number}`);
  if (!songId.trim()) throw new TypeError(`Song ${number} has no song_id.`);
  return {
    number,
    song_id: songId,
    title: String(raw.title ?? ""),
    key: String(raw.key ?? ""),
    verses: Array.isArray(raw.verses) ? raw.verses.map(verse => ({
      number: Number(verse.number),
      lines: Array.isArray(verse.lines) ? verse.lines.map(String) : []
    })) : [],
    chorus: Array.isArray(raw.chorus) ? raw.chorus.map(String) : [],
    unclassified_lines: Array.isArray(raw.unclassified_lines) ? raw.unclassified_lines.map(String) : []
  };
}

export function formatSongNumber(number) {
  return String(number).padStart(3, "0");
}

export function getSongSearchText(song) {
  return [
    song.song_id, song.title, song.key,
    ...song.verses.flatMap(verse => verse.lines),
    ...song.chorus,
    ...song.unclassified_lines
  ].join(" ").toLocaleLowerCase();
}
