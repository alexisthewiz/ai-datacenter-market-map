import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { ZONES, SEGMENTS, TIGHTNESS, QUARTER_LABELS, NOW_INDEX } from "./data.js";

// ============================================================================
// WORLD LAYOUT
// One long hall along +Z. Zones in sequence; segments alternate left/right.
// ============================================================================
const HALL_HALF_WIDTH = 17;
const ZONE_START = 14;
const ZONE_GAP = 10; // arch corridor between zones

// assign z-ranges per zone based on segment counts
const zoneSegs = ZONES.map((z) => SEGMENTS.filter((s) => s.zone === z.id));
const SEG_SPACING = 14;
let zCursor = ZONE_START;
const zoneRanges = [];
zoneSegs.forEach((segs) => {
  const len = Math.ceil(segs.length / 2) * SEG_SPACING + 8;
  zoneRanges.push({ start: zCursor, end: zCursor + len });
  zCursor += len + ZONE_GAP;
});
const WORLD_END = zCursor + 14;

// position segments: alternate sides, pairs share a z row
SEGMENTS.forEach((seg) => {
  const zi = ZONES.findIndex((z) => z.id === seg.zone);
  const idx = zoneSegs[zi].indexOf(seg);
  const row = Math.floor(idx / 2);
  const side = idx % 2 === 0 ? -1 : 1;
  seg._pos = new THREE.Vector3(side * 10.5, 0, zoneRanges[zi].start + 10 + row * SEG_SPACING);
  seg._side = side;
});
// center the final AI accelerator rack at the end of the hall
const accel = SEGMENTS.find((s) => s.id === "ai-accelerator");
accel._pos.set(0, 0, zoneRanges[3].end + 2);
accel._side = 0;

// ============================================================================
// RENDERER / SCENE / CAMERA
// ============================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0e14);
scene.fog = new THREE.Fog(0x0b0e14, 30, 110);

// window can report 0x0 while hidden/loading (background tabs, embedded
// previews) — always fall back to sane dimensions so the camera never NaNs
function viewSize() {
  const w = innerWidth || document.documentElement.clientWidth || 1280;
  const h = innerHeight || document.documentElement.clientHeight || 800;
  return [w, h];
}

const camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.1, 300);
camera.position.set(0, 1.7, 0);
camera.rotation.y = Math.PI; // spawn facing down the hall (+Z)

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.getElementById("app").appendChild(renderer.domElement);

let lastW = 0, lastH = 0;
function applySize() {
  const [w, h] = viewSize();
  if (w === lastW && h === lastH) return;
  lastW = w; lastH = h;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
applySize();
addEventListener("resize", applySize);

// ============================================================================
// LIGHTS
// ============================================================================
scene.add(new THREE.AmbientLight(0x505c78, 1.6));
const hemi = new THREE.HemisphereLight(0x6070a0, 0x141a24, 0.9);
scene.add(hemi);

ZONES.forEach((z, i) => {
  const { start, end } = zoneRanges[i];
  const mid = (start + end) / 2;
  const pt = new THREE.PointLight(z.color, 90, 85, 1.5);
  pt.position.set(0, 9, mid);
  scene.add(pt);
  // a warm white fill per zone so props read clearly
  const fill = new THREE.PointLight(0xf5efe0, 45, 60, 1.6);
  fill.position.set(0, 7, mid - 12);
  scene.add(fill);
});
const endLight = new THREE.PointLight(0xa78bfa, 80, 60, 1.5);
endLight.position.set(0, 8, WORLD_END - 8);
scene.add(endLight);

// ============================================================================
// ARCHITECTURE: floor, walls, ceiling strips, zone arches
// ============================================================================
const matFloor = new THREE.MeshStandardMaterial({ color: 0x141926, roughness: 0.9, metalness: 0.15 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL_HALF_WIDTH * 2 + 6, WORLD_END + 40), matFloor);
floor.rotation.x = -Math.PI / 2;
floor.position.z = (WORLD_END - 20) / 2;
scene.add(floor);

// glowing center walkway
const walkway = new THREE.Mesh(
  new THREE.PlaneGeometry(2.4, WORLD_END + 30),
  new THREE.MeshStandardMaterial({ color: 0x1c2438, emissive: 0x2a3a5e, emissiveIntensity: 0.5, roughness: 0.6 })
);
walkway.rotation.x = -Math.PI / 2;
walkway.position.set(0, 0.01, (WORLD_END - 20) / 2);
scene.add(walkway);

// zone floor tint strips
ZONES.forEach((z, i) => {
  const { start, end } = zoneRanges[i];
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(HALL_HALF_WIDTH * 2 + 6, end - start),
    new THREE.MeshStandardMaterial({ color: z.color, transparent: true, opacity: 0.06, emissive: z.color, emissiveIntensity: 0.12 })
  );
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(0, 0.005, (start + end) / 2);
  scene.add(strip);
});

