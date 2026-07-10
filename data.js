// ============================================================================
// SEMI / DATA CENTER MARKET MAP — CURATED DATASET (v2, slim)
// Every segment is attached to a physical component in the data center world.
// Upstream segments (wafers, foundry, SPE, T-glass...) are reached through
// each component's "made of" chain.
//   Tightness codes: VT very tight · T tight · B balanced · E easing · O oversupply
//   quarters = [1Q26, 2Q26, 3Q26, 4Q26, 1Q27, 2Q27, 3Q27, 4Q27]
// Supply/price data: Goldman Sachs GIR heat map (June 2026 update).
// Players/shares are directional estimates.
// ============================================================================

export const TIGHTNESS = {
  VT: { label: "Very tight", color: 0xff6b4a, css: "#ff6b4a" },
  T:  { label: "Tight", color: 0xffd93d, css: "#ffd93d" },
  B:  { label: "Balanced", color: 0x7ec97e, css: "#7ec97e" },
  E:  { label: "Easing", color: 0x9b8ec4, css: "#9b8ec4" },
  O:  { label: "Oversupply", color: 0x5b8a9e, css: "#5b8a9e" },
};

export const QUARTER_LABELS = ["1Q26", "2Q26", "3Q26", "4Q26", "1Q27", "2Q27", "3Q27", "4Q27"];
export const NOW_INDEX = 2; // 3Q 2026

