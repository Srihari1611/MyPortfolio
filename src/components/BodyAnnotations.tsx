// import { Html, useScroll } from "@react-three/drei";
// import { useFrame } from "@react-three/fiber";
// import { useRef } from "react";

// // ── Annotation definitions ────────────────────────────────
// // Positions are in world-space.
// // Avatar group: position=[0, -1.5, 0], scale=2
// // → world = local * 2 + [0, -1.5, 0]
// // Adjust x/y/z to match your specific avatar.glb proportions.
// type AnnotDef = {
//   id: string;
//   position: [number, number, number];
//   title: string;
//   desc: string;
//   dir: "right" | "left";
//   appearAt: number; // ease value when this callout fades in
// };

// const ANNOTATIONS: AnnotDef[] = [
//   {
//     id: "heart",
//     position: [0.18, 0.35, 0.32],
//     title: "Mission Critical",
//     desc: "Defence & surveillance AI",
//     dir: "right",
//     appearAt: 0.18,
//   },
//   {
//     id: "eyes",
//     position: [0.1, 1.78, 0.38],
//     title: "Computer Vision",
//     desc: "Real-time perception & detection",
//     dir: "right",
//     appearAt: 0.23,
//   },
//   {
//     id: "hands",
//     position: [-0.72, -0.18, 0.25],
//     title: "Coding Craft",
//     desc: "Python · PyTorch · C++ · ROS",
//     dir: "left",
//     appearAt: 0.28,
//   },
//   {
//     id: "brain",
//     position: [0.08, 2.08, 0.28],
//     title: "AI Engineering",
//     desc: "End-to-end ML systems",
//     dir: "right",
//     appearAt: 0.33,
//   },
// ];

// // Ease window helpers
// const FADE_OUT_START = 0.42;
// const FADE_OUT_END   = 0.52;

// export default function BodyAnnotations() {
//   const scroll = useScroll();
//   // One ref per annotation pointing to its root div
//   const rootRefs = useRef<(HTMLDivElement | null)[]>([]);

//   useFrame(() => {
//     const raw  = scroll.offset;
//     const ease = raw * raw * (3 - 2 * raw);

//     ANNOTATIONS.forEach((ann, i) => {
//       const el = rootRefs.current[i];
//       if (!el) return;

//       // Fade in from 0 → 1 over a small window after ann.appearAt
//       const appeared = ease > ann.appearAt
//         ? Math.min(1, (ease - ann.appearAt) / 0.04)
//         : 0;

//       // Fade out as camera rises
//       const faded = ease > FADE_OUT_START
//         ? Math.max(0, 1 - (ease - FADE_OUT_START) / (FADE_OUT_END - FADE_OUT_START))
//         : 1;

//       el.style.opacity = String(appeared * faded);
//     });
//   });

//   return (
//     <>
//       {ANNOTATIONS.map((ann, i) => (
//         <Html
//           key={ann.id}
//           position={ann.position}
//           zIndexRange={[50, 0]}
//           // Prevent drei Html from occluding itself
//           occlude={false}
//           // Don't transform/scale with camera distance
//           style={{ pointerEvents: "none" }}
//         >
//           <div
//             ref={(el) => { rootRefs.current[i] = el; }}
//             className="annot-root"
//             style={{ opacity: 0 }}
//           >
//             {/* Central dot */}
//             <div className="annot-dot" />

//             {ann.dir === "right" ? (
//               <>
//                 <div className="annot-line-r" />
//                 <div className="annot-body-r">
//                   <div className="annot-title">{ann.title}</div>
//                   <div className="annot-desc">{ann.desc}</div>
//                 </div>
//               </>
//             ) : (
//               <>
//                 <div className="annot-line-l" />
//                 <div className="annot-body-l">
//                   <div className="annot-title">{ann.title}</div>
//                   <div className="annot-desc">{ann.desc}</div>
//                 </div>
//               </>
//             )}
//           </div>
//         </Html>
//       ))}
//     </>
//   );
// }


