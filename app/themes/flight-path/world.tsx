"use client";

import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import CustomShaderMaterial from "three-custom-shader-material/vanilla";
import { useFrame } from "@react-three/fiber";
import { useScroll, useTexture } from "@react-three/drei";
import {
  barkTexture,
  cloudTexture,
  contactShadowTexture,
  foliageClusterTexture,
  gcsScreenTexture,
  groundBumpTexture,
  groundTexture,
  lightBeamTexture,
  placeholderTexture,
  tentBannerTexture,
} from "./textures";

export const FIELD_MIN_Z = -195;
export const FIELD_MAX_Z = 14;

/** Smoothly curved footpath centreline x(z) winding down the field. */
export function pathCenterX(z: number) {
  return Math.sin(z * 0.032) * 2.1 + Math.cos(z * 0.014) * 0.8;
}

/** Terrain elevation: strictly 0 across the central flight & set-piece corridor, rolling hills outside. */
export function terrainHeight(x: number, z: number) {
  const corridorMask = THREE.MathUtils.smoothstep(Math.abs(x), 22, 58);
  const horizonMask = THREE.MathUtils.smoothstep(-z, 188, 245);
  const mask = Math.max(corridorMask, horizonMask);
  if (mask <= 0.001) return 0;
  const h =
    Math.sin(x * 0.045 + 0.7) * Math.cos(z * 0.038) * 3.4 +
    Math.sin(x * 0.019 - z * 0.022) * 5.2 +
    horizonMask * 6.5;
  return Math.max(0, h + 1.8) * mask;
}

/* ------------------------------------------------------------------ ground */