// walls
const matWall = new THREE.MeshStandardMaterial({ color: 0x10141f, roughness: 0.95 });
[-1, 1].forEach((s) => {
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_END + 40, 12), matWall);
  wall.rotation.y = (-s * Math.PI) / 2;
  wall.position.set(s * (HALL_HALF_WIDTH + 3), 6, (WORLD_END - 20) / 2);
  scene.add(wall);
});
// end + start walls
const wallEnd = new THREE.Mesh(new THREE.PlaneGeometry(HALL_HALF_WIDTH * 2 + 6, 12), matWall);
wallEnd.rotation.y = Math.PI;
wallEnd.position.set(0, 6, WORLD_END + 6);
scene.add(wallEnd);
const wallStart = wallEnd.clone();
wallStart.rotation.y = 0;
wallStart.position.set(0, 6, -14);
scene.add(wallStart);

// ceiling light strips
const stripGeo = new THREE.BoxGeometry(0.5, 0.08, WORLD_END + 30);
[-8, 0, 8].forEach((x) => {
  const strip = new THREE.Mesh(
    stripGeo,
    new THREE.MeshBasicMaterial({ color: 0x8fa4d4 })
  );
  strip.position.set(x, 10.5, (WORLD_END - 20) / 2);
  scene.add(strip);
});

// text label helper (canvas -> sprite/plane)
function makeTextTexture(lines, opts = {}) {
  const { w = 1024, h = 256, bg = null, colors = ["#e8ecf4"], sizes = [64], weights = [800] } = opts;
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d");
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 14;
  let y = h / (lines.length + 1);
  lines.forEach((line, i) => {
    let size = sizes[i] ?? sizes[0];
    const weight = weights[i] ?? weights[0];
    const font = (s) => `${weight} ${s}px -apple-system, Segoe UI, Roboto, sans-serif`;
    ctx.font = font(size);
    // shrink to fit with padding
    while (size > 20 && ctx.measureText(line).width > w - 80) {
      size -= 4;
      ctx.font = font(size);
    }
    ctx.fillStyle = colors[i] ?? colors[0];
    ctx.fillText(line, w / 2, y * (i + 1));
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  return tex;
}

// zone arches with names
ZONES.forEach((z, i) => {
  const zPos = zoneRanges[i].start - 4;
  const g = new THREE.Group();
  const pillarGeo = new THREE.BoxGeometry(0.9, 8.5, 0.9);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a2233, roughness: 0.6, metalness: 0.4, emissive: z.color, emissiveIntensity: 0.06 });
  [-9, 9].forEach((x) => {
    const p = new THREE.Mesh(pillarGeo, pillarMat);
    p.position.set(x, 4.25, 0);
    g.add(p);
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(18.9, 1.6, 0.9), pillarMat);
  bar.position.set(0, 9.1, 0);
  g.add(bar);

  const tex = makeTextTexture([z.name, z.tagline], {
    w: 2048, h: 300,
    colors: ["#" + new THREE.Color(z.color).getHexString(), "#8b94a7"],
    sizes: [92, 48], weights: [800, 400],
  });
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 2.35),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true })
  );
  label.position.set(0, 9.1, 0.5);
  g.add(label);
  const labelBack = label.clone();
  labelBack.rotation.y = Math.PI;
  labelBack.position.z = -0.5;
  g.add(labelBack);

  g.position.z = zPos;
  scene.add(g);
});

// ============================================================================
// SEGMENT OBJECT BUILDERS — low-poly procedural props per "kind"
// ============================================================================
const interactables = []; // meshes for raycasting -> segment
const pulsers = []; // emissive materials to pulse when very tight

function segColor(seg) {
  return TIGHTNESS[seg.quarters[NOW_INDEX]].color;
}

function darkMetal(extra = {}) {
  return new THREE.MeshStandardMaterial({ color: 0x232b3d, roughness: 0.5, metalness: 0.6, ...extra });
}
function glowMat(color, intensity = 0.9) {
  return new THREE.MeshStandardMaterial({ color: 0x111622, emissive: color, emissiveIntensity: intensity, roughness: 0.4, metalness: 0.3 });
}

