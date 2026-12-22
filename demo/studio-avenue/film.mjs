// Films the live site, studioavenue.co, in real time.
//   node film.mjs card wide tall     (any of them)
// Writes dist/<cut>.mp4 (30 fps) and dist/<cut>.json (when each scene starts).
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

/* The site's videos are 4K and would buffer on camera, so one process holds them in memory
   and films each cut in a child process of its own. */
if (!process.env.MEDIA) {
  const media = new Map();
  const load = (url) => {
    if (!media.has(url)) media.set(url, fetch(url).then(async (r) => Buffer.from(await r.arrayBuffer())));
    return media.get(url);
  };
  const server = http.createServer(async (req, res) => {
    if (req.url === "/ready") { await Promise.all(media.values()); return res.end(); }
    const body = await load(decodeURIComponent(req.url.slice(1)));
    const [, a, b] = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? "") ?? [];
    const start = Number(a ?? 0);
    const end = b ? Number(b) : body.length - 1;
    res.writeHead(a ? 206 : 200, {
      "content-type": "video/mp4", "accept-ranges": "bytes", "content-length": end - start + 1,
      ...(a && { "content-range": `bytes ${start}-${end}/${body.length}` }),
    });
    res.end(body.subarray(start, end + 1));
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  const env = { ...process.env, MEDIA: `http://127.0.0.1:${server.address().port}` };
  const codes = await Promise.all(process.argv.slice(2).map(async (name) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), name], { env, stdio: "inherit" });
    return (await once(child, "close"))[0];
  }));
  process.exit(Math.max(...codes));
}
const MEDIA = process.env.MEDIA;
const cut = process.argv[2];
// 500 is the narrowest window Chrome allows, and still gets the site's mobile layout.
const [width, height] = { card: [800, 500], wide: [1120, 630], tall: [500, 650] }[cut];
const SITE = "https://studioavenue.co";
const PROJECT = "/work/golden-state-warriors-city-edition";
const NEXT = "/work/marc-jacobs-essentials-campaign";

const cache = path.join(os.homedir(), "Library/Caches/ms-playwright");
const app = "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const build = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? path.join(cache, build, app),
  headless: false,
  // Real headless Chrome, so video decodes on the GPU. 87px is the hidden browser toolbar.
  args: ["--headless=new", "--force-device-scale-factor=1.6", `--window-size=${width},${height + 87}`, "--hide-scrollbars", "--mute-audio",
    // Lets the public site load the in-memory copies below. This browser only ever films this site.
    "--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessRespectPreflightResults,BlockInsecurePrivateNetworkRequests"],
});
const context = await browser.newContext({ viewport: null });
const page = await context.newPage();

page.setDefaultTimeout(6000);
const wait = (ms) => page.waitForTimeout(ms);
await context.route(/^https:\/\/media\.studioavenue\.co\/.*\.mp4/, (route) => route.fulfill({
  status: 302,
  headers: { location: `${MEDIA}/${encodeURIComponent(route.request().url())}` },
}));
const buffered = () => fetch(`${MEDIA}/ready`);

/* A dot for the pointer, since a recording has no cursor. */
if (cut !== "card") {
  await page.addInitScript(() => {
    addEventListener("DOMContentLoaded", () => {
      const dot = document.createElement("div");
      dot.style.cssText = "position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 0 0 1px rgba(0,0,0,.25);z-index:2147483647;pointer-events:none;opacity:0;transition:opacity .3s,scale .15s";
      document.documentElement.append(dot);
      let idle;
      addEventListener("pointermove", (e) => {
        dot.style.translate = `${e.clientX}px ${e.clientY}px`;
        dot.style.opacity = 1;
        clearTimeout(idle);
        idle = setTimeout(() => (dot.style.opacity = 0), 900);
      }, true);
      addEventListener("pointerdown", () => (dot.style.scale = 1.8), true);
      addEventListener("pointerup", () => (dot.style.scale = 1), true);
    });
  });
}

let at = [width * 0.6, height * 0.6];
async function glide(x, y, ms = 550) {
  const from = at;
  const began = Date.now();
  for (let t = 0; t < 1; ) {
    t = Math.min(1, (Date.now() - began) / ms);
    const k = t * t * (3 - 2 * t);
    await page.mouse.move(from[0] + (x - from[0]) * k, from[1] + (y - from[1]) * k);
    await wait(12);
  }
  at = [x, y];
}
async function press(locator) {
  const box = await locator.boundingBox();
  await glide(box.x + box.width / 2, box.y + Math.min(box.height / 2, height * 0.3));
  await page.mouse.down();
  await wait(90);
  await page.mouse.up();
}
const sweep = (dir = 1) => page.mouse.wheel(0, 400 * dir);
async function roll(distance, ms) {
  for (let i = 0; i < ms / 40; i++) { await page.mouse.wheel(0, distance / (ms / 40)); await wait(40); }
}
const visible = (selector) => page.locator(selector).filter({ visible: true }).first();
async function openWork() {
  const link = visible('header a[href="/work"], nav a[href="/work"]');
  if (!(await link.count())) { await press(visible('button[aria-label="Open menu"]')); await wait(1100); }
  await press(visible('a[href="/work"]'));
}

