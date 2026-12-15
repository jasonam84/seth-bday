# Seth birthday site

The main site is the imported Seth-Birthday-Sound version. Open `index.html`, or preview with `python3 -m http.server 8000` and visit `http://localhost:8000`.

## Customize

- `content.js`: photo list, photo captions, roasts, introductory text, personal messages, entry questions and quiz reactions.
- `app.js`: entry quiz behavior, bonus quiz, photo dialogs, birthday interactions and synthesized audio.
- `styles.css`: layout, responsive styles and motion preferences.
- `assets/photos/`: optimized photos.
- `assets/Anton.ttf` and `assets/Kalam.ttf`: local fonts with their accompanying license files.

Sound effects are synthesized in the browser after interaction. Music opens the official YouTube recording of Norah Jones’s “Don’t Know Why” in a visible player; its iframe is created only after pressing Music. Closing it stops playback. Some browsers require tapping Play in the player. The track is configured under `music` in `content.js`. Effects and music have separate controls. The entry quiz requires every correct answer before revealing the main page; it is a playful gate rather than secure access control.

The imported version includes the entry quiz, photo dump with dialogs, personal letters, bonus quiz and birthday-wish interaction. The original download is retained locally in `Seth-Birthday-Sound/`, which is excluded from Git. Earlier versions are preserved in Git history.

## Deploy

Push the root site files and assets to GitHub. For GitHub Pages, select the `main` branch and `/(root)` in Settings → Pages. `.nojekyll` is included. Use the resulting HTTPS URL for the physical card’s QR code. Test the published site and printed QR on a phone before sharing.

The title and preview metadata are neutral. Public GitHub Pages files and media are accessible to anyone with the URL.

The first entry question is typed and accepts `milk` after trimming whitespace and ignoring capitalization. `entryQuestions` in `content.js` contains all six entry questions. Optional per-question `image` objects accept `src`, `alt`, `width`, and `height`; the attached milk photo is included as `assets/photos/seth-milk.jpg`.
