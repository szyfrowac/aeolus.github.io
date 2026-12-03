"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html, Trail, useScroll } from "@react-three/drei";
import { Drone, type PART_ANCHORS } from "./drone";
import { contactShadowTexture, wordPoints } from "./textures";

const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

export const FIELD_CENTER = new THREE.Vector3(0, 0, -62);
export const SWARM_CENTER = new THREE.Vector3(0, 13, -124);
export const RACE_CENTER = new THREE.Vector3(0, 0, -150);

/* ------------------------------------------------------------- build labels */

const LABELS: { key: keyof typeof PART_ANCHORS; text: string; sub: string; dx: number; at: [number, number, number] }[] = [
  { key: "battery", text: "6S 1300mAh LiPo", sub: "120C · XT60", dx: 1, at: [0.15, 0.85, 0] },
  { key: "fc", text: "STM32 Flight Stack", sub: "PX4 / ELRS 2.4GHz", dx: 1, at: [1.05, 0.25, 0.2] },
  { key: "camera", text: "Low-Latency FPV Cam", sub: "TPU Vibration Mount", dx: -1, at: [-0.35, 0.2, -0.75] },
  { key: "frame", text: "3K Carbon Airframe", sub: "5-inch True-X", dx: 1, at: [0.9, -0.15, 1.0] },
  { key: "motor", text: "2207 Brushless Motor", sub: "M3 Stator Mount", dx: -1, at: [-1.05, 0.25, 0.75] },
];

/** Aerospace telemetry callouts attached to the exploded hero quad during the Build section. */
export function BuildLabels({ visible }: { visible: (p: number) => number }) {
  const scroll = useScroll();
  const wrap = useRef<HTMLDivElement[]>([]);
  useFrame(() => {
    const o = visible(scroll.offset);
    wrap.current.forEach((el) => {
      if (!el) return;
      el.style.opacity = String(o);
      el.style.transform = `translateY(${(1 - o) * 8}px)`;
    });
  });
  return (
    <>
      {LABELS.map((l, i) => (
        <Html key={l.key} position={l.at} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div
            ref={(el) => {
              if (el) wrap.current[i] = el;
            }}
            className="flex items-center gap-2 whitespace-nowrap"
            style={{
              opacity: 0,
              transition: "opacity .2s",
              flexDirection: l.dx > 0 ? "row" : "row-reverse",
              translate: l.dx > 0 ? "0 -50%" : "-100% -50%",
            }}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#4ee6a6] shadow-[0_0_0_3px_rgba(78,230,166,0.35)]" />
            <span className="h-px w-8 bg-white/75" />
            <div className="rounded-lg border border-white/20 bg-slate-950/85 px-3 py-1.5 text-left shadow-xl backdrop-blur-md">
              <span className="block text-xs font-semibold text-white">{l.text}</span>
              <span className="block font-mono text-[10px] text-[#94a0b8]">{l.sub}</span>
            </div>
          </div>
        </Html>
      ))}
    </>
  );
}

/* ------------------------------------------------------------ survey + map */

const MAP_SIZE = 24;
const LANES = 7;

/** NDVI-style crop health colour for a point on the field. */
function health(u: number, v: number) {
  const n = Math.sin(u * 9.1) * Math.cos(v * 7.3) * 0.5 + Math.sin((u + v) * 4.2) * 0.35 + Math.cos(u * 21) * 0.08;
  const t = THREE.MathUtils.clamp(0.55 + n * 0.6, 0, 1);
  const c = new THREE.Color();
  if (t < 0.5) c.lerpColors(new THREE.Color("#d7442b"), new THREE.Color("#f2c94c"), t / 0.5);
  else c.lerpColors(new THREE.Color("#f2c94c"), new THREE.Color("#2bb673"), (t - 0.5) / 0.5);
  return c;
}

