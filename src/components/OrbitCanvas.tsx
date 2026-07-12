"use client";

import React, { useRef, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { CameraControls, useTexture } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useControls } from "leva";
import * as THREE from "three";
import { CelestialBody } from "./CelestialBody";
import { CELESTIAL_BODIES, scaleDistance, scaleRadius } from "../utils/spaceMath";
import { AsteroidBelt } from "./AsteroidBelt";

interface OrbitCanvasProps {
  selectedBodyId: string | null;
  onSelectBody: (id: string | null) => void;
  isPaused: boolean;
  viewMode: "fullscreen" | "navigation";
  isInspectMode: boolean;
  inspectLighting: "studio" | "solar";
  isFreeRoam: boolean;
  onSetFreeRoam: (free: boolean) => void;
}

interface SceneControllerProps {
  selectedBodyId: string | null;
  planetPositionsRef: React.MutableRefObject<Record<string, THREE.Vector3>>;
  isFreeRoam: boolean;
  onSetFreeRoam: (free: boolean) => void;
}

// Internal component to handle camera movements and keyboard free flight in useFrame
const SceneController: React.FC<SceneControllerProps> = ({
  selectedBodyId,
  planetPositionsRef,
  isFreeRoam,
  onSetFreeRoam,
}) => {
  const controlsRef = useRef<CameraControls>(null);
  const lastSelectedIdRef = useRef<string | null>(null);
  const lastPlanetPosRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const prevSelectedIdRef = useRef<string | null>(null);

  // Flight keyboard state ref
  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false,
    rotateLeft: false,
    rotateRight: false,
  });

  // Track key down/up events using physical key codes for AZERTY / QWERTY compatibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      let isFlightKey = false;

      // ZQSD movement mapping (W/S/A/D codes are layout independent)
      if (e.code === "KeyW") { // QWERTY W, AZERTY Z
        keys.current.forward = true;
        isFlightKey = true;
      }
      if (e.code === "KeyS") { // QWERTY S, AZERTY S
        keys.current.backward = true;
        isFlightKey = true;
      }
      if (e.code === "KeyA") { // QWERTY A, AZERTY Q
        keys.current.left = true;
        isFlightKey = true;
      }
      if (e.code === "KeyD") { // QWERTY D, AZERTY D
        keys.current.right = true;
        isFlightKey = true;
      }

      // Elevation Up/Down (Space or ArrowUp / Shift or ArrowDown)
      if (e.key === "ArrowUp" || e.key === " ") {
        keys.current.up = true;
        isFlightKey = true;
      }
      if (e.key === "ArrowDown" || e.key === "Shift") {
        keys.current.down = true;
        isFlightKey = true;
      }

      // Camera Yaw rotation (A/E on AZERTY, Q/E on QWERTY)
      if (e.code === "KeyQ") { // QWERTY Q, AZERTY A
        keys.current.rotateLeft = true;
        isFlightKey = true;
      }
      if (e.code === "KeyE") { // QWERTY E, AZERTY E
        keys.current.rotateRight = true;
        isFlightKey = true;
      }

      // Optional Arrow Left/Right mapping for strafing
      if (e.key === "ArrowLeft") {
        keys.current.left = true;
        isFlightKey = true;
      }
      if (e.key === "ArrowRight") {
        keys.current.right = true;
        isFlightKey = true;
      }

      // If user starts pressing movement keys, unlock the tracking camera automatically
      if (isFlightKey && !isFreeRoam) {
        onSetFreeRoam(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "KeyW") keys.current.forward = false;
      if (e.code === "KeyS") keys.current.backward = false;
      if (e.code === "KeyA") keys.current.left = false;
      if (e.code === "KeyD") keys.current.right = false;
      if (e.key === "ArrowUp" || e.key === " ") keys.current.up = false;
      if (e.key === "ArrowDown" || e.key === "Shift") keys.current.down = false;
      if (e.code === "KeyQ") keys.current.rotateLeft = false;
      if (e.code === "KeyE") keys.current.rotateRight = false;
      if (e.key === "ArrowLeft") keys.current.left = false;
      if (e.key === "ArrowRight") keys.current.right = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isFreeRoam, onSetFreeRoam]);

  // Compute dynamic zoom minimum distance based on current focus targets to prevent camera entering surfaces
  const dynamicMinDistance = useMemo(() => {
    if (isFreeRoam) return 0.4; // Let the camera move freely up close to details
    if (selectedBodyId === "sun") return 5.5; // Sun is large
    
    const bodyData = CELESTIAL_BODIES.find((b) => b.id === selectedBodyId);
    if (bodyData) {
      const radius = scaleRadius(bodyData.realRadiusKM, false);
      // Min distance is set to 1.5x the planet's radius to prevent zooming inside
      return radius * 1.5;
    }
    return 1.0;
  }, [selectedBodyId, isFreeRoam]);

  // Frame loop updates: handle automatic tracking or keyboard inputs
  useFrame((state, delta) => {
    if (!controlsRef.current) return;

    if (isFreeRoam) {
      // Flight movement speed (units per second)
      const speed = 12.0;
      const d = speed * delta;
      
      // ZQSD / WASD translation controls
      if (keys.current.forward) controlsRef.current.forward(d, false);
      if (keys.current.backward) controlsRef.current.forward(-d, false);
      if (keys.current.left) controlsRef.current.truck(-d, 0, false);
      if (keys.current.right) controlsRef.current.truck(d, 0, false);
      
      // Vertical flight elevation controls (Space/ArrowUp and Shift/ArrowDown)
      if (keys.current.up) controlsRef.current.truck(0, -d, false);
      if (keys.current.down) controlsRef.current.truck(0, d, false);

      // Camera horizontal Yaw rotation (A/E on AZERTY, Q/E on QWERTY)
      const rotationSpeed = 1.6; // Radians per second
      const rotAmount = rotationSpeed * delta;
      if (keys.current.rotateLeft) {
        controlsRef.current.rotate(rotAmount, 0, false);
      }
      if (keys.current.rotateRight) {
        controlsRef.current.rotate(-rotAmount, 0, false);
      }
    } else if (selectedBodyId) {
      const targetPos = planetPositionsRef.current[selectedBodyId];
      if (targetPos) {
        // Reset anchor on body switch to avoid huge frame delta jump
        if (prevSelectedIdRef.current !== selectedBodyId) {
          lastPlanetPosRef.current.copy(targetPos);
          prevSelectedIdRef.current = selectedBodyId;
        }

        // Calculate the orbit translation since the last frame
        const orbitDelta = new THREE.Vector3().subVectors(targetPos, lastPlanetPosRef.current);

        // Translate the camera position by the exact same orbital delta
        if (orbitDelta.lengthSq() > 0) {
          const camPos = new THREE.Vector3();
          controlsRef.current.getPosition(camPos);
          camPos.add(orbitDelta);
          controlsRef.current.setPosition(camPos.x, camPos.y, camPos.z, false);
        }

        // Lock camera target rigidly on the planet center to avoid lagging/drifting away
        controlsRef.current.setTarget(targetPos.x, targetPos.y, targetPos.z, false);

        // Cache position for next frame delta calculation
        lastPlanetPosRef.current.copy(targetPos);
      }
    }
  });

  // Handle transitions when selection changes
  useEffect(() => {
    if (!controlsRef.current || isFreeRoam) return;

    if (selectedBodyId === "sun") {
      controlsRef.current.setLookAt(
        0, 16, 26, // Position
        0, 0, 0,   // Target
        true
      );
    } else if (selectedBodyId) {
      const bodyData = CELESTIAL_BODIES.find((b) => b.id === selectedBodyId);
      if (bodyData) {
        const radius = scaleRadius(bodyData.realRadiusKM, false);
        const planetPos = planetPositionsRef.current[selectedBodyId] || new THREE.Vector3();
        const zoomOffset = radius * 6;

        controlsRef.current.setLookAt(
          planetPos.x + zoomOffset * 0.5,
          planetPos.y + zoomOffset * 0.6,
          planetPos.z + zoomOffset,
          planetPos.x,
          planetPos.y,
          planetPos.z,
          true
        );
      }
    }

    lastSelectedIdRef.current = selectedBodyId;
  }, [selectedBodyId, planetPositionsRef, isFreeRoam]);

  return (
    <>
      <CameraControls
        ref={controlsRef}
        minDistance={dynamicMinDistance}
        maxDistance={70}
        makeDefault
      />
    </>
  );
};