const builders = {
  rack(seg, color) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.4, 1.5), darkMetal());
    body.position.y = 2.2;
    g.add(body);
    // glowing server slots
    for (let i = 0; i < 9; i++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 0.06), glowMat(color, i % 3 === 0 ? 1.4 : 0.8));
      slot.position.set(0, 0.55 + i * 0.44, 0.78);
      g.add(slot);
      pulsers.push(slot.material);
    }
    return g;
  },
  chip(seg, color) {
    const g = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.5, 8), darkMetal());
    ped.position.y = 0.75;
    g.add(ped);
    const die = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 1.5), glowMat(color, 1.1));
    die.position.y = 1.74;
    g.add(die);
    pulsers.push(die.material);
    // HBM-like stacks on corners
    [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => {
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 0.4), darkMetal({ emissive: color, emissiveIntensity: 0.25 }));
      stack.position.set(x, 2.0, z);
      g.add(stack);
    });
    return g;
  },
  wafer(seg, color) {
    const g = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 1.0, 12), darkMetal());
    ped.position.y = 0.5;
    g.add(ped);
    for (let i = 0; i < 6; i++) {
      const w = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.05, 0.05, 32),
        new THREE.MeshStandardMaterial({ color: seg.accent ?? 0x9aa7c4, roughness: 0.15, metalness: 0.9, emissive: color, emissiveIntensity: 0.22 })
      );
      w.position.y = 1.15 + i * 0.16;
      g.add(w);
    }
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 10, 40), glowMat(color, 1.2));
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 2.3;
    g.add(halo);
    pulsers.push(halo.material);
    return g;
  },
  sheet(seg, color) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 1.4), darkMetal());
    base.position.y = 0.25;
    g.add(base);
    for (let i = 0; i < 8; i++) {
      const s = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.045, 1.15),
        new THREE.MeshStandardMaterial({ color: 0xbfd8d2, transparent: true, opacity: 0.5, roughness: 0.1, emissive: color, emissiveIntensity: 0.18 })
      );
      s.position.y = 0.65 + i * 0.14;
      s.rotation.y = (i % 2) * 0.06;
      g.add(s);
    }
    const edge = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 0.05), glowMat(color, 0.8));
    edge.position.set(0, 1.15, -0.65);
    g.add(edge);
    pulsers.push(edge.material);
    return g;
  },
  spool(seg, color) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: seg.accent ?? 0xc47a3d, roughness: 0.4, metalness: 0.7, emissive: color, emissiveIntensity: 0.25 });
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.5, 24), mat);
    drum.rotation.z = Math.PI / 2;
    drum.position.y = 1.35;
    g.add(drum);
    [-0.8, 0.8].forEach((x) => {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.12, 28), glowMat(color, 0.3));
      flange.rotation.z = Math.PI / 2;
      flange.position.set(x, 1.35, 0);
      g.add(flange);
      pulsers.push(flange.material);
    });
    const stand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 1.3), darkMetal());
    stand.position.y = 0.17;
    g.add(stand);
    return g;
  },
  mound(seg, color) {
    const g = new THREE.Group();
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.95, 1.15, 10), darkMetal());
    bin.position.y = 0.57;
    g.add(bin);
    const mound = new THREE.Mesh(
      new THREE.ConeGeometry(1.05, 0.85, 24),
      new THREE.MeshStandardMaterial({ color: seg.accent ?? 0x8d93a3, roughness: 0.95, emissive: color, emissiveIntensity: 0.3 })
    );
    mound.position.y = 1.45;
    g.add(mound);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.05, 8, 36), glowMat(color, 1.0));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.16;
    g.add(ring);
    pulsers.push(ring.material);
    return g;
  },
  machine(seg, color) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 2.0), new THREE.MeshStandardMaterial({ color: 0xd8dde8, roughness: 0.35, metalness: 0.15 }));
    body.position.y = 1.3;
    g.add(body);
    const window_ = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.06), glowMat(color, 1.2));
    window_.position.set(-0.4, 1.65, 1.03);
    g.add(window_);
    pulsers.push(window_.material);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.6, 1.2), new THREE.MeshStandardMaterial({ color: 0xb9c1d1, roughness: 0.4 }));
    tower.position.set(1.0, 1.8, -0.2);
    g.add(tower);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 10), glowMat(color, 1.6));
    beacon.position.set(1.0, 3.75, -0.2);
    g.add(beacon);
    pulsers.push(beacon.material);
    return g;
  },
  hdd(seg, color) {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.34, 2.1), darkMetal({ roughness: 0.35, metalness: 0.75 }));
      d.position.set((i % 2) * 0.07, 0.2 + i * 0.38, 0);
      g.add(d);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.05), glowMat(color, 1.4));
      led.position.set(0.6, 0.2 + i * 0.38, 1.08);
      g.add(led);
      pulsers.push(led.material);
    }
    const platter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.85, 0.04, 32),
      new THREE.MeshStandardMaterial({ color: 0xcfd6e4, metalness: 0.95, roughness: 0.1, emissive: color, emissiveIntensity: 0.2 })
    );
    platter.position.y = 2.35;
    g.add(platter);
    seg._spinner = platter;
    return g;
  },
  board(seg, color) {
    const g = new THREE.Group();
    const stand = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 1.2), darkMetal());
    stand.position.y = 0.15;
    g.add(stand);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 2.7, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x1d3a2a, roughness: 0.5, emissive: color, emissiveIntensity: 0.25 })
    );
    board.position.y = 1.75;
    board.rotation.y = 0.15;
    g.add(board);
    // traces
    for (let i = 0; i < 5; i++) {
      const trace = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.02), glowMat(color, 0.9));
      trace.position.set(0, 0.8 + i * 0.45, 0.08);
      trace.rotation.y = 0.15;
      g.add(trace);
      pulsers.push(trace.material);
    }
    return g;
  },
  transceiver(seg, color) {
    const g = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.1), darkMetal());
    ped.position.y = 0.55;
    g.add(ped);
    const module_ = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.35, 2.0), new THREE.MeshStandardMaterial({ color: 0xa8b2c8, metalness: 0.85, roughness: 0.25 }));
    module_.position.y = 1.4;
    g.add(module_);
    // light beam out of the module
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.09, 2.6, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })
    );
    beam.rotation.x = Math.PI / 2;
    beam.position.set(0, 1.4, 2.3);
    g.add(beam);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), glowMat(color, 2.0));
    tip.position.set(0, 1.4, 1.05);
    g.add(tip);
    pulsers.push(tip.material);
    return g;
  },
  panelbox(seg, color) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.6, 0.8), darkMetal());
    box.position.y = 1.3;
    g.add(box);
    // grid of connector ports
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        const port = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.08), glowMat(color, (r + c) % 3 === 0 ? 1.3 : 0.5));
        port.position.set(-0.7 + c * 0.35, 0.7 + r * 0.42, 0.44);
        g.add(port);
        if ((r + c) % 3 === 0) pulsers.push(port.material);
      }
    }
    return g;
  },
};