/** A survey drone flying a lawnmower pattern, painting a live crop-health map onto the grass. */
export function Survey() {
  const drone = useRef<THREE.Group>(null);
  const cone = useRef<THREE.Mesh>(null);
  const progress = useRef(0);

  const { ctx, tex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { ctx: g, tex: t };
  }, []);

  const coneMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#59d0ff",
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame((_, dt) => {
    progress.current += dt * 0.022;
    if (progress.current >= 1) {
      progress.current = 0;
      ctx.clearRect(0, 0, 256, 256);
    }
    const lanePos = progress.current * LANES;
    const lane = Math.floor(lanePos);
    const f = lanePos - lane;
    const u = lane % 2 ? 1 - f : f;
    const v = (lane + 0.5) / LANES;
    const x = FIELD_CENTER.x + (u - 0.5) * MAP_SIZE;
    const z = FIELD_CENTER.z + (v - 0.5) * MAP_SIZE;
    if (drone.current) {
      drone.current.position.set(x, 4.2, z);
      drone.current.rotation.y = lane % 2 ? Math.PI / 2 : -Math.PI / 2;
      drone.current.rotation.z = Math.sin(f * Math.PI) * 0.06;
    }
    if (cone.current) cone.current.position.set(x, 2.1, z);

    const px = u * 256;
    const py = v * 256;
    const swath = 256 / LANES;
    for (let k = -3; k <= 3; k++) {
      const yy = py + (k * swath) / 7;
      ctx.fillStyle = `#${health(u, yy / 256).getHexString()}`;
      ctx.globalAlpha = 0.82;
      ctx.fillRect(px - 4, yy - swath / 14 - 0.5, 8, swath / 7 + 1.5);
    }
    tex.needsUpdate = true;
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[FIELD_CENTER.x, 0.045, FIELD_CENTER.z]}>
        <planeGeometry args={[MAP_SIZE, MAP_SIZE]} />
        <meshBasicMaterial map={tex} transparent opacity={0.82} depthWrite={false} />
      </mesh>
      {/* Survey perimeter pylons with high-vis reflective bands */}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz], i) => (
        <group key={i} position={[FIELD_CENTER.x + (sx * MAP_SIZE) / 2, 0, FIELD_CENTER.z + (sz * MAP_SIZE) / 2]}>
          <mesh position-y={0.55} castShadow>
            <coneGeometry args={[0.24, 1.1, 16]} />
            <meshStandardMaterial color="#e86a17" roughness={0.52} />
          </mesh>
          <mesh position-y={0.62}>
            <cylinderGeometry args={[0.11, 0.15, 0.18, 16]} />
            <meshStandardMaterial color="#f4f6fa" roughness={0.35} />
          </mesh>
        </group>
      ))}
      <group ref={drone}>
        <Drone scale={0.9} accent="#ff8a1f" spin={1} />
      </group>
      <mesh ref={cone} material={coneMat}>
        <coneGeometry args={[1.8, 4.2, 28, 1, true]} />
      </mesh>
    </>
  );
}

/* ----------------------------------------------------------------- swarm */

/** Drones that rise from the field and form the word AEOLUS against the sunset. */
export function SwarmWord({ lite }: { lite: boolean }) {
  const scroll = useScroll();
  const bodies = useRef<THREE.InstancedMesh>(null);
  const leds = useRef<THREE.InstancedMesh>(null);

  const { targets, starts, n } = useMemo(() => {
    const pts = wordPoints("AEOLUS", lite ? 10 : 7);
    const t = pts.map(([x, y]) => new THREE.Vector3(SWARM_CENTER.x + x * 1.6, SWARM_CENTER.y + y * 1.6, SWARM_CENTER.z));
    const s = t.map(
      (_, i) =>
        new THREE.Vector3(
          SWARM_CENTER.x + (((i * 29) % 100) / 100 - 0.5) * 50,
          0.3 + ((i * 17) % 15) * 0.1,
          SWARM_CENTER.z + 8 + ((i * 31) % 20)
        )
    );
    return { targets: t, starts: s, n: t.length };
  }, [lite]);

  const ledMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), []);

  const colorsSet = useRef(false);
  const d = useMemo(() => new THREE.Object3D(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const p = scroll.offset;
    const t = state.clock.elapsedTime;
    if (!bodies.current || !leds.current) return;
    if (!colorsSet.current) {
      const c = new THREE.Color();
      for (let i = 0; i < n; i++) {
        c.set(i % 5 === 0 ? "#ff5adf" : "#ffd27a").multiplyScalar(i % 5 === 0 ? 3 : 2.6);
        leds.current.setColorAt(i, c);
      }
      if (leds.current.instanceColor) leds.current.instanceColor.needsUpdate = true;
      colorsSet.current = true;
    }
    for (let i = 0; i < n; i++) {
      const stagger = (targets[i].x - SWARM_CENTER.x + 25) / 50;
      const f = smooth(0.41 + stagger * 0.06, 0.52 + stagger * 0.06, p);
      tmp.lerpVectors(starts[i], targets[i], f);
      tmp.y += Math.sin(f * Math.PI) * 4 + Math.sin(t * 2 + i) * 0.05 * f;
      d.position.copy(tmp);
      d.rotation.set(0, 0, 0);
      d.scale.setScalar(smooth(0.36, 0.41, p) * (1 - smooth(0.74, 0.8, p)));
      d.updateMatrix();
      bodies.current.setMatrixAt(i, d.matrix);
      d.position.y -= 0.12;
      d.updateMatrix();
      leds.current.setMatrixAt(i, d.matrix);
    }
    bodies.current.instanceMatrix.needsUpdate = true;
    leds.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={bodies} args={[undefined, undefined, n]} frustumCulled={false} castShadow>
        <boxGeometry args={[0.36, 0.07, 0.36]} />
        <meshStandardMaterial color="#1f2430" metalness={0.65} roughness={0.32} />
      </instancedMesh>
      <instancedMesh ref={leds} args={[undefined, ledMat, n]} frustumCulled={false}>
        <sphereGeometry args={[0.11, 10, 10]} />
      </instancedMesh>
    </>
  );
}

