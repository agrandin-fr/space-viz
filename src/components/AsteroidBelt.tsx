"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

interface AsteroidBeltProps {
  isPaused: boolean;
  speedMultiplier: number;
}

interface AsteroidData {
  radius: number;
  initialAngle: number;
  speed: number;
  inclination: number; // orbital plane tilt
  size: number;
  scaleX: number; // custom non-uniform scales
  scaleY: number;
  scaleZ: number;
  rotSpeedX: number;
  rotSpeedY: number;
}

export const AsteroidBelt: React.FC<AsteroidBeltProps> = ({ isPaused, speedMultiplier }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 5000;

  // Pre-allocated variables to avoid GC thrashing in useFrame loop
  const dummyMatrix = useMemo(() => new THREE.Matrix4(), []);
  const dummyPos = useMemo(() => new THREE.Vector3(), []);
  const dummyRot = useMemo(() => new THREE.Euler(), []);
  const dummyQuat = useMemo(() => new THREE.Quaternion(), []);
  const dummyScale = useMemo(() => new THREE.Vector3(), []);

  // Generate a custom lumpy rock geometry once at startup by displacing vertices randomly
  const asteroidGeometry = useMemo(() => {
    // Detail level 1 (42 vertices) is low poly but has enough vertices to make lumpy asteroid shapes
    const geom = new THREE.IcosahedronGeometry(1, 1);
    const position = geom.attributes.position;

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const z = position.getZ(i);

      const normal = new THREE.Vector3(x, y, z).normalize();
      
      // Calculate a pseudo-random displacement (noise) based on vertex coordinates
      const noise = 
        Math.sin(x * 3.5) * Math.cos(y * 3.5) * Math.sin(z * 3.5) * 0.15 + 
        (Math.random() - 0.5) * 0.08;

      position.setXYZ(
        i,
        x + normal.x * noise,
        y + normal.y * noise,
        z + normal.z * noise
      );
    }

    geom.computeVertexNormals();
    return geom;
  }, []);

  // Generate asteroid orbit and shape factor data
  const asteroids = useMemo(() => {
    const list: AsteroidData[] = [];
    
    // Belt spans between Mars orbit (~11.8 units) and Jupiter orbit (~14.5 units)
    const minRadius = 11.8;
    const maxRadius = 14.5;

    for (let i = 0; i < count; i++) {
      const radius = minRadius + Math.random() * (maxRadius - minRadius);
      const initialAngle = Math.random() * Math.PI * 2;
      
      // Keplerian speed approximation: slower speed for outer asteroids
      const speed = (0.015 / Math.sqrt(radius)) * (0.8 + Math.random() * 0.4);
      
      // Fine orbital tilt (inclination)
      const inclination = (Math.random() - 0.5) * 0.4;
      
      // Size distribution (more small, fewer large)
      const size = 0.008 + Math.pow(Math.random(), 3) * 0.045;

      // Random non-uniform 3D scales to produce organic potato shapes
      const scaleX = 0.65 + Math.random() * 0.7;
      const scaleY = 0.65 + Math.random() * 0.7;
      const scaleZ = 0.65 + Math.random() * 0.7;

      // Random rotation speeds
      const rotSpeedX = (Math.random() - 0.5) * 0.5;
      const rotSpeedY = (Math.random() - 0.5) * 0.5;

      list.push({
        radius,
        initialAngle,
        speed,
        inclination,
        size,
        scaleX,
        scaleY,
        scaleZ,
        rotSpeedX,
        rotSpeedY,
      });
    }
    return list;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;

    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const ast = asteroids[i];
      
      // Calculate current orbital angle
      const angle = ast.initialAngle + (isPaused ? 0 : ast.speed * time * speedMultiplier * 10);
      
      // Keplerian translation (with minor inclination vertical amplitude)
      const x = Math.cos(angle) * ast.radius;
      const z = Math.sin(angle) * ast.radius;
      const y = Math.sin(angle) * ast.inclination; // Wobble vertical offset based on inclination

      dummyPos.set(x, y, z);
      
      // Self-rotation over time
      const rotX = ast.rotSpeedX * time;
      const rotY = ast.rotSpeedY * time;
      dummyRot.set(rotX, rotY, 0);
      dummyQuat.setFromEuler(dummyRot);

      // Apply organic size scaling with non-uniform dimensions
      dummyScale.set(
        ast.size * ast.scaleX,
        ast.size * ast.scaleY,
        ast.size * ast.scaleZ
      );

      // Compose into the instance transformation matrix
      dummyMatrix.compose(dummyPos, dummyQuat, dummyScale);
      meshRef.current.setMatrixAt(i, dummyMatrix);
    }

    // Notify WebGL that matrices have been updated
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const texture = useTexture("/textures/2k_ceres_fictional.jpg");

  return (
    <instancedMesh 
      ref={meshRef} 
      args={[asteroidGeometry, null as any, count]} 
      castShadow 
      receiveShadow
    >
      <meshStandardMaterial
        map={texture}
        roughness={0.95}
        metalness={0.05}
      />
    </instancedMesh>
  );
};
