import * as THREE from "three";
import { makeTextTexture, M, box, cyl } from "./util.js";

// ============================================================================
// THE DATA CENTER FLOOR
// Hall: x ∈ [-24, 24], z ∈ [-10, 46], ceiling at y=6. Spawn near z=-6.
// Areas: GPU pods (west), network spine (center-east), storage (west rear),
// power room (east), cooling wall (rear).
// ============================================================================

export const HALL = { minX: -24, maxX: 24, minZ: -10, maxZ: 46, ceil: 6 };

export const AREAS = [
  { name: "GPU COMPUTE — PODS A & B", tag: "NVL-class racks: 72 GPUs each, liquid-cooled", minX: -24, maxX: 3, minZ: 4, maxZ: 23 },
  { name: "STORAGE ROW", tag: "HDD JBODs for bulk data, flash shelves for speed", minX: -24, maxX: 3, minZ: 23, maxZ: 34 },
  { name: "NETWORK SPINE", tag: "Switches + optics linking every GPU to every GPU", minX: 3, maxX: 11, minZ: 4, maxZ: 34 },
  { name: "POWER ROOM", tag: "Grid power → UPS → busbar → the racks", minX: 11, maxX: 24, minZ: 4, maxZ: 34 },
  { name: "COOLING PLANT", tag: "CDUs pumping liquid loops through the GPU racks", minX: -24, maxX: 24, minZ: 34, maxZ: 46 },
  { name: "ENTRANCE", tag: "Walk forward — GPU pods ahead on the left", minX: -24, maxX: 24, minZ: -10, maxZ: 4 },
];

