"use client";

import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import CustomShaderMaterial from "three-custom-shader-material/vanilla";
import { useFrame } from "@react-three/fiber";
import { useScroll, useTexture } from "@react-three/drei";
import { cloudTexture, groundTexture, placeholderTexture } from "./textures";

export const FIELD_MIN_Z = -195;
export const FIELD_MAX_Z = 14;

/* ------------------------------------------------------------------ ground */

export function Ground() {
  const tex = useMemo(() => groundTexture(), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, -90]} receiveShadow>
      <planeGeometry args={[500, 500]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  );
}

/**
 * Thousands of grass blades powered by three-custom-shader-material:
 * layered wind gusts, blade bend, root ambient darkening, and sunlit tip tinting
 * while preserving Three.js instancing, hemisphere/sun lighting, and distance fog.
 */
export function Grass({
  count,
  windRef,
}: {
  count: number;
  windRef?: React.RefObject<{ windMultiplier: number }>;
}) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWind: { value: 1 },
    }),
    []
  );

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.045, 0.34, 1, 4);
    g.translate(0, 0.17, 0);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 0.34;
      pos.setX(i, pos.getX(i) * (1 - y * 0.92)); // taper to a point
    }
    return g;
  }, []);

  const material = useMemo(
    () =>
      new CustomShaderMaterial({
        baseMaterial: THREE.MeshLambertMaterial,
        side: THREE.DoubleSide,
        uniforms,
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uWind;
          varying float vBladeH;
          varying float vGust;
          varying vec3 vGrassCol;

          void main() {
            float h = clamp(position.y / 0.34, 0.0, 1.0);
            vBladeH = h;
            vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
            float rnd = fract(sin(dot(ip.xz, vec2(12.9898, 78.233))) * 43758.5453);
            vGrassCol = mix(vec3(0.35, 0.55, 0.21), vec3(0.56, 0.72, 0.32), rnd);
            float wave = sin(uTime * 1.65 + ip.x * 0.34 + ip.z * 0.21) * 0.55
                       + sin(uTime * 3.05 + ip.z * 0.85 - ip.x * 0.18) * 0.22;
            float gust = wave * uWind;
            vGust = gust;
            csm_Position.x += gust * h * h * 0.23;
            csm_Position.z += gust * h * h * 0.11;
            csm_Position.y -= abs(gust) * h * h * 0.03;
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vBladeH;
          varying float vGust;
          varying vec3 vGrassCol;

          void main() {
            float ao = mix(0.68, 1.15, smoothstep(0.0, 0.95, vBladeH));
            vec3 tipSun = vec3(0.07, 0.09, 0.01) * smoothstep(0.45, 1.0, vBladeH) * (0.5 + 0.5 * clamp(vGust, -1.0, 1.0));
            csm_DiffuseColor.rgb = vGrassCol * ao + tipSun;
          }
        `,
      }),
    [uniforms]
  );

  const fill = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const greens = ["#6f9e3f", "#82b04c", "#5d8a33", "#93ba5a", "#a5b85a"];
    for (let i = 0; i < count; i++) {
      // denser near the flight corridor, sparser outside it
      const near = Math.random() < 0.7;
      const x = near ? (Math.random() - 0.5) * 30 : (Math.random() - 0.5) * 80;
      const z = FIELD_MAX_Z - Math.random() * (FIELD_MAX_Z - FIELD_MIN_Z);
      const underTent = Math.abs(x) < 2.6 && z > -2 && z < 4;
      const onBuildMat = Math.abs(x + 2.0) < 1.8 && Math.abs(z + 22.2) < 1.8;
      const inPond = Math.hypot((x - 15.5) / 8.5, (z + 82) / 6.2) < 1.05;
      const onPad = Math.hypot(x, z + 172) < 2.4;
      dummy.position.set(x, underTent || onBuildMat || inPond || onPad ? -1 : 0, z);
      dummy.rotation.y = Math.random() * Math.PI;
      const s = 0.6 + Math.random() * 0.9;
      dummy.scale.set(1, s, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, col.set(greens[i % greens.length]).offsetHSL(0, 0, (Math.random() - 0.5) * 0.08));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.userData.filled = true;
  };

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uWind.value = windRef?.current?.windMultiplier ?? 1;
  });

  return <instancedMesh ref={fill} args={[geometry, material, count]} frustumCulled={false} />;
}

/**
 * Meadow stormwater pond beside the flight corridor, shaded with
 * three-custom-shader-material ripples (cheap static surface in lite mode).
 */
export function WaterPond({ lite }: { lite: boolean }) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  const waterMat = useMemo(() => {
    if (lite) {
      return new THREE.MeshStandardMaterial({
        color: "#2b6785",
        roughness: 0.2,
        metalness: 0.55,
      });
    }
    return new CustomShaderMaterial({
      baseMaterial: THREE.MeshStandardMaterial,
      color: "#2c6d8c",
      roughness: 0.14,
      metalness: 0.68,
      uniforms,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vPondUv;
        varying float vWave;

        void main() {
          vPondUv = uv;
          float d = length(uv - 0.5) * 2.0;
          float edge = 1.0 - smoothstep(0.75, 1.0, d);
          float w = sin(position.x * 2.4 + uTime * 1.9) * 0.022
                  + cos(position.y * 3.1 - uTime * 1.45) * 0.018;
          vWave = w * edge;
          csm_Position.z += vWave;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vPondUv;
        varying float vWave;

        void main() {
          float rim = smoothstep(0.68, 0.98, length(vPondUv - 0.5) * 2.0);
          vec3 shallow = vec3(0.24, 0.52, 0.56);
          vec3 deep = vec3(0.11, 0.30, 0.45);
          csm_DiffuseColor.rgb = mix(deep, shallow, rim) + vec3(0.12, 0.16, 0.2) * max(vWave * 10.0, 0.0);
          csm_Roughness = mix(0.1, 0.45, rim);
        }
      `,
    });
  }, [lite, uniforms]);

  useFrame((state) => {
    if (!lite) uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group position={[15.5, 0.035, -82]} scale={[1.35, 1, 1]}>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[5.8, 6.4, 36]} />
        <meshStandardMaterial color="#7d7258" roughness={0.95} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} material={waterMat} receiveShadow={!lite}>
        <circleGeometry args={[5.85, lite ? 24 : 48]} />
      </mesh>
    </group>
  );
}

