import * as THREE from "three";
import { makeLabelSprite, M, box, cyl } from "./util.js";
import { tightnessNow } from "./data.js";

// ============================================================================
// EXPLODED TEARDOWN STAGES (oversized, iFixit-style)
// A stage is built in rack-local space: origin at the rack's floor center,
// +z pointing out the front. Parts slide from `from` (inside the rack) to
// `to` (exploded position); labeled parts are clickable → market data panel.
// ============================================================================

function part(group, from, to, seg = null, labelText = null, delay = 0, labelAt = null) {
  group.position.copy(from);
  return { group, from: from.clone(), to: to.clone(), seg, labelText, delay, labelAt, label: null, line: null };
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ----- GPU compute tray (NVL-style) -----
function gpuParts() {
  const parts = [];
  const IN = V(0, 1.15, -0.4); // start tucked inside the rack

  // tray chassis
  const chassis = new THREE.Group();
  chassis.add(box(1.5, 0.05, 1.0, M.darkMetal(), 0, 0, 0));
  chassis.add(box(1.5, 0.14, 0.05, M.darkMetal(), 0, 0.06, -0.48));
  chassis.add(box(0.05, 0.14, 1.0, M.darkMetal(), -0.73, 0.06, 0));
  chassis.add(box(0.05, 0.14, 1.0, M.darkMetal(), 0.73, 0.06, 0));
  parts.push(part(chassis, IN, V(0, 1.05, 1.15), null, null, 0));

  // PCB baseboard
  const pcb = new THREE.Group();
  pcb.add(box(1.35, 0.025, 0.85, M.pcbGreen(), 0, 0, 0));
  parts.push(part(pcb, IN, V(0, 1.32, 1.15), "pcb", "PCB baseboard", 0.06, V(-1.35, 1.2, 1.15)));

  // CCL cross-section (layer sandwich)
  const ccl = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    ccl.add(box(0.3, 0.02, 0.3, M.copper(), 0, i * 0.05, 0));
    ccl.add(box(0.3, 0.03, 0.3, new THREE.MeshStandardMaterial({ color: 0xdfe3d0, roughness: 0.7 }), 0, i * 0.05 + 0.025, 0));
  }
  parts.push(part(ccl, IN, V(1.15, 1.7, 1.2), "ccl", "CCL laminate (cut-away)", 0.1, V(1.35, 2.1, 1.2)));

  // --- the exploded GPU package column ---
  const col = -0.35, colZ = 1.25;
  const abf = new THREE.Group();
  abf.add(box(0.55, 0.03, 0.55, M.gold(), 0, 0, 0));
  for (let i = 0; i < 6; i++) abf.add(cyl(0.012, 0.012, 0.02, 6, M.metalShiny(0x888888), -0.2 + i * 0.08, -0.025, 0.2));
  parts.push(part(abf, IN, V(col, 1.7, colZ), "abf-substrate", "ABF substrate", 0.14, V(-1.35, 1.95, colZ)));

  const interposer = new THREE.Group();
  interposer.add(box(0.44, 0.018, 0.44, M.metalShiny(0x7c8494), 0, 0, 0));
  parts.push(part(interposer, IN, V(col, 1.85, colZ), null, null, 0.18));

  const die = new THREE.Group();
  die.add(box(0.2, 0.028, 0.2, new THREE.MeshStandardMaterial({ color: 0x11131a, roughness: 0.1, metalness: 0.85 }), 0, 0, 0));
  parts.push(part(die, IN, V(col, 2.0, colZ), "ai-accelerator", "GPU die", 0.22, V(0.45, 2.35, colZ)));

  const hbm = new THREE.Group();
  const hbmPos = [[-0.16, -0.16], [0, -0.16], [0.16, -0.16], [-0.16, 0.16], [0, 0.16], [0.16, 0.16]];
  for (const [hx, hz] of hbmPos) {
    for (let l = 0; l < 4; l++) {
      hbm.add(box(0.1, 0.016, 0.1, l === 3 ? M.glow(0xffb060, 0.8) : M.paint(0x2a2f3d), hx, l * 0.022, hz));
    }
  }
  parts.push(part(hbm, IN, V(col, 2.0, colZ), "dram", "HBM stacks (DRAM)", 0.26, V(-1.25, 2.3, colZ)));

  const lid = new THREE.Group();
  lid.add(box(0.6, 0.03, 0.6, M.metalShiny(), 0, 0, 0));
  parts.push(part(lid, IN, V(col, 2.2, colZ), null, null, 0.3));

  // second, intact package
  const pkg2 = new THREE.Group();
  pkg2.add(box(0.5, 0.05, 0.5, M.gold(), 0, 0, 0));
  pkg2.add(box(0.46, 0.03, 0.46, M.metalShiny(), 0, 0.04, 0));
  parts.push(part(pkg2, IN, V(0.45, 1.4, 0.9), "ai-accelerator", "GPU package (intact)", 0.1, V(1.35, 1.4, 0.9)));

  // VRM strip → power semis
  const vrm = new THREE.Group();
  vrm.add(box(0.5, 0.015, 0.3, M.pcbGreen(), 0, 0, 0));
  for (let i = 0; i < 4; i++) vrm.add(box(0.07, 0.05, 0.07, M.paint(0x14171f), -0.17 + i * 0.11, 0.035, -0.07));
  for (let i = 0; i < 3; i++) vrm.add(cyl(0.045, 0.045, 0.05, 12, M.paint(0x3d4457), -0.12 + i * 0.12, 0.04, 0.08));
  parts.push(part(vrm, IN, V(0.75, 1.5, 1.35), "power-semis", "VRMs (power semis)", 0.18, V(1.35, 1.75, 1.35)));

  // analog ICs
  const analog = new THREE.Group();
  analog.add(box(0.28, 0.012, 0.2, M.pcbGreen(), 0, 0, 0));
  for (let i = 0; i < 3; i++) analog.add(box(0.06, 0.02, 0.06, M.paint(0x1a1e29), -0.08 + i * 0.08, 0.016, 0));
  parts.push(part(analog, IN, V(0.1, 1.5, 1.35), "analog-semis", "Analog / management ICs", 0.22, V(0.55, 1.08, 1.35)));

  // MLCC field
  const mlcc = new THREE.Group();
  mlcc.add(box(0.3, 0.012, 0.24, M.pcbGreen(), 0, 0, 0));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++)
    mlcc.add(box(0.022, 0.018, 0.04, M.paint(0xb9a06a), -0.11 + c * 0.045, 0.015, -0.08 + r * 0.055));
  parts.push(part(mlcc, IN, V(-0.85, 1.5, 1.3), "mlcc", "MLCC field", 0.26, V(-1.35, 1.6, 1.3)));

  return { parts, title: "GPU compute tray — 1 of 18 in this rack" };
}

