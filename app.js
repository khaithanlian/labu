(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const els = {
    list: $("#song-list"), search: $("#search-input"), sort: $("#sort-select"),
    count: $("#result-count"), songCount: $("#hero-song-count"), entryCount: $("#hero-entry-count"),
    empty: $("#empty-state"), view: $("#song-view"), number: $("#song-number-label"),
    key: $("#key-chip"), title: $("#song-title"), lyrics: $("#lyrics-content"),
    position: $("#song-position"), previous: $("#previous-song"), next: $("#next-song")
  };

  let songs = [];
  let filtered = [];
  let selectedId = null;

  const padded = (number) => String(number).padStart(3, "0");
  const searchableText = (song) => [
    song.song_id, song.title, song.key,
    ...(song.verses || []).flatMap(v => v.lines || []),
    ...(song.chorus || []), ...(song.unclassified_lines || [])
  ].join(" ").toLocaleLowerCase();

  function renderList() {
    const query = els.search.value.trim().toLocaleLowerCase();
    filtered = songs.filter(song => !query || searchableText(song).includes(query));
    const sort = els.sort.value;
    filtered.sort((a, b) => sort === "title"
      ? a.title.localeCompare(b.title) || a.number - b.number
      : a.number - b.number || a.song_id.localeCompare(b.song_id));

    els.count.textContent = `${filtered.length} / ${songs.length}`;
    if (!filtered.length) {
      els.list.innerHTML = '<div class="no-results">No matching songs.<br>Try another number, title or lyric.</div>';
      return;
    }
    const fragment = document.createDocumentFragment();
    filtered.forEach(song => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "song-item";
      button.setAttribute("role", "listitem");
      button.setAttribute("aria-current", String(song.song_id === selectedId));
      button.innerHTML = `<span class="item-number">${padded(song.number)}</span><span class="item-title"></span><span class="item-key"></span>`;
      button.querySelector(".item-title").textContent = song.title || "Untitled song";
      button.querySelector(".item-key").textContent = song.key || "";
      button.addEventListener("click", () => selectSong(song.song_id));
      fragment.appendChild(button);
    });
    els.list.replaceChildren(fragment);
  }

  function addLines(parent, lines) {
    (lines || []).forEach(line => {
      const p = document.createElement("div");
      p.className = "lyric-line";
      p.textContent = line;
      parent.appendChild(p);
    });
  }

  function renderSong(song) {
    els.empty.hidden = true;
    els.view.hidden = false;
    els.number.textContent = `SONG ${song.song_id}`;
    els.title.textContent = song.title || "Untitled song";
    els.key.hidden = !song.key;
    els.key.textContent = song.key ? `KEY · ${song.key}` : "";
    els.lyrics.replaceChildren();

    (song.verses || []).forEach(verse => {
      const section = document.createElement("section");
      section.className = "verse-block";
      const heading = document.createElement("div");
      heading.className = "verse-heading";
      heading.textContent = `Verse ${verse.number}`;
      section.appendChild(heading);
      addLines(section, verse.lines);
      els.lyrics.appendChild(section);
    });

    if (song.chorus && song.chorus.length) {
      const section = document.createElement("section");
      section.className = "chorus-block";
      const heading = document.createElement("div");
      heading.className = "verse-heading";
      heading.textContent = "Sakkik · Chorus";
      section.appendChild(heading);
      addLines(section, song.chorus);
      els.lyrics.appendChild(section);
    }

    if (song.unclassified_lines && song.unclassified_lines.length) {
      const section = document.createElement("section");
      section.className = "unclassified-block";
      const heading = document.createElement("div");
      heading.className = "verse-heading";
      heading.textContent = "Additional lyrics";
      section.appendChild(heading);
      addLines(section, song.unclassified_lines);
      els.lyrics.appendChild(section);
    }
    const index = filtered.findIndex(item => item.song_id === song.song_id);
    els.position.textContent = index >= 0 ? `SONG ${index + 1} OF ${filtered.length}` : "";
    els.previous.disabled = index <= 0;
    els.next.disabled = index < 0 || index >= filtered.length - 1;
  }

  function selectSong(id) {
    const song = songs.find(item => item.song_id === id);
    if (!song) return;
    selectedId = id;
    renderList();
    renderSong(song);
  }

  function moveSelection(direction) {
    const index = filtered.findIndex(song => song.song_id === selectedId);
    const nextIndex = index + direction;
    if (nextIndex >= 0 && nextIndex < filtered.length) selectSong(filtered[nextIndex].song_id);
  }

  async function init() {
    try {
      const response = await fetch("data/songs.json");
      if (!response.ok) throw new Error(`Unable to load songs.json (${response.status})`);
      const data = await response.json();
      if (!Array.isArray(data.songs)) throw new Error("The JSON file does not contain a songs array.");
      songs = data.songs;
      els.songCount.textContent = Number(data.song_number_count || new Set(songs.map(s => s.number)).size).toLocaleString();
      els.entryCount.textContent = Number(data.song_entry_count || songs.length).toLocaleString();
      renderList();
      if (songs.length) selectSong(songs[0].song_id);
    } catch (error) {
      els.list.innerHTML = `<div class="no-results">${error.message}<br><br>Run this folder through a local web server rather than opening index.html directly.</div>`;
    }
  }

  els.search.addEventListener("input", () => {
    renderList();
    if (selectedId && filtered.some(song => song.song_id === selectedId)) {
      const selected = songs.find(song => song.song_id === selectedId);
      renderSong(selected);
    } else if (filtered.length) {
      selectSong(filtered[0].song_id);
    } else {
      els.view.hidden = true;
      els.empty.hidden = false;
    }
  });
  els.sort.addEventListener("change", renderList);
  els.previous.addEventListener("click", () => moveSelection(-1));
  els.next.addEventListener("click", () => moveSelection(1));
  document.addEventListener("keydown", event => {
    if (event.key === "/" && document.activeElement !== els.search) {
      event.preventDefault(); els.search.focus();
    } else if (event.key === "ArrowLeft" && document.activeElement !== els.search) {
      moveSelection(-1);
    } else if (event.key === "ArrowRight" && document.activeElement !== els.search) {
      moveSelection(1);
    }
  });

  // Horizontal swipe navigation on the reading area.
  // Vertical movement remains native so normal lyric scrolling is unaffected.
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  const swipeSurface = els.view;
  swipeSurface.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchStartTime = Date.now();
  }, { passive: true });

  swipeSurface.addEventListener("touchend", event => {
    if (event.changedTouches.length !== 1 || !selectedId) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    const elapsed = Date.now() - touchStartTime;
    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.35 || elapsed > 700) return;
    // Swipe left = next song; swipe right = previous song.
    moveSelection(dx < 0 ? 1 : -1);
  }, { passive: true });

  init();
})();