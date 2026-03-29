// // import { useRef, useEffect } from "react";
// // import { useFrame, useThree } from "@react-three/fiber";
// // import { useScroll, useGLTF, useAnimations } from "@react-three/drei";
// // import BrainCore from "./BrainCore";
// // import NeuralParticles from "./NeuralParticles";
// // import * as THREE from "three";

// // export default function Scene() {
// //   const avatarRef = useRef<THREE.Group>(null!);
// //   const brainRef = useRef<THREE.Group>(null!);
// //   const brainGroupRef = useRef<THREE.Group>(null);
// //   const brainMeshRef = useRef<THREE.Object3D | null>(null);

// //   const { camera } = useThree();
// //   const scroll = useScroll();

// //   // Load avatar
// //   const { scene, animations } = useGLTF("/avatar.glb");
// //   const { actions } = useAnimations(animations, avatarRef);

// //   useEffect(() => {
// //     Object.values(actions).forEach((a) => a?.play());
// //   }, [actions]);

// //   useFrame((state) => {
// //     const t = scroll.offset;

// //     // 🎥 Cinematic easing
// //     const ease = t * t * (3 - 2 * t);

// //     // 🎯 Define key camera positions (like keyframes)
// //     const p0 = new THREE.Vector3(0, 0.5, 6);   // far
// //     const p1 = new THREE.Vector3(0, 2, 2);     // upper body
// //     const p2 = new THREE.Vector3(0, 2.5, 0.6); // face close
// //     const p3 = new THREE.Vector3(0, 2, 3.5);   // inside brain

// //     // 🎯 Define look targets
// //     const l0 = new THREE.Vector3(0, 1, 0);
// //     const l1 = new THREE.Vector3(0, 1.5, 0);
// //     const l2 = new THREE.Vector3(0, 2, 0);
// //     const l3 = new THREE.Vector3(0, 2, 0);

// //     // 🎬 Interpolation logic (smooth blending)
// //     let camPos = new THREE.Vector3();
// //     let lookAt = new THREE.Vector3();

// //     if (ease < 0.33) {
// //       const local = ease / 0.33;
// //       camPos.lerpVectors(p0, p1, local);
// //       lookAt.lerpVectors(l0, l1, local);
// //     } else if (ease < 0.66) {
// //       const local = (ease - 0.33) / 0.33;
// //       camPos.lerpVectors(p1, p2, local);
// //       lookAt.lerpVectors(l1, l2, local);
// //     } else {
// //       const local = (ease - 0.66) / 0.34;
// //       camPos.lerpVectors(p2, p3, local);
// //       lookAt.lerpVectors(l2, l3, local);
// //     }

// //     // Apply camera
// //     // camera.position.copy(camPos);
// //     camera.position.lerp(camPos, 0.08);
// //     camera.lookAt(lookAt);

// //     // 🎭 Avatar fade (smooth)
// //     if (avatarRef.current) {
// //       avatarRef.current.visible = ease < 0.7;
// //     }

// //     // 🧠 Brain fade (smooth)
// //     if (brainRef.current) {
// //       brainRef.current.visible = ease > 0.6;
// //       brainRef.current.rotation.y += 0.01; // subtle motion
// //     }

// //     const time = state.clock.getElapsedTime();

// //     if (brainMeshRef.current) {
// //       brainMeshRef.current.rotation.y += 0.003;

// //       const scale = 1 + Math.sin(time * 2) * 0.1;
// //       brainMeshRef.current.scale.set(scale, scale, scale);

// //       brainMeshRef.current.traverse((child: any) => {
// //         if (child.isMesh) {
// //           child.material.emissiveIntensity =
// //             0.5 + Math.sin(time * 2) * 0.5;
// //         }
// //       });
// //     }

// //     // 🌌 Warp effect
// //     if (ease > 0.6) {
// //       const warp = (ease - 0.6) / 0.4;

// //       camera.position.z -= warp * 0.05;

// //       camera.position.x += Math.sin(time * 20) * 0.002;
// //       camera.position.y += Math.cos(time * 20) * 0.002;
// //     }
// //     const brainStart = 0.68;
// //     if (brainGroupRef.current) {
// //       brainGroupRef.current.visible = ease > brainStart;

