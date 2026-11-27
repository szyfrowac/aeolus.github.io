"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor, Scroll, ScrollControls, Sky, Stars, useScroll } from "@react-three/drei";
import { Drone, droneQuality } from "./drone";
import { Clouds, Floodlights, Grass, Ground, LandingPad, PhotoBoard, Trees, WaterPond, Workshop, type Photo } from "./world";
import { BuildLabels, NightRace, SwarmWord, Survey } from "./zones";
import type { DevTuning } from "./dev-tools";

/*
  Six stops, one per text panel (scroll p = i / 5):
    0 Takeoff   morning, the drone on the workbench under the club tent
    1 Build     it lifts off, flies apart into parts, and snaps back together
                (while test quads bump & settle on the Build mat via Rapier)
    2 Autonomy  midday, a survey drone paints a crop-health map onto the field
    3 Swarm     golden hour, drones rise and spell AEOLUS against the sunset
    4 Race      after dark, LED gates and a racer with a light trail
    5 Join      the drone lands on a pad
*/

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CAM = [v(0.9, 1.6, 2.7), v(-0.6, 3.4, -20.6), v(-9, 10, -44), v(0, 4.5, -94), v(7, 4.2, -134), v(0.6, 2.7, -165.4)];
const LOOK = [v(-0.55, 1.05, 0), v(-0.2, 2.45, -24), v(0, 0.5, -62), v(0, 11, -124), v(0, 1.5, -150), v(-1.2, 0.5, -172)];
const HERO = [v(0, 0.99, 0), v(1.2, 2.6, -24), v(-5.2, 7.4, -48.3), v(2.5, 5.6, -100), v(6.3, 3.3, -140.1), v(0, 0.12, -172)];

const SUN_ELEV = [22, 36, 52, 8, -2.5, -4];
const SUN_AZ = [2.6, 2.2, 1.4, -0.35, -0.3, -0.3];

const FOG = ["#cfe2f2", "#d6e6f3", "#dbe8f2", "#f2c79c", "#6a6aa6", "#4b5390"].map((c) => new THREE.Color(c));
const HEMI_SKY = ["#bcd9ff", "#c4dcff", "#cfe3ff", "#ffd2a6", "#9a8fd6", "#7f8ad0"].map((c) => new THREE.Color(c));
const SUN_COL = ["#fff1dc", "#fff6ea", "#ffffff", "#ffb370", "#ff9a6a", "#a8b6ff"].map((c) => new THREE.Color(c));
const CLOUD = ["#ffffff", "#ffffff", "#ffffff", "#ffd9c0", "#b49ad0", "#8a86bd"].map((c) => new THREE.Color(c));

const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
const UP = new THREE.Vector3(0, 1, 0);

function eased(p: number) {
  const seg = Math.min(4.9999, p * 5);
  const i = Math.floor(seg);
  return (i + smooth(0.22, 0.78, seg - i)) / 5;
}

function sampleNum(arr: number[], p: number) {
  const seg = Math.min(4.9999, p * 5);
  const i = Math.floor(seg);
  return THREE.MathUtils.lerp(arr[i], arr[i + 1], smooth(0, 1, seg - i));
}

function sampleColor(arr: THREE.Color[], p: number, out: THREE.Color) {
  const seg = Math.min(4.9999, p * 5);
  const i = Math.floor(seg);
  return out.lerpColors(arr[i], arr[i + 1], smooth(0, 1, seg - i));
}

export const nightFactor = (p: number) => smooth(0.66, 0.8, p);