/** Rounded deciduous trees around the edge of the field: each canopy is a cluster of soft blobs. */
export function Trees({ count }: { count: number }) {
  const { trunks, blobs } = useMemo(() => {
    const t: { p: THREE.Vector3; s: number }[] = [];
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1;
      t.push({
        p: new THREE.Vector3(side * (18 + Math.random() * 40), 0, FIELD_MAX_Z - Math.random() * (FIELD_MAX_Z - FIELD_MIN_Z - 30)),
        s: 1.3 + Math.random() * 1.5,
      });
    }
    for (let i = 0; i < 40; i++) t.push({ p: new THREE.Vector3(-60 + i * 3 + Math.random() * 2, 0, -205 - Math.random() * 15), s: 1.8 + Math.random() * 1.6 });
    const palette = ["#4c7a34", "#5d8c3c", "#3f6b2c", "#6e9a45", "#7a9a3a", "#55823a"];
    const b: { p: THREE.Vector3; r: number; c: string }[] = [];
    t.forEach((tree, k) => {
      const n = 4 + (k % 3);
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2 + k;
        const off = j === 0 ? 0 : 0.65;
        b.push({
          p: new THREE.Vector3(
            tree.p.x + Math.cos(a) * off * tree.s,
            tree.s * (2.2 + (j === 0 ? 0.55 : Math.random() * 0.4)),
            tree.p.z + Math.sin(a) * off * tree.s
          ),
          r: tree.s * (j === 0 ? 1.05 : 0.7 + Math.random() * 0.2),
          c: palette[(k + j) % palette.length],
        });
      }
    });
    return { trunks: t, blobs: b };
  }, [count]);

  const fillBlobs = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    blobs.forEach((b, i) => {
      d.position.copy(b.p);
      d.scale.setScalar(b.r);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, c.set(b.c).offsetHSL(0, 0, (Math.random() - 0.5) * 0.06));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.userData.filled = true;
  };
  const fillTrunk = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const d = new THREE.Object3D();
    trunks.forEach((t, i) => {
      d.position.set(t.p.x, t.s * 0.75, t.p.z);
      d.scale.set(t.s, t.s * 1.25, t.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.userData.filled = true;
  };

  return (
    <>
      <instancedMesh ref={fillBlobs} args={[undefined, undefined, blobs.length]} castShadow>
        <sphereGeometry args={[1, 22, 16]} />
        <meshStandardMaterial roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={fillTrunk} args={[undefined, undefined, trunks.length]} castShadow>
        <cylinderGeometry args={[0.1, 0.17, 1.2, 10]} />
        <meshStandardMaterial color="#6b4a2f" roughness={1} />
      </instancedMesh>
    </>
  );
}

/** Billboard cumulus clouds drifting overhead; tinted by the time of day. */
export function Clouds({ tint }: { tint: React.RefObject<THREE.Color> }) {
  const tex = useMemo(() => cloudTexture(), []);
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.8, depthWrite: false, fog: false }), [tex]);
  const sprites = useMemo(
    () =>
      Array.from({ length: 18 }, () => ({
        x: (Math.random() - 0.5) * 300,
        y: 70 + Math.random() * 40,
        z: -40 - Math.random() * 300,
        s: 40 + Math.random() * 40,
        v: 0.4 + Math.random() * 0.6,
      })),
    []
  );
  const refs = useRef<THREE.Sprite[]>([]);
  useFrame((_, dt) => {
    if (tint.current) mat.color.copy(tint.current);
    refs.current.forEach((s, i) => {
      if (!s) return;
      s.position.x += dt * sprites[i].v;
      if (s.position.x > 160) s.position.x = -160;
    });
  });
  return (
    <>
      {sprites.map((c, i) => (
        <sprite
          key={i}
          ref={(s) => {
            if (s) refs.current[i] = s;
          }}
          material={mat}
          position={[c.x, c.y, c.z]}
          scale={[c.s, c.s / 2, 1]}
        />
      ))}
    </>
  );
}

