import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

/* Blur Text interaction adapted for Inventra from React Bits by David Haz. */
export default function BlurText({ text = "", className = "", delay = 90, stepDuration = 0.48, blur = 9, distance = 22, direction = "bottom" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const reduceMotion = useReducedMotion();
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const y = direction === "top" ? -distance : distance;
  return <span ref={ref} className={`react-bits-blur-text ${className}`} aria-hidden="true">
    {words.map((word, index) => <motion.span className="react-bits-blur-word" key={`${word}-${index}`} initial={reduceMotion ? false : { opacity: 0, y, filter: `blur(${blur}px)` }} animate={inView || reduceMotion ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined} transition={{ duration: stepDuration, delay: index * delay / 1000, ease: [0.22, 1, 0.36, 1] }}>{word}</motion.span>)}
  </span>;
}
