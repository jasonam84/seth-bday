# Seth’s birthday page

A simple mobile-first birthday site in vanilla HTML, CSS and JavaScript. A full-page photo background, clean type, uncropped photos and captions. No decorative effects, rotating banner, top navigation or huss section.

## Customize

Edit `content.js`. `hero` controls the opening photo and caption, `gallery` holds photo groups and notes, `video` points to the concealed birthday message, and `messages` holds two personal letters: Lillianna first, followed by Jason. The previous effect and huss settings remain saved but are not rendered.

Images display at their natural proportions. The tongue-out photo is first and is also the page background. Camera originals are untouched; optimized JPEG copies live in `assets/photos/`.

The surprise video source is added only after Play message is tapped. Add `assets/videos/message.mp4` in H.264/AAC format; that video is still missing. Browser restrictions may require another tap on native video controls.

## Preview and deploy

Run `python3 -m http.server 8000` and open `http://localhost:8000`. To publish, upload the site files and `assets/` to a GitHub repository. In Settings → Pages select Deploy from a branch, your main branch, and /(root). Use its HTTPS URL for the QR code and test on a phone before printing. Original camera files are excluded by `.gitignore` when using Git.

The page title and preview metadata remain neutral. Public GitHub Pages media is accessible to anyone with the URL.
