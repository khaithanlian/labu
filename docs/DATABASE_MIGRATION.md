# Future PostgreSQL migration plan

## Important architecture decision

A browser must not connect directly to PostgreSQL. The browser is a public
environment: database credentials embedded in JavaScript can be extracted.
PostgreSQL access belongs on a backend server.

Recommended future architecture:

Browser website
    -> HTTPS JSON API
        -> Backend service
            -> PostgreSQL

The frontend already has a repository boundary. The API adapter is a starting
point, not a complete backend implementation.

## Suggested API contract

`GET /api/songs`

Response:
```json
{
  "songs": [
    {
      "number": 3,
      "song_id": "003(A)",
      "title": "Example title",
      "key": "Ab",
      "verses": [{"number": 1, "lines": ["Line one"]}],
      "chorus": ["Chorus line"],
      "unclassified_lines": []
    }
  ]
}
```

`GET /api/songs/003%28A%29`

Response:
```json
{"song": {"number": 3, "song_id": "003(A)", "title": "Example title",
"key": "Ab", "verses": [], "chorus": [], "unclassified_lines": []}}
```

The exact API response can be adjusted, but preserve the domain fields and
stable `song_id` values. Letter variants such as `003(A)` and `003(B)` are
separate records. Do not use `number` as the unique database key.

## Suggested PostgreSQL schema

A normalised starting schema could contain:

- `songs`: `song_id` primary key, `number`, `variant`, `title`, `musical_key`
- `verses`: primary key, `song_id` foreign key, `verse_number`, `sort_order`
- `verse_lines`: primary key, `verse_id` foreign key, `line_number`, `text`
- `chorus_lines`: primary key, `song_id` foreign key, `line_number`, `text`
- `unclassified_lines`: primary key, `song_id` foreign key, `line_number`, `text`

Keep line ordering explicit. Do not combine lines into one text field if line
breaks are meaningful. Use transactions and foreign keys during import.

## Migration steps

1. Keep the JSON file as the known-good source and make a backup.
2. Design and create PostgreSQL tables with stable `song_id` primary keys.
3. Import JSON into a staging database.
4. Validate total entries, distinct song numbers, duplicate IDs, variants,
   verse counts and exact lyric text against the JSON.
5. Implement backend endpoints that return the agreed JSON API shape.
6. Test the API independently before changing the frontend.
7. Change `dataSource` to `"api"` in `assets/js/config/appConfig.js` and set
   `apiBaseUrl` to the backend URL.
8. Test search, sorting, all variants, verse/chorus display, swipe and keyboard.
9. Keep the JSON export and database backups until the migration is verified.

## Security and operations

- Use HTTPS.
- Keep database credentials only in backend environment variables/secrets.
- Validate API input and apply rate limits where appropriate.
- Use parameterised SQL or a safe ORM.
- Add authentication only if editing/admin features are introduced.
- Configure CORS for the website's exact origin.
- Back up PostgreSQL regularly and test restore procedures.

GitHub Pages can host the frontend, but it cannot run a PostgreSQL database or
a private backend process. The API must be hosted separately.
