import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

export default function CursorGlow() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 170, damping: 22, mass: 0.55 });
  const ringY = useSpring(y, { stiffness: 170, damping: 22, mass: 0.55 });

  useEffect(() => {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return undefined;
    const move = (event) => {
      const insideLanding = event.target instanceof Element && event.target.closest(".premium-landing");
      if (!insideLanding) {
        setVisible(false);
        setInteractive(false);
        document.body.classList.remove("inventra-cursor-active");
        return;
      }
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
      setInteractive(Boolean(event.target.closest("a,button,input,select,[role='button']")));
      document.body.classList.add("inventra-cursor-active");
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      document.body.classList.remove("inventra-cursor-active");
    };
  }, [reduceMotion, x, y]);

  if (reduceMotion) return null;
  return createPortal(<>
    <motion.span className={`inventra-cursor-ring${visible ? " is-visible" : ""}${interactive ? " is-interactive" : ""}`} style={{ left: ringX, top: ringY }} aria-hidden="true" />
    <motion.span className={`inventra-cursor-dot${visible ? " is-visible" : ""}${interactive ? " is-interactive" : ""}`} style={{ left: x, top: y }} aria-hidden="true" />
  </>, document.body);
}
