// Runs before the page. Replaces the browser's clock with one the recorder
// advances by hand, so every frame is exact no matter how slow a screenshot is.
(() => {
  const RealDate = Date;
  const epoch = new RealDate(2026, 7, 4, 9, 41).getTime();
  let now = 0;
  let id = 1;
  const timers = new Map();
  let frames = new Map();

  window.setTimeout = (fn, ms = 0, ...args) => (timers.set(id, { at: now + Math.max(0, ms), fn, args }), id++);
  window.setInterval = (fn, ms = 0, ...args) => (timers.set(id, { at: now + Math.max(1, ms), fn, args, every: Math.max(1, ms) }), id++);
  window.clearTimeout = window.clearInterval = (n) => void timers.delete(n);
  window.requestAnimationFrame = (fn) => (frames.set(id, fn), id++);
  window.cancelAnimationFrame = (n) => void frames.delete(n);
  performance.now = () => now;
  window.Date = class extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(epoch + now); }
    static now() { return epoch + now; }
  };

  // Same "random" choices on every run.
  let seed = 7;
  Math.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  const channel = new MessageChannel();
  const waiting = [];
  channel.port1.onmessage = () => waiting.shift()?.();
  const settle = async () => {
    for (let i = 0; i < 3; i++) await new Promise((r) => { waiting.push(r); channel.port2.postMessage(0); });
  };

  window.__advance = async (ms) => {
    const until = now + ms;
    for (;;) {
      let next = null;
      for (const [key, t] of timers) if (t.at <= until && (!next || t.at < next.t.at)) next = { key, t };
      if (!next) break;
      now = Math.max(now, next.t.at);
      if (next.t.every) next.t.at += next.t.every;
      else timers.delete(next.key);
      next.t.fn(...next.t.args);
      await settle();
    }
    now = until;
    const due = frames;
    frames = new Map();
    for (const fn of due.values()) fn(now);
    await settle();
  };

  // Smooth scrolling is timed by the browser, so redo it on this clock.
  const jump = Element.prototype.scroll;
  Element.prototype.scroll = function (opts, y) {
    if (typeof opts !== "object" || opts.behavior !== "smooth") return jump.call(this, opts, y);
    const from = this.scrollTop;
    const began = now;
    const step = () => {
      const t = Math.min(1, (now - began) / 320);
      const to = Math.min(opts.top, this.scrollHeight - this.clientHeight);
      this.scrollTop = from + (to - from) * (1 - (1 - t) ** 3);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
})();