// Immersive space skybox sphere mapping the Milky Way texture from inside out
const SpaceBackground: React.FC = () => {
  const spaceBgTexture = useTexture("/textures/2k_stars_milky_way.jpg");
  return (
    <mesh position={[0, 0, 0]}>
      <sphereGeometry args={[500, 32, 32]} />
      <meshBasicMaterial map={spaceBgTexture} side={THREE.BackSide} toneMapped={false} fog={false} />
    </mesh>
  );
};

export const OrbitCanvas: React.FC<OrbitCanvasProps> = ({
  selectedBodyId,
  onSelectBody,
  isPaused,
  viewMode,
  isInspectMode,
  inspectLighting,
  isFreeRoam,
  onSetFreeRoam,
}) => {
  // Shared ref holding the real-time position vectors of all bodies
  const planetPositionsRef = useRef<Record<string, THREE.Vector3>>({
    sun: new THREE.Vector3(0, 0, 0),
    mercury: new THREE.Vector3(),
    venus: new THREE.Vector3(),
    earth: new THREE.Vector3(),
    moon: new THREE.Vector3(),
    mars: new THREE.Vector3(),
    jupiter: new THREE.Vector3(),
    saturn: new THREE.Vector3(),
    uranus: new THREE.Vector3(),
    neptune: new THREE.Vector3(),
  });

  // Leva Controls panel for user adjustments
  const controls = useControls({
    Simulation: {
      value: 1,
      min: 0,
      max: 5,
      step: 0.1,
      label: "Vitesse",
    },
    Orbits: {
      value: true,
      label: "Orbits",
    },
    Light: {
      value: 5.0,
      min: 0,
      max: 10,
      step: 0.2,
      label: "Lumière Soleil",
    },
    Ambient: {
      value: 0.015,
      min: 0,
      max: 0.5,
      step: 0.005,
      label: "Lumière Ambiante",
    },
    Bloom: {
      value: 1.5,
      min: 0,
      max: 4.0,
      step: 0.1,
      label: "Éclat Soleil",
    },
  });

  return (
    <div className="w-full h-full bg-black">
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        gl={{ antialias: true }}
        camera={{ position: [0, 16, 26], fov: 60 }}
        className="w-full h-full"
        onPointerMissed={() => onSelectBody(null)}
      >
        {/* Color Space & Fog */}
        <color attach="background" args={["#000000"]} />
        <fog attach="fog" args={["#000000", 30, 80]} />

        {/* Ambient Light */}
        <ambientLight intensity={isInspectMode && inspectLighting === "studio" ? 1.5 : controls.Ambient} />

        {/* Central PointLight */}
        {(!isInspectMode || inspectLighting === "solar") && (
          <pointLight
            position={[0, 0, 0]}
            intensity={controls.Light}
            distance={100}
            decay={1.2}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
        )}

        {/* Immersive space background using Milky Way texture map */}
        <SpaceBackground />

        {/* Render all inner and outer solar system bodies */}
        {CELESTIAL_BODIES.map((body) => {
          // Skip Moon at the top level as it is rendered inside Earth's hierarchy
          if (body.id === "moon") return null;

          const isSelected = selectedBodyId === body.id;
          
          // In inspect mode, only render the selected planet.
          // Exception: if Moon is selected, we render Earth so its child Moon is rendered!
          const isEarthOrMoonSelected = selectedBodyId === "earth" || selectedBodyId === "moon";
          if (isInspectMode) {
            if (body.id === "earth" && isEarthOrMoonSelected) {
              // Keep rendering Earth group
            } else if (!isSelected) {
              return null;
            }
          }
          return (
            <CelestialBody
              key={body.id}
              body={body}
              speedMultiplier={controls.Simulation}
              isPaused={isPaused || isInspectMode}
              orbitVisible={controls.Orbits && !isInspectMode}
              isSelected={isSelected}
              onSelect={onSelectBody}
              planetPositionsRef={planetPositionsRef}
              viewMode={viewMode}
              selectedBodyId={selectedBodyId}
            />
          );
        })}

        {/* Instanced Asteroid Belt (between Mars and Jupiter) */}
        {!isInspectMode && (
          <AsteroidBelt isPaused={isPaused} speedMultiplier={controls.Simulation} />
        )}

        {/* Scene controller for look-at camera tracking and key controls */}
        <SceneController
          selectedBodyId={selectedBodyId}
          planetPositionsRef={planetPositionsRef}
          isFreeRoam={isFreeRoam}
          onSetFreeRoam={onSetFreeRoam}
        />

        {/* Postprocessing: Glow effect for the Sun */}
        <EffectComposer>
          <Bloom
            luminanceThreshold={1.0}
            luminanceSmoothing={0.1}
            intensity={controls.Bloom}
            mipmapBlur
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