// //       const fade = Math.min(1, Math.max(0, (ease - brainStart) * 5));
// //       brainGroupRef.current.scale.set(fade, fade, fade);
// //     }

// //     if (avatarRef.current) {
// //       const fadeOutStart = 0.6;
// //       const fade = 1 - Math.min(1, Math.max(0, (ease - fadeOutStart) * 4));

// //       avatarRef.current.traverse((child: any) => {
// //         if (child.isMesh) {
// //           child.material.transparent = true;
// //           child.material.opacity = fade;
// //         }
// //       });
// //     }
    
// //     if (brainMeshRef.current) {
// //       // const fade = Math.min(1, Math.max(0, (ease - 0.6) * 3));
// //       const fade = THREE.MathUtils.smoothstep(ease, 0.6, 0.8);

// //       brainMeshRef.current.traverse((child: any) => {
// //         if (child.isMesh) {
// //           const mat = child.material as THREE.MeshStandardMaterial;

// //           mat.transparent = true;
// //           mat.opacity = fade;
// //           mat.emissiveIntensity = fade * 0.3;
// //         }
// //       });
// //     }
// //   });

// //   return (
// //     <>
// //       {/* LIGHTING */}
// //       <ambientLight intensity={0.3} />
// //       <directionalLight position={[3, 5, 2]} intensity={2} />
// //       <pointLight position={[0, 2, 2]} intensity={2} />
// //       <pointLight position={[0, 2, 0]} intensity={3} color="#00ffff" />

// //       {/* AVATAR */}
// //       <group ref={avatarRef} scale={2} position={[0, -1.5, 0]}>
// //         <primitive object={scene} />
// //       </group>

// //       <group ref={brainGroupRef} position={[0, 1.8, 0]} visible={false}>
// //         <BrainCore brainMeshRef={brainMeshRef} />
// //         <NeuralParticles />
// //       </group>
// //     </>
// //   );
// // }

// // useGLTF.preload("/avatar.glb");

// import { useRef, useEffect } from "react";
// import { useFrame, useThree } from "@react-three/fiber";
// import { useScroll, useGLTF, useAnimations, Stars } from "@react-three/drei";
// import BrainCore from "./BrainCore";
// import NeuralParticles from "./NeuralParticles";
// import BodyAnnotations from "./BodyAnnotations";
// import * as THREE from "three";

// // ── Camera keyframes ──────────────────────────────────────
// // Adjust these positions to match your avatar.glb proportions.
// const P = {
//   p0: new THREE.Vector3(0,   1.0,  6.5),  // Phase A: Full body intro
//   p1: new THREE.Vector3(0,   1.5,  5.0),  // Phase B: Annotation hover
//   p2: new THREE.Vector3(0,   5.8,  2.5),  // Phase C: Top-angle brain reveal
//   p3: new THREE.Vector3(-3.5, 4.8, 3.0),  // Phase D: Pan left → AI text
// };

// const L = {
//   l0: new THREE.Vector3(0, 1.0, 0),
//   l1: new THREE.Vector3(0, 1.3, 0),
//   l2: new THREE.Vector3(0, 1.8, 0),  // Focus on head/brain from above
//   l3: new THREE.Vector3(0, 1.8, 0),  // Hold same look while panning
// };

// // Scroll phase boundaries (ease-space, 0→1)
// const PHASE = {
//   A_END:   0.15,  // full body hold
//   B_END:   0.42,  // annotation phase ends
//   C_END:   0.62,  // top-angle brain reveal ends
//   // D continues to 1.0
// };

// export default function Scene() {
//   const avatarRef    = useRef<THREE.Group>(null!);
//   const brainGroupRef = useRef<THREE.Group>(null);
//   const brainMeshRef  = useRef<THREE.Object3D | null>(null);

//   const { camera } = useThree();
//   const scroll = useScroll();

//   // Load avatar + animations
//   const { scene, animations } = useGLTF("/avatar.glb");
//   const { actions } = useAnimations(animations, avatarRef);

//   useEffect(() => {
//     Object.values(actions).forEach((a) => a?.play());
//   }, [actions]);

//   // ── Reusable vectors to avoid allocations per-frame ──────
//   const _camTarget = useRef(new THREE.Vector3());
//   const _lookTarget = useRef(new THREE.Vector3());