/* Visit everything once so nothing loads on camera. */
if (cut !== "card") {
  await Promise.all([PROJECT, NEXT, "/work", "/"].map(async (url) => {
    const tab = await context.newPage();
    await tab.goto(SITE + url, { waitUntil: "load" });
    await wait(1500);
    await buffered();
    await tab.close();
  }));
}
await page.bringToFront();
await page.goto(SITE, { waitUntil: "load" });
await wait(2500);
await buffered();
await page.mouse.move(...at);
const panels = cut === "card" ? 4 : 3;
for (let i = 0; i < panels; i++) { await sweep(); await wait(1500); await buffered(); }
for (let i = 0; i < panels; i++) { await sweep(-1); await wait(1300); }
await wait(1200);

/* Stop here if the site's videos aren't really playing. */
const playing = async () => {
  const time = () => page.evaluate(() => Math.max(0, ...[...document.querySelectorAll("video")].filter((v) => !v.paused).map((v) => v.currentTime)));
  const before = await time();
  await wait(500);
  return (await time()) !== before;
};
if (!(await playing())) {
  console.error(await page.evaluate(() => [...document.querySelectorAll("video")].map((v) => [v.currentSrc, v.paused, v.readyState, v.error?.message])));
  console.error("The videos aren't playing, so there's nothing worth filming.");
  process.exit(1);
}

/* Record. */
const dir = path.resolve(`dist/${cut}`);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const cdp = await context.newCDPSession(page);
const times = [];
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
  fs.writeFileSync(path.join(dir, `${times.length}.jpg`), Buffer.from(data, "base64"));
  times.push(metadata.timestamp);
  cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
});
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 93, maxWidth: 4000, maxHeight: 4000 });
while (!times.length) await wait(20);
const marks = {};
const mark = (name) => (marks[name] = +(Date.now() / 1000 - times[0]).toFixed(2));

mark("reel");
if (cut === "card") {
  await wait(2600);
  for (const name of ["marc-jacobs", "warriors", "blackpink", "yeat"]) { mark(name); await sweep(); await wait(2900); }
} else {
  await wait(3400);
  mark("projects");
  for (let i = 0; i < 3; i++) { await sweep(); await wait(2700); }
  mark("archive");
  await openWork();
  await page.waitForURL("**/work");
  await wait(2600);
  await roll(cut === "tall" ? 900 : 650, 1500);
  await wait(1500);
  await roll(cut === "tall" ? -900 : -650, 900);
  await wait(1200);
  mark("project");
  await press(visible(`a[href="${PROJECT}"]`));
  await page.waitForURL(`**${PROJECT}`);
  await wait(4600);
  mark("next");
  await roll(900, 900);
  await wait(1300);
  await press(page.getByRole("link", { name: /next/i }).filter({ visible: true }).first());
  await wait(1500);
  mark("end");
  await wait(4200);
}
marks.stop = +(Date.now() / 1000 - times[0]).toFixed(2);
await cdp.send("Page.stopScreencast");
await browser.close();

/* Frames arrive when the page repaints, so each is held until the next one. */
const list = times.map((t, i) => `file '${i}.jpg'\nduration ${((times[i + 1] ?? times[0] + marks.stop) - t).toFixed(4)}`);
fs.writeFileSync(path.join(dir, "list.txt"), `${list.join("\n")}\nfile '${times.length - 1}.jpg'\n`);
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-i", path.join(dir, "list.txt"), "-vf", "fps=30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", `dist/${cut}.mp4`]);
fs.writeFileSync(`dist/${cut}.json`, JSON.stringify(marks));
fs.rmSync(dir, { recursive: true });
const gaps = times.slice(1).map((t, i) => t - times[i]);
console.log(cut, `${times.length} frames, ${(times.length / marks.stop).toFixed(0)} fps, pauses over 0.15s:`, gaps.map((g, i) => [g, times[i] - times[0]]).filter(([g]) => g > 0.15).map(([g, t]) => `${g.toFixed(2)}s at ${t.toFixed(1)}`).join(", ") || "none", marks);