export function Ground({ lite }: { lite?: boolean }) {
  const geometry = useMemo(() => {
    const segs = lite ? 72 : 140;
    const g = new THREE.PlaneGeometry(540, 540, segs, segs);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i);
      const wz = pos.getZ(i) - 95;
      pos.setY(i, terrainHeight(wx, wz));
    }
    g.computeVertexNormals();
    return g;
  }, [lite]);

  const material = useMemo(() => {
    const map = groundTexture();
    const bump = groundBumpTexture();
    return new CustomShaderMaterial({
      baseMaterial: THREE.MeshStandardMaterial,
      map,
      bumpMap: bump,
      bumpScale: 0.07,
      roughness: 0.95,
      metalness: 0.0,
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vWorldPos;

        void main() {
          // Winding red-ochre Deccan dirt footpath from workshop down the field
          float pathX = sin(vWorldPos.z * 0.032) * 2.1 + cos(vWorldPos.z * 0.014) * 0.8;
          float dPath = abs(vWorldPos.x - pathX);
          float inRange = step(-176.0, vWorldPos.z) * step(vWorldPos.z, 4.5);
          float noise = sin(vWorldPos.x * 1.9 + vWorldPos.z * 1.7) * 0.18;
          float dirt = (1.0 - smoothstep(0.65, 2.15 + noise, dPath)) * inRange;

          // Worn earth around the workshop tent and landing pad
          float tentWear = 1.0 - smoothstep(1.8, 3.8, length(vec2(vWorldPos.x * 0.85, vWorldPos.z - 0.1)));
          float padWear = 1.0 - smoothstep(2.1, 3.6, length(vec2(vWorldPos.x, vWorldPos.z + 172.0)));
          float wear = clamp(max(dirt * 0.88, max(tentWear * 0.82, padWear * 0.75)), 0.0, 1.0);

          // Macro dry-grass / lush-turf variation across the field
          float patchN = sin(vWorldPos.x * 0.08) * cos(vWorldPos.z * 0.07) * 0.5 + 0.5;
          vec3 turfTint = mix(vec3(0.84, 0.92, 0.74), vec3(1.06, 0.98, 0.78), patchN);
          vec3 soilCol = vec3(0.39, 0.30, 0.21);

          csm_DiffuseColor.rgb = mix(csm_DiffuseColor.rgb * turfTint, soilCol, wear);
          csm_Roughness = mix(0.93, 0.99, wear);
        }
      `,
    });
  }, []);

  return <mesh geometry={geometry} material={material} position={[0, 0, -95]} receiveShadow />;
}

/**
 * Multi-blade arched meadow grass tufts with macro clumping, dry golden stalks,
 * wind swells, and warm sunset tip backscatter.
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

  // Two crossed, gently arched blades per instance with sky-tilted normals for soft natural shading
  const geometry = useMemo(() => {
    const makeBlade = (rotY: number, lean: number, heightScale: number) => {
      const hMax = 0.38 * heightScale;
      const g = new THREE.PlaneGeometry(0.036, hMax, 1, 4);
      g.translate(0, hMax / 2, 0);
      const pos = g.attributes.position;
      const norm = g.attributes.normal;
      for (let i = 0; i < pos.count; i++) {
        const h = pos.getY(i) / hMax;
        pos.setX(i, pos.getX(i) * (1 - h * 0.9));
        pos.setZ(i, pos.getZ(i) + h * h * lean);
        // Tilt normals skyward so blades catch hemisphere skylight smoothly from all angles
        norm.setXYZ(i, (pos.getX(i) > 0 ? 0.25 : -0.25), 0.82, 0.51);
      }
      g.rotateY(rotY);
      return g;
    };

    const b1 = makeBlade(0, 0.085, 1.0);
    const b2 = makeBlade(1.15, 0.1, 0.84);
    const merged = new THREE.BufferGeometry();
    const attrs = ["position", "normal", "uv"] as const;
    for (const a of attrs) {
      const a1 = b1.attributes[a] as THREE.BufferAttribute;
      const a2 = b2.attributes[a] as THREE.BufferAttribute;
      const arr = new Float32Array(a1.array.length + a2.array.length);
      arr.set(a1.array, 0);
      arr.set(a2.array, a1.array.length);
      merged.setAttribute(a, new THREE.BufferAttribute(arr, a1.itemSize));
    }
    const i1 = b1.index!.array;
    const i2 = b2.index!.array;
    const vOffset = b1.attributes.position.count;
    const idx = new Uint16Array(i1.length + i2.length);
    idx.set(i1, 0);
    for (let k = 0; k < i2.length; k++) idx[i1.length + k] = i2[k] + vOffset;
    merged.setIndex(new THREE.BufferAttribute(idx, 1));
    return merged;
  }, []);

  const material = useMemo(
    () =>
      new CustomShaderMaterial({
        baseMaterial: THREE.MeshStandardMaterial,
        side: THREE.DoubleSide,
        roughness: 0.74,
        metalness: 0.02,
        uniforms,
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uWind;
          varying float vBladeH;
          varying float vGust;
          varying vec3 vGrassCol;

          void main() {
            float h = clamp(position.y / 0.38, 0.0, 1.0);
            vBladeH = h;
            vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);

            // Natural clumping: lush dark emerald patches + warm sun-cured Deccan stalks
            float rnd = fract(sin(dot(ip.xz, vec2(12.9898, 78.233))) * 43758.5453);
            float patchNoise = sin(ip.x * 0.13 + 0.5) * cos(ip.z * 0.11 - 0.3) * 0.5 + 0.5;
            vec3 deepLush = vec3(0.17, 0.30, 0.10);
            vec3 midMeadow = vec3(0.28, 0.43, 0.16);
            vec3 dryGold = vec3(0.47, 0.45, 0.21);
            vec3 baseTone = mix(deepLush, midMeadow, rnd);
            vGrassCol = mix(baseTone, dryGold, smoothstep(0.58, 0.92, patchNoise * 0.75 + rnd * 0.35));

            float swell = sin(uTime * 1.45 + ip.x * 0.26 + ip.z * 0.19) * 0.6
                        + sin(uTime * 2.9 + ip.z * 0.75 - ip.x * 0.22) * 0.24;
            float gust = swell * uWind;
            vGust = gust;
            csm_Position.x += gust * h * h * 0.22;
            csm_Position.z += gust * h * h * 0.11;
            csm_Position.y -= abs(gust) * h * h * 0.035;
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vBladeH;
          varying float vGust;
          varying vec3 vGrassCol;

          void main() {
            float ao = mix(0.45, 1.18, smoothstep(0.0, 0.92, vBladeH));
            vec3 tipSheen = vec3(0.08, 0.09, 0.02) * smoothstep(0.5, 1.0, vBladeH) * (0.5 + 0.5 * clamp(vGust, -1.0, 1.0));
            csm_DiffuseColor.rgb = vGrassCol * ao + tipSheen;
            csm_Roughness = mix(0.88, 0.58, vBladeH);
          }
        `,
      }),
    [uniforms]
  );

  const fill = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const near = Math.random() < 0.72;
      const x = near ? (Math.random() - 0.5) * 32 : (Math.random() - 0.5) * 86;
      const z = FIELD_MAX_Z - Math.random() * (FIELD_MAX_Z - FIELD_MIN_Z);
      const underTent = Math.abs(x) < 2.9 && z > -2.3 && z < 3.6;
      const onPath = Math.abs(x - pathCenterX(z)) < 1.15 && z < 4 && z > -176;
      const onBuildMat = Math.abs(x + 2.0) < 1.85 && Math.abs(z + 22.2) < 1.85;
      const inPond = Math.hypot((x - 15.5) / 8.6, (z + 82) / 6.3) < 1.06;
      const onPad = Math.hypot(x, z + 172) < 2.6;
      const clumped = 0.65 + (Math.sin(x * 0.18) * Math.cos(z * 0.16) * 0.5 + 0.5) * 0.85;
      const s = clumped * (0.7 + Math.random() * 0.65);
      const yGround = terrainHeight(x, z);
      dummy.position.set(x, underTent || onPath || onBuildMat || inPond || onPad ? -3 : yGround, z);
      dummy.rotation.y = Math.random() * Math.PI * 2;
      dummy.scale.set(0.85 + Math.random() * 0.4, s, 0.85 + Math.random() * 0.4);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.userData.filled = true;
  };

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uWind.value = windRef?.current?.windMultiplier ?? 1;
  });

  return <instancedMesh ref={fill} args={[geometry, material, count]} frustumCulled={false} />;
}