// build all segments
SEGMENTS.forEach((seg) => {
  const color = segColor(seg);
  const group = builders[seg.kind](seg, color);
  const s = seg.scale ?? 1;
  group.scale.setScalar(s);
  group.position.copy(seg._pos);
  // face the walkway
  group.rotation.y = seg._side === 0 ? Math.PI : seg._side > 0 ? Math.PI / 2 + 0.2 : -Math.PI / 2 - 0.2;

  // floor glow ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.9, 2.35, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(seg._pos.x, 0.02, seg._pos.z);
  scene.add(ring);
  seg._ring = ring;

  // name label (billboard sprite)
  const t = TIGHTNESS[seg.quarters[NOW_INDEX]];
  const tex = makeTextTexture([seg.name, t.label.toUpperCase()], {
    w: 1024, h: 300,
    colors: ["#ffffff", t.css],
    sizes: [78, 52], weights: [800, 700],
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(5.2, 1.52, 1);
  sprite.position.set(seg._pos.x, (4.6 * s > 4 ? 4.6 * s : 4.2), seg._pos.z);
  scene.add(sprite);

  // invisible interaction hitbox around the prop
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(4.2 * s, 5.5 * s, 4.2 * s),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.set(seg._pos.x, 2.2, seg._pos.z);
  hit.userData.segment = seg;
  scene.add(hit);
  interactables.push(hit);

  scene.add(group);
});

// ============================================================================
// CONTROLS + MOVEMENT
// ============================================================================
const controls = new PointerLockControls(camera, document.body);
const overlay = document.getElementById("overlay");
const hud = document.getElementById("hud");
const panel = document.getElementById("info-panel");

// Fallback for contexts where the Pointer Lock API is unavailable (e.g. some
// iframes/embedded previews): drag-to-look instead of locked mouse-look.
let fallbackLook = false;
const isActive = () => controls.isLocked || fallbackLook;

function activateFallback() {
  if (fallbackLook) return;
  fallbackLook = true;
  overlay.style.display = "none";
  hud.style.display = "block";
  document.getElementById("controls-hint").textContent =
    "WASD move · Shift sprint · drag mouse to look · E inspect";
}
document.addEventListener("pointerlockerror", activateFallback);

camera.rotation.order = "YXZ";
let dragging = false;
addEventListener("mousedown", (e) => { if (fallbackLook && !panel.classList.contains("open")) dragging = true; });
addEventListener("mouseup", () => (dragging = false));
addEventListener("mousemove", (e) => {
  if (!fallbackLook || !dragging) return;
  camera.rotation.y -= e.movementX * 0.0045;
  camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - e.movementY * 0.0045, -1.4, 1.4);
});

overlay.addEventListener("click", () => {
  if (!("requestPointerLock" in document.body)) { activateFallback(); return; }
  controls.lock();
  setTimeout(() => { if (!controls.isLocked) activateFallback(); }, 400);
});
controls.addEventListener("lock", () => {
  overlay.style.display = "none";
  hud.style.display = "block";
});
controls.addEventListener("unlock", () => {
  if (!panel.classList.contains("open")) {
    overlay.style.display = "flex";
    hud.style.display = "none";
  }
});

const keys = {};
addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "KeyE" && isActive() && aimedSegment && !panel.classList.contains("open")) openPanel(aimedSegment);
  if (e.code === "Escape" && panel.classList.contains("open")) closePanel();
});
addEventListener("keyup", (e) => (keys[e.code] = false));

