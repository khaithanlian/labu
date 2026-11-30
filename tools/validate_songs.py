#!/usr/bin/env python3
"""Read-only structural validator for the Tedim hymn JSON collection."""
import json
from pathlib import Path
from collections import Counter

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "songs.json"

def main():
    payload = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    songs = payload.get("songs")
    if not isinstance(songs, list):
        raise SystemExit("ERROR: 'songs' must be a JSON array.")

    errors = []
    ids = [str(song.get("song_id", "")) for song in songs]
    duplicate_ids = [key for key, count in Counter(ids).items() if not key or count > 1]
    if duplicate_ids:
        errors.append(f"Missing or duplicate song IDs: {duplicate_ids}")

    required = ("number", "song_id", "title", "verses", "chorus")
    for index, song in enumerate(songs, start=1):
        missing = [field for field in required if field not in song]
        if missing:
            errors.append(f"Entry {index} missing fields: {', '.join(missing)}")
        if not isinstance(song.get("number"), int) or song["number"] < 1:
            errors.append(f"Entry {index} has invalid number.")
        if not isinstance(song.get("verses", []), list):
            errors.append(f"Entry {index} verses must be an array.")

    distinct_numbers = {song.get("number") for song in songs if isinstance(song.get("number"), int)}
    print(f"Song entries: {len(songs)}")
    print(f"Distinct song numbers: {len(distinct_numbers)}")
    if distinct_numbers:
        print(f"Number range: {min(distinct_numbers):03d}–{max(distinct_numbers):03d}")
        missing_numbers = sorted(set(range(min(distinct_numbers), max(distinct_numbers) + 1)) - distinct_numbers)
        print(f"Missing numbers within range: {missing_numbers or 'None'}")

    if errors:
        print("\\nValidation errors:")
        for error in errors:
            print(f"- {error}")
        raise SystemExit(1)
    print("Validation: PASS")

if __name__ == "__main__":
    main()
