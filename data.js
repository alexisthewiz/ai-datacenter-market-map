// ============================================================================
// SEMI / DATA CENTER VALUE CHAIN — CURATED DATASET
// Edit this file to update the world. Tightness codes:
//   VT = Very tight, T = Tight, B = Balanced, E = Easing, O = Oversupply
// quarters array = [2026Q1, 2026Q2, 2026Q3, 2026Q4, 2027Q1, 2027Q2, 2027Q3, 2027Q4]
// Price/supply-demand data based on Goldman Sachs GIR heat map (June 2026 update).
// Players/share figures are directional estimates for orientation, not precise.
// ============================================================================

export const ZONES = [
  {
    id: "materials",
    name: "ZONE 1 — Materials & Substrates",
    tagline: "The raw inputs everything downstream is built on",
    color: 0x2dd4bf,
  },
  {
    id: "fab",
    name: "ZONE 2 — Fabs & Equipment",
    tagline: "Where sand becomes logic",
    color: 0x60a5fa,
  },
  {
    id: "components",
    name: "ZONE 3 — Components Hall",
    tagline: "Memory, boards, passives, power — the bill of materials",
    color: 0xf59e0b,
  },
  {
    id: "datacenter",
    name: "ZONE 4 — Data Center Hall",
    tagline: "Where it all comes together: compute + optics",
    color: 0xa78bfa,
  },
];

