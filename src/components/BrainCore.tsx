// import { useGLTF } from "@react-three/drei";
// import { useEffect } from "react";
// import * as THREE from "three";

// type Props = {
//   brainMeshRef: React.RefObject<THREE.Object3D | null>;
// };

// export default function BrainCore({ brainMeshRef }: Props) {
//   const { scene } = useGLTF("/brain.glb");

//   useEffect(() => {
//     if (brainMeshRef.current) {
//       brainMeshRef.current.traverse((child: any) => {
//         if (child.isMesh) {
//           // child.material.emissive = new THREE.Color("#00ffff");
//           child.material.emissiveIntensity = 0.0;
//           child.material.transparent = false;
//         }
//       });
//     }
//   }, [brainMeshRef]);

//   return (
//     <primitive
//       ref={brainMeshRef}
//       object={scene}
//       scale={0.0001}
//       position={[0, 0, -3.5]}
//     />
//   );
// }

// useGLTF.preload("/brain.glb");

import { useGLTF } from "@react-three/drei";
import { useEffect } from "react";
import * as THREE from "three";

type Props = {
  brainMeshRef: React.RefObject<THREE.Object3D | null>;
};

export default function BrainCore({ brainMeshRef }: Props) {
  const { scene } = useGLTF("/brain.glb");

  useEffect(() => {
    scene.traverse((child: any) => {
      if (child.isMesh) {
        // Prep material for opacity + emissive animation
        child.material = child.material.clone();
        child.material.transparent = true;
        child.material.opacity     = 0;
        child.material.emissive    = new THREE.Color("#00ffff");
        child.material.emissiveIntensity = 0;
      }
    });

    // if (brainMeshRef.current) {
    //   brainMeshRef.current.traverse((child: any) => {
    //     if (child.isMesh) {
    //       child.material.transparent = true;
    //       child.material.opacity = 0;
    //     }
    //   });
    // }
  }, [scene, brainMeshRef]);

  return (
    <primitive
      ref={brainMeshRef}
      object={scene}
      // ── Tune scale + position to match your brain.glb ──
      // The group that holds this is at world-Y ~1.85 (head center).
      // Adjust scale if the brain appears too large or small.
      scale={0.0001}
      position={[0, 0, -3.5]}
    />
  );
}

useGLTF.preload("/brain.glb");