const vel = new THREE.Vector3();
function movePlayer(dt) {
  if (!isActive() || panel.classList.contains("open")) return;
  const speed = keys["ShiftLeft"] || keys["ShiftRight"] ? 14 : 7;
  const fwd = (keys["KeyW"] ? 1 : 0) - (keys["KeyS"] ? 1 : 0);
  const strafe = (keys["KeyD"] ? 1 : 0) - (keys["KeyA"] ? 1 : 0);
  vel.set(strafe, 0, fwd).normalize().multiplyScalar(speed * dt);
  controls.moveRight(vel.x);
  controls.moveForward(vel.z);
  // clamp to hall
  const p = camera.position;
  p.x = THREE.MathUtils.clamp(p.x, -HALL_HALF_WIDTH + 0.6, HALL_HALF_WIDTH - 0.6);
  p.z = THREE.MathUtils.clamp(p.z, -10, WORLD_END + 2);
  p.y = 1.7;
}

// ============================================================================
// INTERACTION: raycast to aimed segment
// ============================================================================
const raycaster = new THREE.Raycaster();
raycaster.far = 11;
let aimedSegment = null;
const promptEl = document.getElementById("interact-prompt");
const promptText = document.getElementById("prompt-text");

function updateAim() {
  if (!isActive() || panel.classList.contains("open")) { aimedSegment = null; promptEl.style.display = "none"; return; }
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hits = raycaster.intersectObjects(interactables, false);
  const seg = hits.length ? hits[0].object.userData.segment : null;
  if (seg !== aimedSegment) {
    aimedSegment = seg;
    if (seg) {
      promptText.textContent = `Inspect ${seg.name}`;
      promptEl.style.display = "flex";
    } else {
      promptEl.style.display = "none";
    }
  }
}

// zone indicator
const zoneNameEl = document.getElementById("zone-name");
const zoneTagEl = document.getElementById("zone-tagline");
let currentZoneIdx = -1;
function updateZoneHUD() {
  const z = camera.position.z;
  let idx = -1;
  zoneRanges.forEach((r, i) => { if (z >= r.start - 8 && z < r.end + 4) idx = i; });
  if (z >= zoneRanges[3].end - 4) idx = 3;
  if (idx !== currentZoneIdx) {
    currentZoneIdx = idx;
    if (idx >= 0) {
      zoneNameEl.textContent = ZONES[idx].name;
      zoneTagEl.textContent = ZONES[idx].tagline;
    } else {
      zoneNameEl.textContent = "ENTRANCE — walk forward ↑";
      zoneTagEl.textContent = "Follow the chain: materials → fabs → components → data center";
    }
  }
}

// ============================================================================
// INFO PANEL
// ============================================================================
const pZone = document.getElementById("p-zone");
const pTitle = document.getElementById("p-title");
const pBadge = document.getElementById("p-badge");
const pBody = document.getElementById("p-body");
document.getElementById("panel-close").addEventListener("click", closePanel);

