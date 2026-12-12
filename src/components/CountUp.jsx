import { useEffect, useRef } from "react";

/* Lightweight in-view counter used for dashboard values. */
const formatInteger = (number) => Math.round(number).toLocaleString("en-IN");
export default function CountUp({ value, format = formatInteger, duration = 900 }) {
  const nodeRef = useRef(null);
  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const animate = () => {
      if (reduced) { node.textContent = format(value); return; }
      const started = performance.now();
      const tick = (time) => {
        const progress = Math.min(1, (time - started) / duration);
        const eased = 1 - Math.pow(1 - progress, 4);
        node.textContent = format(value * eased);
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    let observer;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) { animate(); observer.disconnect(); }
      }, { threshold: 0.35 });
      observer.observe(node);
    } else animate();
    return () => { observer?.disconnect(); cancelAnimationFrame(frame); };
  }, [value, format, duration]);
  return <span ref={nodeRef}>{format(0)}</span>;
}
