"use client";

import { useEffect, useRef } from "react";

/**
 * A silent, looping clip that stays on its poster when "reduce motion" is on.
 * This is done in script because iPhone Safari skips a <source> with a
 * prefers-reduced-motion media rule, which leaves the video empty for everyone.
 */
export function LoopVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hold = () => {
      video.autoplay = false;
      video.load(); // back to the poster
    };
    const onChange = () => {
      if (reduce.matches) hold();
      else video.play().catch(() => {});
    };
    if (reduce.matches) hold();
    reduce.addEventListener("change", onChange);
    return () => reduce.removeEventListener("change", onChange);
  }, []);

  return (
    <video ref={ref} src={src} poster={poster} autoPlay muted loop playsInline preload="metadata" />
  );
}
