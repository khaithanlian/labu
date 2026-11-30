import { searchSongs, sortSongs } from "../domain/songSearch.js";

export class LibraryController {
  constructor({ repository, state, listView, readerView, elements, config }) {
    Object.assign(this, { repository, state, listView, readerView, elements, config });
    this.searchTimer = null;
    this.touchStart = null;
  }

  async start() {
    this.#bindEvents();
    try {
      const songs = await this.repository.getAllSongs();
      this.state.setSongs(songs);
      const summary = await this.repository.getCollectionSummary();
      this.elements.songCount.textContent = summary.songNumberCount.toLocaleString();
      this.elements.entryCount.textContent = summary.entryCount.toLocaleString();
      this.#refresh();
      if (this.state.visibleSongs.length) this.selectSong(this.state.visibleSongs[0].song_id);
    } catch (error) {
      console.error("[Library] Initialisation failed:", error);
      this.#showError(error);
    }
  }

  #bindEvents() {
    const e = this.elements;
    e.search.addEventListener("input", () => {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => {
        this.state.setQuery(e.search.value);
        this.#refresh();
        const selectedIsVisible = this.state.visibleSongs.some(song => song.song_id === this.state.selectedSongId);
        if (!selectedIsVisible) {
          if (this.state.visibleSongs.length) this.selectSong(this.state.visibleSongs[0].song_id);
          else this.readerView.render(null, -1, 0);
        } else {
          this.#renderSelectedSong();
        }
      }, this.config.searchDebounceMs);
    });

    e.sort.addEventListener("change", () => {
      this.state.setSortBy(e.sort.value);
      this.#refresh();
      this.#renderSelectedSong();
    });
    e.previous.addEventListener("click", () => this.moveSelection(-1));
    e.next.addEventListener("click", () => this.moveSelection(1));

    document.addEventListener("keydown", event => {
      const target = event.target;
      const typing = target instanceof HTMLElement &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if (event.key === "/" && !typing) {
        event.preventDefault();
        e.search.focus();
      } else if (!typing && event.key === "ArrowLeft") this.moveSelection(-1);
      else if (!typing && event.key === "ArrowRight") this.moveSelection(1);
    });

    // Horizontal swipe only: vertical touch movement remains normal lyric scrolling.
    e.view.addEventListener("touchstart", event => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      this.touchStart = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    }, { passive: true });

    e.view.addEventListener("touchend", event => {
      if (!this.touchStart || event.changedTouches.length !== 1) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - this.touchStart.x;
      const dy = touch.clientY - this.touchStart.y;
      const elapsed = Date.now() - this.touchStart.time;
      this.touchStart = null;
      const swipe = this.config.swipe;
      if (Math.abs(dx) < swipe.minimumDistance ||
          Math.abs(dx) < Math.abs(dy) * swipe.horizontalRatio ||
          elapsed > swipe.maximumDurationMs) return;
      this.moveSelection(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  selectSong(songId) {
    this.state.selectSong(songId);
    this.#render();
  }

  moveSelection(direction) {
    const nextIndex = this.state.selectedVisibleIndex + direction;
    if (nextIndex < 0 || nextIndex >= this.state.visibleSongs.length) return;
    this.selectSong(this.state.visibleSongs[nextIndex].song_id);
  }

  #refresh() {
    const matching = searchSongs(this.state.songs, this.state.query);
    this.state.setVisibleSongs(sortSongs(matching, this.state.sortBy));
    this.#render();
  }

  #render() {
    this.listView.render(this.state.visibleSongs, this.state.selectedSongId, this.state.songs.length);
    this.#renderSelectedSong();
  }

  #renderSelectedSong() {
    this.readerView.render(
      this.state.selectedSong,
      this.state.selectedVisibleIndex,
      this.state.visibleSongs.length
    );
  }

  #showError(error) {
    const message = document.createElement("div");
    message.className = "no-results";
    message.textContent = `${error.message} Check the data source and run the site through a local web server.`;
    this.elements.list.replaceChildren(message);
  }
}
