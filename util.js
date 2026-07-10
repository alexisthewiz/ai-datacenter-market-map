import * as THREE from "three";

// canvas-based text texture; lines shrink to fit width
export function makeTextTexture(lines, opts = {}) {
  const { w = 1024, h = 256, bg = null, colors = ["#e8ecf4"], sizes = [64], weights = [800] } = opts;
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d");
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 12;
  const y = h / (lines.length + 1);
  lines.forEach((line, i) => {
    let size = sizes[i] ?? sizes[0];
    const weight = weights[i] ?? weights[0];
    const font = (s) => `${weight} ${s}px -apple-system, Segoe UI, Roboto, sans-serif`;
    ctx.font = font(size);
    while (size > 18 && ctx.measureText(line).width > w - 70) { size -= 4; ctx.font = font(size); }
    ctx.fillStyle = colors[i] ?? colors[0];
    ctx.fillText(line, w / 2, y * (i + 1));
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  return tex;
}

// billboard label sprite; returns sprite sized to worldHeight.
// opts.pill = css color string → draws a rounded button-style pill behind the
// text with a colored border, so labels read as clickable UI.
export function makeLabelSprite(lines, opts = {}) {
  const { worldH = 0.5, colors, sizes, weights, pill = null } = opts;
  const w = 1024, h = 128 * lines.length + 60;
  let tex;
  if (pill) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // shrink-fit each line, track widest
    const fitted = lines.map((line, i) => {
      let size = (sizes?.[i] ?? sizes?.[0] ?? 64);
      const weight = weights?.[i] ?? 800;
      const font = (s) => `${weight} ${s}px -apple-system, Segoe UI, Roboto, sans-serif`;
      ctx.font = font(size);
      while (size > 18 && ctx.measureText(line).width > w - 160) { size -= 4; ctx.font = font(size); }
      return { line, size, weight, width: ctx.measureText(line).width };
    });
    const pillW = Math.min(w - 16, Math.max(...fitted.map((f) => f.width)) + 110);
    ctx.fillStyle = "rgba(13,17,26,0.92)";
    ctx.strokeStyle = pill;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect((w - pillW) / 2, 8, pillW, h - 16, 44);
    ctx.fill();
    ctx.stroke();
    const y = (h - 16) / (lines.length + 1);
    fitted.forEach((f, i) => {
      ctx.font = `${f.weight} ${f.size}px -apple-system, Segoe UI, Roboto, sans-serif`;
      ctx.fillStyle = colors?.[i] ?? "#e8ecf4";
      ctx.fillText(f.line, w / 2, 8 + y * (i + 1));
    });
    tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
  } else {
    tex = makeTextTexture(lines, { w, h, colors, sizes: sizes ?? [64, 44], weights: weights ?? [800, 600] });
  }
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const aspect = tex.image.width / tex.image.height;
  sprite.scale.set(worldH * aspect, worldH, 1);
  return sprite;
}

export const M = {
  darkMetal: (extra = {}) => new THREE.MeshStandardMaterial({ color: 0x232b3d, roughness: 0.5, metalness: 0.6, ...extra }),
  paint: (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.2, ...extra }),
  glow: (color, intensity = 1.0) => new THREE.MeshStandardMaterial({ color: 0x11161f, emissive: color, emissiveIntensity: intensity, roughness: 0.4, metalness: 0.2 }),
  pcbGreen: () => new THREE.MeshStandardMaterial({ color: 0x1c4a2d, roughness: 0.45, metalness: 0.35 }),
  metalShiny: (color = 0xb9c2d4) => new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.9 }),
  copper: () => new THREE.MeshStandardMaterial({ color: 0xc47a3d, roughness: 0.3, metalness: 0.85 }),
  gold: () => new THREE.MeshStandardMaterial({ color: 0xc9a23f, roughness: 0.35, metalness: 0.8 }),
};

export function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

export function cyl(rt, rb, h, seg, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  return m;
}
