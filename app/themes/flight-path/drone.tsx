"use client";

import { forwardRef, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { batteryTexture, carbonTexture, propBlurTexture } from "./textures";

type Val = number | React.RefObject<number>;

/** Set by the scene before render: phones get cheaper (faster-compiling) materials. */
export const droneQuality = { lite: false };
const read = (v: Val, fallback = 1) => (typeof v === "number" ? v : (v.current ?? fallback));

export type DroneProps = ThreeElements["group"] & {
  /** 0 = parts scattered, 1 = assembled */
  assembly?: Val;
  /** 0 = props stopped, 1 = full throttle (shows blur discs) */
  spin?: Val;
  accent?: string;
};

/** Points (in drone space) the build-scene labels attach to. */
export const PART_ANCHORS = {
  frame: new THREE.Vector3(0.62, 0, 0.62),
  fc: new THREE.Vector3(0, 0.16, 0),
  battery: new THREE.Vector3(0, 0.36, -0.05),
  camera: new THREE.Vector3(0, 0.1, -0.5),
  motor: new THREE.Vector3(-0.78, 0.12, -0.78),
};

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function bladeShape() {
  const s = new THREE.Shape();
  s.moveTo(0.04, -0.02);
  s.bezierCurveTo(0.18, -0.07, 0.36, -0.06, 0.44, -0.015);
  s.quadraticCurveTo(0.46, 0.01, 0.43, 0.025);
  s.bezierCurveTo(0.32, 0.04, 0.16, 0.05, 0.04, 0.025);
  s.closePath();
  return s;
}

const ARMS: [number, number][] = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];