/**
 * Weathered Deccan granite boulders along the field margins and horizon
 * (signature geology of BITS Pilani Hyderabad / Shameerpet).
 */
export function Boulders({ lite }: { lite: boolean }) {
  const rockGeo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, lite ? 1 : 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n =
        1 +
        Math.sin(vx * 3.1 + vy * 2.3) * 0.16 +
        Math.cos(vz * 3.7 - vx * 1.9) * 0.12;
      pos.setXYZ(i, vx * n * 1.25, Math.max(-0.35, vy * n * 0.78), vz * n * 1.1);
    }
    g.computeVertexNormals();
    return g;
  }, [lite]);

  const rockMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: groundBumpTexture(),
        bumpMap: groundBumpTexture(),
        bumpScale: 0.06,
        color: "#b8aa96",
        roughness: 0.88,
        metalness: 0.03,
      }),
    []
  );

  const rocks = useMemo(() => {
    const n = lite ? 18 : 42;
    const arr: { p: [number, number, number]; s: [number, number, number]; r: number }[] = [];
    for (let i = 0; i < n; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const x = side * (22 + ((i * 17) % 30));
      const z = 8 - ((i * 29) % 210);
      if (Math.hypot(x - 15.5, z + 82) < 11) continue;
      const sc = 0.85 + ((i * 13) % 10) * 0.22;
      const y = terrainHeight(x, z) + sc * 0.2;
      arr.push({
        p: [x, y, z],
        s: [sc * 1.2, sc * (0.62 + (i % 3) * 0.16), sc],
        r: (i * 1.7) % (Math.PI * 2),
      });
    }
    return arr;
  }, [lite]);

  const fill = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    rocks.forEach((r, i) => {
      d.position.set(...r.p);
      d.rotation.set(0.08 * (i % 3), r.r, 0.05 * (i % 2));
      d.scale.set(...r.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, col.set(i % 3 === 0 ? "#baa993" : i % 3 === 1 ? "#a39684" : "#c4b49d"));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.userData.filled = true;
  };

  return <instancedMesh ref={fill} args={[rockGeo, rockMat, rocks.length]} castShadow={!lite} receiveShadow={!lite} />;
}

/**
 * Meadow stormwater pond beside the flight corridor, shaded with
 * three-custom-shader-material dual-wave normals & sky reflection.
 */
