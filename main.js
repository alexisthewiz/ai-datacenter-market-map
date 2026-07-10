import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { SEGMENTS, TIGHTNESS, QUARTER_LABELS, NOW_INDEX, USED_IN, MARKET_MAP, DOMAINS, tightnessNow } from "./data.js";
import { buildWorld, HALL, AREAS } from "./world.js";
import { buildStage } from "./inspect.js";

// ============================================================================
// RENDERER / SCENE / CAMERA
// ============================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xaeb4bf);
scene.fog = new THREE.Fog(0xaeb4bf, 45, 110);

function viewSize() {
  const w = innerWidth || document.documentElement.clientWidth || 1280;
  const h = innerHeight || document.documentElement.clientHeight || 800;
  return [w, h];
}

const camera = new THREE.PerspectiveCamera(70, 16 / 9, 0.05, 200);
camera.position.set(0, 1.7, -6);
camera.rotation.order = "YXZ";
camera.rotation.y = Math.PI; // face +z, into the hall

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
// WORLD
// ============================================================================
const { racks, colliders, quickInspects } = buildWorld(scene);

// ============================================================================
// CONTROLS (pointer lock + drag-look fallback)
// ============================================================================
const controls = new PointerLockControls(camera, document.body);
const overlay = document.getElementById("overlay");
const hud = document.getElementById("hud");
const panel = document.getElementById("info-panel");
const inspectBar = document.getElementById("inspect-bar");

let fallbackLook = false;
let hasLockedOnce = false;
const looking = () => controls.isLocked || fallbackLook;

function activateFallback() {
  if (fallbackLook || hasLockedOnce) return;
  fallbackLook = true;
  overlay.style.display = "none";
  hud.style.display = "block";
  document.getElementById("crosshair").style.display = "none";
  document.getElementById("controls-hint").textContent =
    "Arrows / WASD move · drag to look · point at a rack and click (or E) to inspect";
  const promptKbd = promptEl.querySelector("kbd");
  if (promptKbd) promptKbd.textContent = "Click";
}
document.addEventListener("pointerlockerror", activateFallback);

let dragging = false;
let downAt = null;
addEventListener("mousedown", (e) => {
  if (fallbackLook && mode === "walk") { dragging = true; downAt = { x: e.clientX, y: e.clientY }; }
});
addEventListener("mouseup", (e) => {
  dragging = false;
  // a press that didn't drag = a click: open the rack under the cursor
  if (fallbackLook && mode === "walk" && downAt && aimed &&
      Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6 &&
      e.target === renderer.domElement) {
    enterInspect(aimed);
  }
  downAt = null;
});
addEventListener("mousemove", (e) => {
  if (!fallbackLook || !dragging || mode !== "walk") return;
  camera.rotation.y -= e.movementX * 0.0045;
  camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - e.movementY * 0.0045, -1.4, 1.4);
});
// if the page loses focus mid-keypress, releases are never delivered — clear
// all input state so the player doesn't keep walking on their own
addEventListener("blur", () => {
  for (const k of Object.keys(keys)) keys[k] = false;
  dragging = false;
});

overlay.addEventListener("click", () => {
  if (!("requestPointerLock" in document.body)) { activateFallback(); return; }
  controls.lock();
  setTimeout(() => { if (!controls.isLocked) activateFallback(); }, 400);
});
controls.addEventListener("lock", () => {
  hasLockedOnce = true;
  overlay.style.display = "none";
  hud.style.display = "block";
});
controls.addEventListener("unlock", () => {
  if (mode === "walk" && !panel.classList.contains("open")) {
    overlay.style.display = "flex";
    hud.style.display = "none";
  }
});

// ============================================================================
// MOVEMENT + COLLISION
// ============================================================================
const keys = {};
addEventListener("keydown", (e) => {
  // stop arrows/space scrolling a host page when the app is embedded
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
  if (e.code === "KeyE") {
    if (mode === "walk" && looking() && aimed) enterInspect(aimed);
    else if (mode === "inspect") exitInspect();
  }
  if (e.code === "Escape" && mode === "inspect") exitInspect();
});
addEventListener("keyup", (e) => (keys[e.code] = false));