//   useFrame((state) => {
//     const raw  = scroll.offset;
//     const ease = raw * raw * (3 - 2 * raw);   // smooth-step

//     // Broadcast ease to HTML overlay in App.tsx
//     window.dispatchEvent(
//       new CustomEvent("scrollProgress", { detail: { t: ease } })
//     );

//     // ── Camera path ────────────────────────────────────────
//     const cam  = _camTarget.current;
//     const look = _lookTarget.current;

//     if (ease < PHASE.A_END) {
//       // Phase A – Full body, hold
//       cam.copy(P.p0);
//       look.copy(L.l0);

//     } else if (ease < PHASE.B_END) {
//       // Phase B – Slight push-in while annotations appear
//       const t = (ease - PHASE.A_END) / (PHASE.B_END - PHASE.A_END);
//       cam.lerpVectors(P.p0, P.p1, t);
//       look.lerpVectors(L.l0, L.l1, t);

//     } else if (ease < PHASE.C_END) {
//       // Phase C – Rise to top-angle (brain reveals from above)
//       const t = (ease - PHASE.B_END) / (PHASE.C_END - PHASE.B_END);
//       const st = t * t * (3 - 2 * t);           // nested smooth-step for elegance
//       cam.lerpVectors(P.p1, P.p2, st);
//       look.lerpVectors(L.l1, L.l2, st);

//     } else {
//       // Phase D – Pan left; AI experience text panel appears on right
//       const t = Math.min(1, (ease - PHASE.C_END) / 0.22);
//       const st = t * t * (3 - 2 * t);
//       cam.lerpVectors(P.p2, P.p3, st);
//       look.copy(L.l3);
//     }

//     // Soft lerp so motion never snaps
//     camera.position.lerp(cam, 0.07);
//     camera.lookAt(look);

//     // ── Avatar fade out ────────────────────────────────────
//     if (avatarRef.current) {
//       const fadeStart = 0.72;
//       const fade = ease > fadeStart
//         ? Math.max(0, 1 - (ease - fadeStart) / 0.15)
//         : 1;

//       avatarRef.current.visible = fade > 0.01;
//       avatarRef.current.traverse((child: any) => {
//         if (child.isMesh) {
//           child.material.transparent = true;
//           child.material.opacity = fade;
//           child.material.needsUpdate = false; // avoid material flag spam
//         }
//       });
//     }

//     // ── Brain group – reveal from top-angle view ───────────
//     const brainReveal = PHASE.B_END;
//     if (brainGroupRef.current) {
//       const fade = THREE.MathUtils.smoothstep(ease, brainReveal, brainReveal + 0.12);
//       brainGroupRef.current.visible = fade > 0.01;
//       // Scale in from 0 to avoid popping
//       brainGroupRef.current.scale.setScalar(Math.max(0.001, fade));
//     }

//     // ── Brain mesh pulse + emissive ────────────────────────
//     const time = state.clock.getElapsedTime();
//     if (brainMeshRef.current) {
//       brainMeshRef.current.rotation.y += 0.003;

//       const fade = THREE.MathUtils.smoothstep(ease, brainReveal, brainReveal + 0.16);
//       brainMeshRef.current.traverse((child: any) => {
//         if (child.isMesh) {
//           const mat = child.material as THREE.MeshStandardMaterial;
//           mat.transparent = true;
//           mat.opacity = fade;
//           mat.emissive.set("#00ffff");
//           mat.emissiveIntensity = fade * (0.25 + Math.sin(time * 1.8) * 0.15);
//         }
//       });
//     }
//   });

//   return (
//     <>
//       {/* ── Scene environment ──────────────────────────── */}
//       <fog attach="fog" args={["#030812", 14, 45]} />

//       {/* Stars: deep-space background */}
//       <Stars
//         radius={70}
//         depth={60}
//         count={2800}
//         factor={2.5}
//         saturation={0}
//         fade
//         speed={0.4}
//       />

