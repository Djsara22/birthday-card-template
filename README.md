# Birthday Card Template

A free, interactive birthday card for the web — blow out the candles, develop polaroids, flip wish cards, grow a heart tree and more. Made for phones, no coding or installs needed. Edit one file, then share a link with someone you love.

## What's inside
Welcome page · Birthday cake with candles · Polaroid camera · Photo scrapbook · Video pages · Music (Spotify or mp3) · Six flip-card wishes · Growing heart tree · Finale with tap-to-send hearts. Pages you leave empty (videos, music, wishes) are skipped automatically.

## Customize on the card itself
Open `index.html` and tap **Edit**. Dotted outlines show what you can change:
- Tap any text to rewrite it. An emoji row lets you add emojis; your phone keyboard works too.
- Tap a photo (polaroid, scrapbook, record) to choose a new one from your device.
- Tap the song name to paste a Spotify link or choose a song file (mp3 / m4a, up to 10 MB).
- Use **Add** at the bottom to add a polaroid, scrapbook photo or wish on those pages, and **Remove** inside a tapped item to delete it.
- **Look** switches between the light and dark theme. **Download card** saves one `my-card.html` file with everything inside, ready to send or upload anywhere.

Videos are added in `config.js` (see below).

## Quick start
1. Click **Use this template** (top right) to make your own copy, or download the ZIP.
2. Open `config.js` and change the names, messages, theme (`blush` or `midnight`) and wishes.
3. Add your photos to `assets/photos/` and set them in `config.js`, e.g. `src: "assets/photos/1.jpg"`.
4. Open `index.html` in a browser to preview.

## Photos, video & music
| What | Where | In config.js |
|---|---|---|
| Photos | `assets/photos/` | `src: "assets/photos/1.jpg"` |
| Video (.mp4) | `assets/video/` | `videoSrc: "assets/video/hello.mp4"` |
| Song file | `assets/audio/` | `songAudio: "assets/audio/song.mp3"` |
| Spotify song | — | `songUrl: "https://open.spotify.com/track/..."` |

Tip: resize photos to about 1200px wide so the card loads fast.

## Share it with a link (GitHub Pages)
Repo **Settings → Pages → Deploy from a branch → `main` / root → Save**. After a minute your card is live at `https://YOUR-USERNAME.github.io/REPO-NAME/` — send that link.

> ⚠️ **Privacy:** GitHub Pages sites from free public repos are public, and so are the photos inside them. Only upload photos you're happy to share, or keep the card on your own device.

## License
MIT — free to use, change and share. See `LICENSE`.
