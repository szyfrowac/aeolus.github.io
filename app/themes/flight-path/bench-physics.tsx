"use client";

import { useRef } from "react";
import { CuboidCollider, Physics, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { Drone } from "./drone";

const TEST_QUADS: {
  pos: [number, number, number];
  rot: [number, number, number];
  accent: string;
}[] = [
  { pos: [-2.1, 2.6, -22.2], rot: [0.25, 0.4, -0.2], accent: "#4ee6a6" },
  { pos: [-1.65, 3.5, -22.5], rot: [-0.2, -0.5, 0.3], accent: "#59d0ff" },
  { pos: [-2.35, 4.3, -22.0], rot: [0.15, 0.9, -0.15], accent: "#ffb000" },
];

function BumpingQuad({
  pos,
  rot,
  accent,
}: {
  pos: [number, number, number];
  rot: [number, number, number];
  accent: string;
}) {
  const body = useRef<RapierRigidBody>(null);

  const nudge = () => {
    body.current?.applyImpulse(
      {
        x: (Math.random() - 0.5) * 0.9,
        y: 2.2 + Math.random() * 0.8,
        z: (Math.random() - 0.5) * 0.9,
      },
      true
    );
    body.current?.applyTorqueImpulse(
      {
        x: (Math.random() - 0.5) * 0.18,
        y: (Math.random() - 0.5) * 0.25,
        z: (Math.random() - 0.5) * 0.18,
      },
      true
    );
  };

  return (
    <RigidBody
      ref={body}
      position={pos}
      rotation={rot}
      colliders={false}
      restitution={0.38}
      friction={0.65}
      linearDamping={0.4}
      angularDamping={0.5}
    >
      <CuboidCollider args={[0.42, 0.14, 0.42]} />
      <group
        onClick={(e) => {
          e.stopPropagation();
          nudge();
        }}
      >
        <Drone scale={0.44} spin={0.18} accent={accent} />
      </group>
    </RigidBody>
  );
}

/**
 * Real 3D rigid-body physics in the Build zone (stop 1, z ≈ -22):
 * prototype quads and LiPo cases drop onto a field test mat, bump into each other,
 * and settle naturally. Clicking any test quad gives it a hop impulse.
 */
export default function BenchPhysics() {
  return (
    <Physics gravity={[0, -9.81, 0]} timeStep="vary">
      {/* Ground + field test mat collider */}
      <RigidBody type="fixed" friction={0.85} restitution={0.2}>
        <CuboidCollider args={[12, 0.2, 12]} position={[-2.0, -0.2, -22.2]} />
        {/* Raised assembly crate lip so quads stay corralled on the mat */}
        <CuboidCollider args={[1.65, 0.25, 0.08]} position={[-2.0, 0.2, -20.6]} />
        <CuboidCollider args={[1.65, 0.25, 0.08]} position={[-2.0, 0.2, -23.8]} />
        <CuboidCollider args={[0.08, 0.25, 1.65]} position={[-3.6, 0.2, -22.2]} />
        <CuboidCollider args={[0.08, 0.25, 1.65]} position={[-0.4, 0.2, -22.2]} />
      </RigidBody>

      {/* Visual rubberized test mat + low wooden rim in the Build zone */}
      <group position={[-2.0, 0.02, -22.2]}>
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[3.2, 3.2]} />
          <meshStandardMaterial color="#1b2436" roughness={0.9} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.005}>
          <ringGeometry args={[1.25, 1.35, 36]} />
          <meshBasicMaterial color="#4ee6a6" />
        </mesh>
      </group>

      {TEST_QUADS.map((q, i) => (
        <BumpingQuad key={i} {...q} />
      ))}

      {/* Spare 6S LiPo packs that tumble with the quads */}
      {[
        [-1.8, 1.8, -21.9],
        [-2.25, 2.1, -22.6],
      ].map(([x, y, z], idx) => (
        <RigidBody key={idx} position={[x, y, z]} restitution={0.3} friction={0.7}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.14, 0.34]} />
            <meshStandardMaterial color={idx === 0 ? "#f25ad6" : "#f2c94c"} roughness={0.45} />
          </mesh>
        </RigidBody>
      ))}
    </Physics>
  );
}