const PHOTOS: Photo[] = [
  { label: "Members at the workbench", position: [4.4, 0, -3.2], rotationY: -0.55, hue: 30 },
  { label: "Soldering a flight controller", position: [-7, 0, -30], rotationY: 0.55, hue: 200 },
  { label: "First hover of a new build", position: [8.5, 0, -32], rotationY: -0.6, hue: 330 },
  { label: "SAE AeroTHON team", position: [-13, 0, -55], rotationY: 0.8, hue: 40, width: 3.6 },
  { label: "Ground station during a mission", position: [11.5, 0, -50], rotationY: -0.7, hue: 170 },
  { label: "Workshop day with juniors", position: [-6, 0, -103], rotationY: 0.45, hue: 20 },
  { label: "ATMoS race night", src: "/photos/atmos-race-night.jpg", position: [-4.2, 0, -142], rotationY: 0.9 },
  { label: "Race quad on the grass", src: "/photos/race-quad-grass.jpg", position: [12, 0, -146], rotationY: -1.1 },
  { label: "The whole club", position: [4.6, 0, -177], rotationY: -0.35, hue: 300, width: 3.6 },
];

function World({
  lite,
  shadows,
  onProgress,
  tuningRef,
  BenchPhysics,
}: {
  lite: boolean;
  shadows: boolean;
  onProgress: (p: number) => void;
  tuningRef: React.RefObject<DevTuning>;
  BenchPhysics: ComponentType | null;
}) {
  const scroll = useScroll();
  const camCurve = useMemo(() => new THREE.CatmullRomCurve3(CAM, false, "centripetal"), []);
  const lookCurve = useMemo(() => new THREE.CatmullRomCurve3(LOOK, false, "centripetal"), []);
  const heroCurve = useMemo(() => new THREE.CatmullRomCurve3(HERO, false, "centripetal"), []);

  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const hero = useRef<THREE.Group>(null);
  const stars = useRef<THREE.Group>(null);
  const skyRef = useRef<THREE.Mesh>(null);
  const look = useRef(LOOK[0].clone());
  const cloudTint = useRef(new THREE.Color("#ffffff"));
  const heroSpin = useRef(0);
  const heroAssembly = useRef(1);
  const heroPrev = useRef(HERO[0].clone());
  const heroMoving = useRef(0);
  const sunDir = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(
    () => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), q: new THREE.Quaternion(), o: new THREE.Object3D() }),
    []
  );

  useFrame((state, delta) => {
    const maxScroll = scroll.el.scrollHeight - scroll.el.clientHeight;
    if (maxScroll > 0) {
      const raw = scroll.el.scrollTop <= 1 ? 0 : scroll.el.scrollTop / maxScroll;
      const target = (scroll as unknown as { scroll?: { current: number } }).scroll;
      if (target) target.current = THREE.MathUtils.clamp(raw, 0, 1);
    }
    const p = scroll.offset;
    onProgress(p);
    const e = eased(p);
    const k = 1 - Math.pow(0.0005, delta);
    const skyParam = tuningRef.current.sunOverride >= 0 ? tuningRef.current.sunOverride : p;
    const night = nightFactor(skyParam);

    // camera: on tall portrait screens, back off along the view line so subjects still fit
    const lookAt = lookCurve.getPoint(e);
    const camAt = camCurve.getPoint(e);
    const aspect = state.size.width / state.size.height;
    if (aspect < 1) camAt.sub(lookAt).multiplyScalar(THREE.MathUtils.clamp(1.15 / aspect, 1, 2.2)).add(lookAt);
    camAt.y = Math.max(camAt.y, 1.4);
    state.camera.position.lerp(camAt, k);
    look.current.lerp(lookAt, k);
    state.camera.lookAt(look.current);

    // time of day
    const elev = THREE.MathUtils.degToRad(sampleNum(SUN_ELEV, skyParam));
    const az = sampleNum(SUN_AZ, skyParam);
    sunDir.set(Math.sin(az) * Math.cos(elev), Math.sin(elev), -Math.cos(az) * Math.cos(elev));
    const skyMat = skyRef.current?.material as THREE.ShaderMaterial | undefined;
    if (skyMat?.uniforms?.sunPosition) skyMat.uniforms.sunPosition.value.copy(sunDir).multiplyScalar(100);
    const fog = state.scene.fog as THREE.Fog;
    sampleColor(FOG, skyParam, fog.color);
    fog.near = THREE.MathUtils.lerp(40, 30, night);
    fog.far = THREE.MathUtils.lerp(260, 190, night);
    sampleColor(CLOUD, skyParam, cloudTint.current);
    if (hemi.current) {
      sampleColor(HEMI_SKY, skyParam, hemi.current.color);
      hemi.current.intensity = THREE.MathUtils.lerp(1.1, 0.75, night);
    }
    if (sun.current) {
      sampleColor(SUN_COL, skyParam, sun.current.color);
      sun.current.intensity = Math.max(0.35, Math.sin(Math.max(elev, 0.02)) * 4.2) * (1 - night * 0.6);
      const lightDir = sunDir.y > 0.05 ? sunDir : tmp.c.set(sunDir.x, 0.3, sunDir.z).normalize();
      sun.current.position.copy(look.current).addScaledVector(lightDir, 40);
      sun.current.target.position.copy(look.current);
      sun.current.target.updateMatrixWorld();
    }
    if (stars.current) stars.current.visible = skyParam > 0.7;

    // hero drone
    if (hero.current) {
      const pos = heroCurve.getPoint(e);
      hero.current.position.lerp(pos, k);
      tmp.a.subVectors(hero.current.position, heroPrev.current);
      const speed = tmp.a.length() / Math.max(delta, 1e-3);
      heroPrev.current.copy(hero.current.position);
      heroMoving.current = THREE.MathUtils.lerp(heroMoving.current, THREE.MathUtils.clamp(speed / 6, 0, 1), 0.1);
      const moving = heroMoving.current;
      tmp.a.setY(0);
      tmp.b.subVectors(state.camera.position, hero.current.position).setY(0).normalize().applyAxisAngle(UP, 0.65);
      const dir = tmp.a.lengthSq() > 1e-8 ? tmp.a.normalize().lerp(tmp.b, 1 - moving).normalize() : tmp.b;
      tmp.o.position.copy(hero.current.position);
      tmp.o.lookAt(tmp.c.copy(tmp.o.position).sub(dir));
      tmp.o.rotateX(-moving * 0.35);
      tmp.q.copy(tmp.o.quaternion);
      hero.current.quaternion.slerp(tmp.q, k * 0.6);
      if (p > 0.04 && p < 0.97) hero.current.position.y += Math.sin(state.clock.elapsedTime * 2.2) * 0.003;
    }
    heroSpin.current = p < 0.02 || p > 0.985 ? 0.05 : smooth(0.02, 0.05, p) * (1 - smooth(0.96, 0.985, p));
    heroAssembly.current = THREE.MathUtils.clamp(1 - smooth(0.11, 0.15, p) + smooth(0.155, 0.2, p), 0, 1);
  });

  return (
    <>
      <Sky
        ref={skyRef as never}
        distance={4500}
        turbidity={2.2}
        rayleigh={0.9}
        mieCoefficient={0.004}
        mieDirectionalG={0.86}
        sunPosition={[0, 1, -1]}
      />
      <group ref={stars} visible={false}>
        <Stars radius={180} depth={60} count={lite ? 800 : 3000} factor={5} fade speed={0.5} />
      </group>
      <hemisphereLight ref={hemi} args={["#bcd9ff", "#5a6b3a", 1.1]} />
      <directionalLight
        ref={sun}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-far={90}
        shadow-bias={-0.0004}
      />

      <Ground />
      <Grass count={lite ? 7000 : 45000} windRef={tuningRef} />
      <WaterPond lite={lite} />
      <Trees count={lite ? 40 : 120} />
      <Clouds tint={cloudTint} />

      <Workshop position={[0, 0, 0.1]} />
      {BenchPhysics && (
        <Suspense fallback={null}>
          <BenchPhysics />
        </Suspense>
      )}
      <LandingPad position={[0, 0, -172]} />
      <Floodlights
        night={nightFactor}
        spots={[
          [-12, -142],
          [12, -142],
          [-12, -158],
          [12, -158],
          [-5, -168],
          [5, -176],
        ]}
      />
      {PHOTOS.map((ph) => (
        <PhotoBoard key={ph.label} {...ph} />
      ))}

      <Drone ref={hero} spin={heroSpin} assembly={heroAssembly} scale={0.85}>
        <BuildLabels visible={(p) => smooth(0.185, 0.2, p) * (1 - smooth(0.25, 0.28, p))} />
      </Drone>

      <Survey />
      <SwarmWord lite={lite} />
      <NightRace night={nightFactor} />
    </>
  );
}

