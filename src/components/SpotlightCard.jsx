import { useRef } from "react";
import "./SpotlightCard.css";

/* Spotlight interaction adapted from React Bits' SpotlightCard (David Haz).
   Original source: https://github.com/DavidHDev/react-bits */
export default function SpotlightCard({ children, className = "", spotlightColor = "rgba(201, 230, 110, 0.2)", ...props }) {
  const cardRef = useRef(null);
  const trackPointer = (event) => {
    const bounds = cardRef.current?.getBoundingClientRect();
    if (!bounds) return;
    cardRef.current.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
    cardRef.current.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
    cardRef.current.style.setProperty("--spotlight-color", spotlightColor);
  };
  return <div ref={cardRef} className={`spotlight-card ${className}`} onPointerMove={trackPointer} {...props}>{children}</div>;
}
