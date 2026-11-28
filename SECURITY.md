# Security

This is a static site: plain HTML, CSS and JavaScript. It has no server, database, accounts, API keys, admin area, or third-party packages, so there is nothing to leak and nothing to log in to.

What is in place:
- Text typed into the card is only ever written with `textContent`, never as HTML, so it cannot inject scripts.
- Photos are resized in the browser and re-encoded; uploads are limited to images (15 MB) and audio (10 MB).
- Image and audio paths are checked, so `javascript:` and other unsafe schemes are ignored.
- Spotify links must be real `open.spotify.com/track/...` links.
- A Content Security Policy and no-referrer policy are set in `index.html`. Hosts that read a `_headers` file (Netlify, Cloudflare Pages) also send the stricter response headers in `_headers`. GitHub Pages cannot set custom response headers.
- Edits are stored only in your own browser until you download the card. Nothing is uploaded anywhere.

Do not commit secrets (`.env`, keys) to this repo; `.gitignore` already excludes them. Anything in a public repo, including photos, is public.

To report a problem, open a GitHub issue without including private details.

## If you add a backend later
Keep secret keys on the server only (never in the page or the repo), turn on row-level security with owner policies for every table you expose, keep the Supabase service role key out of the browser, rate-limit by user and IP, store uploads outside the web root under random names with size and type limits, serve private files through expiring links, and show visitors friendly errors while logging details on the server.
