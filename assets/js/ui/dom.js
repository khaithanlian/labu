export function getElements() {
  const byId = id => document.getElementById(id);
  const elements = {
    list: byId("song-list"), search: byId("search-input"), sort: byId("sort-select"),
    count: byId("result-count"), songCount: byId("hero-song-count"),
    entryCount: byId("hero-entry-count"), empty: byId("empty-state"),
    view: byId("song-view"), number: byId("song-number-label"),
    key: byId("key-chip"), title: byId("song-title"), lyrics: byId("lyrics-content"),
    position: byId("song-position"), previous: byId("previous-song"), next: byId("next-song")
  };
  const missing = Object.entries(elements).filter(([, element]) => !element).map(([name]) => name);
  if (missing.length) throw new Error(`Required page elements are missing: ${missing.join(", ")}`);
  return elements;
}