/* --------------------------------------------------------------- set pieces */

/** The club's field workshop: a canopy tent with a workbench, laptop and tools. */
export function Workshop({ position }: { position: [number, number, number] }) {
  const fabric = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ff7fe0", roughness: 0.85, side: THREE.DoubleSide, emissive: "#5a1a4a", emissiveIntensity: 0.25 }), []);
  const pole = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9dde5", metalness: 0.8, roughness: 0.3 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b98a5a", roughness: 0.8 }), []);
  return (
    <group position={position}>
      {[
        [-2.2, -1.6],
        [2.2, -1.6],
        [-2.2, 1.6],
        [2.2, 1.6],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.3, z]} material={pole} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.6, 8]} />
        </mesh>
      ))}
      <mesh position-y={2.95} rotation-y={Math.PI / 4} material={fabric} castShadow>
        <coneGeometry args={[3.2, 0.9, 4, 1]} />
      </mesh>
      {/* valance */}
      {[
        [0, -1.6, 0],
        [0, 1.6, 0],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 2.5, z]} material={fabric}>
          <boxGeometry args={[4.5, 0.25, 0.02]} />
        </mesh>
      ))}
      {/* workbench */}
      <mesh position={[0, 0.88, 0]} material={wood} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.07, 1.1]} />
      </mesh>
      {[
        [-1.2, -0.45],
        [1.2, -0.45],
        [-1.2, 0.45],
        [1.2, 0.45],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.43, z]} material={pole}>
          <boxGeometry args={[0.05, 0.86, 0.05]} />
        </mesh>
      ))}
      {/* laptop */}
      <group position={[1.05, 0.93, -0.28]} rotation-y={-0.5} scale={0.85}>
        <mesh>
          <boxGeometry args={[0.5, 0.02, 0.34]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.17, 0.17]} rotation-x={-0.25}>
          <boxGeometry args={[0.5, 0.33, 0.015]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.17, 0.16]} rotation-x={-0.25 + Math.PI}>
          <planeGeometry args={[0.46, 0.29]} />
          <meshBasicMaterial color="#59d0ff" toneMapped={false} />
        </mesh>
      </group>
      {/* toolbox and filament spool */}
      <mesh position={[-1.0, 1.0, -0.3]} castShadow>
        <boxGeometry args={[0.4, 0.18, 0.22]} />
        <meshStandardMaterial color="#d63a3a" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[-0.62, 0.97, -0.38]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.07, 24]} />
        <meshStandardMaterial color="#3bc6ff" roughness={0.6} />
      </mesh>
      {/* folding chairs */}
      {[-0.7, 0.7].map((x, i) => (
        <group key={i} position={[x, 0, -1.15]} rotation-y={Math.PI}>
          <mesh position-y={0.45}>
            <boxGeometry args={[0.45, 0.04, 0.42]} />
            <meshStandardMaterial color="#2f3a52" />
          </mesh>
          <mesh position={[0, 0.72, 0.2]}>
            <boxGeometry args={[0.45, 0.5, 0.04]} />
            <meshStandardMaterial color="#2f3a52" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function LandingPad({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} receiveShadow>
        <circleGeometry args={[2.2, 48]} />
        <meshStandardMaterial color="#2b2f3a" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.03}>
        <ringGeometry args={[1.8, 1.95, 48]} />
        <meshStandardMaterial color="#f4f6ff" />
      </mesh>
      {/* H */}
      {[
        [-0.45, 0, 0.14, 1.2],
        [0.45, 0, 0.14, 1.2],
        [0, 0, 0.9, 0.14],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.035, z]}>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial color="#f4f6ff" />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------ photo boards */

export type Photo = {
  label: string;
  /** Path under /public. Leave empty to show a placeholder. */
  src?: string;
  position: [number, number, number];
  rotationY?: number;
  hue?: number;
  width?: number;
};

function Print({ src, label, hue, w, h }: { src?: string; label: string; hue: number; w: number; h: number }) {
  if (src) return <RealPrint src={src} w={w} h={h} />;
  return <PlaceholderPrint label={label} hue={hue} w={w} h={h} />;
}

function PlaceholderPrint({ label, hue, w, h }: { label: string; hue: number; w: number; h: number }) {
  const tex = useMemo(() => placeholderTexture(label, hue), [label, hue]);
  return (
    <mesh position-z={0.03}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} roughness={0.6} />
    </mesh>
  );
}

function RealPrint({ src, w, h }: { src: string; w: number; h: number }) {
  const tex = useTexture(src);
  tex.colorSpace = THREE.SRGBColorSpace;
  // cover-fit the image into the frame
  const img = tex.image as { width: number; height: number };
  const ia = img.width / img.height;
  const fa = w / h;
  tex.repeat.set(ia > fa ? fa / ia : 1, ia > fa ? 1 : ia / fa);
  tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2);
  return (
    <mesh position-z={0.03}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} roughness={0.6} />
    </mesh>
  );
}