// ----- switch tray + optics -----
function switchParts() {
  const parts = [];
  const IN = V(0, 1.3, -0.4);

  const chassis = new THREE.Group();
  chassis.add(box(1.4, 0.1, 0.95, M.darkMetal(), 0, 0, 0));
  // port cages on the front edge
  for (let i = 0; i < 8; i++) chassis.add(box(0.11, 0.07, 0.1, M.metalShiny(0x59606e), -0.55 + i * 0.155, 0.07, 0.44));
  parts.push(part(chassis, IN, V(0, 1.3, 1.1), null, null, 0));

  const lid = new THREE.Group();
  lid.add(box(1.4, 0.015, 0.95, M.metalShiny(0x9aa2b2), 0, 0, 0));
  parts.push(part(lid, IN, V(0, 1.85, 1.0), null, null, 0.06));

  // switch ASIC + heatsink → foundry
  const asic = new THREE.Group();
  asic.add(box(0.4, 0.04, 0.4, M.gold(), 0, 0, 0));
  for (let i = 0; i < 7; i++) asic.add(box(0.36, 0.09, 0.03, M.metalShiny(), 0, 0.085, -0.15 + i * 0.05));
  parts.push(part(asic, IN, V(-0.35, 1.62, 1.15), "foundry", "Switch ASIC (51.2T)", 0.12, V(-1.15, 2.0, 1.15)));

  // transceiver module → optical devices
  const xcvr = new THREE.Group();
  xcvr.add(box(0.14, 0.1, 0.5, M.metalShiny(0x8b93a4), 0, 0, 0));
  xcvr.add(box(0.1, 0.06, 0.08, M.paint(0x1a1e29), 0, 0, 0.28));
  parts.push(part(xcvr, IN, V(0.4, 1.55, 1.35), "optical-devices", "800G transceiver", 0.18, V(0.35, 1.12, 1.35)));

  // laser subassembly → InP
  const laser = new THREE.Group();
  laser.add(box(0.09, 0.05, 0.14, M.gold(), 0, 0, 0));
  laser.add(cyl(0.012, 0.012, 0.1, 8, M.glow(0xc084fc, 2.2), 0, 0, 0.11));
  parts.push(part(laser, IN, V(0.4, 2.0, 1.35), "inp-substrate", "InP laser inside", 0.26, V(-0.25, 2.4, 1.35)));

  // MPO connector → optical connectors
  const mpo = new THREE.Group();
  mpo.add(box(0.09, 0.07, 0.2, M.paint(0x35c4b5), 0, 0, 0));
  mpo.add(box(0.06, 0.05, 0.08, M.paint(0xeeeeee), 0, 0, 0.13));
  parts.push(part(mpo, IN, V(0.95, 1.55, 1.3), "optical-connectors", "MPO connector", 0.22, V(1.35, 1.85, 1.3)));

  // fiber loop → optical cables
  const fiber = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0.15, 0.55, 0.1), V(-0.05, 1.0, -0.3));
  fiber.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.016, 8), M.paint(0xe8c832)));
  parts.push(part(fiber, IN, V(1.0, 1.9, 1.15), "optical-cables", "Fiber to overhead tray", 0.3, V(1.3, 2.45, 1.15)));

  return { parts, title: "Switch tray — the cluster's nervous system" };
}

