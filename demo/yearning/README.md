# Yearning demo video

Makes `public/media/yearning-demo.mp4` (16:9) and `yearning-demo-tall.mp4` (9:16, for phones).

It isn't a simulator recording. `build.mjs` bundles the app's own screen components with
react-native-web, and `shims/` stands in for everything native, networked or signed in. The
ex is made up, the replies come from `script.js`, and the app's 7 to 10 second pause before
a reply is cut short.

```bash
npm install
npm run build        # expects the yearning repo next to this one, or set YEARNING=/path/to/it
npm run still        # one PNG per scene in dist/stills, takes a few seconds
npm run wide
npm run tall
./encode.sh          # writes the web versions to public/media
```

- `record.mjs` is the shot list: captions, taps, timing.
- `clock.js` replaces the browser's clock, so every frame is exact and the recording can be
  split across workers.
- Needs ffmpeg and Playwright's Chromium (`npx playwright install chromium-headless-shell`).
- `dist/` holds a bundle of the app's source, so it stays out of git.