//       {/* ── Lighting ─────────────────────────────────── */}
//       <ambientLight intensity={0.35} />
//       {/* Key light — warm-white from upper right */}
//       <directionalLight position={[4, 8, 4]}  intensity={1.6} color="#e8f0ff" />
//       {/* Rim light — cool from behind */}
//       <directionalLight position={[-3, 2, -4]} intensity={0.6} color="#0044ff" />
//       {/* Neural glow — cyan fill from front */}
//       <pointLight position={[0, 3, 2.5]} intensity={2.5} color="#00ffff" distance={9} decay={2} />
//       {/* Ground bounce — subtle purple */}
//       <pointLight position={[0, -1, 1]}  intensity={0.8} color="#3300ff" distance={6} decay={2} />

//       {/* ── Avatar ───────────────────────────────────── */}
//       <group ref={avatarRef} scale={2} position={[0, -1.5, 0]}>
//         <primitive object={scene} />
//       </group>

//       {/* ── Brain (appears from top angle) ───────────── */}
//       {/* brainGroupRef sits on the head — adjust y to match your avatar */}
//       <group ref={brainGroupRef} position={[0, 1.85, 0]} visible={false}>
//         <BrainCore brainMeshRef={brainMeshRef} />
//         <NeuralParticles />
//       </group>

//       {/* ── Body annotation callouts ─────────────────── */}
//       <BodyAnnotations />
//     </>
//   );
// }

// useGLTF.preload("/avatar.glb");

import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useScroll, useGLTF, useAnimations, Stars } from "@react-three/drei";
import BrainCore from "./BrainCore";
import NeuralParticles from "./NeuralParticles";
import BodyAnnotations from "./BodyAnnotations";
import * as THREE from "three";

// ── Camera positions ──────────────────────────────────────────
// Phase A  [0→0.15]  : Full body intro — far, slightly below eyeline
// Phase B  [0.15→0.50]: Push in gently, annotations are alive
// Phase C  [0.50→0.68]: Rise to 3/4 top-angle — body still visible, brain on head visible
// Phase D  [0.68→1.0] : Pan left — AI experience text appears right
const P = {
  p0: new THREE.Vector3(0,    1.0,  6.5),
  p1: new THREE.Vector3(0,    1.4,  5.2),
  p2: new THREE.Vector3(0,    4.2,  3.8),  // 3/4 angle — NOT straight overhead; body+brain both visible
  p3: new THREE.Vector3(-3.2, 4.0,  4.2),  // pan left
};
const L = {
  l0: new THREE.Vector3(0, 1.0, 0),
  l1: new THREE.Vector3(0, 1.2, 0),
  l2: new THREE.Vector3(0, 1.6, 0),  // look slightly into head from above
  l3: new THREE.Vector3(0, 1.6, 0),
};

const PHASE = {
  A_END: 0.15,
  B_END: 0.50,
  C_END: 0.68,
};

// Clamp helper (no allocation)
function clamp01(v: number) { return v < 0 ? 0 : v > 1 ? 1 : v; }

