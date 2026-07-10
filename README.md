# Inside the AI Data Center — Walkable Market Map

A first-person 3D data center where every market segment from the GS supply/demand
heat map lives **where it physically belongs**. Walk the floor, pull trays out of racks,
and watch them explode iFixit-style into labeled components.

## Run it

```bash
npm install   # first time only
npm run dev   # then open http://localhost:5174
```

## The floor

- **GPU Compute (Pods A & B)** — 12 NVL-style racks (compute trays + NVLink switch trays
  + power shelves, liquid-cooling manifolds). Pull a compute tray: it explodes into
  PCB → CCL cut-away → ABF substrate → interposer → GPU die + HBM stacks → lid,
  plus VRMs, analog ICs, and the MLCC field.
- **Network Spine** — switch racks. Teardown: 51.2T ASIC, 800G transceiver with the
  InP laser inside, MPO connector, fiber running to the overhead trays.
- **Storage Row** — HDD JBODs and flash shelves. Teardown: open nearline HDD
  (spinning platter), E1.S NAND blade.
- **Power Room** — 800VDC cabinets. Teardown: SiC power module, analog control board,
  tantalum bulk-capacitor bank.
- **Cooling Plant** — CDUs and loop pipework (decorative).
- Aim at the yellow overhead fiber trays to inspect optical cables directly.

## Controls

**Click** to enter · **WASD** move · **Shift** sprint · **mouse** look ·
**E** pull out / put back a tray · in teardown: **click a part** for its market panel ·
**Esc** release mouse. If pointer lock is unavailable, it falls back to drag-to-look.

## The data

Each part's panel: what it is, supply/demand by quarter (per GS heat map, June 2026),
price outlook 2026/27, top-3 players, and clickable **"made of" chains** that take you
upstream (HBM → silicon wafers → fab equipment; substrate → T-glass; transceiver → InP…)
plus reverse **"goes into"** chips.

Everything lives in [data.js](data.js). To refresh with the next quarterly update, edit each
segment's `quarters` array (`VT/T/B/E/O`), `price`, and prose; set `NOW_INDEX` to the
current quarter. Part geometry/labels live in [inspect.js](inspect.js), floor layout in [world.js](world.js).
