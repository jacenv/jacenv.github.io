// The parts of react-native-reanimated the Yearning screens use, driven by
// requestAnimationFrame so the recorder can step them one frame at a time.
import { useEffect, useReducer, useRef, useState } from "react";
import { View } from "react-native";

let reading = null;

class SharedValue {
  constructor(v) { this.current = v; this.listeners = new Set(); this.cancel = null; }
  get value() { reading?.add(this); return this.current; }
  set value(next) {
    this.cancel?.();
    this.cancel = null;
    if (next?.start) this.cancel = next.start(this.current, (v) => this.write(v), () => {});
    else this.write(next);
  }
  write(v) { this.current = v; this.listeners.forEach((l) => l()); }
}

const lerp = (a, b, t) => a + (b - a) * t;

export const Easing = {
  linear: (t) => t,
  quad: (t) => t * t,
  cubic: (t) => t * t * t,
  ease: (t) => t * t * (3 - 2 * t),
  out: (f) => (t) => 1 - f(1 - t),
  inOut: (f) => (t) => (t < 0.5 ? f(t * 2) / 2 : 1 - f((1 - t) * 2) / 2),
};

export const withTiming = (to, { duration = 300, easing = Easing.inOut(Easing.quad) } = {}, done) => ({
  start(from, write, next) {
    const began = performance.now();
    let id = requestAnimationFrame(function step() {
      const t = duration ? Math.min(1, (performance.now() - began) / duration) : 1;
      write(lerp(from, to, easing(t)));
      if (t < 1) id = requestAnimationFrame(step);
      else { done?.(true); next(); }
    });
    return () => cancelAnimationFrame(id);
  },
});
export const withSpring = (to, _config, done) =>
  withTiming(to, { duration: 420, easing: Easing.out(Easing.cubic) }, done);
export const withDelay = (ms, anim) => ({
  start(from, write, next) {
    let cancel;
    const id = setTimeout(() => { cancel = anim.start(from, write, next); }, ms);
    return () => { clearTimeout(id); cancel?.(); };
  },
});
export const withSequence = (...anims) => ({
  start(from, write, next) {
    let cancel;
    let last = from;
    const run = (i) => {
      if (i === anims.length) return next();
      cancel = anims[i].start(last, (v) => { last = v; write(v); }, () => run(i + 1));
    };
    run(0);
    return () => cancel?.();
  },
});
export const withRepeat = (anim, times = 2) => ({
  start(from, write, next) {
    let cancel;
    let n = 0;
    const run = () => {
      if (times > 0 && n++ >= times) return next();
      cancel = anim.start(from, write, run);
    };
    run();
    return () => cancel?.();
  },
});

export function interpolate(x, [a, b], [c, d], clamp) {
  const t = (x - a) / (b - a);
  return lerp(c, d, clamp ? Math.min(1, Math.max(0, t)) : t);
}

export const ReduceMotion = { System: "system" };
const entering = (y) => ({
  duration(ms) {
    const spec = { y, ms, ease: Easing.linear };
    spec.easing = (f) => { spec.ease = f; return spec; };
    spec.reduceMotion = () => spec;
    return spec;
  },
});
export const FadeInUp = entering(-25);

export function useSharedValue(initial) {
  const [value] = useState(() => new SharedValue(initial));
  return value;
}
export function useAnimatedStyle(compute) {
  return { compute };
}

const list = (style) => (Array.isArray(style) ? style.flatMap(list) : style ? [style] : []);

function AnimatedView({ style, entering: spec, ...props }) {
  const [, rerender] = useReducer((n) => n + 1, 0);
  const [enter] = useState(() => (spec ? new SharedValue(0) : null));
  const used = new Set();
  const outer = reading;
  reading = used;
  const styles = list(style).map((s) => (s.compute ? s.compute() : s));
  if (enter) {
    styles.push({ opacity: enter.value, transform: [{ translateY: spec.y * (1 - enter.value) }] });
  }
  reading = outer;

  const bound = useRef(new Set());
  useEffect(() => {
    for (const v of bound.current) if (!used.has(v)) v.listeners.delete(rerender);
    for (const v of used) v.listeners.add(rerender);
    bound.current = used;
  });
  useEffect(() => {
    if (enter) enter.value = withTiming(1, { duration: spec.ms, easing: spec.ease });
    return () => bound.current.forEach((v) => v.listeners.delete(rerender));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <View style={styles} {...props} />;
}

export default { View: AnimatedView };