export default function Scene() {
  const avatarRef     = useRef<THREE.Group>(null!);
  const brainGroupRef = useRef<THREE.Group>(null);
  const brainMeshRef  = useRef<THREE.Object3D | null>(null);

  const { camera } = useThree();
  const scroll = useScroll();

  const { scene, animations } = useGLTF("/avatar.glb");
  const { actions } = useAnimations(animations, avatarRef);

  useEffect(() => {
    Object.values(actions).forEach((a) => a?.play());
  }, [actions]);

  // Reusable vectors — zero allocations per frame
  const _cam  = useRef(new THREE.Vector3());
  const _look = useRef(new THREE.Vector3());

  useFrame((state) => {
    const raw  = scroll.offset;
    const ease = raw * raw * (3 - 2 * raw);

    // Broadcast to HTML overlay (App.tsx listens)
    window.dispatchEvent(
      new CustomEvent("scrollProgress", { detail: { t: ease } })
    );

    // ── Camera path ────────────────────────────────────────────
    const cam  = _cam.current;
    const look = _look.current;

    if (ease < PHASE.A_END) {
      cam.copy(P.p0);
      look.copy(L.l0);
    } else if (ease < PHASE.B_END) {
      const t  = (ease - PHASE.A_END) / (PHASE.B_END - PHASE.A_END);
      const st = t * t * (3 - 2 * t);
      cam.lerpVectors(P.p0, P.p1, st);
      look.lerpVectors(L.l0, L.l1, st);
    } else if (ease < PHASE.C_END) {
      const t  = (ease - PHASE.B_END) / (PHASE.C_END - PHASE.B_END);
      const st = t * t * (3 - 2 * t);
      cam.lerpVectors(P.p1, P.p2, st);
      look.lerpVectors(L.l1, L.l2, st);
    } else {
      const t  = clamp01((ease - PHASE.C_END) / 0.24);
      const st = t * t * (3 - 2 * t);
      cam.lerpVectors(P.p2, P.p3, st);
      look.copy(L.l3);
    }

    camera.position.lerp(cam, 0.07);
    camera.lookAt(look);

    // ── Avatar opacity ─────────────────────────────────────────
    // Stays fully opaque until ease 0.75, then fades out
    if (avatarRef.current) {
      const fade = clamp01(1 - (ease - 0.75) / 0.15);
      avatarRef.current.visible = fade > 0.005;
      if (fade < 0.999) {
        avatarRef.current.traverse((child: any) => {
          if (child.isMesh) {
            child.material.transparent = true;
            child.material.opacity = fade;
          }
        });
      }
    }

    // ── Brain group visibility (make it always visible once revealed) ──
    // IMPORTANT: group scale stays at 1 — we animate mesh opacity only.
    // This prevents compound-scale-to-zero invisibility bug.
    const brainFadeStart = PHASE.B_END;        // 0.50
    const brainFadeEnd   = PHASE.B_END + 0.12; // 0.62
    const brainFade      = clamp01((ease - brainFadeStart) / (brainFadeEnd - brainFadeStart));

    if (brainGroupRef.current) {
      brainGroupRef.current.visible = ease > brainFadeStart - 0.02; // reveal slightly before fade
    }

    const time = state.clock.getElapsedTime();
    if (brainMeshRef.current) {
      // Gentle rotation
      brainMeshRef.current.rotation.y += 0.003;

      // Drive opacity + emissive directly on mesh materials
      brainMeshRef.current.traverse((child: any) => {
        if (child.isMesh) {
          const mat = child.material as THREE.MeshStandardMaterial;
          mat.opacity          = brainFade;
          mat.emissiveIntensity = brainFade * (0.3 + Math.sin(time * 1.6) * 0.15);
        }
      });
    }
  });

  return (
    <>
      <fog attach="fog" args={["#030812", 16, 50]} />

      <Stars radius={80} depth={60} count={3000} factor={2.8} saturation={0} fade speed={0.35} />

      {/* ── Lighting ──────────────────────────────────────── */}
      <ambientLight intensity={0.30} />
      <directionalLight position={[4, 8, 4]}   intensity={1.6} color="#e8f0ff" castShadow />
      <directionalLight position={[-3, 2, -5]} intensity={0.5} color="#0044ff" />
      {/* Cyan neural glow — illuminates brain from above */}
      <pointLight position={[0, 4, 1]}   intensity={3.0} color="#00ffff" distance={10} decay={2} />
      {/* Front fill — lights the face */}
      <pointLight position={[0, 2, 3]}   intensity={1.5} color="#ffffff" distance={7}  decay={2} />
      {/* Ground bounce */}
      <pointLight position={[0, -1, 1]}  intensity={0.7} color="#3300ff" distance={6}  decay={2} />

      {/* ── Avatar ──────────────────────────────────────── */}
      <group ref={avatarRef} scale={2} position={[0, -1.5, 0]}>
        <primitive object={scene} />
      </group>

      {/* ── Brain group ────────────────────────────────── */}
      {/*
        Position this group at the top of the avatar's head.
        Avatar: scale=2, position=[0,-1.5,0]
        If your avatar model has head at local Y ≈ 1.7,  world Y = -1.5 + 1.7*2 = 1.9
        Adjust Y below until brain sits on the head from the top-angle camera.
        The group scale is permanently 1 — never animated — to avoid scale=0 bug.
      */}
      <group ref={brainGroupRef} position={[0, 1.90, 0]} visible={false}>
        <BrainCore brainMeshRef={brainMeshRef} />
        <NeuralParticles />
      </group>

      {/* ── Annotations ─────────────────────────────────── */}
      <BodyAnnotations />
    </>
  );
}

useGLTF.preload("/avatar.glb");