import { Html, useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

// ── Consistent visibility window ───────────────────────────
// All annotations are visible from ease 0.16 → 0.50 (Phase B entire duration).
// Staggered fade-IN only (0.015 apart) so they pop in sequentially but hold together.
const FADE_IN_BASE  = 0.16;   // first annotation starts here
const FADE_IN_STEP  = 0.015;  // each subsequent one 15ms of ease later
const FADE_IN_SPEED = 0.03;   // how fast each fades in (ease units)
const HOLD_UNTIL    = 0.50;   // all stay fully visible until here
const FADE_OUT_END  = 0.60;   // all fully gone by here

type AnnotDef = {
  id: string;
  position: [number, number, number];
  title: string;
  desc: string;
  dir: "right" | "left";
  index: number;  // stagger order
};

// World positions: avatar group is at world [0, -1.5, 0] scale=2
// Tune x/y/z to match your avatar.glb proportions after first run.
const ANNOTATIONS: AnnotDef[] = [
  {
    id: "heart",
    position: [0.22, 0.30, 0.35],
    title: "Mission Critical",
    desc: "Defence & surveillance AI",
    dir: "right",
    index: 0,
  },
  {
    id: "eyes",
    position: [0.12, 1.72, 0.40],
    title: "Computer Vision",
    desc: "Real-time perception & detection",
    dir: "right",
    index: 1,
  },
  {
    id: "hands",
    position: [-0.68, -0.22, 0.28],
    title: "Coding Craft",
    desc: "Python · PyTorch · C++ · ROS",
    dir: "left",
    index: 2,
  },
  {
    id: "brain",
    position: [0.10, 2.05, 0.30],
    title: "AI Engineering",
    desc: "End-to-end ML systems",
    dir: "right",
    index: 3,
  },
];

export default function BodyAnnotations() {
  const scroll = useScroll();
  const rootRefs = useRef<(HTMLDivElement | null)[]>([]);

  useFrame(() => {
    const raw  = scroll.offset;
    const ease = raw * raw * (3 - 2 * raw);

    ANNOTATIONS.forEach((ann, i) => {
      const el = rootRefs.current[i];
      if (!el) return;

      // Each annotation fades in at its own staggered start, but at FADE_IN_SPEED
      const myFadeInStart = FADE_IN_BASE + ann.index * FADE_IN_STEP;
      const fadeIn  = Math.min(1, Math.max(0, (ease - myFadeInStart) / FADE_IN_SPEED));

      // All fade out together from HOLD_UNTIL → FADE_OUT_END
      const fadeOut = ease > HOLD_UNTIL
        ? Math.max(0, 1 - (ease - HOLD_UNTIL) / (FADE_OUT_END - HOLD_UNTIL))
        : 1;

      el.style.opacity = String(fadeIn * fadeOut);
    });
  });

  return (
    <>
      {ANNOTATIONS.map((ann, i) => (
        <Html
          key={ann.id}
          position={ann.position}
          zIndexRange={[50, 0]}
          occlude={false}
          style={{ pointerEvents: "none" }}
        >
          <div
            ref={(el) => { rootRefs.current[i] = el; }}
            className="annot-root"
            style={{ opacity: 0 }}
          >
            <div className="annot-dot" />

            {ann.dir === "right" ? (
              <>
                <div className="annot-line-r" />
                <div className="annot-body-r">
                  <div className="annot-title">{ann.title}</div>
                  <div className="annot-desc">{ann.desc}</div>
                </div>
              </>
            ) : (
              <>
                <div className="annot-line-l" />
                <div className="annot-body-l">
                  <div className="annot-title">{ann.title}</div>
                  <div className="annot-desc">{ann.desc}</div>
                </div>
              </>
            )}
          </div>
        </Html>
      ))}
    </>
  );
}