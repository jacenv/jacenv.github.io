import { useRef } from "react";

export const Gesture = {
  Pan() {
    const g = { update() {}, end() {} };
    g.onUpdate = (f) => { g.update = f; return g; };
    g.onEnd = (f) => { g.end = f; return g; };
    return g;
  },
};

export function GestureDetector({ gesture, children }) {
  const from = useRef(null);
  const scale = () => Number(document.documentElement.style.getPropertyValue("--phone-scale")) || 1;
  const delta = (e) => ({
    translationX: (e.clientX - from.current.x) / scale(),
    translationY: (e.clientY - from.current.y) / scale(),
  });
  return (
    <div
      style={{ display: "contents" }}
      onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture?.(e.pointerId); }}
      onPointerMove={(e) => from.current && gesture.update(delta(e))}
      onPointerUp={(e) => { if (from.current) { const d = delta(e); from.current = null; gesture.end(d); } }}
    >
      {children}
    </div>
  );
}
