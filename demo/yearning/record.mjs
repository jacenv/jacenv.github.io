// The shot list. Steps the page one frame at a time and pipes each frame to ffmpeg.
//   node record.mjs wide    16:9, for the project page
//   node record.mjs tall    9:16, for phones
//   node record.mjs card    16:10, the short loop on the home page
//   node record.mjs still [wide|tall|card]   one PNG per scene in dist/stills, no video
//
// Because the clock is ours, any worker can fast-forward to its own slice of the
// video. A run counts the frames, records the slices side by side, and joins them.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { LATE_IN_MAIN } from "./script.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const stills = process.argv[2] === "still";
const layout = (stills ? process.argv[3] : process.argv[2]) ?? "wide";
const [from, to] = stills ? [0, 0] : (process.argv[3] ?? "0-0").split("-").map(Number);
const FPS = 30;
const WORKERS = 3;

if (!stills && !to) {
  const self = fileURLToPath(import.meta.url);
  const dist = path.join(path.dirname(self), "dist");
  const total = Number(/frames (\d+)/.exec(execFileSync(process.execPath, [self, "still", layout], { encoding: "utf8" }))[1]);
  const slice = Math.ceil(total / WORKERS);
  const parts = Array.from({ length: WORKERS }, (_, i) => `${i * slice}-${Math.min(total, (i + 1) * slice)}`);
  await Promise.all(parts.map((part) => new Promise((ok, fail) => {
    spawn(process.execPath, [self, layout, part], { stdio: ["ignore", "ignore", "inherit"] })
      .on("close", (code) => (code ? fail(new Error(`slice ${part} failed`)) : ok()));
  })));
  const list = path.join(dist, `${layout}.txt`);
  fs.writeFileSync(list, parts.map((p) => `file '${layout}-${p}.mp4'\n`).join(""));
  const joined = path.join(dist, `yearning-demo-${layout}.mp4`);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-i", list, "-c", "copy", "-movflags", "+faststart", joined]);
  parts.forEach((p) => fs.unlinkSync(path.join(dist, `${layout}-${p}.mp4`)));
  fs.unlinkSync(list);
  console.log(joined, `${(total / FPS).toFixed(1)}s`);
  process.exit(0);
}
const SIZE = { wide: { width: 1600, height: 900 }, tall: { width: 540, height: 960 }, card: { width: 1000, height: 625 } }[layout];
const SCALE = { wide: 1.2, tall: 2, card: 1.28 }[layout];

function findChromium() {
  const cache = path.join(os.homedir(), "Library/Caches/ms-playwright");
  const dir = fs.readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell")).sort().pop();
  const inner = path.join(cache, dir, fs.readdirSync(path.join(cache, dir)).find((d) => d.startsWith("chrome")));
  return path.join(inner, fs.readdirSync(inner).find((f) => /^(chrome-)?headless[-_]shell$/.test(f)));
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? findChromium() });
const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: SCALE });
page.setDefaultTimeout(4000);
process.on("uncaughtException", async (e) => {
  console.error(e.message.split("\n")[0]);
  await page.screenshot({ path: path.join(here, "dist/stuck.png") }).catch(() => {});
  process.exit(1);
});
page.on("pageerror", (e) => console.error("page error:", e.message));
page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.error("console:", m.text()));
await page.addInitScript({ path: path.join(here, "clock.js") });
await page.goto(`${pathToFileURL(path.join(here, "dist/index.html"))}?layout=${layout}`);
await page.evaluate(async () => {
  await Promise.all(['400 20px "DM Sans"', '500 20px "DM Sans"', 'italic 40px "Instrument Serif"', "20px Ionicons", "20px Lucide"].map((f) => document.fonts.load(f)));
});

fs.mkdirSync(path.join(here, "dist/stills"), { recursive: true });
const out = path.join(here, `dist/${layout}-${from}-${to}.mp4`);
const ffmpeg = stills ? null : spawn("ffmpeg", [
  "-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
  "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out,
], { stdio: ["pipe", "inherit", "inherit"] });