const vel = new THREE.Vector3();
function movePlayer(dt) {
  if (mode !== "walk" || !looking()) return;
  const speed = keys["ShiftLeft"] || keys["ShiftRight"] ? 12 : 6;
  const fwd = (keys["KeyW"] || keys["ArrowUp"] ? 1 : 0) - (keys["KeyS"] || keys["ArrowDown"] ? 1 : 0);
  const strafe = (keys["KeyD"] || keys["ArrowRight"] ? 1 : 0) - (keys["KeyA"] || keys["ArrowLeft"] ? 1 : 0);
  vel.set(strafe, 0, fwd).normalize().multiplyScalar(speed * dt);
  controls.moveRight(vel.x);
  controls.moveForward(vel.z);
  const p = camera.position;
  p.x = THREE.MathUtils.clamp(p.x, HALL.minX + 0.5, HALL.maxX - 0.5);
  p.z = THREE.MathUtils.clamp(p.z, HALL.minZ + 0.5, HALL.maxZ - 0.5);
  p.y = 1.7;
  // AABB pushout
  for (const c of colliders) {
    if (p.x > c.minX && p.x < c.maxX && p.z > c.minZ && p.z < c.maxZ) {
      const dxl = p.x - c.minX, dxr = c.maxX - p.x;
      const dzl = p.z - c.minZ, dzr = c.maxZ - p.z;
      const m = Math.min(dxl, dxr, dzl, dzr);
      if (m === dxl) p.x = c.minX;
      else if (m === dxr) p.x = c.maxX;
      else if (m === dzl) p.z = c.minZ;
      else p.z = c.maxZ;
    }
  }
}

// ============================================================================
// AIM (walk mode): racks + quick-inspect items
// ============================================================================
const raycaster = new THREE.Raycaster();
raycaster.far = 7;
let aimed = null; // rack object or {quickSeg}
const promptEl = document.getElementById("interact-prompt");
const promptText = document.getElementById("prompt-text");
const aimables = [...racks.map((r) => r.hitbox), ...quickInspects];

const CENTER_NDC = new THREE.Vector2(0, 0);
function updateAim() {
  if (mode !== "walk" || !looking()) { aimed = null; promptEl.style.display = "none"; return; }
  // with pointer lock you aim with the crosshair; in drag-look mode you have a
  // visible cursor, so aim with THAT instead
  raycaster.setFromCamera(fallbackLook ? cursorNDC : CENTER_NDC, camera);
  const hits = raycaster.intersectObjects(aimables, false);
  const obj = hits[0]?.object ?? null;
  const target = obj?.userData.rack ?? (obj?.userData.quickSeg ? { quickSeg: obj.userData.quickSeg } : null);
  if (target !== aimed) {
    aimed = target;
    if (aimed?.quickSeg) {
      promptText.textContent = `Inspect ${SEGMENTS[aimed.quickSeg].name}`;
      promptEl.style.display = "flex";
    } else if (aimed) {
      promptText.textContent = aimed.label;
      promptEl.style.display = "flex";
    } else {
      promptEl.style.display = "none";
    }
  }
}

// ============================================================================
// INSPECT MODE state machine
// mode: walk | toInspect | inspect | toWalk
// ============================================================================
let mode = "walk";
let stage = null;
let explodeT = 0;
let camAnim = null; // { fromP, toP, fromQ, toQ, t, dur, then }
const stageCache = new Map();

function poseFor(rack) {
  const f = rack.facing;
  const toP = rack.pos.clone().add(f.clone().multiplyScalar(4.3)).setY(1.9);
  const lookAt = rack.pos.clone().add(f.clone().multiplyScalar(1.2)).setY(1.7);
  const m = new THREE.Matrix4().lookAt(toP, lookAt, new THREE.Vector3(0, 1, 0));
  return { toP, toQ: new THREE.Quaternion().setFromRotationMatrix(m) };
}

function enterInspect(target) {
  if (target.quickSeg) { openPanel(target.quickSeg); return; }
  const rack = target;
  if (!stageCache.has(rack)) stageCache.set(rack, buildStage(rack, scene));
  stage = stageCache.get(rack);
  if (!stage) return;
  stage.root.visible = true;
  mode = "toInspect";
  promptEl.style.display = "none";
  const { toP, toQ } = poseFor(rack);
  camAnim = {
    fromP: camera.position.clone(), toP,
    fromQ: camera.quaternion.clone(), toQ,
    t: 0, dur: 0.9,
    then: () => {
      mode = "inspect";
      if (controls.isLocked) controls.unlock();
      inspectBar.querySelector("#inspect-title").textContent = stage.title;
      inspectBar.style.display = "flex";
      document.body.style.cursor = "default";
    },
  };
  savedPose = { p: camera.position.clone(), q: camera.quaternion.clone() };
}
let savedPose = null;

function exitInspect() {
  if (mode !== "inspect") return;
  mode = "toWalk";
  closePanel();
  inspectBar.style.display = "none";
  setHover(null);
  // re-lock quickly (still within the key press's transient activation)
  if (!fallbackLook && hasLockedOnce) controls.lock();
  camAnim = {
    fromP: camera.position.clone(), toP: savedPose.p,
    fromQ: camera.quaternion.clone(), toQ: savedPose.q,
    t: 0, dur: 0.8,
    then: () => {
      mode = "walk";
      if (stage) stage.root.visible = false;
      stage = null;
    },
  };
}

