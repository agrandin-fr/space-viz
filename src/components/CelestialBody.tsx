import React, { useRef, useState, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { CelestialBodyData, scaleDistance, scaleRadius } from "../utils/spaceMath";

interface CelestialBodyProps {
  body: CelestialBodyData;
  speedMultiplier: number;
  isPaused: boolean;
  orbitVisible: boolean;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
  planetPositionsRef: React.MutableRefObject<Record<string, THREE.Vector3>>;
  viewMode: "fullscreen" | "navigation";
  selectedBodyId: string | null;
}

interface SaturnRingsProps {
  innerRadius: number;
  outerRadius: number;
  texture: THREE.Texture;
}

const SaturnRings: React.FC<SaturnRingsProps> = ({ innerRadius, outerRadius, texture }) => {
  const geometryRef = useRef<THREE.RingGeometry>(null);

  useEffect(() => {
    if (geometryRef.current) {
      const geometry = geometryRef.current;
      const pos = geometry.attributes.position;
      const uv = geometry.attributes.uv;
      const v3 = new THREE.Vector3();

      for (let i = 0; i < pos.count; i++) {
        v3.fromBufferAttribute(pos, i);
        const d = v3.length(); // Distance from center
        
        // Map radial distance to texture U (0 at inner, 1 at outer)
        const u = (d - innerRadius) / (outerRadius - innerRadius);
        
        // Map angle to texture V (0 to 1 around the ring)
        const angle = Math.atan2(v3.y, v3.x);
        const v = (angle + Math.PI) / (2 * Math.PI);
        
        uv.setXY(i, u, v);
      }
      uv.needsUpdate = true;
    }
  }, [innerRadius, outerRadius]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry ref={geometryRef} args={[innerRadius, outerRadius, 64]} />
      <meshBasicMaterial
        map={texture}
        transparent={true}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
};

interface AtmosphereProps {
  radius: number;
  planetId: string;
  planetPosRef: React.RefObject<THREE.Group | null>;
}

const Atmosphere: React.FC<AtmosphereProps> = ({ radius, planetId, planetPosRef }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const isEarth = planetId === "earth";

  // Customize attributes based on planet physics:
  // Earth has a thin, crisp atmosphere. Venus has a thick, dense envelope.
  const atmosScale = isEarth ? 1.07 : 1.14;
  const glowPower = isEarth ? 6.0 : 2.5;
  const multiplier = isEarth ? 2.8 : 1.8;
  const colorStr = isEarth ? "#3a9eff" : "#f0b875";

  const uniforms = useMemo(() => ({
    uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
    uPlanetPosition: { value: new THREE.Vector3() },
    uAtmosphereColor: { value: new THREE.Color(colorStr) },
    uGlowPower: { value: glowPower },
    uMultiplier: { value: multiplier },
    uPlanetRadius: { value: radius },
  }), [colorStr, glowPower, multiplier, radius]);

  useFrame(() => {
    if (shaderRef.current && planetPosRef.current) {
      planetPosRef.current.getWorldPosition(uniforms.uPlanetPosition.value);
    }
  });

  return (
    <mesh>
      <sphereGeometry args={[radius * atmosScale, 32, 32]} />
      <shaderMaterial
        ref={shaderRef}
        vertexShader={`
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          varying vec3 vWorldPosition;

          void main() {
            // Normal in camera space
            vNormal = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewPosition = -mvPosition.xyz;
            vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 uSunPosition;
          uniform vec3 uPlanetPosition;
          uniform vec3 uAtmosphereColor;
          uniform float uGlowPower;
          uniform float uMultiplier;
          uniform float uPlanetRadius;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          varying vec3 vWorldPosition;

          void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDir = normalize(vViewPosition);

            // Realistic BackSide volumetric approximation:
            // dot(normal, viewDir) goes from -1.0 (center) to 0.0 (edges)
            // (1.0 + dot(normal, viewDir)) is 0.0 at center, 1.0 at edge.
            float intensity = pow(1.0 + dot(normal, viewDir), uGlowPower);

            // Vector to Sun (light origin)
            vec3 sunDir = normalize(uSunPosition - uPlanetPosition);
            
            // local surface normal in world coordinates
            vec3 worldNormal = normalize(vWorldPosition - uPlanetPosition);
            
            // Light factor (dot product with sun direction)
            float lightFactor = dot(worldNormal, sunDir);

            // Smooth day-to-night wrap around
            float dayFade = smoothstep(-0.25, 0.15, lightFactor);
            
            // Sunset/sunrise red-orange shift at the terminator
            float terminator = smoothstep(0.18, 0.0, abs(lightFactor + 0.05));
            vec3 sunsetColor = vec3(1.0, 0.45, 0.08); // Rayleigh sunset orange
            
            vec3 atmosColor = mix(uAtmosphereColor, sunsetColor, terminator);

            // Dynamic distance fade to prevent bright spots when viewed from far away
            float cameraDist = length(vViewPosition);
            float distanceFade = smoothstep(uPlanetRadius * 25.0, uPlanetRadius * 12.0, cameraDist);

            // Emit final additive scattered color
            gl_FragColor = vec4(atmosColor * intensity * uMultiplier, intensity * dayFade * distanceFade);
          }
        `}
        uniforms={uniforms}
        transparent={true}
        blending={THREE.AdditiveBlending}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
};

interface MoonProps {
  earthRadius: number;
  speedMultiplier: number;
  isPaused: boolean;
  onSelect: (id: string | null) => void;
  selectedBodyId: string | null;
  planetPositionsRef: React.MutableRefObject<Record<string, THREE.Vector3>>;
  orbitVisible: boolean;
  moonTexture: THREE.Texture;
}

const Moon: React.FC<MoonProps> = ({
  earthRadius,
  speedMultiplier,
  isPaused,
  onSelect,
  selectedBodyId,
  planetPositionsRef,
  orbitVisible,
  moonTexture,
}) => {
  const moonGroupRef = useRef<THREE.Group>(null);
  const moonMeshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Proportional scale: Moon is 0.27x Earth size
  const moonRadius = earthRadius * 0.27;
  
  // Orbit distance: 2.7x Earth radius is visually perfect
  const moonOrbitRadius = earthRadius * 2.7;

  // Track the Moon's orbital angle (random initial angle)
  const angleRef = useRef<number>(Math.random() * Math.PI * 2);

  // Generate moon orbit path points around Earth for visual ring
  const moonOrbitPoints = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const segments = 64;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(theta) * moonOrbitRadius, 0, Math.sin(theta) * moonOrbitRadius));
    }
    return points;
  }, [moonOrbitRadius]);

  const orbitGeometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(moonOrbitPoints);
  }, [moonOrbitPoints]);

  useFrame((state, delta) => {
    // Moon orbital period is 27.32 days (about 13.4x faster than Earth year of 365.26 days)
    if (!isPaused) {
      const moonAngularSpeed = (365.26 / 27.32) * 0.03;
      angleRef.current += delta * moonAngularSpeed * speedMultiplier;
    }

    const x = Math.cos(angleRef.current) * moonOrbitRadius;
    const z = Math.sin(angleRef.current) * moonOrbitRadius;

    if (moonGroupRef.current) {
      moonGroupRef.current.position.set(x, 0, z);
      
      // Tidal locking (synchronous rotation): Moon rotation must match orbit angle
      if (moonMeshRef.current) {
        moonMeshRef.current.rotation.y = -angleRef.current - Math.PI / 2;
      }

      // Write Moon world position to shared ref for camera tracking
      const moonWorldPos = planetPositionsRef.current.moon;
      if (moonWorldPos) {
        moonGroupRef.current.getWorldPosition(moonWorldPos);
      }
    }
  });

  const isSelected = selectedBodyId === "moon";

  const moonOrbitLine = useMemo(() => {
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color("#ffffff"),
      opacity: isSelected ? 0.35 : 0.08,
      transparent: true,
      depthWrite: false,
    });
    return new THREE.Line(orbitGeometry, material);
  }, [orbitGeometry, isSelected]);

  return (
    <group>
      {/* Moon Orbit Line around Earth */}
      {orbitVisible && moonOrbitLine && (
        <primitive object={moonOrbitLine} />
      )}

      {/* Moon Mesh */}
      <group ref={moonGroupRef}>
        <mesh
          ref={moonMeshRef}
          onClick={(e) => {
            e.stopPropagation();
            onSelect("moon");
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
            setHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "auto";
            setHovered(false);
          }}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[moonRadius, 24, 24]} />
          <meshStandardMaterial
            map={moonTexture}
            roughness={0.9}
            metalness={0.05}
          />

          {/* Faint Selection glow ring around the Moon */}
          {isSelected && (
            <mesh>
              <sphereGeometry args={[moonRadius * 1.25, 24, 24]} />
              <meshBasicMaterial
                color="#ffffff"
                transparent
                opacity={0.12}
                side={THREE.BackSide}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Interactive name label when hovered or selected */}
          {(hovered || isSelected) && (
            <Html distanceFactor={earthRadius * 14} position={[0, moonRadius * 1.8, 0]} center pointerEvents="none">
              <div className="bg-slate-950/85 backdrop-blur-md text-white text-[9px] px-2 py-0.5 rounded border border-white/20 whitespace-nowrap shadow-[0_0_15px_rgba(255,255,255,0.1)] select-none pointer-events-none font-medium tracking-wide font-sans">
                Lune
              </div>
            </Html>
          )}
        </mesh>
      </group>
    </group>
  );
};

