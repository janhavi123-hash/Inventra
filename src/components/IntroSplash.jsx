import { FiBox } from "react-icons/fi";

export default function IntroSplash({ leaving = false }) {
  return <main className={`inventra-intro${leaving ? " is-leaving" : ""}`} role="status" aria-live="polite" aria-label="Loading Inventra">
    <div className="intro-orbit intro-orbit-one"/><div className="intro-orbit intro-orbit-two"/>
    <div className="intro-content">
      <div className="intro-mark-wrap"><span className="intro-mark-shadow"/><span className="intro-mark"><FiBox/></span></div>
      <div className="intro-wordmark">INVENTRA</div>
      <div className="intro-tagline">INVENTORY, IN GOOD ORDER</div>
      <div className="intro-progress"><i/></div>
    </div>
  </main>;
}
