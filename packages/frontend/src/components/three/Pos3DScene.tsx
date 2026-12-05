'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';

interface SatelliteCardSpec {
  angle: number;
  color: string;
  accentColor: string;
  yOffset: number;
}

const SATELLITE_CARDS: SatelliteCardSpec[] = [
  { angle: 0, color: '#1E293B', accentColor: '#818CF8', yOffset: 0.18 },
  { angle: (Math.PI * 2) / 5, color: '#312E81', accentColor: '#34D399', yOffset: -0.14 },
  { angle: (Math.PI * 4) / 5, color: '#0F172A', accentColor: '#6366F1', yOffset: 0.12 },
  { angle: (Math.PI * 6) / 5, color: '#1E293B', accentColor: '#10B981', yOffset: -0.18 },
  { angle: (Math.PI * 8) / 5, color: '#312E81', accentColor: '#A5B4FC', yOffset: 0.08 },
];

const ORBIT_RADIUS_X = 2.15;
const ORBIT_RADIUS_Z = 1.35;

function CenterAndOrbitingCards({ reducedMotion }: { reducedMotion: boolean }) {
  const rigRef = useRef<THREE.Group | null>(null);
  const orbitRef = useRef<THREE.Group | null>(null);
  const satelliteRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (rigRef.current) {
      const targetX = state.pointer.y * 0.08;
      const targetY = state.pointer.x * 0.14;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetX,
        0.05
      );
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetY,
        0.05
      );
    }

    if (orbitRef.current) {
      orbitRef.current.rotation.y = t * 0.42;
    }

    satelliteRefs.current.forEach((sat, idx) => {
      if (!sat) return;
      const spec = SATELLITE_CARDS[idx];
      // Keep each small card facing slightly toward the viewer while orbiting
      sat.rotation.y = -(t * 0.42) + 0.15;
      sat.position.y = spec.yOffset + Math.sin(t * 1.5 + spec.angle) * 0.12;
    });
  });

  return (
    <group ref={rigRef}>
      {/* Medium-sized central POS card */}
      <Float
        speed={reducedMotion ? 0 : 1.5}
        rotationIntensity={reducedMotion ? 0 : 0.12}
        floatIntensity={reducedMotion ? 0 : 0.18}
      >
        <group position={[0, 0.05, 0]} rotation={[0.14, -0.18, 0]}>
          <RoundedBox args={[1.9, 1.18, 0.1]} radius={0.08} smoothness={4}>
            <meshStandardMaterial
              color="#4F46E5"
              roughness={0.26}
              metalness={0.22}
            />
          </RoundedBox>
          <RoundedBox
            args={[1.66, 0.92, 0.04]}
            radius={0.05}
            smoothness={4}
            position={[0, 0, 0.06]}
          >
            <meshStandardMaterial
              color="#F8FAFC"
              roughness={0.32}
              metalness={0.06}
            />
          </RoundedBox>
          {/* Header accent bar on the center card */}
          <RoundedBox
            args={[1.36, 0.14, 0.02]}
            radius={0.02}
            smoothness={2}
            position={[0, 0.27, 0.09]}
          >
            <meshStandardMaterial color="#4F46E5" roughness={0.3} />
          </RoundedBox>
          {/* Metric strip accents */}
          <RoundedBox
            args={[0.58, 0.26, 0.02]}
            radius={0.02}
            smoothness={2}
            position={[-0.38, -0.1, 0.09]}
          >
            <meshStandardMaterial color="#E0E7FF" roughness={0.35} />
          </RoundedBox>
          <RoundedBox
            args={[0.58, 0.26, 0.02]}
            radius={0.02}
            smoothness={2}
            position={[0.38, -0.1, 0.09]}
          >
            <meshStandardMaterial color="#D1FAE5" roughness={0.35} />
          </RoundedBox>
        </group>
      </Float>

      {/* Small cards orbiting around the center card */}
      <group ref={orbitRef}>
        {SATELLITE_CARDS.map((spec, idx) => {
          const x = Math.cos(spec.angle) * ORBIT_RADIUS_X;
          const z = Math.sin(spec.angle) * ORBIT_RADIUS_Z;
          return (
            <group
              key={spec.angle}
              ref={(el) => {
                satelliteRefs.current[idx] = el;
              }}
              position={[x, spec.yOffset, z]}
            >
              <RoundedBox args={[0.64, 0.42, 0.05]} radius={0.04} smoothness={4}>
                <meshStandardMaterial
                  color={spec.color}
                  roughness={0.28}
                  metalness={0.28}
                />
              </RoundedBox>
              <RoundedBox
                args={[0.44, 0.08, 0.02]}
                radius={0.015}
                smoothness={2}
                position={[0, 0.08, 0.032]}
              >
                <meshStandardMaterial
                  color={spec.accentColor}
                  roughness={0.3}
                  metalness={0.15}
                />
              </RoundedBox>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export function Pos3DScene({
  reducedMotion = false,
  className = '',
}: {
  reducedMotion?: boolean;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.75, 5.4], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 6, 5]} intensity={1.15} />
        <pointLight position={[-4, -2, 3]} intensity={0.5} color="#818CF8" />

        {/* Procedural studio environment (no external HDR network fetches) */}
        <Environment resolution={64}>
          <Lightformer
            form="rect"
            intensity={2}
            position={[0, 5, 3]}
            scale={[8, 4, 1]}
            rotation={[Math.PI / 2, 0, 0]}
            color="#ffffff"
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            position={[-5, 2, 2]}
            scale={[4, 4, 1]}
            rotation={[0, Math.PI / 2, 0]}
            color="#e0e7ff"
          />
        </Environment>

        <CenterAndOrbitingCards reducedMotion={reducedMotion} />

        <ContactShadows
          position={[0, -1.15, 0]}
          opacity={0.28}
          scale={8.5}
          blur={2.4}
          far={4}
        />
      </Canvas>
    </div>
  );
}