// ------------------------------------------------------------------
// rack front textures (drawn once per type, shared)
// ------------------------------------------------------------------
function rackFrontTexture(type) {
  const cv = document.createElement("canvas");
  cv.width = 256; cv.height = 512;
  const c = cv.getContext("2d");
  c.fillStyle = "#12151c"; c.fillRect(0, 0, 256, 512);
  c.strokeStyle = "#2a3040"; c.lineWidth = 3; c.strokeRect(4, 4, 248, 504);

  const tray = (y, h, color, ledColor) => {
    c.fillStyle = "#191d27"; c.fillRect(14, y, 228, h - 3);
    c.fillStyle = color; c.fillRect(20, y + h / 2 - 2, 170, 4);
    c.fillStyle = ledColor; c.beginPath(); c.arc(220, y + h / 2, 4, 0, 7); c.fill();
  };

  if (type === "gpu") {
    // NVL72-ish: compute trays top+bottom, NVLink switch trays in the middle, power shelves at base
    let y = 12;
    for (let i = 0; i < 9; i++) { tray(y, 22, "#ff8a5c", "#7ef29a"); y += 22; }
    for (let i = 0; i < 5; i++) { tray(y, 20, "#4fd8c8", "#4fd8c8"); y += 20; }
    for (let i = 0; i < 9; i++) { tray(y, 22, "#ff8a5c", "#7ef29a"); y += 22; }
    c.fillStyle = "#242a38";
    for (let i = 0; i < 3; i++) { c.fillRect(14, y + 2, 228, 16); y += 19; } // power shelves
    c.fillStyle = "#8f9ab0"; c.font = "700 13px sans-serif"; c.textAlign = "center";
    c.fillText("NVL RACK", 128, 506);
  } else if (type === "switch") {
    let y = 26;
    for (let u = 0; u < 8; u++) {
      c.fillStyle = "#191f2b"; c.fillRect(14, y, 228, 40);
      for (let p = 0; p < 8; p++) {
        c.fillStyle = p % 3 === 0 ? "#ffd93d" : "#39c6ff";
        c.fillRect(24 + p * 27, y + 8, 18, 10);
        c.fillStyle = "#0c0f14"; c.fillRect(24 + p * 27, y + 24, 18, 8);
      }
      y += 52;
    }
  } else if (type === "storage") {
    let y = 14;
    for (let i = 0; i < 12; i++) {
      c.fillStyle = "#161a23"; c.fillRect(14, y, 228, 34);
      for (let d = 0; d < 6; d++) { c.fillStyle = "#232939"; c.fillRect(20 + d * 38, y + 5, 32, 24); }
      c.fillStyle = "#ffd93d"; c.beginPath(); c.arc(234, y + 17, 3.5, 0, 7); c.fill();
      y += 40;
    }
  } else if (type === "flash") {
    let y = 14;
    for (let i = 0; i < 16; i++) {
      c.fillStyle = "#161a23"; c.fillRect(14, y, 228, 26);
      for (let d = 0; d < 12; d++) { c.fillStyle = d % 4 === 0 ? "#7ef29a" : "#20293c"; c.fillRect(20 + d * 19, y + 6, 14, 14); }
      y += 30;
    }
  } else if (type === "power") {
    c.fillStyle = "#3a4152"; c.fillRect(4, 4, 248, 504);
    c.fillStyle = "#ffcc33"; c.fillRect(4, 40, 248, 26);
    c.fillStyle = "#1c1f27"; c.font = "900 20px sans-serif"; c.textAlign = "center";
    c.fillText("⚡ 800 VDC", 128, 60);
    c.fillStyle = "#242a38"; c.fillRect(30, 110, 196, 300);
    for (let i = 0; i < 4; i++) { c.fillStyle = "#161a23"; c.fillRect(44, 130 + i * 70, 168, 50); c.fillStyle = "#7ef29a"; c.beginPath(); c.arc(190, 155 + i * 70, 5, 0, 7); c.fill(); }
  } else if (type === "cdu") {
    c.fillStyle = "#c9ced9"; c.fillRect(4, 4, 248, 504);
    c.fillStyle = "#8f97a8"; c.fillRect(24, 60, 208, 250);
    for (let i = 0; i < 12; i++) { c.fillStyle = "#6b7385"; c.fillRect(30, 70 + i * 20, 196, 8); }
    c.fillStyle = "#2f6fed"; c.fillRect(40, 360, 60, 90);
    c.fillStyle = "#e04444"; c.fillRect(150, 360, 60, 90);
    c.fillStyle = "#404757"; c.font = "700 16px sans-serif"; c.textAlign = "center"; c.fillText("CDU", 128, 480);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  return tex;
}

const FRONT_MATS = {};
function frontMat(type) {
  if (!FRONT_MATS[type]) {
    FRONT_MATS[type] = new THREE.MeshStandardMaterial({
      map: rackFrontTexture(type),
      emissiveMap: rackFrontTexture(type),
      emissive: 0xffffff, emissiveIntensity: 0.55,
      roughness: 0.6, metalness: 0.3,
    });
  }
  return FRONT_MATS[type];
}
const SIDE_MAT = new THREE.MeshStandardMaterial({ color: 0x1a1f2b, roughness: 0.6, metalness: 0.5 });

// a rack cabinet whose +z face carries the front texture; group rotated to `facing`
function makeRack(type, w = 1.1, h = 2.3, d = 1.2) {
  const g = new THREE.Group();
  const mats = [SIDE_MAT, SIDE_MAT, SIDE_MAT, SIDE_MAT, frontMat(type), SIDE_MAT];
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  body.position.y = h / 2;
  g.add(body);
  // liquid cooling manifolds on GPU racks (rear corners)
  if (type === "gpu") {
    g.add(cyl(0.045, 0.045, h, 8, M.paint(0x2f6fed), -w / 2 + 0.08, h / 2, -d / 2 + 0.06));
    g.add(cyl(0.045, 0.045, h, 8, M.paint(0xe04444), w / 2 - 0.08, h / 2, -d / 2 + 0.06));
    // NVLink spine hint: copper bar up the rear center
    g.add(box(0.14, h * 0.8, 0.05, M.copper(), 0, h / 2, -d / 2 - 0.01));
  }
  return { group: g, body };
}

// hanging area sign
function makeSign(text, sub, color) {
  const tex = makeTextTexture([text, sub], {
    w: 1600, h: 340, bg: "rgba(12,15,22,0.92)",
    colors: [color, "#8b94a7"], sizes: [110, 52], weights: [800, 400],
  });
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.98), mat);
  plate.position.y = -0.5;
  g.add(plate);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.98), mat);
  back.position.set(0, -0.5, -0.012);
  back.rotation.y = Math.PI;
  g.add(back);
  [-2.0, 2.0].forEach((x) => g.add(cyl(0.02, 0.02, 1.1, 6, M.darkMetal(), x, 0.55, 0)));
  return g;
}