const easeInOut = (u) => u * u * (3 - 2 * u);

function updateInspect(dt) {
  if (camAnim) {
    camAnim.t += dt / camAnim.dur;
    const u = easeInOut(Math.min(camAnim.t, 1));
    camera.position.lerpVectors(camAnim.fromP, camAnim.toP, u);
    camera.quaternion.slerpQuaternions(camAnim.fromQ, camAnim.toQ, u);
    if (camAnim.t >= 1) { const then = camAnim.then; camAnim = null; then(); }
  }
  if (stage) {
    const target = mode === "toWalk" ? 0 : mode === "inspect" || mode === "toInspect" ? 1 : 0;
    const rate = dt / 0.7;
    explodeT = THREE.MathUtils.clamp(explodeT + (target > explodeT ? rate : -rate), 0, 1);
    stage.setProgress(explodeT);
    stage.update(dt);
  } else {
    explodeT = 0;
  }
}

// ---------- part hover + click (inspect mode, free cursor) ----------
let hovered = null;
const cursorNDC = new THREE.Vector2(0, 0);

function setHover(p) {
  if (hovered === p) return;
  if (hovered) {
    hovered.group.traverse((o) => { if (o.isMesh && o.material.emissive) o.material.emissiveIntensity = o.userData.baseEI ?? o.material.emissiveIntensity; });
    if (hovered.label) hovered.label.scale.copy(hovered.label.userData.baseScale);
  }
  hovered = p;
  if (p) {
    p.group.traverse((o) => {
      if (o.isMesh && o.material.emissive) {
        o.userData.baseEI ??= o.material.emissiveIntensity;
        o.material.emissiveIntensity = Math.max(0.5, o.userData.baseEI * 1.6);
      }
    });
    if (p.label) p.label.scale.copy(p.label.userData.baseScale).multiplyScalar(1.12);
  }
  document.body.style.cursor = p ? "pointer" : "default";
}

addEventListener("pointermove", (e) => {
  cursorNDC.set((e.clientX / lastW) * 2 - 1, -(e.clientY / lastH) * 2 + 1);
  if (mode !== "inspect" || !stage) return;
  if (e.target !== renderer.domElement) { setHover(null); return; }
  raycaster.far = 100;
  raycaster.setFromCamera(cursorNDC, camera);
  const hits = raycaster.intersectObjects(stage.clickables, false);
  setHover(hits[0]?.object.userData.part ?? null);
  raycaster.far = 7;
});

addEventListener("click", (e) => {
  if (mode !== "inspect" || !stage) return;
  if (e.target !== renderer.domElement) return;
  if (hovered) openPanel(hovered.seg, hovered.labelText);
  else if (mode === "inspect") {
    // click while walking-locked opens too; here empty click closes panel
    if (panel.classList.contains("open")) closePanel();
  }
});

// click while walking = inspect (locked pointer, click is a gesture)
addEventListener("mousedown", () => {
  if (mode === "walk" && controls.isLocked && aimed) enterInspect(aimed);
});

// ============================================================================
// HUD: area indicator
// ============================================================================
const zoneNameEl = document.getElementById("zone-name");
const zoneTagEl = document.getElementById("zone-tagline");
let currentArea = null;
function updateAreaHUD() {
  const p = camera.position;
  const area = AREAS.find((a) => p.x >= a.minX && p.x < a.maxX && p.z >= a.minZ && p.z < a.maxZ) ?? AREAS[AREAS.length - 1];
  if (area !== currentArea) {
    currentArea = area;
    zoneNameEl.textContent = area.name;
    zoneTagEl.textContent = area.tag;
  }
}

// ============================================================================
// SLIM INFO PANEL with made-of / used-in chains
// ============================================================================
const pTitle = document.getElementById("p-title");
const pBadge = document.getElementById("p-badge");
const pBody = document.getElementById("p-body");
const pContext = document.getElementById("p-zone");
document.getElementById("panel-close").addEventListener("click", closePanel);

function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

function chainChips(ids, cls) {
  return ids.map((id) => {
    const t = tightnessNow(id);
    return `<button class="chip ${cls}" data-seg="${id}"><span class="chip-dot" style="background:${t.css}"></span>${esc(SEGMENTS[id].name)}</button>`;
  }).join("");
}

