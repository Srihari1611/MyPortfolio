// import { Canvas } from "@react-three/fiber";
// import { ScrollControls } from "@react-three/drei";
// import Scene from "./components/Scene";

// export default function App() {
//   return (
//     <>
//       <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
//         <ScrollControls pages={8} damping={0.3}>
//           <Scene />
//         </ScrollControls>
//       </Canvas>

//       {/* ✅ HTML Overlay (OUTSIDE Canvas) */}
//       <div className="overlay">
//         <h1 className="title">From Vision to Intelligence</h1>
//         <p className="subtitle">
//           Engineering AI that understands the world
//         </p>
//       </div>

//     </>
//   );
// }

import { useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls } from "@react-three/drei";
import Scene from "./components/Scene";

// Clamp helper
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// Smooth fade window: full opacity between [peakIn, peakOut], fade over [margin]
const fadeWindow = (ease: number, fadeInEnd: number, fadeOutStart: number, margin = 0.05) =>
  clamp((ease - (fadeInEnd - margin)) / margin, 0, 1) *
  clamp(((fadeOutStart + margin) - ease) / margin, 0, 1);

export default function App() {
  const [ease, setEase] = useState(0);

  useEffect(() => {
    const handler = (e: Event) =>
      setEase((e as CustomEvent<{ t: number }>).detail.t);
    window.addEventListener("scrollProgress", handler);
    return () => window.removeEventListener("scrollProgress", handler);
  }, []);

  // ── Visibility calculations ──────────────────────────────
  const heroOp   = clamp((0.16 - ease) / 0.07, 0, 1);
  const heroY    = (1 - heroOp) * -28;
  const hintOp   = clamp((0.10 - ease) / 0.06, 0, 1);

  // AI panel: appears when camera pans left (ease 0.63→0.85)
  const aiOp = fadeWindow(ease, 0.66, 0.83, 0.06);
  const aiX  = aiOp < 0.99 ? clamp((1 - aiOp) * 32, 0, 32) : 0;

  // Section label text
  const section =
    ease < 0.14 ? "portfolio.init()" :
    ease < 0.43 ? "loading  profile.json" :
    ease < 0.64 ? "rendering  neural_architecture" :
                  "module  ai_experience";

  return (
    <>
      <Canvas
        camera={{ position: [0, 1.0, 6.5], fov: 50 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        dpr={[1, 1.5]}
      >
        {/* Deep space background baked into canvas */}
        <color attach="background" args={["#030812"]} />

        <ScrollControls pages={8} damping={0.3}>
          <Scene />
        </ScrollControls>
      </Canvas>

      {/* ── HTML Overlay (outside Canvas) ─────────────── */}
      <div className="overlay">

        {/* Top progress bar */}
        <div className="progress-bar" style={{ width: `${ease * 100}%` }} />

        {/* HUD corner marks */}
        <div className="hud-corner tl" />
        <div className="hud-corner tr" />
        <div className="hud-corner bl" />
        <div className="hud-corner br" />

        {/* Section label */}
        <div className="section-label">{section}</div>

        {/* Hero */}
        <div
          className="hero-text"
          style={{
            opacity: heroOp,
            transform: `translateX(-50%) translateY(${heroY}px)`,
            transition: "none",
          }}
        >
          <h1>From Vision<br />to Intelligence</h1>
          <p>AI Engineer · Computer Vision · Autonomous Systems</p>
        </div>

        {/* Scroll hint */}
        <div className="scroll-hint" style={{ opacity: hintOp }}>
          <span>Scroll to explore</span>
          <div className="scroll-hint-line" />
        </div>

        {/* AI Experience panel */}
        <div
          className="ai-panel"
          style={{
            opacity: aiOp,
            transform: `translateY(-50%) translateX(${aiX}px)`,
            transition: "none",
          }}
        >
          <div className="ai-panel-tag">§ 01 — AI Engineering</div>
          <div className="ai-panel-divider" />
          <h2>Building<br />Intelligence<br />at Scale</h2>
          <p>
            Designing end-to-end AI systems — from real-time computer
            vision pipelines to satellite imagery analysis and autonomous
            UAV navigation in critical deployment environments.
          </p>
          <div className="ai-skills">
            {[
              "Deep Learning", "Computer Vision", "PyTorch",
              "OpenCV", "YOLOv8", "SAR / IR", "Edge Inference", "ROS",
            ].map((s) => (
              <span key={s} className="ai-skill-chip">{s}</span>
            ))}
          </div>
        </div>

      </div>
    </>
  );
}