let frame = 0;
async function hold(ms) {
  const end = frame + Math.round((ms / 1000) * FPS);
  while (frame < end) {
    const filming = ffmpeg && frame >= from && frame < to;
    const skip = filming ? 1 : Math.min(end, ffmpeg && frame < from ? from : end) - frame;
    await page.evaluate(async ([n, step]) => { while (n--) await window.__advance(step); }, [skip, 1000 / FPS]);
    if (filming) {
      const jpg = await page.screenshot({ type: "jpeg", quality: 96 });
      if (!ffmpeg.stdin.write(jpg)) await new Promise((r) => ffmpeg.stdin.once("drain", r));
    }
    frame += skip;
  }
}
const marks = {};
async function mark(name) {
  marks[name] = +(frame / FPS).toFixed(1);
  if (stills) await page.screenshot({ path: path.join(here, `dist/stills/${layout}-${String(Object.keys(marks).length).padStart(2, "0")}-${name}.png`) });
}

const demo = (method, ...args) => page.evaluate(([m, a]) => window.demo[m](...a), [method, args]);
const caption = (title, sub) => demo("caption", title, sub);
const front = page.locator(".layer").last();
async function tap(target) {
  const box = await target.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await demo("tap", x, y);
  await hold(130);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await hold(100);
  await page.mouse.up();
  await hold(70);
}
const button = (name) => front.getByRole("button", { name, exact: true });
async function type(text, perKey = 50) {
  for (const ch of text) { await page.keyboard.type(ch); await hold(perKey); }
}
async function swipe(dir) {
  const box = await page.locator(".phone-slot .screen").boundingBox();
  const unit = box.width / 393;
  const x0 = box.x + box.width / 2 - dir * 50 * unit;
  const y0 = box.y + 470 * unit;
  await page.mouse.move(x0, y0);
  await page.mouse.down();
  for (let i = 1; i <= 11; i++) {
    if (i === 9 && dir === 1 && !marks.swipe) await mark("swipe");
    const t = 1 - (1 - i / 11) ** 2;
    const [x, y] = [x0 + dir * 150 * unit * t, y0 - 10 * unit * t];
    await page.mouse.move(x, y);
    await demo("drag", x, y);
    await hold(34);
  }
  await page.mouse.up();
  await demo("drag");
  await hold(480);
}
async function message(text) {
  await tap(front.locator("textarea"));
  await type(text, 34);
  await hold(200);
  await tap(button("Send"));
}

