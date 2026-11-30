# Application architecture

## Design objective

The website is divided into layers so that presentation, hymn rules, application
state and data storage can evolve independently. The current deployment remains
a static website using `data/songs.json`.

## Layers and responsibilities

| Layer | Location | Responsibility |
|---|---|---|
| Presentation | `index.html`, `assets/css/` | Page structure and styling |
| UI views | `assets/js/ui/` | Render list, reader and DOM references |
| Application | `assets/js/app/` | Coordinate events and use cases |
| State | `assets/js/state/` | Current songs, search, sort and selection |
| Domain | `assets/js/domain/` | Song normalisation, search and sorting |
| Data access | `assets/js/data/` | Load songs from JSON or an API |
| Configuration | `assets/js/config/` | Select adapter and central settings |

## Data flow

1. `main.js` creates the repository, state, views and controller.
2. `LibraryController` asks the repository for song records.
3. The repository returns normalised domain records.
4. The controller updates application state.
5. `SongListView` and `SongReaderView` render state into the page.
6. Search, sort, selection, keyboard and swipe actions go through the controller.

## Repository contract

The UI uses these repository operations:

- `getAllSongs()`
- `getSongById(songId)`
- `getCollectionSummary()`

`JsonSongRepository` implements this contract today. `ApiSongRepository` is
provided as the future HTTP adapter. The UI does not need to know whether the
records originated in JSON files or PostgreSQL.

## Where to make changes

- Change layout or appearance: `assets/css/main.css`.
- Change page structure: `index.html`.
- Change how a song is displayed: `ui/SongReaderView.js`.
- Change the song index: `ui/SongListView.js`.
- Change search or sort behaviour: `domain/songSearch.js`.
- Change selection, swipe, keyboard or event behaviour: `app/LibraryController.js`.
- Change song data loading: `data/JsonSongRepository.js`.
- Change the API base URL or source selection: `config/appConfig.js`.
- Change the song data itself: `data/songs.json`.

## Error handling

Repository and startup errors are caught by the controller and written to the
song-list area. Diagnostic details are also sent to the browser console with
the `[Library]` prefix. Open browser developer tools (F12) and inspect Console
and Network when troubleshooting.