function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

function openPanel(seg) {
  const zone = ZONES.find((z) => z.id === seg.zone);
  const t = TIGHTNESS[seg.quarters[NOW_INDEX]];
  pZone.textContent = zone.name;
  pTitle.textContent = seg.name;
  pBadge.textContent = t.label + " (3Q26)";
  pBadge.style.background = t.css;

  const qChips = seg.quarters
    .map((q, i) => `<div class="q-chip" style="background:${TIGHTNESS[q].css}"><div class="q-label">${QUARTER_LABELS[i]}</div></div>`)
    .join("");
  const players = seg.players
    .map((p) => `<div class="player"><span class="p-name">${esc(p.name)}</span><span class="p-note">${esc(p.note)}</span></div>`)
    .join("");

  pBody.innerHTML = `
    <div class="section"><h3>What it is</h3><p>${esc(seg.whatItIs)}</p></div>
    <div class="section"><h3>Why it matters right now</h3><p>${esc(seg.whyNow)}</p></div>
    <div class="section"><h3>Supply / demand balance</h3><div class="quarters">${qChips}</div></div>
    <div class="section"><h3>Price outlook</h3>
      <div class="price-grid">
        <div class="price-card"><div class="yr">2026</div>
          <div class="row"><span>Like-for-like</span><b>${seg.price.lfl26}</b></div>
          <div class="row"><span>ASP (incl. mix)</span><b>${seg.price.asp26}</b></div></div>
        <div class="price-card"><div class="yr">2027</div>
          <div class="row"><span>Like-for-like</span><b>${seg.price.lfl27}</b></div>
          <div class="row"><span>ASP (incl. mix)</span><b>${seg.price.asp27}</b></div></div>
      </div></div>
    <div class="section"><h3>Key players</h3>${players}</div>
    <div class="section"><h3>Investment angle</h3><div class="angle-box"><p>${esc(seg.investmentAngle)}</p></div></div>`;

  panel.classList.add("open");
  pBody.scrollTop = 0;
  controls.unlock();
  hud.style.display = "none";
  overlay.style.display = "none";
}

function closePanel() {
  panel.classList.remove("open");
  if (fallbackLook) {
    hud.style.display = "block";
  } else {
    controls.lock();
  }
}

// ============================================================================
// LEGEND on start overlay
// ============================================================================
document.getElementById("legend").innerHTML = Object.values(TIGHTNESS)
  .map((t) => `<div class="legend-item"><div class="legend-dot" style="background:${t.css}"></div>${t.label}</div>`)
  .join("");

// ============================================================================
// ANIMATE
// ============================================================================
// debug/testing handle
window.__world = {
  camera, controls, openPanel, closePanel, SEGMENTS, ZONES, zoneRanges, interactables,
  debugAim() {
    camera.updateMatrixWorld();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(interactables, false);
    const unlimited = new THREE.Raycaster();
    unlimited.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hitsAll = unlimited.intersectObjects(interactables, false);
    return {
      hitCount: hits.length,
      first: hits[0]?.object.userData.segment?.id ?? null,
      aimed: aimedSegment?.id ?? null,
      far: raycaster.far,
      origin: raycaster.ray.origin.toArray().map((v) => +v.toFixed(2)),
      dir: raycaster.ray.direction.toArray().map((v) => +v.toFixed(2)),
      unlimitedHits: hitsAll.slice(0, 3).map((h) => ({ id: h.object.userData.segment?.id, d: +h.distance.toFixed(2) })),
      box0: interactables[0].position.toArray(),
      count: interactables.length,
    };
  },
};

const clock = new THREE.Clock();
function step(dtOverride) {
  const dt = dtOverride ?? Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  applySize();
  movePlayer(dt);
  updateAim();
  updateZoneHUD();

  // pulse very-tight glows
  const pulse = 0.75 + Math.sin(t * 2.4) * 0.35;
  pulsers.forEach((m) => { m.emissiveIntensity = m._base ?? (m._base = m.emissiveIntensity), m.emissiveIntensity = m._base * pulse; });

  // spin HDD platter, rotate floor rings slightly
  SEGMENTS.forEach((seg) => {
    if (seg._spinner) seg._spinner.rotation.y += dt * 6;
    if (seg._ring) seg._ring.rotation.z += dt * 0.25;
  });

  renderer.render(scene, camera);
}
window.__world.step = step;

function animate() {
  requestAnimationFrame(animate);
  step();
}
animate();
