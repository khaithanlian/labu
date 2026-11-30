export class SongReaderView {
  constructor(elements) {
    this.elements = elements;
  }

  render(song, visibleIndex, visibleCount) {
    const e = this.elements;
    if (!song) {
      e.view.hidden = true;
      e.empty.hidden = false;
      return;
    }

    e.empty.hidden = true;
    e.view.hidden = false;
    e.number.textContent = `SONG ${song.song_id}`;
    e.title.textContent = song.title || "Untitled song";
    e.key.hidden = !song.key;
    e.key.textContent = song.key ? `KEY · ${song.key}` : "";
    e.lyrics.replaceChildren();

    for (const verse of song.verses) {
      const section = document.createElement("section");
      section.className = "verse-block";
      const heading = document.createElement("div");
      heading.className = "verse-heading";
      heading.textContent = `Verse ${verse.number}`;
      section.appendChild(heading);
      this.#appendLines(section, verse.lines);
      e.lyrics.appendChild(section);
    }

    if (song.chorus.length) {
      const section = document.createElement("section");
      section.className = "chorus-block";
      this.#appendHeading(section, "Sakkik · Chorus");
      this.#appendLines(section, song.chorus);
      e.lyrics.appendChild(section);
    }

    if (song.unclassified_lines.length) {
      const section = document.createElement("section");
      section.className = "unclassified-block";
      this.#appendHeading(section, "Additional lyrics");
      this.#appendLines(section, song.unclassified_lines);
      e.lyrics.appendChild(section);
    }

    e.position.textContent = visibleIndex >= 0 ? `SONG ${visibleIndex + 1} OF ${visibleCount}` : "";
    e.previous.disabled = visibleIndex <= 0;
    e.next.disabled = visibleIndex < 0 || visibleIndex >= visibleCount - 1;
  }

  #appendHeading(parent, text) {
    const heading = document.createElement("div");
    heading.className = "verse-heading";
    heading.textContent = text;
    parent.appendChild(heading);
  }

  #appendLines(parent, lines) {
    for (const line of lines) {
      const element = document.createElement("div");
      element.className = "lyric-line";
      element.textContent = line;
      parent.appendChild(element);
    }
  }
}