// ------------------------------------------------------------------
// buildWorld
// ------------------------------------------------------------------
export function buildWorld(scene) {
  const racks = [];      // { type, body, pos, facing, label }
  const colliders = [];  // { minX, maxX, minZ, maxZ }
  const quickInspects = []; // aimable non-rack meshes -> segId

  const addCollider = (cx, cz, w, d, pad = 0.35) =>
    colliders.push({ minX: cx - w / 2 - pad, maxX: cx + w / 2 + pad, minZ: cz - d / 2 - pad, maxZ: cz + d / 2 + pad });

  const placeRack = (type, x, z, facing, label) => {
    const { group, body } = makeRack(type);
    group.position.set(x, 0, z);
    group.rotation.y = Math.atan2(facing.x, facing.z);
    scene.add(group);
    body.userData.rack = { type, pos: new THREE.Vector3(x, 0, z), facing: facing.clone(), label };
    racks.push(body.userData.rack);
    body.userData.isRack = true;
    addCollider(x, z, 1.15, 1.25);
    racks[racks.length - 1].hitbox = body;
    return body;
  };

  // ---------- floor: tile grid ----------
  const fcv = document.createElement("canvas");
  fcv.width = fcv.height = 256;
  const fc = fcv.getContext("2d");
  fc.fillStyle = "#171b24"; fc.fillRect(0, 0, 256, 256);
  fc.strokeStyle = "#232937"; fc.lineWidth = 4; fc.strokeRect(0, 0, 256, 256);
  fc.fillStyle = "#1b202b"; fc.fillRect(8, 8, 240, 240);
  const ftex = new THREE.CanvasTexture(fcv);
  ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping;
  ftex.repeat.set(80, 90);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(HALL.maxX - HALL.minX + 4, HALL.maxZ - HALL.minZ + 4),
    new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.85, metalness: 0.2 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, (HALL.minZ + HALL.maxZ) / 2);
  scene.add(floor);

  // ---------- walls + ceiling ----------
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x151a24, roughness: 0.9 });
  const mkWall = (w, x, z, ry) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, HALL.ceil), wallMat);
    wall.position.set(x, HALL.ceil / 2, z);
    wall.rotation.y = ry;
    scene.add(wall);
  };
  mkWall(HALL.maxX - HALL.minX + 4, 0, HALL.minZ - 1, 0);
  mkWall(HALL.maxX - HALL.minX + 4, 0, HALL.maxZ + 1, Math.PI);
  mkWall(HALL.maxZ - HALL.minZ + 4, HALL.minX - 1, (HALL.minZ + HALL.maxZ) / 2, Math.PI / 2);
  mkWall(HALL.maxZ - HALL.minZ + 4, HALL.maxX + 1, (HALL.minZ + HALL.maxZ) / 2, -Math.PI / 2);

  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(HALL.maxX - HALL.minX + 4, HALL.maxZ - HALL.minZ + 4),
    new THREE.MeshStandardMaterial({ color: 0x0d1017, roughness: 0.95 })
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, HALL.ceil, (HALL.minZ + HALL.maxZ) / 2);
  scene.add(ceil);

  // ceiling light panels
  const lightPanelMat = new THREE.MeshBasicMaterial({ color: 0xbfcbe8 });
  for (let z = -4; z <= 42; z += 8) {
    for (const x of [-14, 0, 14]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1), lightPanelMat);
      p.rotation.x = Math.PI / 2;
      p.position.set(x, HALL.ceil - 0.02, z);
      scene.add(p);
    }
  }

  // ---------- GPU pods: 2 rows of 6 NVL racks ----------
  const gpuXs = [-19.5, -16.5, -13.5, -10.5, -7.5, -4.5];
  for (const x of gpuXs) placeRack("gpu", x, 9, new THREE.Vector3(0, 0, -1), "NVL rack — pull a compute tray");
  for (const x of gpuXs) placeRack("gpu", x, 19, new THREE.Vector3(0, 0, -1), "NVL rack — pull a compute tray");

  // ---------- storage row: 4 JBOD + 2 flash ----------
  for (const x of [-19.5, -16.5, -13.5, -10.5]) placeRack("storage", x, 29, new THREE.Vector3(0, 0, -1), "HDD JBOD — pull a drive sled");
  for (const x of [-7.5, -4.5]) placeRack("flash", x, 29, new THREE.Vector3(0, 0, -1), "Flash shelf — pull an SSD sled");

  // ---------- network spine: 5 switch racks facing the compute floor ----------
  for (const z of [8, 13, 18, 23, 28]) placeRack("switch", 7, z, new THREE.Vector3(-1, 0, 0), "Switch rack — pull a switch");

  // ---------- power room: 4 cabinets along east wall ----------
  for (const z of [9, 14, 19, 24]) placeRack("power", 20.5, z, new THREE.Vector3(-1, 0, 0), "Power cabinet — open it");
  // transformer + UPS blocks (decor)
  const tf = box(3.2, 2.0, 2.4, M.paint(0x3a4152), 19.5, 1.0, 30.5);
  scene.add(tf);
  scene.add(box(0.5, 0.9, 0.5, M.paint(0x2c313f), 18.6, 2.45, 30.2));
  scene.add(box(0.5, 0.9, 0.5, M.paint(0x2c313f), 20.4, 2.45, 30.2));
  addCollider(19.5, 30.5, 3.2, 2.4);

  // yellow safety line around power room
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xd9b12b });
  const safety = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 30), lineMat);
  safety.rotation.x = -Math.PI / 2;
  safety.position.set(13.5, 0.012, 19);
  scene.add(safety);

  // ---------- cooling plant: 4 CDUs along rear wall ----------
  for (const x of [-16, -8, 0, 8]) {
    placeRack("cdu", x, 42, new THREE.Vector3(0, 0, -1), "CDU — coolant distribution unit");
    // pipes rising to ceiling
    scene.add(cyl(0.09, 0.09, 2.6, 8, M.paint(0x2f6fed), x - 0.35, HALL.ceil - 1.3, 42.4));
    scene.add(cyl(0.09, 0.09, 2.6, 8, M.paint(0xe04444), x + 0.35, HALL.ceil - 1.3, 42.4));
  }
  // trunk pipes along rear wall
  scene.add((() => { const p = cyl(0.14, 0.14, 46, 10, M.paint(0x2f6fed), 0, HALL.ceil - 0.5, 44.6); p.rotation.z = Math.PI / 2; return p; })());
  scene.add((() => { const p = cyl(0.14, 0.14, 46, 10, M.paint(0xe04444), 0, HALL.ceil - 0.85, 44.6); p.rotation.z = Math.PI / 2; return p; })());

  // ---------- overhead fiber trays (yellow) ----------
  const fiberMat = new THREE.MeshStandardMaterial({ color: 0xe8c832, roughness: 0.5, emissive: 0xa88a10, emissiveIntensity: 0.35 });
  const trayAt = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const t = box(0.5, 0.16, len, fiberMat, (x1 + x2) / 2, 4.3, (z1 + z2) / 2);
    t.rotation.y = Math.atan2(x2 - x1, z2 - z1);
    scene.add(t);
    return t;
  };
  const spineTray = trayAt(7, 4, 7, 32);                    // above switch row
  const branches = [trayAt(7, 9, -21, 9), trayAt(7, 19, -21, 19), trayAt(7, 29, -21, 29)];
  for (const t of [spineTray, ...branches]) {
    t.userData.quickSeg = "optical-cables";
    quickInspects.push(t);
  }
  // drop cables from tray to a few racks (decor)
  const dropMat = new THREE.MeshStandardMaterial({ color: 0xd4b62e, roughness: 0.6 });
  for (const x of [-16.5, -10.5, -4.5]) {
    for (const z of [9, 19]) scene.add(cyl(0.025, 0.025, 1.9, 6, dropMat, x + 0.3, 3.3, z - 0.2));
  }

  // ---------- overhead busbar from power room over compute (decor) ----------
  const busbar = box(0.7, 0.2, 0.25, M.paint(0xb0342c), 0, 5.1, 6);
  busbar.scale.x = 40;
  scene.add(busbar);

  // ---------- hanging signs ----------
  const signs = [
    ["GPU COMPUTE", "Pods A & B — the demand source for everything", 0xff8a5c, -12, 14, 0],
    ["NETWORK SPINE", "Switches + optics — the cluster's nervous system", 0x4fd8c8, 7, 18.5, Math.PI / 2],
    ["STORAGE", "HDD bulk tier + NAND flash tier", 0xffd93d, -12, 26.5, 0],
    ["POWER ROOM", "800 VDC — where the megawatts come in", 0xffcc33, 17, 16.5, Math.PI / 2],
    ["COOLING PLANT", "Liquid loops for 100kW+ racks", 0x9fc4e8, -4, 39.5, 0],
  ];
  for (const [t, sub, color, x, z, ry] of signs) {
    const s = makeSign(t, sub, "#" + new THREE.Color(color).getHexString());
    s.position.set(x, 5.1, z);
    s.rotation.y = ry;
    scene.add(s);
  }

  // ---------- lighting ----------
  scene.add(new THREE.AmbientLight(0x525c72, 1.5));
  scene.add(new THREE.HemisphereLight(0x8b97b8, 0x151a22, 0.75));
  const pts = [
    [-12, 5.4, 9, 0xdfe8ff, 50], [-12, 5.4, 19, 0xdfe8ff, 50], [-12, 5.4, 29, 0xffe9b8, 40],
    [7, 5.4, 18, 0x9fe8de, 45], [18, 5.4, 16, 0xffd98a, 45], [-4, 5.4, 41, 0xbdd8f2, 40],
    [0, 5.2, -2, 0xdfe8ff, 40],
  ];
  for (const [x, y, z, c, i] of pts) {
    const l = new THREE.PointLight(c, i, 30, 1.7);
    l.position.set(x, y, z);
    scene.add(l);
  }

  return { racks, colliders, quickInspects };
}
