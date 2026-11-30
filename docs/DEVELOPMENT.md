# Development and debugging guide

## Before changing code

1. Identify the layer responsible for the requested behaviour.
2. Change that layer rather than adding logic to `main.js`.
3. Keep song data out of presentation and controller code.
4. Test desktop and mobile after UI changes.

## Debugging

1. Start the local server with `py -m http.server 8000`.
2. Open `http://localhost:8000`.
3. Press F12 and open Console.
4. Check Network for `data/songs.json` or `/api/songs`.
5. Confirm the request returns HTTP 200 and valid JSON.
6. Read errors prefixed with `[Library]`.

## Data validation

Run:

    py tools/validate_songs.py

The validator checks required fields, duplicate song IDs, entry count and
distinct song-number count. It does not alter the source JSON.

## Common tasks

- Add or correct lyrics: update `data/songs.json`.
- Change visual styling: `assets/css/main.css`.
- Change title/verse/chorus rendering: `assets/js/ui/SongReaderView.js`.
- Change search matching: `assets/js/domain/songSearch.js`.
- Change swipe threshold: `assets/js/config/appConfig.js`.
- Change data provider: implement the repository contract in `assets/js/data/`
  and select it in `assets/js/main.js`.

## Coding conventions

- Use ES modules and explicit imports.
- Keep functions/classes focused on one responsibility.
- Use `textContent` for hymn text; do not inject lyric content as HTML.
- Keep stable song IDs; do not assume song numbers are unique.
- Avoid adding dependencies unless a concrete requirement justifies them.
