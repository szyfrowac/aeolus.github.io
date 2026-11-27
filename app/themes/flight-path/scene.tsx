"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Scroll, ScrollControls, Sky, Stars, useScroll } from "@react-three/drei";
import { Drone, droneQuality } from "./drone";
import {
  AtmosphericDust,
  Boulders,
  Clouds,
  Floodlights,
  Grass,
  Ground,
  LandingPad,
  PhotoBoard,
  Trees,
  WaterPond,
  Workshop,
  type Photo,
} from "./world";
import { BuildLabels, NightRace, SwarmWord, Survey } from "./zones";
import type { DevTuning } from "./dev-tools";

/*
  Six stops, one per text panel (scroll p = i / 5):
    0 Takeoff   morning, the drone on the workbench under the ripstop club tent
    1 Build     it lifts off, flies apart into parts, and snaps back together
    2 Autonomy  midday, a survey drone paints a crop-health map onto the field
    3 Swarm     golden hour, drones rise and spell AEOLUS against the sunset
    4 Race      after dark, padded DRL LED gates, floodlight beams & light trail
    5 Join      the drone lands on an illuminated helipad
*/

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CAM = [v(0.95, 1.58, 2.75), v(-0.6, 3.4, -20.6), v(-9, 10, -44), v(0, 4.5, -94), v(7, 4.2, -134), v(0.6, 2.7, -165.4)];
const LOOK = [v(-0.45, 1.04, 0), v(-0.2, 2.45, -24), v(0, 0.5, -62), v(0, 11, -124), v(0, 1.5, -150), v(-1.2, 0.5, -172)];
const HERO = [v(0, 0.99, 0.02), v(1.2, 2.6, -24), v(-5.2, 7.4, -48.3), v(2.5, 5.6, -100), v(6.3, 3.3, -140.1), v(0, 0.12, -172)];

const SUN_ELEV = [19, 36, 54, 6.5, -2.5, -5];
const SUN_AZ = [2.55, 2.2, 1.4, -0.35, -0.3, -0.3];

// Realistic atmospheric scattering progression from crisp morning to deep night
const FOG = ["#c5dbed", "#d2e3f0", "#dae7f2", "#ebae7d", "#1e2544", "#0e152b"].map((c) => new THREE.Color(c));
const HEMI_SKY = ["#b8d8ff", "#c4dfff", "#d0e5ff", "#ffc58f", "#3e487a", "#263159"].map((c) => new THREE.Color(c));
const HEMI_GND = ["#43542a", "#4a5c2f", "#506334", "#59462b", "#1c2233", "#121726"].map((c) => new THREE.Color(c));
const SUN_COL = ["#ffebd1", "#fff5e6", "#ffffff", "#ffa352", "#ff7b54", "#6e85d6"].map((c) => new THREE.Color(c));
const CLOUD = ["#ffffff", "#ffffff", "#ffffff", "#ffcda8", "#5b5684", "#2c3154"].map((c) => new THREE.Color(c));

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

export const nightFactor = (p: number) => smooth(0.65, 0.8, p);

/**
 * Generates a prefiltered outdoor sky-to-meadow PMREM environment once on mount
 * so carbon clearcoat, copper stators, brushed aluminum, and water have realistic IBL reflections.
 */
function OutdoorIBL() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    const domeGeo = new THREE.SphereGeometry(40, 32, 20);
    const pos = domeGeo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cTop = new THREE.Color("#9ac7ff");
    const cHoriz = new THREE.Color("#ffebd6");
    const cBot = new THREE.Color("#2d3d1e");
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 40;
      if (y >= 0) tmp.lerpColors(cHoriz, cTop, Math.pow(y, 0.55));
      else tmp.lerpColors(cHoriz, cBot, Math.min(1, -y * 2.2));
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    domeGeo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    const domeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
    envScene.add(new THREE.Mesh(domeGeo, domeMat));

    // Bright sun specular card for crisp metallic highlights
    const sunGeo = new THREE.SphereGeometry(3.2, 16, 12);
    const sunMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff5e0").multiplyScalar(5) });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(16, 18, 14);
    envScene.add(sunMesh);

    const rt = pmrem.fromScene(envScene, 0.035);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.85;

    domeGeo.dispose();
    domeMat.dispose();
    sunGeo.dispose();
    sunMat.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      rt.dispose();
    };
  }, [gl, scene]);

  return null;
}

