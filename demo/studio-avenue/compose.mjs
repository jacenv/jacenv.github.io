// Turns the raw footage in dist/ into the finished videos in public/media.
//   node compose.mjs card wide tall     (any of them)
import { execFile, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { chromium } from "playwright-core";

const run = promisify(execFile);
const OUT = "../../public/media";
const captions = {
  reel: "The homepage opens on their <em>reel.</em>",
  projects: "Each scroll hands the screen to a <em>project.</em>",
  archive: "The team adds new work <em>themselves.</em>",
  project: "Every project gets its own <em>page.</em>",
  next: "And each one leads to the <em>next.</em>",
  end: "See it live at <em>studioavenue.co</em>",
};
const layouts = {
  wide: { name: "studio-avenue-demo", canvas: [1920, 1080], hole: [160, 46, 1600, 900], text: [0, 946, 1920, 134], font: 48, size: "1280:720" },
  tall: { name: "studio-avenue-demo-tall", canvas: [1080, 1620], hole: [60, 312, 960, 1248], text: [70, 24, 940, 276], font: 68, size: "720:1080" },
};
const x264 = (crf) => ["-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an"];
const poster = (name) => execFileSync("ffmpeg", ["-y", "-v", "error", "-i", `${OUT}/${name}.mp4`, "-frames:v", "1", "-q:v", "3", `${OUT}/${name}.jpg`]);

/* The card loop: the end dissolves into the beginning. */
async function card() {
  const { stop } = JSON.parse(fs.readFileSync("dist/card.json"));
  const d = 0.5;
  const end = Math.floor(stop * 30) / 30 - 0.1;
  await run("ffmpeg", ["-y", "-v", "error", "-i", "dist/card.mp4", "-filter_complex",
    `[0]split[a][b];[a]trim=${d}:${end},setpts=PTS-STARTPTS,fps=30,settb=AVTB[main];[b]trim=0:${d},setpts=PTS-STARTPTS,fps=30,settb=AVTB[head];[main][head]xfade=transition=fade:duration=${d - 0.05}:offset=${end - 2 * d},scale=960:600:flags=lanczos[v]`,
    "-map", "[v]", ...x264(30), `${OUT}/studio-avenue-teaser.mp4`]);
  poster("studio-avenue-teaser");
}

async function framed(cut) {
  const { name, canvas: [W, H], hole: [x, y, w, h], text: [tx, ty, tw, th], font, size } = layouts[cut];
  const marks = JSON.parse(fs.readFileSync(`dist/${cut}.json`));
  const cache = path.join(os.homedir(), "Library/Caches/ms-playwright");
  const shell = fs.readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell")).sort().pop();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_SHELL ?? path.join(cache, shell, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const shoot = async (body, file) => {
    await page.setContent(`<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400&family=Instrument+Serif:ital@1&display=block" rel="stylesheet">
      <style>body{margin:0;background:transparent}h1{position:absolute;left:${tx}px;top:${ty}px;width:${tw}px;height:${th}px;margin:0;display:flex;align-items:center;justify-content:center;text-align:center;color:#f3f1ea;font:400 ${font}px/1.12 "DM Sans";letter-spacing:-.025em}
      h1 span{text-wrap:balance}em{font-family:"Instrument Serif";font-size:1.12em;letter-spacing:-.015em}</style>${body}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file, omitBackground: true });
  };
  /* The backdrop, with a rounded window cut out of it for the footage to show through. */
  await shoot(`<svg width="${W}" height="${H}" style="position:absolute;inset:0"><defs>
    <linearGradient id="g" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="#1a2540"/><stop offset="1" stop-color="#0d1220"/></linearGradient>
    <radialGradient id="r" cx=".8" cy="0" r=".9"><stop stop-color="#3a5080"/><stop offset=".65" stop-color="#3a5080" stop-opacity="0"/></radialGradient>
    <mask id="m"><rect width="100%" height="100%" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22"/></mask></defs>
    <g mask="url(#m)"><rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#r)"/></g>
    <rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${h + 2}" rx="23" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="2"/></svg>`, `dist/${cut}-plate.png`);
  const names = Object.keys(captions);
  for (const n of names) await shoot(`<h1><span>${captions[n]}</span></h1>`, `dist/${cut}-${n}.png`);
  await browser.close();

  const inputs = ["-i", `dist/${cut}.mp4`, "-i", `dist/${cut}-plate.png`];
  let graph = `color=black:s=${W}x${H}:r=30:d=${marks.stop}[bg];[0]scale=${w}:${h}:flags=lanczos[site];[bg][site]overlay=${x}:${y}:shortest=1[a];[a][1]overlay=0:0[v0]`;
  names.forEach((n, i) => {
    const start = i ? marks[n] : 0;
    const length = (marks[names[i + 1]] ?? marks.stop) - start;
    inputs.push("-loop", "1", "-framerate", "30", "-t", String(length), "-i", `dist/${cut}-${n}.png`);
    graph += `;[${i + 2}]format=rgba${i ? ",fade=t=in:d=0.3:alpha=1" : ""},fade=t=out:st=${length - 0.2}:d=0.2:alpha=1,setpts=PTS+${start}/TB[c${i}];[v${i}][c${i}]overlay=0:0:eof_action=pass[v${i + 1}]`;
  });
  graph += `;[v${names.length}]scale=${size}:flags=lanczos,fade=t=out:st=${marks.stop - 0.6}:d=0.5:color=0x0d1220[v]`;
  await run("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", graph, "-map", "[v]", "-t", String(marks.stop - 0.05), ...x264(27), `${OUT}/${name}.mp4`]);
  poster(name);
}

await Promise.all(process.argv.slice(2).map((cut) => (cut === "card" ? card() : framed(cut))));