// ----- storage sled -----
function storageParts() {
  const parts = [];
  const IN = V(0, 1.0, -0.4);

  const sled = new THREE.Group();
  sled.add(box(1.35, 0.06, 0.9, M.darkMetal(), 0, 0, 0));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++)
    sled.add(box(0.14, 0.28, 0.34, M.paint(0x2a2f3c), -0.5 + c * 0.25, 0.17, -0.2 + r * 0.42));
  parts.push(part(sled, IN, V(0, 1.0, 1.15), null, null, 0));

  // hero HDD with lid off → nearline hdd
  const hdd = new THREE.Group();
  hdd.add(box(0.34, 0.09, 0.5, M.metalShiny(0x6d7482), 0, 0, 0));
  const platter = cyl(0.15, 0.15, 0.012, 32, M.metalShiny(0xd9dfe8), 0, 0.052, -0.04);
  hdd.add(platter);
  hdd.add(box(0.03, 0.015, 0.18, M.paint(0x1a1e29), 0.1, 0.055, 0.14)); // actuator arm
  hdd.userData.spinner = platter;
  parts.push(part(hdd, IN, V(-0.35, 1.62, 1.3), "nearline-hdd", "Nearline HDD (32TB)", 0.12, V(-1.05, 2.05, 1.3)));

  // SSD blade → NAND
  const ssd = new THREE.Group();
  ssd.add(box(0.1, 0.012, 0.5, M.pcbGreen(), 0, 0, 0));
  for (let i = 0; i < 4; i++) ssd.add(box(0.07, 0.016, 0.09, M.paint(0x14171f), 0, 0.014, -0.18 + i * 0.12));
  parts.push(part(ssd, IN, V(0.5, 1.62, 1.3), "nand", "E1.S flash blade (NAND)", 0.2, V(1.05, 2.05, 1.3)));

  return { parts, title: "Storage sled — the data AI never deletes" };
}