export const SEGMENTS = {
  // ---------------- inside the GPU compute tray ----------------
  "ai-accelerator": {
    name: "GPU / AI Accelerator",
    caption: "The chip everything else exists to feed",
    desc: "The processor die at the center of the package, made on TSMC's most advanced nodes. One NVL72 rack carries 72 of them, linked by the NVLink spine at the rear.",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "—", asp26: "—", lfl27: "—", asp27: "—" },
    players: [
      { name: "Nvidia", note: "~80%+ of merchant AI compute" },
      { name: "Google TPU / Broadcom", note: "biggest custom ASIC program" },
      { name: "AMD", note: "merchant #2" },
    ],
    madeOf: ["silicon-wafer", "foundry", "spe-back-end"],
  },
  dram: {
    name: "DRAM / HBM",
    caption: "Stacked memory bonded right next to the GPU die",
    desc: "The 6 small towers around the die are HBM — DRAM dies stacked 8-12 high and wired through the interposer. HBM eats ~3x the wafer capacity of normal DRAM per bit, which is why memory is THE shortage of this cycle.",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "T", "T"],
    price: { lfl26: "250–300%", asp26: "300–350%", lfl27: "10–20%", asp27: "20–30%" },
    players: [
      { name: "SK Hynix", note: "~50%+ of HBM" },
      { name: "Samsung", note: "DRAM #1 overall" },
      { name: "Micron", note: "~20–25%" },
    ],
    madeOf: ["silicon-wafer", "spe-front-end", "spe-back-end"],
  },
  "abf-substrate": {
    name: "ABF Substrate",
    caption: "The miniature circuit board under the GPU package",
    desc: "A multi-layer substrate built with Ajinomoto Build-up Film that fans the die's thousands of connections out to the board. AI packages are huge, so each GPU consumes the substrate area of dozens of laptop chips — prices rise ~35% in 2026 and ~50% MORE in 2027.",
    quarters: ["T", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "30–35%", asp26: "40–45%", lfl27: "45–50%", asp27: "55–60%" },
    players: [
      { name: "Ajinomoto", note: "~95%+ of the ABF film itself" },
      { name: "Ibiden", note: "substrate leader, key Nvidia supplier" },
      { name: "Shinko Electric", note: "#2" },
    ],
    madeOf: ["t-glass"],
  },
  pcb: {
    name: "PCB (AI Server Board)",
    caption: "The 20-30 layer board the whole tray is built on",
    desc: "AI baseboards are several times the value of a normal server board — more layers, exotic materials, back-drilling. Very tight through 2027 as every GPU generation adds complexity.",
    quarters: ["T", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "20–25%", asp26: "25–30%", lfl27: "25–30%", asp27: "30–35%" },
    players: [
      { name: "WUS Printed Circuit", note: "key AI board supplier" },
      { name: "Gold Circuit (GCE)", note: "AI server boards" },
      { name: "TTM Technologies", note: "US flag carrier" },
    ],
    madeOf: ["ccl"],
  },
  ccl: {
    name: "CCL (Copper-Clad Laminate)",
    caption: "The resin + glass + copper sandwich boards are made from",
    desc: "The raw laminate PCBs are etched from. At 224G signal speeds only ultra-low-loss grades work, and those are gated by T-glass and premium copper foil — the steepest price curve in the whole map alongside ABF.",
    quarters: ["T", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "35–40%", asp26: "45–50%", lfl27: "45–50%", asp27: "55–60%" },
    players: [
      { name: "Elite Material (EMC)", note: "ultra-low-loss leader" },
      { name: "Panasonic", note: "Megtron, high-end incumbent" },
      { name: "TUC", note: "fast follower" },
    ],
    madeOf: ["t-glass", "ccl-copper-foil"],
  },
  mlcc: {
    name: "MLCC (Capacitors)",
    caption: "Thousands of rice-grain capacitors smoothing power",
    desc: "Multi-layer ceramic capacitors carpet the board around each package. The commodity end is fine; the high-capacitance grades next to the GPU are booked out, pushing ASPs up 10-15%.",
    quarters: ["B", "T", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "0–5%", asp26: "10–15%", lfl27: "0–5%", asp27: "10–15%" },
    players: [
      { name: "Murata", note: "~40% share, high-end leader" },
      { name: "Samsung Electro-Mechanics", note: "~20%+" },
      { name: "TDK / Taiyo Yuden", note: "high-cap specialists" },
    ],
    madeOf: [],
  },
  "power-semis": {
    name: "Power Semiconductors",
    caption: "VRMs stepping rack power down to the volts a GPU drinks",
    desc: "The voltage regulator modules beside each package, plus the switches in every power shelf and PDU. Balanced today, but 100kW+ racks and 800VDC architectures flip it tight in 2027 — the 'tightening spreads here next' call.",
    quarters: ["E", "B", "B", "B", "T", "T", "T", "T"],
    price: { lfl26: "0–10%", asp26: "0–10%", lfl27: "0–5%", asp27: "0–5%" },
    players: [
      { name: "Infineon", note: "#1 power, Nvidia 800VDC partner" },
      { name: "Monolithic Power (MPS)", note: "GPU VRM leader" },
      { name: "onsemi / STMicro", note: "SiC leaders" },
    ],
    madeOf: ["silicon-wafer"],
  },
  "analog-semis": {
    name: "Analog Semiconductors",
    caption: "Sensing, clocking and power-management ICs everywhere",
    desc: "Hundreds per server: monitoring rails, sequencing power-up, driving fans, timing signals. Coming out of an inventory glut and tightening from mid-2026 (ex-China).",
    quarters: ["B", "B", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "0–10%", asp26: "0–10%", lfl27: "0–5%", asp27: "0–5%" },
    players: [
      { name: "Texas Instruments", note: "~19% share" },
      { name: "Analog Devices", note: "~13%, high-performance leader" },
      { name: "Renesas", note: "mixed-signal + MCU" },
    ],
    madeOf: ["silicon-wafer"],
  },

  // ---------------- network spine ----------------
  "optical-devices": {
    name: "Optical Transceivers",
    caption: "Pluggable modules turning electrons into light",
    desc: "800G/1.6T modules plugged into every switch port — several per GPU across the cluster, millions of units. Very tight through 2027, gated upstream by InP laser supply.",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "10–15%", asp26: "15–20%", lfl27: "10–15%", asp27: "15–20%" },
    players: [
      { name: "Innolight", note: "~30%+ share leader" },
      { name: "Eoptolink", note: "fast-growing #2" },
      { name: "Coherent", note: "western leader, own InP fab" },
    ],
    madeOf: ["inp-substrate"],
  },
  "optical-cables": {
    name: "Optical Fiber & Cables",
    caption: "Millions of km of glass in the overhead trays",
    desc: "The yellow trunks overhead. A single large AI cluster consumes as much fiber as a small country's telecom buildout — fiber went from deflationary commodity to allocated material, +15-20%/yr.",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "15–20%", asp26: "20–25%", lfl27: "15–20%", asp27: "20–25%" },
    players: [
      { name: "Corning", note: "~40% of premium fiber" },
      { name: "Prysmian", note: "cable systems giant" },
      { name: "Fujikura / Furukawa", note: "Japanese rod & fiber" },
    ],
    madeOf: [],
  },
  "optical-connectors": {
    name: "Optical Connectors",
    caption: "Precision ferrules aligning fibers to sub-micron",
    desc: "MPO/MTP-style connectors terminating every fiber. Alignment tolerances are sub-micron and the ferrule supply chain is a few Japanese precision makers — it scales slowly.",
    quarters: ["VT", "VT", "VT", "VT", "T", "T", "T", "T"],
    price: { lfl26: "0–5%", asp26: "10–15%", lfl27: "0–5%", asp27: "10–15%" },
    players: [
      { name: "Senko", note: "connector leader" },
      { name: "US Conec", note: "MTP ferrule specialist" },
      { name: "Amphenol", note: "rolling up the space" },
    ],
    madeOf: [],
  },

  // ---------------- storage row ----------------
  "nearline-hdd": {
    name: "Nearline HDD",
    caption: "24-36TB spinning drives — the cheap cold tier",
    desc: "High-capacity hard drives in JBOD racks holding the bulk data AI companies now never delete. Three suppliers, disciplined capacity, year-plus lead times; ASPs jump 25-30% on the shift to monster capacities.",
    quarters: ["T", "T", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "5–10%", asp26: "25–30%", lfl27: "5–15%", asp27: "5–10%" },
    players: [
      { name: "Seagate", note: "~40–45% nearline, HAMR leader" },
      { name: "Western Digital", note: "~35–40%" },
      { name: "Toshiba", note: "~15–20%" },
    ],
    madeOf: [],
  },
  nand: {
    name: "NAND Flash (SSD)",
    caption: "The chips inside every enterprise SSD",
    desc: "Flash shelves feed training data to GPUs at speeds HDDs can't. Suppliers slashed capex in the downturn, then AI storage demand hit a hollowed-out supply base — prices up 200-250% in 2026.",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "T", "T"],
    price: { lfl26: "200–250%", asp26: "250–300%", lfl27: "10–20%", asp27: "20–30%" },
    players: [
      { name: "Samsung", note: "~35% share leader" },
      { name: "SK Hynix + Solidigm", note: "~20%+" },
      { name: "Kioxia", note: "~15–18%" },
    ],
    madeOf: ["silicon-wafer", "spe-front-end"],
  },

  // ---------------- power room ----------------
  "tantalum-powder": {
    name: "Tantalum (Capacitors)",
    caption: "Critical mineral inside the bulk capacitor banks",
    desc: "Refined tantalum powder is the core of the stable bulk capacitors in power shelves and around GPUs. Mining/refining adds slowly (much ore from DRC/Rwanda) — steady ~10%/yr price rises.",
    quarters: ["B", "T", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "10%", asp26: "—", lfl27: "10%", asp27: "—" },
    players: [
      { name: "Global Advanced Metals", note: "major western refiner" },
      { name: "Ningxia Orient Tantalum", note: "Chinese leader" },
      { name: "Kyocera-AVX / KEMET", note: "downstream cap makers" },
    ],
    madeOf: [],
  },

  // ---------------- upstream (reached via "made of" chains) ----------------
  "silicon-wafer": {
    name: "Silicon Wafer (300mm)",
    caption: "The polished disc every chip starts life on",
    desc: "300mm single-crystal discs, polished to atomic flatness. Oversupplied in the downturn, but the AI fab buildout flips the balance tight through 2027 — a leading indicator for the whole cycle.",
    quarters: ["E", "B", "B", "B", "T", "T", "T", "T"],
    price: { lfl26: "0%", asp26: "—", lfl27: "0–5%", asp27: "—" },
    players: [
      { name: "Shin-Etsu", note: "~30% share" },
      { name: "SUMCO", note: "~25%" },
      { name: "GlobalWafers", note: "~15–17%, expanding in US" },
    ],
    madeOf: [],
  },
  foundry: {
    name: "Foundry (Leading Edge)",
    caption: "TSMC — where the die itself is manufactured",
    desc: "Effectively one company matters for AI silicon: TSMC at 3nm/2nm plus CoWoS advanced packaging, which has been THE gate on GPU supply. Very tight with no relief through 2027; ~20% ASP hikes.",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "5% (TSMC)", asp26: "20%", lfl27: "4%", asp27: "18%" },
    players: [
      { name: "TSMC", note: "~90%+ of leading-edge AI silicon" },
      { name: "Samsung Foundry", note: "distant #2" },
      { name: "Intel Foundry", note: "18A ramping, the hedge" },
    ],
    madeOf: ["silicon-wafer", "spe-front-end"],
  },
  "spe-front-end": {
    name: "Fab Equipment (Front-End)",
    caption: "Litho, etch, deposition — the machines that print chips",
    desc: "ASML's EUV scanners and friends. Notably NOT tight — equipment makers add capacity ahead of fabs, so the bottleneck moved downstream to packaging and materials.",
    quarters: ["B", "B", "B", "B", "B", "B", "B", "B"],
    price: { lfl26: "N/A", asp26: "N/A", lfl27: "N/A", asp27: "N/A" },
    players: [
      { name: "ASML", note: "EUV monopoly" },
      { name: "Applied Materials", note: "broadest portfolio" },
      { name: "Lam / TEL / KLA", note: "etch, deposition, metrology" },
    ],
    madeOf: [],
  },
  "spe-back-end": {
    name: "Packaging & Test Equipment",
    caption: "The bonders that stack HBM and stitch GPU packages",
    desc: "Thermo-compression and hybrid bonders, dicing, test. Advanced packaging turned the 'cheap' end of the fab into a frontier — tightening into 2027 as every HBM roadmap leans on it.",
    quarters: ["B", "B", "B", "B", "T", "T", "T", "T"],
    price: { lfl26: "N/A", asp26: "N/A", lfl27: "N/A", asp27: "N/A" },
    players: [
      { name: "ASMPT", note: "TCB bonder leader for HBM" },
      { name: "Besi", note: "hybrid bonding leader" },
      { name: "Disco / Advantest", note: "dicing / AI chip test" },
    ],
    madeOf: [],
  },
  "t-glass": {
    name: "T-Glass (Low-CTE Glass Cloth)",
    caption: "The obscure Japanese fabric inside every substrate",
    desc: "Ultra-fine woven glass keeping giant packages from warping as they heat. One company (Nittobo) dominates top grades — the sleeper chokepoint of the AI buildout. Very tight 2026, easing to tight in 2027 as new looms come online.",
    quarters: ["VT", "VT", "VT", "VT", "T", "T", "T", "T"],
    price: { lfl26: "20–30%", asp26: "—", lfl27: "0%", asp27: "—" },
    players: [
      { name: "Nitto Boseki (Nittobo)", note: "~90%+ of top-grade cloth" },
      { name: "Asahi Kasei", note: "related glass materials" },
      { name: "Taiwan Glass / CTG", note: "chasing qualification" },
    ],
    madeOf: [],
  },
  "ccl-copper-foil": {
    name: "Copper Foil (HVLP3+)",
    caption: "Atomically smooth copper for 224G signal speeds",
    desc: "At AI signal speeds, microscopic surface roughness causes loss — only the smoothest 'hyper very low profile' foil grades qualify, and only a few Japanese makers produce them. Persistently tight through 2027.",
    quarters: ["T", "T", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "0–5%", asp26: "5–10%", lfl27: "0–5%", asp27: "5–10%" },
    players: [
      { name: "Mitsui Kinzoku", note: "HVLP high-end leader" },
      { name: "Furukawa Electric", note: "#2" },
      { name: "SK Nexilis / Iljin", note: "moving upmarket" },
    ],
    madeOf: [],
  },
  "inp-substrate": {
    name: "InP Substrate",
    caption: "The compound semiconductor lasers are grown on",
    desc: "Indium phosphide wafers — every transceiver's laser starts here. Crystal growth is genuinely hard (small wafers, low yields, few suppliers); prices up 15-20% both years.",
    quarters: ["VT", "VT", "VT", "VT", "T", "T", "T", "T"],
    price: { lfl26: "15–20%", asp26: "—", lfl27: "15–20%", asp27: "—" },
    players: [
      { name: "Sumitomo Electric", note: "market leader" },
      { name: "AXT", note: "key merchant supplier" },
      { name: "JX Advanced Metals", note: "substrate supplier" },
    ],
    madeOf: [],
  },
};