export const CelestialBody: React.FC<CelestialBodyProps> = ({
  body,
  speedMultiplier,
  isPaused,
  orbitVisible,
  isSelected,
  onSelect,
  planetPositionsRef,
  viewMode,
  selectedBodyId,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Load high-resolution texture maps from Solar System Scope for all bodies
  const textures = useTexture({
    sun: "/textures/sun.jpg",
    mercury: "/textures/mercury.jpg",
    venus: "/textures/venus.jpg",
    earth_color: "/textures/earth_color.jpg",
    earth_night: "/textures/2k_earth_nightmap.jpg",
    earth_normal: "/textures/earth_normal.jpg",
    earth_specular: "/textures/earth_specular.jpg",
    moon: "/textures/2k_moon.jpg",
    mars: "/textures/mars.jpg",
    jupiter: "/textures/jupiter.jpg",
    saturn: "/textures/saturn.jpg",
    saturn_ring: "/textures/saturn_ring.png",
    uranus: "/textures/uranus.jpg",
    neptune: "/textures/neptune.jpg",
  });

  // Dynamic inversion of the grayscale specular map to act as a roughness map (black: shiny oceans, white: matte land)
  const roughnessMap = useMemo(() => {
    if (typeof window === "undefined") return null;
    const img = textures.earth_specular.image as any;
    if (!textures.earth_specular || !img || typeof img.width === "undefined") {
      return textures.earth_specular;
    }

    try {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return textures.earth_specular;

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Invert grayscale specular values (specular white -> roughness black; specular black -> roughness white)
      for (let i = 0; i < data.length; i += 4) {
        const val = 255 - data[i];
        data[i] = val;
        data[i + 1] = val;
        data[i + 2] = val;
      }
      ctx.putImageData(imgData, 0, 0);

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = textures.earth_specular.wrapS;
      texture.wrapT = textures.earth_specular.wrapT;
      texture.colorSpace = THREE.NoColorSpace; // Roughness map holds data values, not sRGB colors
      return texture;
    } catch (e) {
      console.error("Failed to invert specular map:", e);
      return textures.earth_specular;
    }
  }, [textures.earth_specular]);

  const radius = useMemo(() => scaleRadius(body.realRadiusKM, body.id === "sun"), [body.realRadiusKM, body.id]);
  const distance = useMemo(() => scaleDistance(body.realDistanceAU), [body.realDistanceAU]);

  // Track the orbital angle. Start with a randomized angle so planets don't all align initially
  const angleRef = useRef<number>(body.id === "sun" ? 0 : Math.random() * Math.PI * 2);

  // Generate orbit line points
  const orbitPoints = useMemo(() => {
    if (distance === 0) return [];
    const points: THREE.Vector3[] = [];
    const segments = 128;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(theta) * distance, 0, Math.sin(theta) * distance));
    }
    return points;
  }, [distance]);

  const orbitGeometry = useMemo(() => {
    if (orbitPoints.length === 0) return null;
    return new THREE.BufferGeometry().setFromPoints(orbitPoints);
  }, [orbitPoints]);

  // Set initial position
  useEffect(() => {
    if (groupRef.current) {
      if (body.id === "sun") {
        groupRef.current.position.set(0, 0, 0);
      } else {
        const x = distance * Math.cos(angleRef.current);
        const z = distance * Math.sin(angleRef.current);
        groupRef.current.position.set(x, 0, z);
      }
    }
  }, [distance, body.id]);

  useFrame((state, delta) => {
    // 1. Calculate orbital rotation (revolution around the Sun)
    if (body.id !== "sun" && !isPaused) {
      // Speed is inversely proportional to orbital period
      // Scale factor 0.03 for comfortable default speeds
      const angularSpeed = (365.26 / body.orbitalPeriodDays) * 0.03;
      angleRef.current += delta * angularSpeed * speedMultiplier;

      const x = distance * Math.cos(angleRef.current);
      const z = distance * Math.sin(angleRef.current);

      if (groupRef.current) {
        groupRef.current.position.set(x, 0, z);
      }
    }

    // 2. Self-rotation on its axis
    if (meshRef.current && !isPaused) {
      // Rotation speed in rad/s. A positive value is prograde, negative is retrograde (Venus)
      // Base speed scale of 0.25 to make it visible
      const selfRotationSpeed = (24 / body.rotationPeriodHours) * 0.25;
      meshRef.current.rotation.y += delta * selfRotationSpeed * speedMultiplier;
    }

    // 3. Expose world position to parent ref for camera tracking
    if (groupRef.current) {
      const pos = planetPositionsRef.current[body.id];
      if (pos) {
        groupRef.current.getWorldPosition(pos);
      }

      // Update Earth custom uniforms with real-time world position
      if (body.id === "earth" && meshRef.current) {
        const uniforms = (meshRef.current as any).customUniforms;
        if (uniforms) {
          groupRef.current.getWorldPosition(uniforms.uPlanetPosition.value);
        }
      }
    }
  });

  // Create line primitive to avoid JSX conflicts with React's SVG <line>
  const orbitLine = useMemo(() => {
    if (!orbitGeometry) return null;
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(body.color),
      opacity: isSelected ? 0.4 : 0.15,
      transparent: true,
      depthWrite: false,
    });
    return new THREE.Line(orbitGeometry, material);
  }, [orbitGeometry, body.color, isSelected]);

  // Clean up materials on unmount/recreation to prevent memory leaks
  useEffect(() => {
    return () => {
      if (orbitLine) {
        orbitLine.material.dispose();
      }
    };
  }, [orbitLine]);

  // Handle pointer styles
  useEffect(() => {
    if (viewMode === "fullscreen") {
      document.body.style.cursor = "auto";
      return;
    }
    document.body.style.cursor = hovered ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, viewMode]);

  return (
    <group>
      {/* Orbit line (rendered in parent coordinate space) */}
      {orbitVisible && orbitLine && (
        <primitive object={orbitLine} />
      )}

      {/* Celestial Body group (translates along orbit) */}
      <group ref={groupRef}>
        <mesh
          ref={meshRef}
          onClick={(e) => {
            e.stopPropagation();
            if (viewMode === "fullscreen") return;
            onSelect(body.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (viewMode === "fullscreen") return;
            setHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            if (viewMode === "fullscreen") return;
            setHovered(false);
          }}
        >
          <sphereGeometry args={[radius, 32, 32]} />
          {body.id === "sun" ? (
            <meshStandardMaterial
              map={textures.sun}
              emissive={body.color}
              emissiveMap={textures.sun}
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          ) : body.id === "earth" ? (
            <meshStandardMaterial
              map={textures.earth_color}
              normalMap={textures.earth_normal}
              normalScale={new THREE.Vector2(0.5, 0.5)}
              roughnessMap={roughnessMap || undefined}
              metalness={0.05}
              roughness={1.0}
              emissiveMap={textures.earth_night}
              onBeforeCompile={(shader) => {
                shader.uniforms.uSunPosition = { value: new THREE.Vector3(0, 0, 0) };
                shader.uniforms.uPlanetPosition = { value: new THREE.Vector3() };
                
                if (meshRef.current) {
                  (meshRef.current as any).customUniforms = shader.uniforms;
                }

                // 1. Inject varying in vertex shader
                shader.vertexShader = shader.vertexShader.replace(
                  "varying vec3 vViewPosition;",
                  "varying vec3 vViewPosition;\nvarying vec3 vWorldPosition;"
                );
                shader.vertexShader = shader.vertexShader.replace(
                  "#include <worldpos_vertex>",
                  "#include <worldpos_vertex>\nvWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;"
                );

                // 2. Inject varying and uniforms in fragment shader
                shader.fragmentShader = "uniform vec3 uSunPosition;\nuniform vec3 uPlanetPosition;\nvarying vec3 vWorldPosition;\n" + shader.fragmentShader;

                // 3. Modify emissive map chunk to apply night-side mask
                shader.fragmentShader = shader.fragmentShader.replace(
                  "#include <emissivemap_fragment>",
                  `
                  #ifdef USE_EMISSIVEMAP
                    vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
                    
                    // Mask night lights so they only shine on the shadow side
                    vec3 worldNormal = normalize(vWorldPosition - uPlanetPosition);
                    vec3 sunDir = normalize(uSunPosition - uPlanetPosition);
                    float dotNL = dot(worldNormal, sunDir);
                    float nightWeight = smoothstep(0.12, -0.12, dotNL);

                    totalEmissiveRadiance += emissiveColor.rgb * 0.35 * nightWeight;
                  #endif
                  `
                );
              }}
            />
          ) : body.id === "mercury" ? (
            <meshStandardMaterial
              map={textures.mercury}
              roughness={0.8}
              metalness={0.0}
            />
          ) : body.id === "venus" ? (
            <meshStandardMaterial
              map={textures.venus}
              roughness={0.9}
              metalness={0.0}
            />
          ) : body.id === "mars" ? (
            <meshStandardMaterial
              map={textures.mars}
              roughness={0.8}
              metalness={0.0}
            />
          ) : body.id === "jupiter" ? (
            <meshStandardMaterial
              map={textures.jupiter}
              roughness={0.85}
              metalness={0.0}
            />
          ) : body.id === "saturn" ? (
            <meshStandardMaterial
              map={textures.saturn}
              roughness={0.7}
              metalness={0.0}
            />
          ) : body.id === "uranus" ? (
            <meshStandardMaterial
              map={textures.uranus}
              roughness={0.8}
              metalness={0.0}
            />
          ) : body.id === "neptune" ? (
            <meshStandardMaterial
              map={textures.neptune}
              roughness={0.8}
              metalness={0.0}
            />
          ) : (
            <meshStandardMaterial
              color={body.color}
              roughness={0.8}
              metalness={0.1}
              bumpScale={0.05}
            />
          )}
        </mesh>

        {/* Atmosphere Shader for Earth and Venus */}
        {(body.id === "earth" || body.id === "venus") && (
          <Atmosphere radius={radius} planetId={body.id} planetPosRef={groupRef} />
        )}

        {/* Render Moon if Earth */}
        {body.id === "earth" && (
          <Moon
            earthRadius={radius}
            speedMultiplier={speedMultiplier}
            isPaused={isPaused}
            onSelect={onSelect}
            selectedBodyId={selectedBodyId}
            planetPositionsRef={planetPositionsRef}
            orbitVisible={orbitVisible}
            moonTexture={textures.moon}
          />
        )}

        {/* Saturn Ring System */}
        {body.id === "saturn" && (
          <SaturnRings
            innerRadius={radius * 1.4}
            outerRadius={radius * 2.3}
            texture={textures.saturn_ring}
          />
        )}

        {/* Selected Ring Indicator */}
        {isSelected && viewMode === "navigation" && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius * 1.3, radius * 1.35, 64]} />
            <meshBasicMaterial
              color={body.color}
              side={THREE.DoubleSide}
              transparent
              opacity={0.7}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Floating Tooltip Label */}
        {hovered && viewMode === "navigation" && (
          <Html distanceFactor={15} position={[0, radius * 1.5, 0]} center pointerEvents="none">
            <div className="bg-slate-950/85 backdrop-blur-md text-white text-xs px-2 py-1 rounded border border-white/20 whitespace-nowrap shadow-[0_0_15px_rgba(255,255,255,0.1)] select-none pointer-events-none font-medium tracking-wide">
              {body.name}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};
