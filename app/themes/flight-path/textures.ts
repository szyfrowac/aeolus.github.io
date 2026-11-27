import * as THREE from "three";

/*
  Procedural PBR & alpha textures drawn on <canvas> at runtime:
  zero external image downloads, crisp mipmaps, and proper sRGB vs linear scalar color spaces.
*/

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(
  c: HTMLCanvasElement,
  opts: { repeat?: [number, number]; srgb?: boolean; clamp?: boolean } = {}
) {
  const t = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...opts.repeat);
  } else if (opts.clamp) {
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  }
  t.anisotropy = 8;
  return t;
}

/** 2x2 twill 3K carbon-fibre weave (albedo). */
export function carbonTexture() {
  const [c, g] = canvas(128, 128);
  const s = 16;
  for (let y = 0; y < 128; y += s) {
    for (let x = 0; x < 128; x += s) {
      const diag = ((x + y) / s) % 4 < 2;
      const grad = diag
        ? g.createLinearGradient(x, y, x + s, y + s)
        : g.createLinearGradient(x + s, y, x, y + s);
      grad.addColorStop(0, "#111317");
      grad.addColorStop(0.45, diag ? "#2f343d" : "#22262e");
      grad.addColorStop(0.55, diag ? "#383e49" : "#272c35");
      grad.addColorStop(1, "#0e1014");
      g.fillStyle = grad;
      g.fillRect(x, y, s, s);
      g.strokeStyle = "rgba(0,0,0,0.45)";
      g.lineWidth = 1;
      g.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    }
  }
  return finish(c, { repeat: [4, 4] });
}

/** Matching scalar bump map for 3K carbon tow relief (linear color space). */
export function carbonBumpTexture() {
  const [c, g] = canvas(128, 128);
  const s = 16;
  for (let y = 0; y < 128; y += s) {
    for (let x = 0; x < 128; x += s) {
      const grad = g.createRadialGradient(x + s / 2, y + s / 2, 1, x + s / 2, y + s / 2, s * 0.75);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.7, "#9a9a9a");
      grad.addColorStop(1, "#303030");
      g.fillStyle = grad;
      g.fillRect(x, y, s, s);
    }
  }
  return finish(c, { repeat: [4, 4], srgb: false });
}

/** Natural Deccan plateau turf & loamy earth detail map (not neon green). */
export function groundTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#3f5328";
  g.fillRect(0, 0, 256, 256);
  const tones = ["#354921", "#495f2e", "#526634", "#3b4c26", "#5c6535", "#4c472b"];
  for (let i = 0; i < 3600; i++) {
    g.fillStyle = tones[i % tones.length];
    g.globalAlpha = 0.2 + Math.random() * 0.35;
    const r = 0.6 + Math.random() * 2.8;
    g.beginPath();
    g.arc(Math.random() * 256, Math.random() * 256, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  return finish(c, { repeat: [95, 95] });
}

/** Scalar micro-bump map for soil, pebbles, and turf grain. */
export function groundBumpTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const v = Math.floor(70 + Math.random() * 140);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5);
  }
  return finish(c, { repeat: [110, 110], srgb: false });
}

/** Botanical leaf-sprig cluster with crisp alpha cutouts for realistic tree crowns. */
export function foliageClusterTexture() {
  const [c, g] = canvas(256, 256);
  g.clearRect(0, 0, 256, 256);

  // Subtle twig skeleton
  g.strokeStyle = "rgba(58, 44, 28, 0.85)";
  g.lineWidth = 3;
  g.lineCap = "round";
  for (let b = 0; b < 5; b++) {
    const angle = (b / 5) * Math.PI * 2 + 0.3;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(128 + Math.cos(angle) * 76, 128 + Math.sin(angle) * 76);
    g.stroke();
  }

  // Overlapping botanical leaves from shadowed interior to sunlit outer tips
  const leafShades = [
    "#23391a",
    "#2c4720",
    "#355526",
    "#3f632d",
    "#4b7234",
    "#57803c",
    "#638b42",
  ];
  for (let i = 0; i < 165; i++) {
    const t = i / 165;
    const rad = Math.pow(Math.random(), 0.62) * 102;
    const ang = Math.random() * Math.PI * 2;
    const lx = 128 + Math.cos(ang) * rad;
    const ly = 128 + Math.sin(ang) * rad;
    const rot = ang + (Math.random() - 0.5) * 1.1;
    const len = 13 + Math.random() * 13;
    const wid = 5.5 + Math.random() * 4.5;

    g.save();
    g.translate(lx, ly);
    g.rotate(rot);

    const shadeIdx = Math.min(
      leafShades.length - 1,
      Math.floor((t * 0.65 + (rad / 110) * 0.45) * leafShades.length)
    );
    g.fillStyle = leafShades[shadeIdx];

    // Pointed botanical leaf silhouette
    g.beginPath();
    g.moveTo(-len * 0.5, 0);
    g.quadraticCurveTo(0, -wid, len * 0.55, 0);
    g.quadraticCurveTo(0, wid, -len * 0.5, 0);
    g.closePath();
    g.fill();

    // Subtle midrib vein
    g.strokeStyle = "rgba(180, 210, 120, 0.22)";
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-len * 0.38, 0);
    g.lineTo(len * 0.38, 0);
    g.stroke();
    g.restore();
  }
  return finish(c, { clamp: true });
}