/* The full demo. */
async function walkthrough() {
  /* 1. what it is */
  await caption("<em>Yearning</em>", "An iPhone app for the conversation you never got to finish.");
  await hold(2700);
  await mark("landing");
  await tap(button("continue"));

  /* 2. who they were */
  await caption("Tell it who <em>they</em> were.");
  await hold(750);
  await type("maya", 110);
  await mark("name");
  await hold(550);
  await tap(button("continue"));

  /* 3. how they texted */
  await caption("Then how they <em>texted.</em>", "Swipe right if it sounds like them.");
  await hold(1000);
  await swipe(1);
  await mark("traits");
  await swipe(1);
  await swipe(-1);
  await swipe(1);
  await hold(250);

  /* 4. what happened */
  await demo("show", "story");
  await caption("What happened, and how it <em>ended.</em>");
  await hold(1300);
  await tap(front.getByText("communication broke down"));
  await hold(500);
  await mark("story");
  await tap(button("continue"));

  /* 5. old screenshots */
  await caption("Add your old <em>screenshots.</em>", "They’re read on your phone. The images never leave it.");
  await hold(1300);
  await tap(front.getByText("add screenshots", { exact: true }));
  await hold(1700);
  await mark("upload");
  await demo("profile");
  await tap(button("create maya"));

  /* 6. building the persona */
  await caption("It learns how they’d <em>reply.</em>");
  await hold(2600);
  await mark("loading");
  await hold(3000);

  /* 7. the plan */
  await caption("Four conversations, <em>in order.</em>", "There’s a start and an end.");
  await hold(2700);
  await mark("journey");
  await demo("seed", "main");
  await tap(front.getByRole("button", { name: "finish the conversation" }));

  /* 8. finish the conversation */
  await caption("First, the one that got <em>cut off.</em>", "You text them. They text like them.");
  await hold(1100);
  await message("i really miss you.");
  await hold(3000);
  await message("why did you just stop trying?");
  await hold(3700);
  await mark("chat");
  await hold(1300);

  /* 9. the apology */
  await demo("seed", "ask");
  await tap(button("Back to chats"));
  await hold(1000);
  await caption("Later, they <em>apologize.</em>", "They go first, so you don’t have to ask.");
  await hold(300);
  await tap(front.getByRole("button", { name: "hear them take responsibility" }));
  await hold(3700);
  await tap(button("why didn't you say this then?"));
  await hold(150);
  await tap(button("Send"));
  await hold(2900);
  await mark("apology");
  await message("that hurt you know.");
  await hold(1600);
  await caption("And a <em>guide</em> steps in.", "It helps you say the thing you’re avoiding.");
  await hold(4000);
  await mark("guide");
  await tap(button("Back to chats"));
  await hold(700);

  /* 10. the goodbye */
  await caption("Then you say <em>goodbye.</em>", "When you’re ready, in your own words.");
  await hold(300);
  await tap(front.getByRole("button", { name: "say goodbye, for real" }));
  await hold(1200);
  await tap(button("goodbye, maya"));
  await hold(250);
  await tap(button("Send"));
  await hold(2700);
  await mark("goodbye");
  await tap(button("Back to chats"));

  /* 11. done */
  await caption("Then you’re <em>done.</em>");
  await hold(2900);
  await mark("done");

  /* 12. close */
  await demo("card", `
    <svg width="104" height="92" viewBox="0 0 72 64" fill="none"><path d="M36 60C14 44 4 32 4 20 4 10 12 4 20 4c6 0 12 4 16 10 4-6 10-10 16-10 8 0 16 6 16 16 0 12-10 24-32 40Z" fill="#1e1a15"/><path d="M30 18 38 28 28 36 42 46" stroke="#fbd3c1" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <h1>Yearning</h1><p>On the App Store.</p><small>Every conversation is simulated.</small>`);
  await hold(2900);
  await mark("close");
}

/* For the card, where the message box is below the bottom of the frame. */
async function sendUnseen(text) {
  await front.locator("textarea").evaluate((el, value) => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, text);
  await hold(34);
  await button("Send").evaluate((el) => el.click());
}

/* The home page card: a short loop that ends on the frame it starts from. */
async function teaser() {
  const opening = async (how) => {
    await demo("profile");
    await demo("forgetTraits");
    await demo("show", "traits", how);
    await caption("Set up how they <em>texted.</em>");
  };
  await opening();
  await hold(1100); // encode.sh trims the first 0.4s, while the caption fades in
  await mark("traits");
  await swipe(1);
  await swipe(1);
  await hold(100);

  await demo("seed", "main", LATE_IN_MAIN);
  await demo("show", "chat:main", "push");
  await caption("Say what you never <em>said.</em>");
  await hold(900);
  await sendUnseen("why did you just stop trying?");
  await hold(4700);
  await mark("chat");

  await demo("seed", "goodbye", [{ who: "ex", text: "i'm here. whenever you're ready." }]);
  await demo("show", "chat:goodbye", "push");
  await caption("Get your <em>goodbye.</em>");
  await hold(1000);
  await sendUnseen("goodbye, maya");
  await hold(2900);
  await mark("goodbye");

  await demo("seed", "ask");
  await demo("seed", "apology", [{ who: "me", text: "that hurt you know." }, { who: "ex", text: "yeah i know. i'm sorry." }]);
  await tap(button("Back to chats"));
  await caption("Then move <em>on.</em>");
  await hold(2600);
  await mark("done");

  await opening("push");
  await hold(800);
  await mark("loop");
}

await (layout === "card" ? teaser() : walkthrough());

if (ffmpeg) {
  ffmpeg.stdin.end();
  await new Promise((r) => ffmpeg.on("close", r));
}
console.log(`frames ${frame}`, marks);
await browser.close();
