"use client";

import { forwardRef, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import {
  batteryTexture,
  carbonBumpTexture,
  carbonTexture,
  pcbTexture,
  propBlurTexture,
} from "./textures";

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
    const carbonBump = carbonBumpTexture();
    const lite = droneQuality.lite;
    return {
      carbon: lite
        ? new THREE.MeshStandardMaterial({
            map: carbon,
            roughness: 0.28,
            metalness: 0.35,
          })
        : new THREE.MeshPhysicalMaterial({
            map: carbon,
            bumpMap: carbonBump,
            bumpScale: 0.005,
            roughness: 0.26,
            metalness: 0.28,
            clearcoat: 1,
            clearcoatRoughness: 0.12,
          }),
      anodized: new THREE.MeshStandardMaterial({
        color: accent,
        metalness: 0.88,
        roughness: 0.24,
      }),
      bellGunmetal: new THREE.MeshStandardMaterial({
        color: "#222733",
        metalness: 0.9,
        roughness: 0.25,
      }),
      steel: new THREE.MeshStandardMaterial({
        color: "#d4d8e0",
        metalness: 0.96,
        roughness: 0.18,
      }),
      copper: new THREE.MeshStandardMaterial({
        color: "#c87236",
        metalness: 0.92,
        roughness: 0.28,
      }),
      tpu: new THREE.MeshStandardMaterial({
        color: "#1b1f29",
        metalness: 0.08,
        roughness: 0.72,
      }),
      pcb: new THREE.MeshStandardMaterial({
        map: pcbTexture(),
        metalness: 0.35,
        roughness: 0.42,
      }),
      battery: new THREE.MeshStandardMaterial({
        map: batteryTexture(),
        roughness: 0.45,
        metalness: 0.12,
      }),
      strap: new THREE.MeshStandardMaterial({
        color: "#1d222c",
        roughness: 0.88,
      }),
      xt60: new THREE.MeshStandardMaterial({
        color: "#f2b705",
        roughness: 0.42,
      }),
      lens: lite
        ? new THREE.MeshStandardMaterial({ color: "#0b1329", metalness: 0.8, roughness: 0.06 })
        : new THREE.MeshPhysicalMaterial({
            color: "#091024",
            metalness: 0.2,
            roughness: 0.04,
            clearcoat: 1,
            clearcoatRoughness: 0.04,
            iridescence: 0.65,
            iridescenceIOR: 1.3,
          }),
      blade: new THREE.MeshStandardMaterial({
        color: accent,
        roughness: 0.2,
        metalness: 0.12,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
      }),
      blur: new THREE.MeshBasicMaterial({
        map: propBlurTexture(),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      led: (() => {
        const m = new THREE.MeshBasicMaterial({ color: accent });
        m.color.multiplyScalar(2.4);
        m.toneMapped = false;
        return m;
      })(),
      redWire: new THREE.MeshStandardMaterial({ color: "#cc2929", roughness: 0.48 }),
      blackWire: new THREE.MeshStandardMaterial({ color: "#1c1e24", roughness: 0.48 }),
    };
  }, [accent]);

  const geo = useMemo(() => {
    const ext = (shape: THREE.Shape, depth: number, bevel = 0.008) =>
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
        curveSegments: 10,
      })
        .rotateX(-Math.PI / 2)
        .translate(0, -depth / 2, 0);
    const blade = new THREE.ExtrudeGeometry(bladeShape(), {
      depth: 0.006,
      bevelEnabled: false,
      curveSegments: 16,
    }).rotateX(-Math.PI / 2);
    blade.rotateX(0.18);
    const wire = (pts: [number, number, number][]) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
        24,
        0.013,
        6
      );
    return {
      bottom: ext(roundedRect(0.35, 0.64, 0.08), 0.03),
      top: ext(roundedRect(0.31, 0.44, 0.06), 0.022),
      arm: ext(roundedRect(0.13, 1.06, 0.06), 0.038),
      blade,
      red: wire([
        [0.045, 0.24, 0.16],
        [0.095, 0.2, 0.28],
        [0.055, 0.12, 0.22],
      ]),
      black: wire([
        [-0.045, 0.24, 0.16],
        [-0.095, 0.2, 0.28],
        [-0.055, 0.12, 0.22],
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
      {/* main frame: bottom plate, knurled standoffs */}
      <group {...part(0, [0, 0, 0])}>
        <mesh geometry={geo.bottom} material={mats.carbon} castShadow />
        {ARMS.map(([sx, sz], i) => (
          <mesh key={i} position={[sx * 0.095, 0.2, sz * 0.16]} material={mats.anodized} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.38, 12]} />
          </mesh>
        ))}
      </group>
      <mesh {...part(1, [0, 0.4, 0])} geometry={geo.top} material={mats.carbon} castShadow />

      {/* 4-in-1 ESC + STM32 FC stack + low-ESR capacitor + XT60 */}
      <group {...part(2, [0, 0.16, 0])}>
        <mesh material={mats.pcb} castShadow>
          <boxGeometry args={[0.21, 0.024, 0.21]} />
        </mesh>
        <mesh position-y={0.022} material={mats.tpu}>
          <boxGeometry args={[0.075, 0.015, 0.075]} />
        </mesh>
        <mesh position-y={0.065} material={mats.pcb}>
          <boxGeometry args={[0.2, 0.02, 0.2]} />
        </mesh>
        <mesh position-y={0.082} material={mats.steel}>
          <boxGeometry args={[0.06, 0.012, 0.06]} />
        </mesh>
        {/* Low-ESR capacitor + XT60 plug at rear */}
        <mesh position={[0, 0.02, 0.14]} rotation-z={Math.PI / 2} material={mats.tpu}>
          <cylinderGeometry args={[0.024, 0.024, 0.09, 12]} />
        </mesh>
        <mesh position={[0, 0.08, 0.26]} material={mats.xt60}>
          <boxGeometry args={[0.065, 0.04, 0.07]} />
        </mesh>
        <mesh geometry={geo.red} material={mats.redWire} position={[0, -0.16, 0]} />
        <mesh geometry={geo.black} material={mats.blackWire} position={[0, -0.16, 0]} />
      </group>

      {/* 6S LiPo battery with rubberized Kevlar straps */}
      <group {...part(3, [0, 0.52, -0.03])}>
        <RoundedBox args={[0.22, 0.2, 0.48]} radius={0.03} smoothness={3} material={mats.battery} castShadow />
        {[-0.09, 0.1].map((zOff, k) => (
          <mesh key={k} position-z={zOff} material={mats.strap}>
            <boxGeometry args={[0.232, 0.212, 0.042]} />
          </mesh>
        ))}
      </group>

      {/* FPV camera in 3D-printed TPU cage + coated glass lens */}
      <group {...part(4, [0, 0.15, -0.29])} rotation-x={-0.38}>
        <RoundedBox args={[0.13, 0.13, 0.11]} radius={0.018} material={mats.tpu} castShadow />
        <mesh position-z={-0.072} rotation-x={Math.PI / 2} material={mats.bellGunmetal}>
          <cylinderGeometry args={[0.046, 0.05, 0.06, 22]} />
        </mesh>
        <mesh position-z={-0.102} rotation-x={Math.PI / 2} material={mats.lens}>
          <sphereGeometry args={[0.041, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
        </mesh>
        <mesh position-z={-0.101} rotation-x={Math.PI / 2} material={mats.anodized}>
          <torusGeometry args={[0.045, 0.005, 8, 24]} />
        </mesh>
      </group>

      {/* LHCP pagoda / lollipop 5.8 GHz VTX antenna + ELRS T-antenna */}
      <group {...part(5, [0, 0.42, 0.28])} rotation-x={0.58}>
        <mesh position-y={0.12} material={mats.tpu}>
          <cylinderGeometry args={[0.009, 0.009, 0.24, 8]} />
        </mesh>
        <mesh position-y={0.25} material={mats.anodized}>
          <capsuleGeometry args={[0.022, 0.04, 4, 12]} />
        </mesh>
        <mesh position={[0, -0.06, 0.04]} rotation-z={Math.PI / 2} material={mats.tpu}>
          <cylinderGeometry args={[0.006, 0.006, 0.28, 6]} />
        </mesh>
      </group>

      {/* 4 carbon arms, TPU motor bumpers, copper-wound brushless motors, tri-blade props */}
      {ARMS.map(([sx, sz], i) => {
        const angle = Math.atan2(sx, sz);
        return (
          <group key={i}>
            <group {...part(6 + i, [sx * 0.38, 0.01, sz * 0.38])} rotation-y={angle}>
              <mesh geometry={geo.arm} material={mats.carbon} castShadow />
              <mesh position={[0, -0.03, 0.1]} material={mats.led}>
                <boxGeometry args={[0.045, 0.012, 0.36]} />
              </mesh>
            </group>
            <group {...part(10 + i, [sx * 0.78, 0.08, sz * 0.78])}>
              {/* TPU arm tip guard */}
              <mesh position-y={-0.055} material={mats.tpu}>
                <cylinderGeometry args={[0.105, 0.105, 0.03, 18]} />
              </mesh>
              {/* Copper stator coils */}
              <mesh position-y={0.01} material={mats.copper} castShadow>
                <cylinderGeometry args={[0.082, 0.084, 0.065, 20]} />
              </mesh>
              {/* Gunmetal motor bell + anodized accent top ring */}
              <mesh position-y={0.052} material={mats.bellGunmetal} castShadow>
                <cylinderGeometry args={[0.096, 0.094, 0.058, 24]} />
              </mesh>
              <mesh position-y={0.082} material={mats.anodized}>
                <torusGeometry args={[0.088, 0.008, 8, 24]} />
              </mesh>
              <mesh position-y={0.095} material={mats.steel}>
                <cylinderGeometry args={[0.032, 0.036, 0.032, 16]} />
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
                <mesh material={mats.anodized}>
                  <cylinderGeometry args={[0.026, 0.03, 0.032, 8]} />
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