export const Drone = forwardRef<THREE.Group, DroneProps>(function Drone(
  { assembly = 1, spin = 1, accent = "#f25ad6", children, ...rest },
  ref
) {
  const mats = useMemo(() => {
    const carbon = carbonTexture();
    const lite = droneQuality.lite;
    return {
      carbon: lite
        ? new THREE.MeshStandardMaterial({ map: carbon, roughness: 0.3, metalness: 0.3 })
        : new THREE.MeshPhysicalMaterial({ map: carbon, roughness: 0.35, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15 }),
      anodized: new THREE.MeshStandardMaterial({ color: accent, metalness: 0.85, roughness: 0.3 }),
      steel: new THREE.MeshStandardMaterial({ color: "#c8ccd4", metalness: 1, roughness: 0.22 }),
      stator: new THREE.MeshStandardMaterial({ color: "#3a2a1a", metalness: 0.7, roughness: 0.45 }),
      black: new THREE.MeshStandardMaterial({ color: "#16181d", metalness: 0.2, roughness: 0.6 }),
      pcb: new THREE.MeshStandardMaterial({ color: "#1d4d3a", metalness: 0.3, roughness: 0.5 }),
      battery: new THREE.MeshStandardMaterial({ map: batteryTexture(), roughness: 0.55 }),
      strap: new THREE.MeshStandardMaterial({ color: "#f2c94c", roughness: 0.8 }),
      lens: new THREE.MeshStandardMaterial({ color: "#0a0f1e", metalness: 0.3, roughness: 0.05 }),
      blade: new THREE.MeshStandardMaterial({ color: accent, roughness: 0.25, transparent: true, opacity: 0.88, side: THREE.DoubleSide }),
      blur: new THREE.MeshBasicMaterial({ map: propBlurTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide }),
      led: (() => {
        const m = new THREE.MeshBasicMaterial({ color: accent });
        m.color.multiplyScalar(2.2);
        m.toneMapped = false;
        return m;
      })(),
      redWire: new THREE.MeshStandardMaterial({ color: "#d63a3a", roughness: 0.5 }),
      blackWire: new THREE.MeshStandardMaterial({ color: "#222", roughness: 0.5 }),
    };
  }, [accent]);

  const geo = useMemo(() => {
    const ext = (shape: THREE.Shape, depth: number, bevel = 0.008) =>
      new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 })
        .rotateX(-Math.PI / 2)
        .translate(0, -depth / 2, 0);
    const blade = new THREE.ExtrudeGeometry(bladeShape(), { depth: 0.006, bevelEnabled: false, curveSegments: 16 }).rotateX(-Math.PI / 2);
    blade.rotateX(0.18); // blade pitch
    const wire = (pts: [number, number, number][]) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, 0.012, 6);
    return {
      bottom: ext(roundedRect(0.34, 0.62, 0.08), 0.03),
      top: ext(roundedRect(0.3, 0.42, 0.06), 0.02),
      arm: ext(roundedRect(0.13, 1.06, 0.06), 0.035),
      blade,
      red: wire([
        [0.04, 0.24, 0.15],
        [0.09, 0.2, 0.26],
        [0.06, 0.12, 0.2],
      ]),
      black: wire([
        [-0.04, 0.24, 0.15],
        [-0.09, 0.2, 0.26],
        [-0.06, 0.12, 0.2],
      ]),
    };
  }, []);

  const parts = useRef<THREE.Object3D[]>([]);
  const blades = useRef<THREE.Group[]>([]);
  const blurs = useRef<THREE.Mesh[]>([]);
  const offsets = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.4;
        return new THREE.Vector3(Math.cos(a) * 1.5, ((i % 3) - 1) * 0.9 + 0.3, Math.sin(a) * 1.5);
      }),
    []
  );

  useFrame((_, dt) => {
    const a = read(assembly);
    const s = read(spin, 0);
    const k = 1 - a;
    parts.current.forEach((o, i) => {
      if (!o) return;
      const b = o.userData.base as THREE.Vector3;
      o.position.set(b.x + offsets[i].x * k, b.y + offsets[i].y * k, b.z + offsets[i].z * k);
      o.rotation.z = k * (i % 2 ? 0.9 : -0.7);
    });
    const fast = s > 0.55;
    blades.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.y += dt * (2 + s * 70) * (i % 2 ? 1 : -1);
      g.visible = !fast;
    });
    blurs.current.forEach((m, i) => {
      if (!m) return;
      m.visible = fast;
      m.rotation.z += dt * 30 * (i % 2 ? 1 : -1);
    });
  });

  const part = (idx: number, base: [number, number, number]) => ({
    ref: (o: THREE.Object3D | null) => {
      if (!o) return;
      o.userData.base = new THREE.Vector3(...base);
      parts.current[idx] = o;
    },
    position: base,
  });

  return (
    <group ref={ref} {...rest}>
      {/* main frame: bottom plate, top plate, standoffs */}
      <group {...part(0, [0, 0, 0])}>
        <mesh geometry={geo.bottom} material={mats.carbon} castShadow />
        {ARMS.map(([sx, sz], i) => (
          <mesh key={i} position={[sx * 0.09, 0.2, sz * 0.15]} material={mats.anodized} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.38, 10]} />
          </mesh>
        ))}
      </group>
      <mesh {...part(1, [0, 0.4, 0])} geometry={geo.top} material={mats.carbon} castShadow />

      {/* flight controller stack */}
      <group {...part(2, [0, 0.16, 0])}>
        <mesh material={mats.pcb} castShadow>
          <boxGeometry args={[0.2, 0.025, 0.2]} />
        </mesh>
        <mesh position-y={0.02} material={mats.black}>
          <boxGeometry args={[0.07, 0.015, 0.07]} />
        </mesh>
        <mesh position-y={0.06} material={mats.pcb}>
          <boxGeometry args={[0.2, 0.02, 0.2]} />
        </mesh>
        <mesh geometry={geo.red} material={mats.redWire} position={[0, -0.16, 0]} />
        <mesh geometry={geo.black} material={mats.blackWire} position={[0, -0.16, 0]} />
      </group>

      {/* battery with strap, on top */}
      <group {...part(3, [0, 0.52, -0.03])}>
        <RoundedBox args={[0.22, 0.2, 0.48]} radius={0.03} smoothness={3} material={mats.battery} castShadow />
        <mesh position-z={0.06} material={mats.strap}>
          <boxGeometry args={[0.235, 0.215, 0.05]} />
        </mesh>
      </group>

      {/* FPV camera + antenna */}
      <group {...part(4, [0, 0.14, -0.3])} rotation-x={-0.35}>
        <RoundedBox args={[0.12, 0.12, 0.1]} radius={0.015} material={mats.black} castShadow />
        <mesh position-z={-0.07} rotation-x={Math.PI / 2} material={mats.lens}>
          <cylinderGeometry args={[0.04, 0.045, 0.06, 20]} />
        </mesh>
        <mesh position-z={-0.101} rotation-x={Math.PI / 2} material={mats.anodized}>
          <torusGeometry args={[0.043, 0.006, 8, 24]} />
        </mesh>
      </group>
      <group {...part(5, [0, 0.42, 0.28])} rotation-x={0.6}>
        <mesh position-y={0.12} material={mats.black}>
          <cylinderGeometry args={[0.008, 0.008, 0.24, 8]} />
        </mesh>
        <mesh position-y={0.25} material={mats.anodized}>
          <capsuleGeometry args={[0.02, 0.04, 4, 10]} />
        </mesh>
      </group>

      {/* arms, motors, props, LEDs */}
      {ARMS.map(([sx, sz], i) => {
        const angle = Math.atan2(sx, sz);
        return (
          <group key={i}>
            <group {...part(6 + i, [sx * 0.38, 0.01, sz * 0.38])} rotation-y={angle}>
              <mesh geometry={geo.arm} material={mats.carbon} castShadow />
              <mesh position={[0, -0.03, 0.1]} material={mats.led}>
                <boxGeometry args={[0.05, 0.012, 0.36]} />
              </mesh>
            </group>
            <group {...part(10 + i, [sx * 0.78, 0.08, sz * 0.78])}>
              {/* stator, bell, shaft */}
              <mesh material={mats.stator} castShadow>
                <cylinderGeometry args={[0.085, 0.09, 0.07, 24]} />
              </mesh>
              <mesh position-y={0.055} material={mats.anodized} castShadow>
                <cylinderGeometry args={[0.095, 0.092, 0.06, 24]} />
              </mesh>
              <mesh position-y={0.09} material={mats.steel}>
                <cylinderGeometry args={[0.035, 0.035, 0.03, 16]} />
              </mesh>
              <group
                position-y={0.11}
                ref={(g) => {
                  if (g) blades.current[i] = g;
                }}
              >
                {[0, 1, 2].map((b) => (
                  <mesh key={b} geometry={geo.blade} material={mats.blade} rotation-y={(b * Math.PI * 2) / 3} castShadow />
                ))}
                <mesh material={mats.steel}>
                  <cylinderGeometry args={[0.03, 0.03, 0.03, 12]} />
                </mesh>
              </group>
              <mesh
                ref={(m) => {
                  if (m) blurs.current[i] = m;
                }}
                position-y={0.115}
                rotation-x={-Math.PI / 2}
                material={mats.blur}
              >
                <circleGeometry args={[0.47, 40]} />
              </mesh>
            </group>
          </group>
        );
      })}
      {children}
    </group>
  );
});
