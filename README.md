# Semi & Data Center Value Chain — Walkable Market Map

A first-person 3D "market map" of the semiconductor / data center supply chain.
Walk the chain in order: **Materials & Substrates → Fabs & Equipment → Components Hall → Data Center Hall**.

Each 3D object is a market segment. Its glow color = current supply tightness
(3Q 2026, per the Goldman Sachs GIR heat map, June 2026 update):
🟠 very tight · 🟡 tight · 🟢 balanced · 🟣 easing.

## Run it

```bash
npm install   # first time only
npm run dev   # then open http://localhost:5174
```

## Controls

- **Click** to enter (grabs the mouse)
- **WASD** move · **Shift** sprint · **mouse** look
- **E** near any object → deep-dive panel (what it is, why it's tight, supply/demand by
  quarter, price outlook, key players, investment angle)
- **Esc** release the mouse

## Updating the data

Everything lives in [data.js](data.js) — one entry per segment. To refresh with the next
quarterly heat map, edit each segment's `quarters` array (codes: `VT/T/B/E/O`), `price`
fields, and prose. Set `NOW_INDEX` at the bottom to the current quarter (0 = 1Q26 … 7 = 4Q27).
Add new segments by copying an entry and picking a `kind`
(`rack, chip, wafer, sheet, spool, mound, machine, hdd, board, transceiver, panelbox`).
