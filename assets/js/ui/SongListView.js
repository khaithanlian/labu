import { formatSongNumber } from "../domain/song.js";

export class SongListView {
  constructor(elements, onSelect) {
    this.elements = elements;
    this.onSelect = onSelect;
  }

  render(songs, selectedSongId, totalCount) {
    const { list, count } = this.elements;
    count.textContent = `${songs.length} / ${totalCount}`;
    if (!songs.length) {
      const message = document.createElement("div");
      message.className = "no-results";
      message.textContent = "No matching songs. Try another number, title or lyric.";
      list.replaceChildren(message);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const song of songs) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "song-item";
      button.setAttribute("role", "listitem");
      button.setAttribute("aria-current", String(song.song_id === selectedSongId));

      const number = document.createElement("span");
      number.className = "item-number";
      number.textContent = formatSongNumber(song.number);
      const title = document.createElement("span");
      title.className = "item-title";
      title.textContent = song.title || "Untitled song";
      const key = document.createElement("span");
      key.className = "item-key";
      key.textContent = song.key;

      button.append(number, title, key);
      button.addEventListener("click", () => this.onSelect(song.song_id));
      fragment.appendChild(button);
    }
    list.replaceChildren(fragment);
  }
}