function marketMapHTML(activeId) {
  return MARKET_MAP.map(({ cat, segs }) => {
    const tiles = segs.map((id) => {
      const t = tightnessNow(id);
      const active = id === activeId ? " active" : "";
      return `<button class="mm-tile${active}" data-seg="${id}"><span class="mm-dot" style="background:${t.css}"></span>${esc(SEGMENTS[id].name)}</button>`;
    }).join("");
    return `<div class="mm-cat"><div class="mm-cat-name">${esc(cat)}</div><div class="mm-tiles">${tiles}</div></div>`;
  }).join("");
}

function logoHTML(name) {
  const initials = name.split(/[\s/]+/).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
  const domain = DOMAINS[name];
  const mono = `<span class="p-mono">${esc(initials)}</span>`;
  if (!domain) return mono;
  return `<img class="p-logo" src="https://www.google.com/s2/favicons?domain=${domain}&sz=64" alt=""
    onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
    <span class="p-mono" style="display:none">${esc(initials)}</span>`;
}

function openPanel(segId, contextText = null) {
  const seg = SEGMENTS[segId];
  const t = tightnessNow(segId);
  pContext.textContent = contextText ? `Part: ${contextText}` : seg.caption;
  pTitle.textContent = seg.name;
  pBadge.textContent = `${t.label} (3Q26)`;
  pBadge.style.background = t.css;

  const qChips = seg.quarters
    .map((q, i) => `<div class="q-chip" style="background:${TIGHTNESS[q].css}"><div class="q-label">${QUARTER_LABELS[i]}</div></div>`)
    .join("");
  const players = seg.players
    .map((p) => `<div class="player"><span class="p-id">${logoHTML(p.name)}<span class="p-name">${esc(p.name)}</span></span><span class="p-note">${esc(p.note)}</span></div>`)
    .join("");
  const madeOf = seg.madeOf.length
    ? `<div class="section"><h3>Made of / made by</h3><div class="chips">${chainChips(seg.madeOf, "up")}</div></div>` : "";
  const usedIn = (USED_IN[segId]?.length)
    ? `<div class="section"><h3>Goes into</h3><div class="chips">${chainChips(USED_IN[segId], "down")}</div></div>` : "";

  pBody.innerHTML = `
    <div class="section mm-section"><h3>Position in the market map</h3><div class="mm-grid">${marketMapHTML(segId)}</div></div>
    <div class="section"><p class="desc">${esc(seg.desc)}</p></div>
    <div class="section"><h3>Supply / demand by quarter</h3><div class="quarters">${qChips}</div></div>
    <div class="section"><h3>Price outlook</h3>
      <p class="price-line">2026: <b>${seg.price.lfl26}</b> like-for-like · <b>${seg.price.asp26}</b> ASP incl. mix<br>
      2027: <b>${seg.price.lfl27}</b> like-for-like · <b>${seg.price.asp27}</b> ASP incl. mix</p></div>
    <div class="section"><h3>Key players</h3>${players}</div>
    ${madeOf}${usedIn}`;

  pBody.querySelectorAll(".chip, .mm-tile").forEach((btn) =>
    btn.addEventListener("click", () => openPanel(btn.dataset.seg)));

  panel.classList.add("open");
  pBody.scrollTop = 0;
  // in walk mode, opening a quick panel frees the cursor
  if (mode === "walk" && controls.isLocked) controls.unlock();
}

function closePanel() {
  const wasOpen = panel.classList.contains("open");
  panel.classList.remove("open");
  if (wasOpen && mode === "walk" && !fallbackLook && hasLockedOnce) controls.lock();
}

// ============================================================================
// LEGEND
// ============================================================================
document.getElementById("legend").innerHTML = Object.values(TIGHTNESS)
  .map((t) => `<div class="legend-item"><div class="legend-dot" style="background:${t.css}"></div>${t.label}</div>`)
  .join("");

// ============================================================================
// LOOP
// ============================================================================
window.__world = {
  camera, controls, racks, SEGMENTS, enterInspect, exitInspect, openPanel, closePanel,
  get mode() { return mode; },
  projectToScreen(x, y, z) {
    camera.updateMatrixWorld();
    const v = new THREE.Vector3(x, y, z).project(camera);
    return { clientX: ((v.x + 1) / 2) * lastW, clientY: ((1 - v.y) / 2) * lastH };
  },
  debugAim() {
    camera.updateMatrixWorld();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(aimables, false);
    return { hitCount: hits.length, aimed: aimed?.label ?? aimed?.quickSeg ?? null };
  },
};

const clock = new THREE.Clock();
function step(dtOverride) {
  const dt = dtOverride ?? Math.min(clock.getDelta(), 0.05);
  applySize();
  movePlayer(dt);
  updateAim();
  updateInspect(dt);
  updateAreaHUD();
  renderer.render(scene, camera);
}
window.__world.step = step;

function animate() {
  requestAnimationFrame(animate);
  step();
}
animate();