// ============================================================================
// The full market map, grouped — rendered in every analysis panel with the
// active segment highlighted so you always see where you are in the landscape.
// ============================================================================
export const MARKET_MAP = [
  { cat: "Compute", segs: ["ai-accelerator", "foundry"] },
  { cat: "Memory", segs: ["dram", "nand"] },
  { cat: "Storage", segs: ["nearline-hdd"] },
  { cat: "Boards & Packaging", segs: ["abf-substrate", "pcb", "ccl", "mlcc"] },
  { cat: "Optics & Networking", segs: ["optical-devices", "optical-cables", "optical-connectors", "inp-substrate"] },
  { cat: "Power & Analog", segs: ["power-semis", "analog-semis", "tantalum-powder"] },
  { cat: "Upstream Materials", segs: ["silicon-wafer", "t-glass", "ccl-copper-foil"] },
  { cat: "Fab Equipment", segs: ["spe-front-end", "spe-back-end"] },
];

// company domains for logo lookup (favicon service); missing → monogram fallback
export const DOMAINS = {
  "Nvidia": "nvidia.com", "Google TPU / Broadcom": "broadcom.com", "AMD": "amd.com",
  "SK Hynix": "skhynix.com", "Samsung": "samsung.com", "Micron": "micron.com",
  "Ajinomoto": "ajinomoto.com", "Ibiden": "ibiden.co.jp", "Shinko Electric": "shinko.co.jp",
  "WUS Printed Circuit": "wuspcb.com", "Gold Circuit (GCE)": "gce.com.tw", "TTM Technologies": "ttm.com",
  "Elite Material (EMC)": "emctw.com", "Panasonic": "panasonic.com", "TUC": "tuc.com.tw",
  "Murata": "murata.com", "Samsung Electro-Mechanics": "samsungsem.com", "TDK / Taiyo Yuden": "tdk.com",
  "Infineon": "infineon.com", "Monolithic Power (MPS)": "monolithicpower.com", "onsemi / STMicro": "onsemi.com",
  "Texas Instruments": "ti.com", "Analog Devices": "analog.com", "Renesas": "renesas.com",
  "Innolight": "innolight.com", "Eoptolink": "eoptolink.com", "Coherent": "coherent.com",
  "Corning": "corning.com", "Prysmian": "prysmiangroup.com", "Fujikura / Furukawa": "fujikura.co.jp",
  "Senko": "senko.com", "US Conec": "usconec.com", "Amphenol": "amphenol.com",
  "Seagate": "seagate.com", "Western Digital": "westerndigital.com", "Toshiba": "global.toshiba",
  "SK Hynix + Solidigm": "solidigm.com", "Kioxia": "kioxia.com",
  "Global Advanced Metals": "globaladvancedmetals.com", "Kyocera-AVX / KEMET": "kyocera-avx.com",
  "Shin-Etsu": "shinetsu.co.jp", "SUMCO": "sumcosi.com", "GlobalWafers": "globalwafers.com",
  "TSMC": "tsmc.com", "Samsung Foundry": "samsung.com", "Intel Foundry": "intel.com",
  "ASML": "asml.com", "Applied Materials": "appliedmaterials.com", "Lam / TEL / KLA": "lamresearch.com",
  "ASMPT": "asmpt.com", "Besi": "besi.com", "Disco / Advantest": "disco.co.jp",
  "Nitto Boseki (Nittobo)": "nittobo.co.jp", "Asahi Kasei": "asahi-kasei.com", "Taiwan Glass / CTG": "taiwanglass.com",
  "Mitsui Kinzoku": "mitsui-kinzoku.com", "Furukawa Electric": "furukawaelectric.com", "SK Nexilis / Iljin": "sknexilis.com",
  "Sumitomo Electric": "sumitomoelectric.com", "AXT": "axt.com", "JX Advanced Metals": "jx-nmm.com",
};

// computed reverse of madeOf: which components each segment goes into
export const USED_IN = {};
for (const [id, seg] of Object.entries(SEGMENTS)) {
  for (const src of seg.madeOf) {
    (USED_IN[src] ??= []).push(id);
  }
}

export function tightnessNow(segId) {
  return TIGHTNESS[SEGMENTS[segId].quarters[NOW_INDEX]];
}
