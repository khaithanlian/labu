export const APP_CONFIG = Object.freeze({
  dataSource: "json", // Change to "api" when a backend API is available.
  jsonDataUrl: "./data/songs.json",
  apiBaseUrl: "/api",
  searchDebounceMs: 120,
  swipe: Object.freeze({ minimumDistance: 65, horizontalRatio: 1.35, maximumDurationMs: 700 })
});