/** A framed print on an easel standing in the field. */
export function PhotoBoard({ label, src, position, rotationY = 0, hue = 30, width = 3 }: Photo) {
  const w = width;
  const h = (width * 2) / 3;
  const lift = 1.1;
  return (
    <group position={position} rotation-y={rotationY}>
      {[-w / 2 + 0.25, w / 2 - 0.25].map((x, i) => (
        <mesh key={i} position={[x, (lift + h) / 2, -0.05]} castShadow>
          <boxGeometry args={[0.06, lift + h, 0.06]} />
          <meshStandardMaterial color="#3a3f4b" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
      <group position-y={lift + h / 2}>
        <mesh castShadow>
          <boxGeometry args={[w + 0.16, h + 0.16, 0.05]} />
          <meshStandardMaterial color="#f4f1ea" roughness={0.7} />
        </mesh>
        <Suspense fallback={null}>
          <Print src={src} label={label} hue={hue} w={w} h={h} />
        </Suspense>
      </group>
    </group>
  );
}

/** Event floodlights and warm lamps that come on at dusk around the race and the landing pad. */
export function Floodlights({ spots, night }: { spots: [number, number][]; night: (p: number) => number }) {
  const scroll = useScroll();
  const lights = useRef<THREE.PointLight[]>([]);
  const lamp = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: "#ffe2a8", toneMapped: false });
    return m;
  }, []);
  useFrame(() => {
    const n = night(scroll.offset);
    lights.current.forEach((l) => l && (l.intensity = n * 60));
    lamp.color.set("#ffe2a8").multiplyScalar(0.6 + n * 2.6);
  });
  return (
    <>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position-y={2.5}>
            <cylinderGeometry args={[0.06, 0.09, 5, 8]} />
            <meshStandardMaterial color="#5a6070" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position-y={5.1} rotation-x={0.5} material={lamp}>
            <boxGeometry args={[0.9, 0.35, 0.2]} />
          </mesh>
          <pointLight
            ref={(l) => {
              if (l) lights.current[i] = l;
            }}
            position-y={4.8}
            color="#ffd9a0"
            intensity={0}
            distance={26}
            decay={1.4}
          />
        </group>
      ))}
    </>
  );
}