/* ------------------------------------------------------------------- race */

const GATE_COLORS = ["#f25ad6", "#4ee6a6", "#59d0ff", "#ffb000", "#f25ad6"];

/**
 * Night finale: ATMoS DRL padded fabric race gates with recessed LED diffuser tubes,
 * ground neon light pools on the grass, and a high-speed FPV racer leaving a light ribbon.
 */
export function NightRace({ night }: { night: (p: number) => number }) {
  const scroll = useScroll();
  const racer = useRef<THREE.Group>(null);
  const trailGroup = useRef<THREE.Group>(null);
  const glowTex = useMemo(() => contactShadowTexture(), []);

  const collarMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#171b26",
        roughness: 0.78,
        metalness: 0.12,
      }),
    []
  );

  const gateMats = useMemo(
    () =>
      GATE_COLORS.map((c) => {
        const m = new THREE.MeshStandardMaterial({
          color: "#222634",
          emissive: c,
          emissiveIntensity: 0,
          roughness: 0.35,
        });
        m.toneMapped = false;
        return m;
      }),
    []
  );

  const poolMats = useMemo(
    () =>
      GATE_COLORS.map(
        (c) =>
          new THREE.MeshBasicMaterial({
            map: glowTex,
            color: c,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
      ),
    [glowTex]
  );

  const gates = useMemo(
    () =>
      GATE_COLORS.map((_, i) => {
        const a = (i / GATE_COLORS.length) * Math.PI * 2;
        return {
          pos: new THREE.Vector3(RACE_CENTER.x + Math.cos(a) * 9, 1.65, RACE_CENTER.z + Math.sin(a) * 6),
          rot: -a,
        };
      }),
    []
  );

  const loop = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        gates.map((g) => g.pos.clone()),
        true,
        "centripetal"
      ),
    [gates]
  );

  useFrame((state) => {
    const n = night(scroll.offset);
    gateMats.forEach((m) => (m.emissiveIntensity = 0.55 + n * 4.8));
    poolMats.forEach((m) => (m.opacity = n * 0.65));
    if (trailGroup.current) trailGroup.current.visible = scroll.offset > 0.66;
    if (racer.current) {
      const t = (state.clock.elapsedTime * 0.13) % 1;
      const p = loop.getPointAt(t);
      const ahead = loop.getPointAt((t + 0.01) % 1);
      racer.current.position.copy(p);
      racer.current.lookAt(ahead);
      racer.current.rotateY(Math.PI);
      racer.current.rotateX(-0.38);
    }
  });

  return (
    <>
      {gates.map((g, i) => (
        <group key={i} position={g.pos} rotation-y={g.rot + Math.PI / 2}>
          {/* Outer padded DRL fabric gate arch */}
          {[
            [0, 1.32, 3.55, 0.24],
            [-1.68, 0.05, 0.26, 2.75],
            [1.68, 0.05, 0.26, 2.75],
          ].map(([x, y, w, h], k) => (
            <mesh key={`pad-${k}`} position={[x, y, 0]} material={collarMat} castShadow>
              <boxGeometry args={[w, h, 0.26]} />
            </mesh>
          ))}

          {/* Inner continuous neon LED diffuser frame */}
          {[
            [0, 1.16, 3.12, 0.1],
            [0, -1.16, 3.12, 0.1],
            [-1.52, 0, 0.1, 2.38],
            [1.52, 0, 0.1, 2.38],
          ].map(([x, y, w, h], k) => (
            <mesh key={`led-${k}`} position={[x, y, 0]} material={gateMats[i]}>
              <boxGeometry args={[w, h, 0.29]} />
            </mesh>
          ))}

          {/* Steel anchor baseplates & legs */}
          {[-1.68, 1.68].map((x, k) => (
            <group key={`leg-${k}`} position={[x, -1.63, 0]}>
              <mesh position-y={0.16}>
                <cylinderGeometry args={[0.045, 0.045, 0.34, 8]} />
                <meshStandardMaterial color="#2e3442" metalness={0.75} roughness={0.35} />
              </mesh>
              <mesh position-y={0.01}>
                <boxGeometry args={[0.42, 0.03, 0.65]} />
                <meshStandardMaterial color="#1f2430" metalness={0.6} roughness={0.5} />
              </mesh>
            </group>
          ))}

          {/* Neon ground light pool on the grass beneath the gate */}
          <mesh rotation-x={-Math.PI / 2} position={[0, -g.pos.y + 0.025, 0]} material={poolMats[i]}>
            <planeGeometry args={[5.8, 3.8]} />
          </mesh>
        </group>
      ))}

      <group ref={trailGroup} visible={false}>
        <Trail width={1.35} length={6} color={new THREE.Color("#f25ad6").multiplyScalar(3)} attenuation={(w) => w * w}>
          <group ref={racer} position={gates[0].pos}>
            <Drone scale={0.5} spin={1} accent="#f25ad6" />
          </group>
        </Trail>
      </group>
    </>
  );
}