/** Tells the page the first frame has been drawn, so it can fade the 3D in. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => onReady());
  });
  return null;
}

type SceneProps = { onProgress: (p: number) => void; onReady: () => void; children: React.ReactNode };

export default function FlightPathScene({ onProgress, onReady, children }: SceneProps) {
  // Phones (or ?lite=1) get a lighter render: capped pixel ratio, fewer grass blades, no shadows or Rapier WASM.
  const lite = useMemo(() => {
    if (typeof window === "undefined") return false;
    if (new URLSearchParams(window.location.search).has("lite")) return true;
    return window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  }, []);
  droneQuality.lite = lite;
  // The Canvas must render exactly once: any re-render reconfigures the R3F root,
  // which reclaims the event source and silently detaches ScrollControls' scroll
  // listener. All changing state therefore lives in <Inner>, below the Canvas.
  return (
    <Canvas
      shadows={!lite}
      camera={{ fov: 55, near: 0.1, far: 5000, position: [0.9, 1.6, 2.7] }}
      dpr={lite ? 1 : 1.5}
      gl={{ antialias: !lite, powerPreference: "high-performance" }}
    >
      <Inner lite={lite} onProgress={onProgress} onReady={onReady}>
        {children}
      </Inner>
    </Canvas>
  );
}

function Inner({ lite, onProgress, onReady, children }: { lite: boolean } & SceneProps) {
  const [degraded, setDegraded] = useState(false);
  const [BenchPhysics, setBenchPhysics] = useState<ComponentType | null>(null);
  const [DevTools, setDevTools] = useState<ComponentType<{ tuningRef: React.RefObject<DevTuning> }> | null>(null);
  const tuningRef = useRef<DevTuning>({ windMultiplier: 1, sunOverride: -1 });
  const fancy = !lite && !degraded;

  // Defer Rapier 3D physics chunk until after the initial 3D frame is drawn (desktop only),
  // keeping the initial lazy 3D bundle strictly under 300 KB gzipped.
  useEffect(() => {
    if (lite) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      import("./bench-physics")
        .then((m) => setBenchPhysics(() => m.default))
        .catch(() => {});
    }, 900);
    return () => window.clearTimeout(timer);
  }, [lite]);

  // Dev-only Leva & r3f-perf — stripped completely from production builds.
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      import("./dev-tools")
        .then((m) => setDevTools(() => m.default))
        .catch(() => {});
    }
  }, []);

  return (
    <>
      {!lite && <Quality onFallback={() => setDegraded(true)} />}
      {DevTools && <DevTools tuningRef={tuningRef} />}
      <FirstFrame onReady={onReady} />
      <fog attach="fog" args={["#cfe2f2", 40, 260]} />
      <ScrollControls pages={6} damping={0.25}>
        <World lite={lite} shadows={fancy} onProgress={onProgress} tuningRef={tuningRef} BenchPhysics={BenchPhysics} />
        <Scroll html style={{ width: "100%" }}>
          {children}
        </Scroll>
      </ScrollControls>
    </>
  );
}

function Quality({ onFallback }: { onFallback: () => void }) {
  return <PerformanceMonitor onDecline={onFallback} onFallback={onFallback} flipflops={2} />;
}
