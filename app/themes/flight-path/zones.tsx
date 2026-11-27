"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html, Trail, useScroll } from "@react-three/drei";
import { Drone, type PART_ANCHORS } from "./drone";
import { wordPoints } from "./textures";

const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

export const FIELD_CENTER = new THREE.Vector3(0, 0, -62);
export const SWARM_CENTER = new THREE.Vector3(0, 13, -124);
export const RACE_CENTER = new THREE.Vector3(0, 0, -150);

/* ------------------------------------------------------------- build labels */

// Label pins sit a little outside the part so the callouts don't pile up.
const LABELS: { key: keyof typeof PART_ANCHORS; text: string; dx: number; at: [number, number, number] }[] = [
  { key: "battery", text: "6S LiPo", dx: 1, at: [0.15, 0.85, 0] },
  { key: "fc", text: "STM32 flight controller", dx: 1, at: [1.05, 0.25, 0.2] },
  { key: "camera", text: "FPV camera", dx: -1, at: [-0.35, 0.2, -0.75] },
  { key: "frame", text: "Carbon-fibre frame", dx: 1, at: [0.9, -0.15, 1.0] },
  { key: "motor", text: "Brushless motor", dx: -1, at: [-1.05, 0.25, 0.75] },
];

/** Little callouts that hang off the hero drone during the Build section. */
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
            style={{ opacity: 0, transition: "opacity .2s", flexDirection: l.dx > 0 ? "row" : "row-reverse", translate: l.dx > 0 ? "0 -50%" : "-100% -50%" }}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-white shadow-[0_0_0_3px_rgba(242,90,214,.55)]" />
            <span className="h-px w-8 bg-white/80" />
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow-lg backdrop-blur">{l.text}</span>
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
      new THREE.MeshBasicMaterial({ color: "#7fe0ff", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
    []
  );

  useFrame((_, dt) => {
    progress.current += dt * 0.022;
    if (progress.current >= 1) {
      progress.current = 0;
      ctx.clearRect(0, 0, 256, 256);
    }
    // lawnmower: sweep a lane in x, step in z, reverse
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

    // paint a swath under the drone
    const px = u * 256;
    const py = v * 256;
    const swath = 256 / LANES;
    for (let k = -3; k <= 3; k++) {
      const yy = py + (k * swath) / 7;
      ctx.fillStyle = `#${health(u, yy / 256).getHexString()}`;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(px - 4, yy - swath / 14 - 0.5, 8, swath / 7 + 1.5);
    }
    tex.needsUpdate = true;
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[FIELD_CENTER.x, 0.06, FIELD_CENTER.z]}>
        <planeGeometry args={[MAP_SIZE, MAP_SIZE]} />
        <meshBasicMaterial map={tex} transparent opacity={0.85} depthWrite={false} />
      </mesh>
      {/* survey boundary markers */}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz], i) => (
        <mesh key={i} position={[FIELD_CENTER.x + (sx * MAP_SIZE) / 2, 0.6, FIELD_CENTER.z + (sz * MAP_SIZE) / 2]} castShadow>
          <coneGeometry args={[0.25, 1.2, 12]} />
          <meshStandardMaterial color="#ff8a1f" roughness={0.6} />
        </mesh>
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
      () => new THREE.Vector3(SWARM_CENTER.x + (Math.random() - 0.5) * 50, 0.3 + Math.random() * 1.5, SWARM_CENTER.z + 8 + Math.random() * 20)
    );
    return { targets: t, starts: s, n: t.length };
  }, [lite]);

  const ledMat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
    return m;
  }, []);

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
      // staggered take-off so the word "draws itself"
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
        <boxGeometry args={[0.36, 0.08, 0.36]} />
        <meshStandardMaterial color="#2a2f3a" metalness={0.5} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={leds} args={[undefined, ledMat, n]} frustumCulled={false}>
        <sphereGeometry args={[0.11, 10, 10]} />
      </instancedMesh>
    </>
  );
}

/* ------------------------------------------------------------------- race */

const GATE_COLORS = ["#ff3ad8", "#3bffa0", "#4d7cff", "#ffb000", "#ff3ad8"];

/** Night finale: LED gates in a loop and a racer leaving a light trail. */
export function NightRace({ night }: { night: (p: number) => number }) {
  const scroll = useScroll();
  const racer = useRef<THREE.Group>(null);
  const trailGroup = useRef<THREE.Group>(null);
  const gateMats = useMemo(
    () =>
      GATE_COLORS.map((c) => {
        const m = new THREE.MeshStandardMaterial({ color: "#20232c", emissive: c, emissiveIntensity: 0, roughness: 0.6 });
        m.toneMapped = false;
        return m;
      }),
    []
  );
  const gates = useMemo(
    () =>
      GATE_COLORS.map((_, i) => {
        const a = (i / GATE_COLORS.length) * Math.PI * 2;
        return { pos: new THREE.Vector3(RACE_CENTER.x + Math.cos(a) * 9, 1.6, RACE_CENTER.z + Math.sin(a) * 6), rot: -a };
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
    gateMats.forEach((m) => (m.emissiveIntensity = 0.4 + n * 5));
    if (trailGroup.current) trailGroup.current.visible = scroll.offset > 0.66;
    if (racer.current) {
      const t = (state.clock.elapsedTime * 0.12) % 1;
      const p = loop.getPointAt(t);
      const ahead = loop.getPointAt((t + 0.01) % 1);
      racer.current.position.copy(p);
      racer.current.lookAt(ahead);
      racer.current.rotateY(Math.PI);
      racer.current.rotateX(-0.35);
    }
  });

  return (
    <>
      {gates.map((g, i) => (
        <group key={i} position={g.pos} rotation-y={g.rot + Math.PI / 2}>
          {[
            [0, 1.2, 3.2, 0.14],
            [0, -1.2, 3.2, 0.14],
            [-1.6, 0, 0.14, 2.4],
            [1.6, 0, 0.14, 2.4],
          ].map(([x, y, w, h], k) => (
            <mesh key={k} position={[x, y, 0]} material={gateMats[i]} castShadow>
              <boxGeometry args={[w, h, 0.14]} />
            </mesh>
          ))}
          {[-1.6, 1.6].map((x, k) => (
            <mesh key={k} position={[x, -1.2 - g.pos.y / 2 + 0.6, 0]}>
              <cylinderGeometry args={[0.05, 0.05, g.pos.y - 0.4, 8]} />
              <meshStandardMaterial color="#3a3f4b" />
            </mesh>
          ))}
        </group>
      ))}
      <group ref={trailGroup} visible={false}>
        <Trail width={1.4} length={6} color={new THREE.Color("#ff3ad8").multiplyScalar(3)} attenuation={(w) => w * w}>
          <group ref={racer} position={gates[0].pos}>
            <Drone scale={0.5} spin={1} accent="#ff3ad8" />
          </group>
        </Trail>
      </group>
    </>
  );
}