const PHOTOS: Photo[] = [
  { label: "Members at the workbench", position: [4.4, 0, -3.2], rotationY: -0.55, hue: 215 },
  { label: "Soldering a flight controller", position: [-7, 0, -30], rotationY: 0.55, hue: 200 },
  { label: "First hover of a new build", position: [8.5, 0, -32], rotationY: -0.6, hue: 320 },
  { label: "SAE AeroTHON team", position: [-13, 0, -55], rotationY: 0.8, hue: 165, width: 3.6 },
  { label: "Ground station during a mission", position: [11.5, 0, -50], rotationY: -0.7, hue: 195 },
  { label: "Workshop day with juniors", position: [-6, 0, -103], rotationY: 0.45, hue: 25 },
  { label: "ATMoS race night", src: "/photos/atmos-race-night.jpg", position: [-4.2, 0, -142], rotationY: 0.9 },
  { label: "Race quad on the grass", src: "/photos/race-quad-grass.jpg", position: [12, 0, -146], rotationY: -1.1 },
  { label: "The whole club", position: [4.6, 0, -177], rotationY: -0.35, hue: 290, width: 3.6 },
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
    if (aspect < 1) {
      const maxPullback = THREE.MathUtils.lerp(1.22, 2.1, smooth(0.02, 0.12, p));
      camAt.sub(lookAt).multiplyScalar(THREE.MathUtils.clamp(1.15 / aspect, 1, maxPullback)).add(lookAt);
    }
    camAt.y = Math.max(camAt.y, 1.4);
    state.camera.position.lerp(camAt, k);
    look.current.lerp(lookAt, k);
    state.camera.lookAt(look.current);

    // time of day, IBL intensity & ACES exposure
    const elev = THREE.MathUtils.degToRad(sampleNum(SUN_ELEV, skyParam));
    const az = sampleNum(SUN_AZ, skyParam);
    sunDir.set(Math.sin(az) * Math.cos(elev), Math.sin(elev), -Math.cos(az) * Math.cos(elev));
    const skyMat = skyRef.current?.material as THREE.ShaderMaterial | undefined;
    if (skyMat?.uniforms?.sunPosition) skyMat.uniforms.sunPosition.value.copy(sunDir).multiplyScalar(100);

    state.scene.environmentIntensity = THREE.MathUtils.lerp(0.85, 0.24, night);
    state.gl.toneMappingExposure = THREE.MathUtils.lerp(1.04, 1.14, night);

    const fog = state.scene.fog as THREE.Fog;
    sampleColor(FOG, skyParam, fog.color);
    fog.near = THREE.MathUtils.lerp(36, 26, night);
    fog.far = THREE.MathUtils.lerp(245, 175, night);
    sampleColor(CLOUD, skyParam, cloudTint.current);

    if (hemi.current) {
      sampleColor(HEMI_SKY, skyParam, hemi.current.color);
      sampleColor(HEMI_GND, skyParam, hemi.current.groundColor);
      hemi.current.intensity = THREE.MathUtils.lerp(0.95, 0.42, night);
    }
    if (sun.current) {
      sampleColor(SUN_COL, skyParam, sun.current.color);
      sun.current.intensity = Math.max(0.22, Math.sin(Math.max(elev, 0.02)) * 4.4) * (1 - night * 0.72);
      const lightDir = sunDir.y > 0.05 ? sunDir : tmp.c.set(sunDir.x, 0.3, sunDir.z).normalize();
      sun.current.position.copy(look.current).addScaledVector(lightDir, 40);
      sun.current.target.position.copy(look.current);
      sun.current.target.updateMatrixWorld();
    }
    if (stars.current) stars.current.visible = skyParam > 0.68;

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
        turbidity={2.6}
        rayleigh={1.15}
        mieCoefficient={0.005}
        mieDirectionalG={0.86}
        sunPosition={[0, 1, -1]}
      />
      <group ref={stars} visible={false}>
        <Stars radius={180} depth={60} count={lite ? 900 : 3400} factor={5} fade speed={0.45} />
      </group>
      <hemisphereLight ref={hemi} args={["#b8d8ff", "#43542a", 0.95]} />
      <directionalLight
        ref={sun}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-far={90}
        shadow-bias={-0.0002}
        shadow-normalBias={0.025}
        shadow-radius={2.2}
      />

      <Ground lite={lite} />
      <Grass count={lite ? 6500 : 38000} windRef={tuningRef} />
      <Boulders lite={lite} />
      <WaterPond lite={lite} />
      <Trees count={lite ? 36 : 105} />
      {!lite && <AtmosphericDust count={180} />}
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
  const lite = useMemo(() => {
    if (typeof window === "undefined") return false;
    if (new URLSearchParams(window.location.search).has("lite")) return true;
    return window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  }, []);
  droneQuality.lite = lite;
  const glConfig = useMemo(
    () => ({
      antialias: !lite,
      powerPreference: "high-performance" as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.04,
    }),
    [lite]
  );

  // The Canvas must render exactly once: any re-render reconfigures the R3F root,
  // which reclaims the event source and silently detaches ScrollControls' scroll listener.
  return (
    <Canvas
      shadows={!lite}
      camera={{ fov: 52, near: 0.1, far: 5000, position: [0.95, 1.58, 2.75] }}
      dpr={lite ? 1 : 1.5}
      gl={glConfig}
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

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      import("./dev-tools")
        .then((m) => setDevTools(() => m.default))
        .catch(() => {});
    }
  }, []);

  return (
    <>
      <OutdoorIBL />
      {!lite && <Quality onFallback={() => setDegraded(true)} />}
      {DevTools && <DevTools tuningRef={tuningRef} />}
      <FirstFrame onReady={onReady} />
      <fog attach="fog" args={["#c5dbed", 36, 245]} />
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
