import * as THREE from "three";

/*
  All textures are drawn on a <canvas> at runtime: no downloads, no licences,
  and the placeholders can be swapped for real photos by giving a PhotoBoard a `src`.
*/

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(c: HTMLCanvasElement, opts: { repeat?: [number, number]; srgb?: boolean } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...opts.repeat);
  }
  t.anisotropy = 8;
  return t;
}

/** 2x2 twill carbon-fibre weave. */
export function carbonTexture() {
  const [c, g] = canvas(128, 128);
  const s = 16;
  for (let y = 0; y < 128; y += s)
    for (let x = 0; x < 128; x += s) {
      const diag = ((x + y) / s) % 4 < 2;
      const grad = diag ? g.createLinearGradient(x, y, x + s, y + s) : g.createLinearGradient(x + s, y, x, y + s);
      grad.addColorStop(0, "#1a1c20");
      grad.addColorStop(0.5, diag ? "#3a3e46" : "#2c2f36");
      grad.addColorStop(1, "#15171a");
      g.fillStyle = grad;
      g.fillRect(x, y, s, s);
    }
  return finish(c, { repeat: [3, 3] });
}

/** Mottled grass for the ground plane. */
export function groundTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#5e8a3a";
  g.fillRect(0, 0, 256, 256);
  const greens = ["#4f7a2f", "#6b9a44", "#76a24c", "#557f35", "#86ad57", "#7a7a3e"];
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = greens[i % greens.length];
    g.globalAlpha = 0.25 + Math.random() * 0.35;
    const r = 0.5 + Math.random() * 2.5;
    g.beginPath();
    g.arc(Math.random() * 256, Math.random() * 256, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  return finish(c, { repeat: [120, 120] });
}

/** Soft cumulus puff for billboard clouds. */
export function cloudTexture() {
  const [c, g] = canvas(256, 128);
  for (let i = 0; i < 26; i++) {
    const x = 40 + Math.random() * 176;
    const y = 50 + Math.random() * 40 - Math.abs(x - 128) * 0.15;
    const r = 18 + Math.random() * 30;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.9)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return finish(c);
}

/** "Your photo here" card, in the sunset palette. */
export function placeholderTexture(label: string, hue: number) {
  const [c, g] = canvas(768, 512);
  const grad = g.createLinearGradient(0, 0, 768, 512);
  grad.addColorStop(0, `hsl(${hue} 70% 82%)`);
  grad.addColorStop(1, `hsl(${(hue + 40) % 360} 75% 66%)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 768, 512);

  // camera glyph
  g.strokeStyle = "rgba(20,24,40,.55)";
  g.lineWidth = 10;
  g.lineJoin = "round";
  g.strokeRect(304, 170, 160, 110);
  g.beginPath();
  g.moveTo(344, 170);
  g.lineTo(360, 146);
  g.lineTo(408, 146);
  g.lineTo(424, 170);
  g.stroke();
  g.beginPath();
  g.arc(384, 225, 32, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = "rgba(20,24,40,.8)";
  g.textAlign = "center";
  g.font = "600 40px system-ui, sans-serif";
  g.fillText(label, 384, 360);
  g.font = "400 26px system-ui, sans-serif";
  g.fillStyle = "rgba(20,24,40,.55)";
  g.fillText("Photo goes here", 384, 404);

  g.setLineDash([18, 12]);
  g.lineWidth = 4;
  g.strokeStyle = "rgba(20,24,40,.35)";
  g.strokeRect(20, 20, 728, 472);
  return finish(c);
}

/** Battery wrap label. */
export function batteryTexture() {
  const [c, g] = canvas(256, 128);
  g.fillStyle = "#1f2230";
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#f25ad6";
  g.fillRect(0, 0, 256, 18);
  g.fillStyle = "#f4f6ff";
  g.font = "700 44px system-ui, sans-serif";
  g.fillText("6S", 20, 80);
  g.font = "500 24px system-ui, sans-serif";
  g.fillText("1300 mAh", 100, 76);
  g.fillStyle = "#94a0b8";
  g.font = "400 18px system-ui, sans-serif";
  g.fillText("AEOLUS BPHC", 20, 112);
  return finish(c);
}

/** Radial blur disc shown in place of blades when props spin fast. */
export function propBlurTexture() {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, "rgba(230,236,255,0.0)");
  grad.addColorStop(0.25, "rgba(230,236,255,0.35)");
  grad.addColorStop(0.85, "rgba(230,236,255,0.22)");
  grad.addColorStop(1, "rgba(230,236,255,0)");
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
  for (let y = 0; y < 140; y += step)
    for (let x = 0; x < 600; x += step) if (data[(y * 600 + x) * 4 + 3] > 128) pts.push([(x - 300) / 30, (70 - y) / 30]);
  return pts;
}