export function WaterPond({ lite }: { lite: boolean }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const waterMat = useMemo(() => {
    if (lite) {
      return new THREE.MeshStandardMaterial({
        color: "#20495e",
        roughness: 0.14,
        metalness: 0.72,
      });
    }
    return new CustomShaderMaterial({
      baseMaterial: THREE.MeshStandardMaterial,
      color: "#1e4458",
      roughness: 0.08,
      metalness: 0.82,
      uniforms,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vPondUv;
        varying float vWave;

        void main() {
          vPondUv = uv;
          float d = length(uv - 0.5) * 2.0;
          float edge = 1.0 - smoothstep(0.72, 1.0, d);
          float w = sin(position.x * 2.8 + uTime * 1.8) * 0.018
                  + cos(position.y * 3.4 - uTime * 1.35) * 0.015;
          vWave = w * edge;
          csm_Position.z += vWave;
          csm_Normal = normalize(vec3(
            -cos(position.x * 2.8 + uTime * 1.8) * 0.06 * edge,
            sin(position.y * 3.4 - uTime * 1.35) * 0.06 * edge,
            1.0
          ));
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vPondUv;
        varying float vWave;

        void main() {
          float rim = smoothstep(0.64, 0.99, length(vPondUv - 0.5) * 2.0);
          vec3 shallow = vec3(0.22, 0.36, 0.34);
          vec3 deep = vec3(0.08, 0.20, 0.30);
          csm_DiffuseColor.rgb = mix(deep, shallow, rim) + vec3(0.08, 0.11, 0.14) * max(vWave * 12.0, 0.0);
          csm_Roughness = mix(0.06, 0.55, rim);
        }
      `,
    });
  }, [lite, uniforms]);

  useFrame((state) => {
    if (!lite) uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group position={[15.5, 0.025, -82]} scale={[1.35, 1, 1]}>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[5.6, 6.7, 40]} />
        <meshStandardMaterial color="#594d3b" roughness={0.96} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012} material={waterMat} receiveShadow={!lite}>
        <circleGeometry args={[5.75, lite ? 24 : 48]} />
      </mesh>
    </group>
  );
}

/**
 * Realistic deciduous trees (neem/banyan style):
 * textured branching trunks + alpha-tested botanical leaf-sprig cards with
 * outward spherical crown normals (replacing cartoon spheres!).
 */
export function Trees({ count }: { count: number }) {
  const leafCardGeo = useMemo(() => {
    // Three crossed botanical planes per crown cluster with spherical normals
    const planes: THREE.PlaneGeometry[] = [];
    const angles = [
      [0, 0],
      [Math.PI / 3, 0.28],
      [(2 * Math.PI) / 3, -0.28],
    ];
    for (const [ry, rx] of angles) {
      const p = new THREE.PlaneGeometry(2.3, 2.3, 2, 2);
      p.rotateX(rx);
      p.rotateY(ry);
      const pos = p.attributes.position;
      const norm = p.attributes.normal;
      for (let i = 0; i < pos.count; i++) {
        const v = new THREE.Vector3(pos.getX(i), pos.getY(i) + 0.35, pos.getZ(i)).normalize();
        norm.setXYZ(i, v.x, v.y, v.z);
      }
      planes.push(p);
    }
    const merged = new THREE.BufferGeometry();
    for (const attr of ["position", "normal", "uv"] as const) {
      const len = planes.reduce((s, g) => s + g.attributes[attr].array.length, 0);
      const arr = new Float32Array(len);
      let off = 0;
      for (const g of planes) {
        arr.set(g.attributes[attr].array, off);
        off += g.attributes[attr].array.length;
      }
      merged.setAttribute(attr, new THREE.BufferAttribute(arr, planes[0].attributes[attr].itemSize));
    }
    const idxLen = planes.reduce((s, g) => s + g.index!.array.length, 0);
    const idx = new Uint16Array(idxLen);
    let iOff = 0;
    let vOff = 0;
    for (const g of planes) {
      const ia = g.index!.array;
      for (let k = 0; k < ia.length; k++) idx[iOff + k] = ia[k] + vOff;
      iOff += ia.length;
      vOff += g.attributes.position.count;
    }
    merged.setIndex(new THREE.BufferAttribute(idx, 1));
    return merged;
  }, []);

  const leafUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const leafMat = useMemo(() => {
    const tex = foliageClusterTexture();
    return new CustomShaderMaterial({
      baseMaterial: THREE.MeshStandardMaterial,
      map: tex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.84,
      metalness: 0.0,
      uniforms: leafUniforms,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying float vCrownY;
        varying float vTintSeed;
        void main() {
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          vCrownY = clamp((position.y + 1.15) / 2.3, 0.0, 1.0);
          vTintSeed = fract(sin(dot(ip.xz, vec2(19.19, 47.73))) * 19341.7);
          float rustle = sin(uTime * 1.9 + ip.x * 0.5 + position.y * 2.1) * 0.055;
          csm_Position.x += rustle * vCrownY;
          csm_Position.z += rustle * 0.6 * vCrownY;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vCrownY;
        varying float vTintSeed;
        void main() {
          vec3 coolDeep = vec3(0.68, 0.78, 0.62);
          vec3 warmSun = vec3(1.08, 1.04, 0.82);
          vec3 treeVar = mix(vec3(0.88, 0.96, 0.80), vec3(1.06, 0.98, 0.84), vTintSeed);
          csm_DiffuseColor.rgb *= mix(coolDeep, warmSun, vCrownY) * treeVar;
        }
      `,
    });
  }, [leafUniforms]);

  const barkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: barkTexture(),
        roughness: 0.95,
        metalness: 0.0,
      }),
    []
  );

  const shadowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: contactShadowTexture(),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    []
  );

  const { trunks, boughs, crowns } = useMemo(() => {
    const rng = (seed: number) => {
      const x = Math.sin(seed * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };
    const t: { p: THREE.Vector3; s: number; leanX: number; leanZ: number }[] = [];
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * (19 + rng(i + 1) * 42);
      const z = FIELD_MAX_Z - rng(i + 101) * (FIELD_MAX_Z - FIELD_MIN_Z - 24);
      t.push({
        p: new THREE.Vector3(x, terrainHeight(x, z), z),
        s: 1.35 + rng(i + 201) * 1.55,
        leanX: (rng(i + 301) - 0.5) * 0.14,
        leanZ: (rng(i + 401) - 0.5) * 0.14,
      });
    }
    // Distant horizon treeline
    for (let i = 0; i < 38; i++) {
      const x = -64 + i * 3.4 + rng(i + 501) * 2;
      const z = -205 - rng(i + 601) * 18;
      t.push({
        p: new THREE.Vector3(x, terrainHeight(x, z), z),
        s: 1.9 + rng(i + 701) * 1.6,
        leanX: 0,
        leanZ: 0,
      });
    }

    const bg: { p: THREE.Vector3; rot: [number, number, number]; s: number }[] = [];
    const cr: { p: THREE.Vector3; s: number; rotY: number }[] = [];

    t.forEach((tree, k) => {
      const nSub = 5 + (k % 3);
      for (let j = 0; j < 3; j++) {
        const ang = (j / 3) * Math.PI * 2 + k * 0.7;
        bg.push({
          p: new THREE.Vector3(
            tree.p.x + Math.cos(ang) * 0.34 * tree.s,
            tree.p.y + tree.s * 1.65,
            tree.p.z + Math.sin(ang) * 0.34 * tree.s
          ),
          rot: [Math.sin(ang) * 0.58, ang, -Math.cos(ang) * 0.58],
          s: tree.s,
        });
      }
      for (let j = 0; j < nSub; j++) {
        const a = (j / nSub) * Math.PI * 2 + k * 1.1;
        const rad = j === 0 ? 0 : 0.78 + rng(k * 13 + j) * 0.25;
        cr.push({
          p: new THREE.Vector3(
            tree.p.x + Math.cos(a) * rad * tree.s,
            tree.p.y + tree.s * (2.35 + (j === 0 ? 0.55 : rng(k * 7 + j) * 0.42)),
            tree.p.z + Math.sin(a) * rad * tree.s
          ),
          s: tree.s * (j === 0 ? 1.18 : 0.85 + rng(k * 19 + j) * 0.3),
          rotY: a + j * 0.8,
        });
      }
    });
    return { trunks: t, boughs: bg, crowns: cr };
  }, [count]);

  const fillCrowns = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const d = new THREE.Object3D();
    crowns.forEach((c, i) => {
      d.position.copy(c.p);
      d.rotation.set(0, c.rotY, 0);
      d.scale.setScalar(c.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.userData.filled = true;
  };

  const fillTrunks = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const d = new THREE.Object3D();
    trunks.forEach((t, i) => {
      d.position.set(t.p.x, t.p.y + t.s * 0.85, t.p.z);
      d.rotation.set(t.leanX, (i * 1.3) % Math.PI, t.leanZ);
      d.scale.set(t.s, t.s * 1.45, t.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.userData.filled = true;
  };

  const fillBoughs = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const d = new THREE.Object3D();
    boughs.forEach((b, i) => {
      d.position.copy(b.p);
      d.rotation.set(...b.rot);
      d.scale.setScalar(b.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.userData.filled = true;
  };

  const fillShadows = (m: THREE.InstancedMesh | null) => {
    if (!m || m.userData.filled) return;
    const d = new THREE.Object3D();
    trunks.forEach((t, i) => {
      d.position.set(t.p.x, t.p.y + 0.02, t.p.z);
      d.rotation.set(-Math.PI / 2, 0, 0);
      d.scale.setScalar(t.s * 2.6);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.userData.filled = true;
  };

  useFrame((state) => {
    leafUniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <>
      <instancedMesh ref={fillCrowns} args={[leafCardGeo, leafMat, crowns.length]} castShadow />
      <instancedMesh ref={fillTrunks} args={[undefined, barkMat, trunks.length]} castShadow>
        <cylinderGeometry args={[0.09, 0.2, 1.25, 9]} />
      </instancedMesh>
      <instancedMesh ref={fillBoughs} args={[undefined, barkMat, boughs.length]}>
        <cylinderGeometry args={[0.04, 0.085, 1.05, 6]} />
      </instancedMesh>
      <instancedMesh ref={fillShadows} args={[undefined, shadowMat, trunks.length]}>
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
    </>
  );
}

/** Sunlit field dust & pollen motes drifting in the breeze. */
export function AtmosphericDust({ count = 180 }: { count?: number }) {
  const ptsRef = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = 0.4 + Math.random() * 5.5;
      pos[i * 3 + 2] = 6 - Math.random() * 190;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);

  useFrame((state) => {
    if (!ptsRef.current) return;
    ptsRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.6;
    ptsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.15;
  });

  return (
    <points ref={ptsRef} geometry={geo}>
      <pointsMaterial
        color="#fff0cf"
        size={0.055}
        transparent
        opacity={0.48}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/** Billboard cumulus clouds drifting overhead; tinted by the time of day. */
export function Clouds({ tint }: { tint: React.RefObject<THREE.Color> }) {
  const tex = useMemo(() => cloudTexture(), []);
  const mat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        fog: false,
      }),
    [tex]
  );
  const sprites = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        x: ((i * 37) % 320) - 160,
        y: 68 + ((i * 19) % 42),
        z: -35 - ((i * 43) % 310),
        s: 44 + ((i * 23) % 44),
        v: 0.35 + ((i * 11) % 10) * 0.05,
      })),
    []
  );
  const refs = useRef<THREE.Sprite[]>([]);
  useFrame((_, dt) => {
    if (tint.current) mat.color.copy(tint.current);
    refs.current.forEach((s, i) => {
      if (!s) return;
      s.position.x += dt * sprites[i].v;
      if (s.position.x > 165) s.position.x = -165;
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
          scale={[c.s, c.s * 0.46, 1]}
        />
      ))}
    </>
  );
}

/* --------------------------------------------------------------- set pieces */

/**
 * Realistic EZ-Up technical ripstop canopy tent + lived-in field workbench
 * (QGroundControl laptop, ELRS radio transmitter, soldering station, LiPo charger, Pelican case).
 */
export function Workshop({ position }: { position: [number, number, number] }) {
  const mats = useMemo(() => {
    const bannerTex = tentBannerTexture();
    const screenTex = gcsScreenTexture();
    const shadowTex = contactShadowTexture();
    return {
      canopy: new THREE.MeshPhysicalMaterial({
        color: "#171f32",
        roughness: 0.82,
        metalness: 0.05,
        sheen: 0.65,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color("#8d9ec2"),
        side: THREE.DoubleSide,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: "#f25ad6",
        roughness: 0.55,
        metalness: 0.15,
      }),
      banner: new THREE.MeshStandardMaterial({
        map: bannerTex,
        roughness: 0.78,
        side: THREE.DoubleSide,
      }),
      alu: new THREE.MeshStandardMaterial({
        color: "#cfd5e0",
        metalness: 0.85,
        roughness: 0.26,
      }),
      darkSteel: new THREE.MeshStandardMaterial({
        color: "#252b38",
        metalness: 0.7,
        roughness: 0.42,
      }),
      plywood: new THREE.MeshStandardMaterial({
        color: "#8f6843",
        bumpMap: groundBumpTexture(),
        bumpScale: 0.008,
        roughness: 0.74,
        metalness: 0.04,
      }),
      cuttingMat: new THREE.MeshStandardMaterial({
        color: "#1b4d3e",
        roughness: 0.82,
      }),
      laptopBody: new THREE.MeshStandardMaterial({
        color: "#aeb5c2",
        metalness: 0.88,
        roughness: 0.22,
      }),
      screen: new THREE.MeshBasicMaterial({
        map: screenTex,
        toneMapped: false,
      }),
      pelican: new THREE.MeshStandardMaterial({
        color: "#1e222b",
        roughness: 0.55,
        metalness: 0.2,
      }),
      shadow: new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    };
  }, []);

  return (
    <group position={position}>
      {/* Ground ambient occlusion shadow under tent & workbench */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]} material={mats.shadow}>
        <planeGeometry args={[6.4, 4.8]} />
      </mesh>

      {/* 4 telescoping aluminum tent legs + footplates + guy-ropes */}
      {[
        [-2.25, -1.65],
        [2.25, -1.65],
        [-2.25, 1.65],
        [2.25, 1.65],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position-y={1.32} material={mats.alu} castShadow>
            <boxGeometry args={[0.055, 2.64, 0.055]} />
          </mesh>
          <mesh position-y={0.015} material={mats.darkSteel}>
            <boxGeometry args={[0.18, 0.03, 0.18]} />
          </mesh>
          {/* Guy-line stake */}
          <mesh position={[Math.sign(x) * 0.65, 0.06, Math.sign(z) * 0.55]} rotation-z={Math.sign(x) * 0.35} material={mats.trim}>
            <cylinderGeometry args={[0.012, 0.008, 0.18, 6]} />
          </mesh>
        </group>
      ))}

      {/* Perimeter aluminum truss bars under eaves */}
      {[
        [0, 2.52, -1.65, 4.5, 0.06, 0.04],
        [0, 2.52, 1.65, 4.5, 0.06, 0.04],
        [-2.25, 2.52, 0, 0.04, 0.06, 3.3],
        [2.25, 2.52, 0, 0.04, 0.06, 3.3],
      ].map(([x, y, z, w, h, d], i) => (
        <mesh key={i} position={[x, y, z]} material={mats.alu}>
          <boxGeometry args={[w, h, d]} />
        </mesh>
      ))}

      {/* Ripstop peaked canopy + magenta corner seam strips */}
      <mesh position-y={3.02} rotation-y={Math.PI / 4} scale={[1, 1, 0.74]} material={mats.canopy} castShadow>
        <coneGeometry args={[3.28, 0.88, 4, 1]} />
      </mesh>
      <mesh position-y={3.47} material={mats.trim}>
        <cylinderGeometry args={[0.06, 0.09, 0.08, 12]} />
      </mesh>

      {/* Printed front & rear valances */}
      {[-1.66, 1.66].map((z, i) => (
        <mesh key={i} position={[0, 2.51, z]} rotation-y={i === 0 ? Math.PI : 0} material={mats.banner}>
          <planeGeometry args={[4.52, 0.3]} />
        </mesh>
      ))}
      {[-2.26, 2.26].map((x, i) => (
        <mesh key={i} position={[x, 2.51, 0]} rotation-y={i === 0 ? -Math.PI / 2 : Math.PI / 2} material={mats.canopy}>
          <planeGeometry args={[3.32, 0.28]} />
        </mesh>
      ))}

      {/* Heavy-duty field workbench + green self-healing cutting mat */}
      <mesh position={[0, 0.88, 0]} material={mats.plywood} castShadow receiveShadow>
        <boxGeometry args={[2.65, 0.055, 1.12]} />
      </mesh>
      <mesh position={[0, 0.91, 0.02]} material={mats.cuttingMat} receiveShadow>
        <boxGeometry args={[1.05, 0.008, 0.68]} />
      </mesh>

      {/* Steel folding table legs + cross-braces */}
      {[
        [-1.18, -0.46],
        [1.18, -0.46],
        [-1.18, 0.46],
        [1.18, 0.46],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.43, z]} material={mats.darkSteel} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.86, 10]} />
        </mesh>
      ))}
      {[-1.18, 1.18].map((x, i) => (
        <mesh key={i} position={[x, 0.32, 0]} material={mats.darkSteel}>
          <boxGeometry args={[0.025, 0.025, 0.9]} />
        </mesh>
      ))}

      {/* Rugged Pelican flight case + spare wheel chocks under the bench */}
      <group position={[-0.55, 0.16, 0.08]} rotation-y={0.18}>
        <mesh material={mats.pelican} castShadow>
          <boxGeometry args={[0.68, 0.32, 0.48]} />
        </mesh>
        {[-0.2, 0.2].map((lx, k) => (
          <mesh key={k} position={[lx, 0.04, 0.245]} material={mats.trim}>
            <boxGeometry args={[0.06, 0.08, 0.02]} />
          </mesh>
        ))}
      </group>

      {/* Ground-Station Laptop with QGroundControl / PX4 screen facing the operator */}
      <group position={[0.88, 0.915, -0.18]} rotation-y={2.62} scale={0.9}>
        <mesh material={mats.laptopBody} castShadow>
          <boxGeometry args={[0.48, 0.018, 0.33]} />
        </mesh>
        <mesh position={[0, 0.011, 0.02]} material={mats.darkSteel}>
          <boxGeometry args={[0.42, 0.004, 0.18]} />
        </mesh>
        <mesh position={[0, 0.165, -0.165]} rotation-x={0.28} material={mats.laptopBody} castShadow>
          <boxGeometry args={[0.48, 0.32, 0.012]} />
        </mesh>
        <mesh position={[0, 0.165, -0.158]} rotation-x={0.28} material={mats.screen}>
          <planeGeometry args={[0.44, 0.28]} />
        </mesh>
      </group>

      {/* ELRS 2.4GHz Radio Transmitter with dual CNC gimbals */}
      <group position={[0.58, 0.935, 0.24]} rotation-y={-0.25}>
        <mesh material={mats.pelican} castShadow>
          <boxGeometry args={[0.22, 0.055, 0.2]} />
        </mesh>
        {[-0.055, 0.055].map((gx, k) => (
          <group key={k} position={[gx, 0.032, 0.01]}>
            <mesh material={mats.alu}>
              <cylinderGeometry args={[0.032, 0.032, 0.01, 16]} />
            </mesh>
            <mesh position-y={0.022} material={mats.trim}>
              <cylinderGeometry args={[0.004, 0.004, 0.04, 8]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.02, -0.13]} rotation-z={Math.PI / 2} material={mats.darkSteel}>
          <cylinderGeometry args={[0.006, 0.006, 0.16, 8]} />
        </mesh>
      </group>

      {/* Red toolbox, digital soldering station & yellow XT60 LiPo charger */}
      <mesh position={[-1.02, 1.0, -0.28]} castShadow>
        <boxGeometry args={[0.42, 0.2, 0.24]} />
        <meshStandardMaterial color="#b82828" roughness={0.38} metalness={0.45} />
      </mesh>
      <mesh position={[-0.64, 0.955, 0.22]} castShadow>
        <boxGeometry args={[0.16, 0.09, 0.14]} />
        <meshStandardMaterial color="#e0a81b" roughness={0.42} metalness={0.25} />
      </mesh>
      <mesh position={[-0.62, 0.96, -0.34]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.095, 0.095, 0.065, 24]} />
        <meshStandardMaterial color="#2b9fd9" roughness={0.5} />
      </mesh>

      {/* Two folding camp chairs with tubular steel frames */}
      {[-0.74, 0.74].map((x, i) => (
        <group key={i} position={[x, 0, -1.18]} rotation-y={Math.PI + (i === 0 ? 0.12 : -0.1)}>
          <mesh position-y={0.44} castShadow>
            <boxGeometry args={[0.46, 0.035, 0.44]} />
            <meshStandardMaterial color="#1f2738" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.72, 0.2]} rotation-x={-0.1} castShadow>
            <boxGeometry args={[0.46, 0.48, 0.035]} />
            <meshStandardMaterial color="#1f2738" roughness={0.85} />
          </mesh>
          {[
            [-0.21, -0.19],
            [0.21, -0.19],
            [-0.21, 0.19],
            [0.21, 0.19],
          ].map(([lx, lz], k) => (
            <mesh key={k} position={[lx, 0.22, lz]} material={mats.alu}>
              <cylinderGeometry args={[0.012, 0.012, 0.44, 8]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function LandingPad({ position }: { position: [number, number, number] }) {
  const shadowTex = useMemo(() => contactShadowTexture(), []);
  return (
    <group position={position}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} receiveShadow>
        <planeGeometry args={[5.8, 5.8]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.022} receiveShadow>
        <circleGeometry args={[2.25, 48]} />
        <meshStandardMaterial color="#1d222c" roughness={0.85} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.028}>
        <ringGeometry args={[1.82, 1.98, 48]} />
        <meshStandardMaterial color="#f25ad6" emissive="#f25ad6" emissiveIntensity={0.45} roughness={0.4} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.029}>
        <ringGeometry args={[2.08, 2.16, 48]} />
        <meshStandardMaterial color="#eef2fa" roughness={0.5} />
      </mesh>
      {/* Helipad H */}
      {[
        [-0.45, 0, 0.14, 1.2],
        [0.45, 0, 0.14, 1.2],
        [0, 0, 0.9, 0.14],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.034, z]}>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial color="#eef2fa" roughness={0.5} />
        </mesh>
      ))}
      {/* Perimeter LED approach beacons */}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * Math.PI * 2;
        return (
          <mesh key={k} position={[Math.cos(a) * 2.35, 0.06, Math.sin(a) * 2.35]}>
            <cylinderGeometry args={[0.045, 0.055, 0.08, 10]} />
            <meshBasicMaterial color={k % 2 === 0 ? "#4ee6a6" : "#f25ad6"} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------ photo boards */

export type Photo = {
  label: string;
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
    <mesh position-z={0.032}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} roughness={0.42} metalness={0.06} />
    </mesh>
  );
}

function RealPrint({ src, w, h }: { src: string; w: number; h: number }) {
  const tex = useTexture(src);
  tex.colorSpace = THREE.SRGBColorSpace;
  const img = tex.image as { width: number; height: number };
  const ia = img.width / img.height;
  const fa = w / h;
  tex.repeat.set(ia > fa ? fa / ia : 1, ia > fa ? 1 : ia / fa);
  tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2);
  return (
    <mesh position-z={0.032}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} roughness={0.38} metalness={0.05} />
    </mesh>
  );
}