/** Weathered tree bark texture. */
export function barkTexture() {
  const [c, g] = canvas(128, 256);
  g.fillStyle = "#4a3828";
  g.fillRect(0, 0, 128, 256);
  const cols = ["#36281c", "#584432", "#2d2016", "#634e3a"];
  for (let i = 0; i < 420; i++) {
    g.fillStyle = cols[i % cols.length];
    g.globalAlpha = 0.35 + Math.random() * 0.4;
    g.fillRect(Math.random() * 128, Math.random() * 256, 1.5 + Math.random() * 3, 14 + Math.random() * 36);
  }
  g.globalAlpha = 1;
  return finish(c, { repeat: [2, 2] });
}

/** Soft radial ambient-occlusion contact shadow decal. */
export function contactShadowTexture() {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, "rgba(10, 14, 10, 0.62)");
  grad.addColorStop(0.55, "rgba(10, 14, 10, 0.28)");
  grad.addColorStop(1, "rgba(10, 14, 10, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return finish(c, { clamp: true });
}

/** Volumetric stadium floodlight cone falloff texture. */
export function lightBeamTexture() {
  const [c, g] = canvas(128, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(255, 232, 185, 0.42)");
  grad.addColorStop(0.35, "rgba(255, 224, 170, 0.16)");
  grad.addColorStop(1, "rgba(255, 220, 165, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 256);
  return finish(c, { clamp: true });
}

/** Soft layered cumulus puff for high-altitude clouds. */
export function cloudTexture() {
  const [c, g] = canvas(256, 128);
  for (let i = 0; i < 32; i++) {
    const x = 34 + Math.random() * 188;
    const y = 52 + Math.random() * 38 - Math.abs(x - 128) * 0.14;
    const r = 16 + Math.random() * 32;
    const grad = g.createRadialGradient(x, y - r * 0.15, 0, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.88)");
    grad.addColorStop(0.55, "rgba(244,247,255,0.42)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return finish(c, { clamp: true });
}

/** Ground-control telemetry UI drawn onto the workbench laptop screen. */
export function gcsScreenTexture() {
  const [c, g] = canvas(512, 320);
  g.fillStyle = "#0b1322";
  g.fillRect(0, 0, 512, 320);

  // Top telemetry bar
  g.fillStyle = "#142038";
  g.fillRect(0, 0, 512, 34);
  g.fillStyle = "#4ee6a6";
  g.font = "700 15px system-ui, sans-serif";
  g.fillText("ARMED · PX4 SITL / ELRS 250Hz", 14, 22);
  g.fillStyle = "#f25ad6";
  g.fillText("24.8V  6S", 422, 22);

  // Left: Artificial Horizon
  g.save();
  g.beginPath();
  g.rect(16, 48, 190, 150);
  g.clip();
  g.fillStyle = "#286494";
  g.fillRect(16, 48, 190, 76);
  g.fillStyle = "#5c492e";
  g.fillRect(16, 124, 190, 74);
  g.strokeStyle = "#ffffff";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(16, 124);
  g.lineTo(206, 124);
  g.stroke();
  g.strokeStyle = "#f25ad6";
  g.beginPath();
  g.moveTo(82, 124);
  g.lineTo(102, 124);
  g.lineTo(111, 132);
  g.lineTo(120, 124);
  g.lineTo(140, 124);
  g.stroke();
  g.restore();

  // Right: Waypoint Survey Grid
  g.fillStyle = "#0e1a2d";
  g.fillRect(220, 48, 276, 254);
  g.strokeStyle = "rgba(89, 208, 255, 0.16)";
  for (let x = 220; x <= 496; x += 28) {
    g.beginPath();
    g.moveTo(x, 48);
    g.lineTo(x, 302);
    g.stroke();
  }
  for (let y = 48; y <= 302; y += 28) {
    g.beginPath();
    g.moveTo(220, y);
    g.lineTo(496, y);
    g.stroke();
  }
  g.strokeStyle = "#4ee6a6";
  g.lineWidth = 2.5;
  g.beginPath();
  const pts = [
    [252, 260],
    [280, 96],
    [336, 96],
    [336, 260],
    [392, 260],
    [392, 96],
    [452, 118],
  ];
  pts.forEach(([x, y], idx) => (idx === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.stroke();
  pts.forEach(([x, y]) => {
    g.fillStyle = "#f25ad6";
    g.beginPath();
    g.arc(x, y, 4.5, 0, Math.PI * 2);
    g.fill();
  });

  // Bottom strip chart
  g.fillStyle = "#111d33";
  g.fillRect(16, 210, 190, 92);
  g.strokeStyle = "#59d0ff";
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i < 180; i += 6) {
    const y = 256 + Math.sin(i * 0.09) * 18 + Math.cos(i * 0.23) * 7;
    if (i === 0) g.moveTo(21 + i, y);
    else g.lineTo(21 + i, y);
  }
  g.stroke();

  return finish(c, { clamp: true });
}

/** Printed club canopy valance banner. */
export function tentBannerTexture() {
  const [c, g] = canvas(1024, 128);
  g.fillStyle = "#141b2d";
  g.fillRect(0, 0, 1024, 128);
  g.fillStyle = "#f25ad6";
  g.fillRect(0, 0, 1024, 10);
  g.fillRect(0, 118, 1024, 10);
  g.fillStyle = "#eef2fa";
  g.textAlign = "center";
  g.font = "700 44px system-ui, sans-serif";
  g.fillText("AEOLUS  ·  AERIAL ROBOTICS  ·  BPHC", 512, 78);
  return finish(c, { clamp: true });
}

/** Matte dark PCB with gold-plated pads and STM32 MCU silkscreen. */
export function pcbTexture() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = "#122922";
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#1f4d3d";
  g.lineWidth = 2;
  for (let i = 16; i < 112; i += 12) {
    g.beginPath();
    g.moveTo(16, i);
    g.lineTo(112, i);
    g.stroke();
  }
  // Gold solder pads around perimeter
  g.fillStyle = "#d9b24c";
  for (let i = 14; i <= 114; i += 12) {
    g.fillRect(i - 3, 6, 6, 8);
    g.fillRect(i - 3, 114, 6, 8);
    g.fillRect(6, i - 3, 8, 6);
    g.fillRect(114, i - 3, 8, 6);
  }
  return finish(c, { clamp: true });
}

/** Editorial exhibition easel placeholder card for club photos. */
export function placeholderTexture(label: string, hue: number) {
  const [c, g] = canvas(768, 512);
  const grad = g.createLinearGradient(0, 0, 768, 512);
  grad.addColorStop(0, "#141c2e");
  grad.addColorStop(1, `hsl(${hue} 38% 22%)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 768, 512);

  // Subtle technical corner ticks
  g.strokeStyle = "rgba(230, 234, 242, 0.35)";
  g.lineWidth = 3;
  const m = 28;
  const tk = 26;
  [
    [m, m + tk, m, m, m + tk, m],
    [768 - m - tk, m, 768 - m, m, 768 - m, m + tk],
    [m, 512 - m - tk, m, 512 - m, m + tk, 512 - m],
    [768 - m - tk, 512 - m, 768 - m, 512 - m, 768 - m, 512 - m - tk],
  ].forEach(([x1, y1, x2, y2, x3, y3]) => {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.lineTo(x3, y3);
    g.stroke();
  });

  // Camera lens reticle
  g.strokeStyle = "rgba(242, 90, 214, 0.75)";
  g.lineWidth = 4;
  g.beginPath();
  g.arc(384, 206, 42, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(384, 206, 16, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = "#e6eaf2";
  g.textAlign = "center";
  g.font = "600 36px system-ui, sans-serif";
  g.fillText(label, 384, 332);
  g.font = "500 21px system-ui, sans-serif";
  g.fillStyle = "#94a0b8";
  g.fillText("ARCHIVE PHOTO SLOT  ·  AEOLUS BPHC", 384, 378);

  return finish(c, { clamp: true });
}

/** Battery wrap label. */
export function batteryTexture() {
  const [c, g] = canvas(256, 128);
  g.fillStyle = "#161922";
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#f25ad6";
  g.fillRect(0, 0, 256, 18);
  g.fillStyle = "#f4f6ff";
  g.font = "700 44px system-ui, sans-serif";
  g.fillText("6S", 18, 78);
  g.font = "600 22px system-ui, sans-serif";
  g.fillText("1300mAh 120C", 88, 74);
  g.fillStyle = "#4ee6a6";
  g.font = "600 17px system-ui, sans-serif";
  g.fillText("AEOLUS FLIGHT PACK", 18, 110);
  return finish(c);
}

/** Radial motion-blur disc shown in place of blades when props spin fast. */
export function propBlurTexture() {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  grad.addColorStop(0, "rgba(220,230,250,0.0)");
  grad.addColorStop(0.22, "rgba(220,230,250,0.28)");
  grad.addColorStop(0.75, "rgba(220,230,250,0.16)");
  grad.addColorStop(0.94, "rgba(242,90,214,0.22)");
  grad.addColorStop(1, "rgba(220,230,250,0)");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(64, 64, 64, 0, Math.PI * 2);
  g.fill();
  return finish(c);
}

/** Sample the pixels of a word to get a dot pattern (used for the swarm letters). */
export function wordPoints(word: string, step = 7) {
  const [, g] = canvas(600, 140);
  g.fillStyle = "#000";
  g.font = "900 120px system-ui, sans-serif";
  g.textBaseline = "middle";
  g.textAlign = "center";
  g.fillText(word, 300, 72);
  const data = g.getImageData(0, 0, 600, 140).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < 140; y += step) {
    for (let x = 0; x < 600; x += step) {
      if (data[(y * 600 + x) * 4 + 3] > 128) pts.push([(x - 300) / 30, (70 - y) / 30]);
    }
  }
  return pts;
}