// ----- power cabinet -----
function powerParts() {
  const parts = [];
  const IN = V(0, 1.15, -0.3);

  // door slides aside
  const door = new THREE.Group();
  door.add(box(1.05, 2.1, 0.04, M.paint(0x3a4152), 0, 0, 0));
  door.add(box(1.05, 0.12, 0.05, M.paint(0xd9b12b), 0, 0.6, 0.005));
  parts.push(part(door, V(0, 1.15, 0.62), V(1.35, 1.15, 0.8), null, null, 0));

  // busbars (visible inside, decor)
  const bus = new THREE.Group();
  for (let i = 0; i < 3; i++) bus.add(box(0.09, 1.9, 0.03, M.copper(), -0.25 + i * 0.25, 0, 0));
  parts.push(part(bus, V(0, 1.15, 0.1), V(0, 1.15, 0.1), null, null, 0));

  // power module → power semis
  const mod = new THREE.Group();
  mod.add(box(0.5, 0.26, 0.55, M.paint(0x2a2f3c), 0, 0, 0));
  for (let i = 0; i < 6; i++) mod.add(box(0.44, 0.05, 0.03, M.metalShiny(), 0, 0.16, -0.2 + i * 0.08));
  parts.push(part(mod, IN, V(-0.35, 1.5, 1.15), "power-semis", "Power module (SiC)", 0.1, V(-1.15, 1.9, 1.15)));

  // control board → analog semis
  const ctrl = new THREE.Group();
  ctrl.add(box(0.42, 0.55, 0.015, M.pcbGreen(), 0, 0, 0));
  for (let i = 0; i < 4; i++) ctrl.add(box(0.07, 0.07, 0.02, M.paint(0x14171f), -0.12 + (i % 2) * 0.2, -0.12 + Math.floor(i / 2) * 0.24, 0.015));
  parts.push(part(ctrl, IN, V(0.5, 1.6, 1.1), "analog-semis", "Control board (analog)", 0.18, V(1.15, 2.0, 1.1)));

  // capacitor bank → tantalum
  const caps = new THREE.Group();
  caps.add(box(0.5, 0.02, 0.3, M.pcbGreen(), 0, 0, 0));
  for (let i = 0; i < 5; i++) caps.add(cyl(0.045, 0.045, 0.16, 12, M.paint(0x23324a), -0.18 + i * 0.09, 0.09, 0));
  parts.push(part(caps, IN, V(0.05, 0.85, 1.25), "tantalum-powder", "Bulk capacitor bank", 0.26, V(0.95, 0.6, 1.25)));

  return { parts, title: "Power cabinet — megawatts to millivolts" };
}

const BUILDERS = { gpu: gpuParts, switch: switchParts, storage: storageParts, flash: storageParts, power: powerParts };

// ============================================================================
// Stage: positions parts in world space, animates slide/explode, owns labels
// ============================================================================
export function buildStage(rack, scene) {
  const def = BUILDERS[rack.type]?.();
  if (!def) return null;

  const root = new THREE.Group();
  root.position.copy(rack.pos);
  root.rotation.y = Math.atan2(rack.facing.x, rack.facing.z);
  scene.add(root);

  const clickables = [];
  for (const p of def.parts) {
    root.add(p.group);
    if (p.seg) {
      p.group.traverse((o) => { if (o.isMesh) { o.userData.part = p; clickables.push(o); } });
      const t = tightnessNow(p.seg);
      p.label = makeLabelSprite([p.labelText, `${t.label.toUpperCase()} · VIEW ANALYSIS`], {
        worldH: 0.3, colors: ["#ffffff", t.css], sizes: [62, 34], pill: t.css,
      });
      p.label.material.opacity = 0;
      const at = p.labelAt ?? p.to.clone().add(V(0, 0.32, 0));
      p.label.position.copy(at);
      p.label.userData.part = p;
      p.label.userData.baseScale = p.label.scale.clone();
      clickables.push(p.label);
      root.add(p.label);
      const lineGeo = new THREE.BufferGeometry().setFromPoints([p.to, at]);
      p.line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x8b94a7, transparent: true, opacity: 0 }));
      root.add(p.line);
    }
  }

  const ease = (u) => u * u * (3 - 2 * u);

  return {
    root,
    parts: def.parts,
    clickables,
    title: def.title,
    setProgress(t) {
      for (const p of def.parts) {
        const u = ease(THREE.MathUtils.clamp((t - p.delay) / Math.max(0.001, 1 - p.delay), 0, 1));
        p.group.position.lerpVectors(p.from, p.to, u);
        const lo = THREE.MathUtils.clamp((t - 0.75) / 0.25, 0, 1);
        if (p.label) p.label.material.opacity = lo;
        if (p.line) p.line.material.opacity = lo * 0.7;
      }
    },
    update(dt) {
      for (const p of def.parts) {
        if (p.group.userData.spinner) p.group.userData.spinner.rotation.y += dt * 8;
      }
    },
    dispose() {
      scene.remove(root);
    },
  };
}