/** Brushed aluminum field display easel with rear support leg & ground contact shadow. */
export function PhotoBoard({ label, src, position, rotationY = 0, hue = 30, width = 3 }: Photo) {
  const w = width;
  const h = (width * 2) / 3;
  const lift = 1.1;
  const shadowTex = useMemo(() => contactShadowTexture(), []);
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
        <planeGeometry args={[w * 1.25, 1.4]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {[-w / 2 + 0.25, w / 2 - 0.25].map((x, i) => (
        <mesh key={i} position={[x, (lift + h) / 2, -0.05]} castShadow>
          <boxGeometry args={[0.05, lift + h, 0.05]} />
          <meshStandardMaterial color="#2a303d" metalness={0.75} roughness={0.32} />
        </mesh>
      ))}
      {/* Rear A-frame easel strut */}
      <mesh position={[0, (lift + h * 0.5) / 2, -0.45]} rotation-x={0.28}>
        <boxGeometry args={[0.045, lift + h * 0.65, 0.045]} />
        <meshStandardMaterial color="#2a303d" metalness={0.75} roughness={0.32} />
      </mesh>
      <group position-y={lift + h / 2}>
        <mesh castShadow>
          <boxGeometry args={[w + 0.14, h + 0.14, 0.05]} />
          <meshStandardMaterial color="#1b2232" metalness={0.45} roughness={0.45} />
        </mesh>
        <Suspense fallback={null}>
          <Print src={src} label={label} hue={hue} w={w} h={h} />
        </Suspense>
      </group>
    </group>
  );
}

