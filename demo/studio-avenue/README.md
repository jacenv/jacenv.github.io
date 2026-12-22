# Studio Avenue demo videos

Makes three videos in `public/media`:

- `studio-avenue-teaser.mp4`: the short loop on the home page card
- `studio-avenue-demo.mp4`: the 16:9 walkthrough on the project page
- `studio-avenue-demo-tall.mp4`: the same walkthrough on the site's mobile layout, 2:3, for phones

This is the real, public site, filmed at normal speed. The only addition is a dot for the
pointer. The footage inside it belongs to Studio Avenue and their clients.

```bash
npm install
npm run film -- card wide tall       # any of them; raw footage goes to dist/
npm run compose -- card wide tall    # adds the frame and captions, writes to public/media
```

- The site's videos are 4K and would buffer on camera, so `film.mjs` holds them in memory while
  it records. Nothing is saved except the recording.
- Close heavy apps first. This films in real time, so a busy computer means dropped frames. It
  prints any pause longer than 0.15s.
- Needs ffmpeg and Playwright's Chromium (`npx playwright install chromium`).