export const SEGMENTS = [
  // ========================= ZONE 1 — MATERIALS =========================
  {
    id: "silicon-wafer",
    zone: "materials",
    kind: "wafer",
    name: "Silicon Wafer (300mm)",
    quarters: ["E", "B", "B", "B", "T", "T", "T", "T"],
    price: { lfl26: "0%", asp26: "—", lfl27: "0–5%", asp27: "—" },
    whatItIs:
      "Polished single-crystal silicon discs, 300mm across, that every logic and memory chip is printed on. Made by pulling a giant crystal ingot from molten silicon, slicing it, and polishing to atomic flatness.",
    whyNow:
      "Was in oversupply during the 2023–25 downturn, but the AI-driven fab buildout (logic + HBM) is absorbing capacity. GS sees the balance flipping from easing to tight through 2027 — one to watch, not yet a crisis.",
    players: [
      { name: "Shin-Etsu Chemical (JP)", note: "~30% share, industry leader" },
      { name: "SUMCO (JP)", note: "~25% share" },
      { name: "GlobalWafers (TW)", note: "~15–17%, expanding in US (Texas)" },
      { name: "SK Siltron (KR)", note: "~11–12%" },
      { name: "Soitec (FR)", note: "Engineered/SOI wafers niche" },
    ],
    investmentAngle:
      "Brutally capital-intensive oligopoly — not a startup game at the commodity wafer level. Where private companies play: engineered substrates (SOI, SiC, GaN templates), wafer reclaim/recycling, and inspection/metrology software. Watch for wafer tightness as a leading indicator of the whole cycle overheating.",
  },
  {
    id: "t-glass",
    zone: "materials",
    kind: "sheet",
    name: "T-Glass (Low-CTE Glass Cloth)",
    quarters: ["VT", "VT", "VT", "VT", "T", "T", "T", "T"],
    price: { lfl26: "20–30%", asp26: "—", lfl27: "0%", asp27: "—" },
    whatItIs:
      "Ultra-fine woven glass fiber cloth with a low coefficient of thermal expansion (CTE), used as the skeleton inside high-end copper-clad laminates and ABF substrates. Keeps giant AI chip packages from warping as they heat up.",
    whyNow:
      "The sleeper chokepoint of the AI buildout. One Japanese company (Nittobo) dominates the top grades, and demand from massive GPU/ASIC packages blew through capacity in 2025–26. GS flags it as very tight all of 2026, finally easing to just 'tight' in 2027 as new looms come online (the red box in the June update).",
    players: [
      { name: "Nitto Boseki / Nittobo (JP)", note: "~90%+ of top-grade low-CTE cloth — near-monopoly" },
      { name: "Asahi Kasei (JP)", note: "Related glass fabric / materials" },
      { name: "Taiwan Glass, CTG (TW/CN)", note: "Chasing qualification at lower grades" },
    ],
    investmentAngle:
      "A textbook single-point-of-failure in the supply chain — the kind of obscure material monopoly that makes the case for supply-chain intelligence tooling and for materials-science startups. Direct competition needs years of qualification; adjacent angle is substitution (glass-core substrates change the equation entirely — see ABF).",
  },
  {
    id: "ccl-copper-foil",
    zone: "materials",
    kind: "spool",
    name: "CCL Copper Foil (HVLP3+)",
    quarters: ["T", "T", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "0–5%", asp26: "5–10%", lfl27: "0–5%", asp27: "5–10%" },
    whatItIs:
      "Ultra-smooth electrolytic copper foil (HVLP = 'hyper very low profile', gen 3+) laminated onto CCL boards. At 800G+ signal speeds, microscopic roughness on the copper surface causes signal loss, so AI-era boards need the smoothest foil grades.",
    whyNow:
      "Not the loudest shortage, but persistently tight through 2027 — top grades are hard to make and only a few Japanese players are qualified. Mix shift (everything moving to HVLP3/4) drives ASPs up more than like-for-like prices.",
    players: [
      { name: "Mitsui Kinzoku (JP)", note: "Leader in HVLP high-end foil" },
      { name: "Furukawa Electric (JP)", note: "High-end foil #2" },
      { name: "Iljin Materials, SK Nexilis (KR)", note: "Volume players moving upmarket" },
    ],
    investmentAngle:
      "Another quiet Japanese materials duopoly at the top grade. Startup-relevant mostly as a lesson in where value pools in AI hardware: interconnect physics. Adjacent private opportunities are in signal-integrity simulation software and novel interconnect materials.",
  },
  {
    id: "tantalum-powder",
    zone: "materials",
    kind: "mound",
    name: "Tantalum Powder",
    quarters: ["B", "T", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "10%", asp26: "—", lfl27: "10%", asp27: "—" },
    whatItIs:
      "Refined tantalum metal powder, the core ingredient of tantalum capacitors — small, stable capacitors used heavily around GPUs and in power delivery on AI server boards.",
    whyNow:
      "AI server boards use far more (and larger) tantalum caps than classic servers. Mining and refining capacity is slow to add and geopolitically messy (much ore from DRC/Rwanda), so GS pencils in steady ~10%/yr price rises.",
    players: [
      { name: "Global Advanced Metals (AU/US)", note: "Major western refiner" },
      { name: "Ningxia Orient Tantalum (CN)", note: "Chinese leader" },
      { name: "KEMET/Yageo, Kyocera-AVX", note: "Downstream capacitor makers" },
    ],
    investmentAngle:
      "Critical-minerals angle: traceability, sourcing intelligence, and recycling of tantalum from e-waste are all venture-fundable themes. The commodity itself is a mining/refining play, not venture.",
  },
  {
    id: "inp-substrate",
    zone: "materials",
    kind: "wafer",
    name: "InP Substrate",
    accent: 0xc084fc,
    quarters: ["VT", "VT", "VT", "VT", "T", "T", "T", "T"],
    price: { lfl26: "15–20%", asp26: "—", lfl27: "15–20%", asp27: "—" },
    whatItIs:
      "Indium phosphide wafers — the compound semiconductor that the lasers inside optical transceivers are built on. Every 800G/1.6T optical module in a data center has InP-based lasers at its heart.",
    whyNow:
      "Optics demand exploded with AI cluster scale-out, and InP crystal growth is genuinely hard (small wafers, low yields, few suppliers). Flagged in the June update (red box) with 15–20% price increases both years — very tight through 2026.",
    players: [
      { name: "Sumitomo Electric (JP)", note: "Market leader" },
      { name: "AXT (US/CN)", note: "Key merchant supplier" },
      { name: "JX Advanced Metals (JP)", note: "Substrate supplier" },
      { name: "Coherent, Lumentum (US)", note: "Vertically integrated users" },
    ],
    investmentAngle:
      "Direct beneficiary of the optics supercycle. Venture angle is one level up: photonic integration startups (silicon photonics with InP lasers, heterogeneous integration), laser innovators, and anyone reducing InP content per bit. Also watch thin-film lithium niobate and other modulator materials.",
  },

  // ========================= ZONE 2 — FABS & EQUIPMENT =========================
  {
    id: "foundry",
    zone: "fab",
    kind: "machine",
    scale: 1.4,
    name: "Foundry (Leading Edge)",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "5% (TSMC)", asp26: "20%", lfl27: "4%", asp27: "18%" },
    whatItIs:
      "The factories that manufacture chips for fabless designers (Nvidia, AMD, Apple, the hyperscalers' custom ASICs). Leading edge = 3nm/2nm nodes plus advanced packaging (CoWoS) that stitches GPU + HBM together.",
    whyNow:
      "TSMC is effectively the only leading-edge foundry that matters for AI, and it's very tight through 2027 with no relief in GS's map. ASP hikes (~20%) come from node mix and pricing power. CoWoS packaging capacity has been THE gating factor on GPU supply.",
    players: [
      { name: "TSMC (TW)", note: "~90%+ of leading-edge AI silicon; the chokepoint" },
      { name: "Samsung Foundry (KR)", note: "Distant #2, fighting for 2nm credibility" },
      { name: "Intel Foundry (US)", note: "18A ramping, the geopolitical hedge" },
      { name: "SMIC (CN)", note: "China's leader, blocked from EUV" },
    ],
    investmentAngle:
      "You can't fund a TSMC competitor, but you can fund the picks and shovels around it: fab digital twins, yield-optimization ML, chip design automation (AI-assisted EDA), and multi-die/chiplet design tooling. Advanced packaging is where the architecture is being reinvented — startups in co-packaged optics and chiplet interconnect standards (UCIe) sit right on this fault line.",
  },
  {
    id: "spe-front-end",
    zone: "fab",
    kind: "machine",
    name: "SPE — Front-End Equipment",
    quarters: ["B", "B", "B", "B", "B", "B", "B", "B"],
    price: { lfl26: "N/A", asp26: "N/A", lfl27: "N/A", asp27: "N/A" },
    whatItIs:
      "The machines that make chips: lithography (ASML's EUV scanners), deposition, etch, and metrology. A single EUV machine costs $200M+ and ships in multiple 747s.",
    whyNow:
      "Interestingly NOT tight — GS has front-end equipment balanced right through 2027. Equipment makers add capacity ahead of fab construction, and lead times normalized after the 2021–22 crunch. The bottleneck moved downstream to packaging and materials.",
    players: [
      { name: "ASML (NL)", note: "EUV monopoly — 100% of leading-edge litho" },
      { name: "Applied Materials (US)", note: "Broadest portfolio" },
      { name: "Lam Research (US)", note: "Etch/deposition leader" },
      { name: "Tokyo Electron (JP)", note: "Coater/developer, etch" },
      { name: "KLA (US)", note: "Inspection/metrology dominance" },
    ],
    investmentAngle:
      "The majors spend ~$15B/yr combined on R&D — hard to out-engineer. Venture opportunities: computational metrology, AI defect classification, equipment health/predictive maintenance software, and component suppliers for new modalities (e-beam, hyper-NA optics). Also the export-control compliance stack for selling into a bifurcated world.",
  },
  {
    id: "spe-back-end",
    zone: "fab",
    kind: "machine",
    name: "SPE — Back-End (Packaging & Test)",
    quarters: ["B", "B", "B", "B", "T", "T", "T", "T"],
    price: { lfl26: "N/A", asp26: "N/A", lfl27: "N/A", asp27: "N/A" },
    whatItIs:
      "Equipment for the final steps: dicing wafers, bonding chips into packages (including the thermo-compression bonders that stack HBM), and testing. Historically the 'cheap' end of the fab — not anymore.",
    whyNow:
      "Advanced packaging (CoWoS, HBM stacking, hybrid bonding) turned back-end from an afterthought into a frontier. GS sees it tightening into 2027 as every HBM and GPU roadmap leans on more sophisticated bonding and test.",
    players: [
      { name: "ASMPT (HK/SG)", note: "Leader in TCB bonders for HBM" },
      { name: "BE Semiconductor / Besi (NL)", note: "Hybrid bonding leader" },
      { name: "Disco (JP)", note: "Dicing/grinding near-monopoly" },
      { name: "Advantest (JP)", note: "AI chip test dominance" },
      { name: "Kulicke & Soffa (US/SG)", note: "Bonding equipment" },
    ],
    investmentAngle:
      "The most venture-interesting corner of equipment: hybrid bonding, panel-level packaging, and co-packaged optics assembly are young enough for startups to matter. Test time per AI chip is exploding — anything that cuts test cost (ML-based test reduction, system-level test) has a real wedge.",
  },

  // ========================= ZONE 3 — COMPONENTS HALL =========================
  {
    id: "dram",
    zone: "components",
    kind: "chip",
    scale: 1.25,
    name: "DRAM / HBM",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "T", "T"],
    price: { lfl26: "250–300%", asp26: "300–350%", lfl27: "10–20%", asp27: "20–30%" },
    whatItIs:
      "Working memory. HBM (high-bandwidth memory) is DRAM dies stacked vertically and bonded next to the GPU — every AI accelerator needs a lot of it, and it eats 3x the wafer capacity of regular DRAM per bit.",
    whyNow:
      "THE shortage of this cycle. HBM cannibalized conventional DRAM capacity, and prices are up 250–300% like-for-like in 2026 — the red-boxed headline of the GS June update, with very-tight conditions now extending deep into 2027. Server RAM has become a materially scarce input to AI capex.",
    players: [
      { name: "SK Hynix (KR)", note: "~50%+ of HBM, Nvidia's lead supplier" },
      { name: "Samsung (KR)", note: "DRAM #1 overall, fighting back in HBM4" },
      { name: "Micron (US)", note: "~20–25%, strong HBM3E position" },
      { name: "CXMT (CN)", note: "China's challenger, legacy nodes" },
    ],
    investmentAngle:
      "A three-player oligopoly printing money — you invest around it, not in it. Venture angles: memory-tiering and CXL software that stretches scarce DRAM, KV-cache optimization for inference, memory-efficient model architectures, and processing-in-memory startups. When memory is 300% more expensive, software that saves memory is worth real money.",
  },
  {
    id: "nand",
    zone: "components",
    kind: "chip",
    name: "NAND Flash",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "T", "T"],
    price: { lfl26: "200–250%", asp26: "250–300%", lfl27: "10–20%", asp27: "20–30%" },
    whatItIs:
      "Non-volatile flash storage — the chips inside SSDs. AI clusters need huge, fast storage tiers for training data and checkpoints, driving a shift from hard drives to high-capacity enterprise SSDs.",
    whyNow:
      "Up 200–250% in 2026 after years of brutal oversupply — suppliers cut capex hard in the downturn, then AI storage demand (and HDD shortages pushing buyers to SSDs) hit a hollowed-out supply base. Red-boxed alongside DRAM in the June update.",
    players: [
      { name: "Samsung (KR)", note: "~35% share leader" },
      { name: "SK Hynix + Solidigm (KR)", note: "~20%+" },
      { name: "Kioxia (JP)", note: "~15–18%" },
      { name: "SanDisk (US)", note: "Recently split from WD" },
      { name: "Micron (US)", note: "~10–12%" },
    ],
    investmentAngle:
      "Same oligopoly logic as DRAM. Venture angles: storage software that squeezes more out of flash (compression, dedupe for AI datasets), data-loading/caching layers for GPU clusters, and flash-native database infrastructure. Storage cost per training run is a real budget line now.",
  },
  {
    id: "nearline-hdd",
    zone: "components",
    kind: "hdd",
    name: "Nearline HDD",
    quarters: ["T", "T", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "5–10%", asp26: "25–30%", lfl27: "5–15%", asp27: "5–10%" },
    whatItIs:
      "High-capacity (24–36TB) hard drives for cloud bulk storage — the cheap, cold tier under the SSDs. 'Nearline' = always spinning, but for data you read occasionally.",
    whyNow:
      "The forgotten shortage: HDD makers consolidated to three players and stopped adding capacity years ago. AI data retention (everything gets kept for training) collided with that discipline — lead times stretched to a year+, and ASPs jump 25–30% on mix shift to monster capacities.",
    players: [
      { name: "Seagate (US)", note: "~40–45% nearline; HAMR leader" },
      { name: "Western Digital (US)", note: "~35–40%" },
      { name: "Toshiba (JP)", note: "~15–20%" },
    ],
    investmentAngle:
      "A disciplined triopoly enjoying its best economics ever. Venture angle is disruption-adjacent: DNA/molecular storage moonshots, cold-storage-as-a-service economics, and data lifecycle management software that decides what's worth keeping when storage isn't free anymore.",
  },
  {
    id: "abf-substrate",
    zone: "components",
    kind: "board",
    name: "ABF Substrate",
    quarters: ["T", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "30–35%", asp26: "40–45%", lfl27: "45–50%", asp27: "55–60%" },
    whatItIs:
      "The high-end package substrate that sits between a big chip and the board — a miniature multi-layer circuit built with Ajinomoto Build-up Film (yes, the MSG company). AI packages are enormous, so each GPU eats the substrate area of dozens of laptop chips.",
    whyNow:
      "Accelerating shortage: GS shows prices up 30–35% in 2026 and then ANOTHER 45–50% in 2027 — one of the few segments getting worse, not better. Package sizes keep growing faster than substrate makers can add capacity, and yields drop as sizes grow.",
    players: [
      { name: "Ajinomoto (JP)", note: "~95%+ of the ABF film itself — famous monopoly" },
      { name: "Ibiden (JP)", note: "Substrate leader, key Nvidia supplier" },
      { name: "Shinko Electric (JP)", note: "#2, Intel-heavy" },
      { name: "Unimicron, Nan Ya PCB (TW)", note: "Taiwan volume" },
      { name: "AT&S (AT)", note: "European player" },
    ],
    investmentAngle:
      "Watch glass-core substrates — Intel, Samsung and a wave of startups are trying to replace organic ABF substrates with glass, which would reshuffle this whole segment (and T-glass upstream). Substrate inspection AI and panel-level manufacturing tooling are fundable adjacencies.",
  },
  {
    id: "ccl",
    zone: "components",
    kind: "board",
    name: "CCL (Copper-Clad Laminate)",
    quarters: ["T", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "35–40%", asp26: "45–50%", lfl27: "45–50%", asp27: "55–60%" },
    whatItIs:
      "The raw board material — resin + glass cloth + copper foil sandwich — that PCBs are made from. AI servers need exotic 'ultra low loss' grades to carry 224G signals between GPUs without degradation.",
    whyNow:
      "Steepest price curve in the whole exhibit alongside ABF: +35–40% in 2026, +45–50% more in 2027. High-grade CCL is gated by its own inputs (T-glass, HVLP foil — both upstream in Zone 1) and only a few makers are qualified for the top speed grades.",
    players: [
      { name: "Elite Material / EMC (TW)", note: "Ultra-low-loss leader, the AI CCL name" },
      { name: "Panasonic (JP)", note: "Megtron series, high-end incumbent" },
      { name: "TUC (TW)", note: "Fast follower" },
      { name: "Doosan (KR)", note: "Korean player" },
      { name: "Shengyi (CN)", note: "China volume leader moving up" },
    ],
    investmentAngle:
      "The compounding-shortage story: CCL inherits scarcity from T-glass AND copper foil, then passes it to PCBs. For a VC it's mostly a signal — materials qualification moats are 3–5 years deep. Adjacent: simulation software for signal integrity at 224G+, and novel low-loss dielectric materials startups.",
  },
  {
    id: "pcb",
    zone: "components",
    kind: "board",
    name: "PCB (AI Server)",
    quarters: ["T", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "20–25%", asp26: "25–30%", lfl27: "25–30%", asp27: "30–35%" },
    whatItIs:
      "The printed circuit boards themselves — AI accelerator baseboards are 20–30 layer monsters with back-drilling and exotic materials, several times the value of a normal server board.",
    whyNow:
      "Very tight from Q2 2026 through 2027. Each GPU generation adds layers and material grade; capacity for the high-layer-count boards is concentrated in a handful of Taiwanese and US makers, and rack-scale designs (NVL-style) multiplied board content per system.",
    players: [
      { name: "WUS Printed Circuit (CN/TW)", note: "Key AI board supplier" },
      { name: "Gold Circuit / GCE (TW)", note: "AI server boards" },
      { name: "TTM Technologies (US)", note: "US flag carrier, defense + AI" },
      { name: "Ibiden (JP)", note: "High-end boards + substrates" },
      { name: "Tripod, Unimicron (TW)", note: "Volume players" },
    ],
    investmentAngle:
      "PCB manufacturing is being dragged upmarket — AI inspection (AOI 2.0), automated design-for-manufacturing checks, and US reshoring of high-end board capacity (CHIPS-adjacent) all have startup activity worth tracking.",
  },
  {
    id: "mlcc",
    zone: "components",
    kind: "mound",
    accent: 0xfbbf24,
    name: "MLCC (Capacitors)",
    quarters: ["B", "T", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "0–5%", asp26: "10–15%", lfl27: "0–5%", asp27: "10–15%" },
    whatItIs:
      "Multi-layer ceramic capacitors — rice-grain-sized components that smooth power delivery. A single AI server carries tens of thousands of them; the high-capacitance grades near the GPU are the constrained ones.",
    whyNow:
      "Tight but orderly: like-for-like prices barely move, but ASPs rise 10–15% because AI demands the biggest, highest-spec parts. Classic mix-shift story — the commodity end is fine, the premium end is booked out.",
    players: [
      { name: "Murata (JP)", note: "~40% share, high-end leader" },
      { name: "Samsung Electro-Mechanics (KR)", note: "~20%+" },
      { name: "TDK, Taiyo Yuden (JP)", note: "High-cap specialists" },
      { name: "Yageo (TW)", note: "Consolidator (owns KEMET)" },
    ],
    investmentAngle:
      "Mature oligopoly, low venture surface. The interesting motion is one level up: power delivery architecture is being redesigned (48V→800V DC racks, vertical power delivery), which changes what passives are needed — see Power Semis next door.",
  },
  {
    id: "power-semis",
    zone: "components",
    kind: "chip",
    accent: 0x34d399,
    name: "Power Semiconductors",
    quarters: ["E", "B", "B", "B", "T", "T", "T", "T"],
    price: { lfl26: "0–10%", asp26: "0–10%", lfl27: "0–5%", asp27: "0–5%" },
    whatItIs:
      "Chips that convert and switch electricity — from grid power down through the rack to the volts feeding each GPU. Includes silicon MOSFETs, and increasingly SiC/GaN for higher efficiency at data-center power densities.",
    whyNow:
      "The 'tightening could spread here' call in the GS note: balanced today (still digesting the EV/industrial glut) but flips tight in 2027 as 100kW+ racks and 800VDC architectures soak up capacity. Early in its cycle relative to memory.",
    players: [
      { name: "Infineon (DE)", note: "#1 power, Nvidia 800VDC partner" },
      { name: "onsemi (US)", note: "SiC leader" },
      { name: "STMicro (IT/FR)", note: "SiC + silicon" },
      { name: "Monolithic Power / MPS (US)", note: "GPU voltage regulators — huge AI winner" },
      { name: "Navitas, Vicor (US)", note: "GaN / power modules challengers" },
    ],
    investmentAngle:
      "One of the best venture surfaces in the map: data center power is being rebuilt end-to-end (800VDC, solid-state transformers, vertical power delivery, GaN). Startups here ride the same capex wave as GPUs but with far less competition for deals. If GS is right about 2027 tightening, incumbent capacity won't cover it.",
  },
  {
    id: "analog-semis",
    zone: "components",
    kind: "chip",
    accent: 0x22d3ee,
    name: "Analog Semiconductors",
    quarters: ["B", "B", "T", "T", "T", "T", "T", "T"],
    price: { lfl26: "0–10%", asp26: "0–10%", lfl27: "0–5%", asp27: "0–5%" },
    whatItIs:
      "The interface chips between the physical world and digital logic: sensing, signal conditioning, clocking, power management ICs. Boring, essential, everywhere — hundreds per server.",
    whyNow:
      "Same story as power semis: coming out of an inventory glut, tightening from mid-2026 (ex-China). Analog runs on older nodes at high margins, and capacity discipline plus AI/industrial recovery drives the squeeze.",
    players: [
      { name: "Texas Instruments (US)", note: "~19% share, own-fab king" },
      { name: "Analog Devices (US)", note: "~13%, high-performance leader" },
      { name: "Skyworks, Qorvo (US)", note: "RF specialists" },
      { name: "Renesas (JP)", note: "Mixed-signal + MCU" },
    ],
    investmentAngle:
      "Analog design talent is scarce and the incumbents are slow — chip startups doing power management, sensing, or clocking for AI infrastructure can carve real niches. Also watch AI-assisted analog design tools; analog layout is one of the last un-automated corners of chip design.",
  },

  // ========================= ZONE 4 — DATA CENTER HALL =========================
  {
    id: "ai-accelerator",
    zone: "datacenter",
    kind: "rack",
    scale: 1.3,
    name: "AI Accelerator Rack (GPU/ASIC)",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "—", asp26: "—", lfl27: "—", asp27: "—" },
    whatItIs:
      "The center of gravity: rack-scale AI systems (Nvidia NVL-class, AMD Instinct, hyperscaler custom ASICs like TPU/Trainium). Everything else in this world exists to feed these racks. Not a row in the GS exhibit — it's the demand source causing every other row.",
    whyNow:
      "Hyperscaler capex is running at $500B+/yr and every component shortage in this map traces back to these racks: HBM, CoWoS, substrates, optics, power. Allocation, not price, is the constraint language here.",
    players: [
      { name: "Nvidia (US)", note: "~80%+ of merchant AI compute" },
      { name: "Google TPU / Broadcom", note: "Biggest custom ASIC program" },
      { name: "AWS Trainium / Marvell+Alchip", note: "Scaling fast" },
      { name: "AMD (US)", note: "Merchant #2" },
      { name: "Cerebras, Groq, SambaNova", note: "Venture-backed challengers" },
    ],
    investmentAngle:
      "The apex predator's table scraps are still huge: inference-optimized silicon, interconnect/networking startups, GPU orchestration and utilization software, neocloud infrastructure. The custom-ASIC wave (every hyperscaler doing its own chip) is the structural shift — it redistributes value to design services, IP, and chiplet ecosystems.",
  },
  {
    id: "optical-devices",
    zone: "datacenter",
    kind: "transceiver",
    name: "Optical Devices (Transceivers)",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "10–15%", asp26: "15–20%", lfl27: "10–15%", asp27: "15–20%" },
    whatItIs:
      "The pluggable modules (800G, 1.6T) that convert electrical signals to light and back, connecting every GPU to the cluster network. A big AI cluster uses several transceivers per GPU — millions of units.",
    whyNow:
      "Very tight through the entire 2026–27 window with rising prices — rare for optics, which historically deflated ~15%/yr. Scale-out networking demand (more bandwidth per GPU every generation) outran laser and module capacity, with InP substrates (Zone 1) as the upstream gate.",
    players: [
      { name: "Innolight (CN)", note: "~30%+ share leader" },
      { name: "Eoptolink (CN)", note: "Fast-growing #2" },
      { name: "Coherent (US)", note: "Western leader, own InP fab" },
      { name: "Lumentum (US)", note: "Lasers + modules" },
      { name: "Broadcom (US)", note: "DSPs + co-packaged optics" },
    ],
    investmentAngle:
      "The richest venture territory in the map: co-packaged optics, linear-drive pluggables, silicon photonics startups, and optical circuit switching (following Google's lead) are all live battlegrounds. The China-concentration of module supply (~60%+) also makes western optics startups strategically valuable.",
  },
  {
    id: "optical-cables",
    zone: "datacenter",
    kind: "spool",
    accent: 0xf472b6,
    name: "Optical Cables (Fiber)",
    quarters: ["VT", "VT", "VT", "VT", "VT", "VT", "VT", "VT"],
    price: { lfl26: "15–20%", asp26: "20–25%", lfl27: "15–20%", asp27: "20–25%" },
    whatItIs:
      "The fiber itself — millions of kilometers of it inside and between data centers. AI clusters are wiring-dense: a single large cluster can consume as much fiber as a small country's telecom buildout.",
    whyNow:
      "Very tight both years with 15–20% price rises — fiber went from deflationary commodity to allocated material. Data-center interconnect (linking campuses into multi-GW training regions) stacks on top of intra-cluster demand.",
    players: [
      { name: "Corning (US)", note: "~40% of premium fiber; the name to know" },
      { name: "Prysmian (IT)", note: "Cable systems giant" },
      { name: "Fujikura, Furukawa, Sumitomo (JP)", note: "The Japanese trio, rod & fiber" },
      { name: "YOFC (CN)", note: "China leader" },
    ],
    investmentAngle:
      "Commodity-turned-scarce. Venture angles: hollow-core fiber startups (lower latency — traders already pay for it, AI clusters next), automated fiber installation/robotics, and fiber-sensing software. Also a reminder that 'boring' physical-layer companies re-rate hard in this cycle.",
  },
  {
    id: "optical-connectors",
    zone: "datacenter",
    kind: "panelbox",
    name: "Optical Connectors",
    quarters: ["VT", "VT", "VT", "VT", "T", "T", "T", "T"],
    price: { lfl26: "0–5%", asp26: "10–15%", lfl27: "0–5%", asp27: "10–15%" },
    whatItIs:
      "The precision-molded plugs and ferrules (MPO/MTP style) that terminate fiber — tiny parts requiring sub-micron alignment so light passes between fibers with minimal loss.",
    whyNow:
      "Very tight in 2026 easing to tight in 2027. Every transceiver and patch panel needs them, and the high-precision ferrule supply chain (dominated by a few Japanese makers) scales slowly. ASP growth comes from higher-fiber-count formats.",
    players: [
      { name: "Senko (JP)", note: "Connector leader" },
      { name: "US Conec (US)", note: "MTP ferrule specialist" },
      { name: "Amphenol (US)", note: "Interconnect giant rolling up the space" },
      { name: "NTT-AT, Kyocera (JP)", note: "Precision components" },
    ],
    investmentAngle:
      "Small segment, big lesson: precision manufacturing at scale is the recurring moat in this hall. Startup surface is modest — expansion-beam connectors, self-cleaning/inspection tools, and robotic fiber termination are the niches.",
  },
];

export const TIGHTNESS = {
  VT: { label: "Very tight", color: 0xff6b4a, css: "#ff6b4a" },
  T:  { label: "Tight", color: 0xffd93d, css: "#ffd93d" },
  B:  { label: "Balanced", color: 0x7ec97e, css: "#7ec97e" },
  E:  { label: "Easing", color: 0x9b8ec4, css: "#9b8ec4" },
  O:  { label: "Oversupply", color: 0x5b8a9e, css: "#5b8a9e" },
};

export const QUARTER_LABELS = ["1Q26", "2Q26", "3Q26", "4Q26", "1Q27", "2Q27", "3Q27", "4Q27"];
// "Now" for glow color purposes: 3Q 2026 => index 2
export const NOW_INDEX = 2;