/**
 * Stadium floodlight towers with angled LED heads and additive volumetric light cones
 * that illuminate the race course and landing pad at dusk/night.
 */
export function Floodlights({ spots, night }: { spots: [number, number][]; night: (p: number) => number }) {
  const scroll = useScroll();
  const lights = useRef<THREE.PointLight[]>([]);
  const cones = useRef<THREE.Mesh[]>([]);
  const lamp = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe5b0", toneMapped: false }), []);
  const beamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: lightBeamTexture(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(() => {
    const n = night(scroll.offset);
    lights.current.forEach((l) => l && (l.intensity = n * 68));
    lamp.color.set("#ffe5b0").multiplyScalar(0.5 + n * 2.8);
    beamMat.opacity = n * 0.42;
    cones.current.forEach((c) => c && (c.visible = n > 0.03));
  });

  return (
    <>
      {spots.map(([x, z], i) => {
        const aimInward = x > 0 ? 0.36 : -0.36;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position-y={2.7} castShadow>
              <cylinderGeometry args={[0.055, 0.095, 5.4, 8]} />
              <meshStandardMaterial color="#2f3644" metalness={0.78} roughness={0.34} />
            </mesh>
            {/* Crossbar + dual LED floodlight head */}
            <group position-y={5.45} rotation-z={aimInward}>
              <mesh>
                <boxGeometry args={[0.24, 0.42, 0.95]} />
                <meshStandardMaterial color="#1d222c" metalness={0.7} roughness={0.38} />
              </mesh>
              <mesh position={[x > 0 ? -0.13 : 0.13, -0.04, 0]} material={lamp}>
                <boxGeometry args={[0.04, 0.34, 0.86]} />
              </mesh>
              {/* Volumetric stadium light cone */}
              <mesh
                ref={(m) => {
                  if (m) cones.current[i] = m;
                }}
                position={[x > 0 ? -2.2 : 2.2, -2.5, 0]}
                rotation-z={x > 0 ? -0.68 : 0.68}
                material={beamMat}
                visible={false}
              >
                <coneGeometry args={[2.8, 6.2, 20, 1, true]} />
              </mesh>
            </group>
            <pointLight
              ref={(l) => {
                if (l) lights.current[i] = l;
              }}
              position={[x > 0 ? -1.2 : 1.2, 4.9, 0]}
              color="#ffdfa8"
              intensity={0}
              distance={28}
              decay={1.45}
            />
          </group>
        );
      })}
    </>
  );
}
