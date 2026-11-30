TEDIM HYMN LIBRARY
==================

Files
-----
index.html       Page structure
styles.css       Layout, typography and responsive styling
app.js           Loads and displays the hymn data
data/songs.json  Converted Tedim hymn collection (510 entries)

Run locally on Windows
----------------------
1. Extract this folder.
2. Open Command Prompt.
3. Change directory to this folder, for example:

   cd /d "%USERPROFILE%\Desktop\tedim_hymn_library"

4. Start a local server:

   py -m http.server 8000

5. Open:

   http://localhost:8000

Stop the server with Ctrl+C.

Important
---------
Do not open index.html directly with file://. Browsers normally block the
fetch request used to load data/songs.json. Use the local server above or
deploy the complete folder to a static web host.

Keep data/songs.json in the data folder. The page reads the JSON dynamically;
the song lyrics are not hardcoded into the HTML, CSS or JavaScript.

The reader supports:
- Search by song number, title, key or lyric text
- Sorting by song number or title
- Separate lettered arrangements such as 003(A) and 003(B)
- Verse and Sakkik (chorus) presentation
- Additional lyrics that were not classified as a verse or chorus
- Responsive desktop, tablet and mobile layouts

The collection contains 500 distinct numbered songs and 510 song entries.
