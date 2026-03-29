import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const NeuralParticles: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 800;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 3;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 3;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.002;

      const pos = pointsRef.current.geometry
        .attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < count; i++) {
        pos.array[i * 3 + 1] += Math.sin(t + i) * 0.005;
        // pos.array[i * 3] *= 0.999;
        // pos.array[i * 3 + 1] *= 0.999;
        // pos.array[i * 3 + 2] *= 0.999;
      }

      pos.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        //   array={positions}
          count={count}
        //   itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.02} color="#00ffff" />
    </points>
  );
};

export default NeuralParticles;