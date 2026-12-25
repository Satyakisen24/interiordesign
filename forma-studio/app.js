// Dark / Light Architectural Studio Theme Toggle
const themeToggle = document.getElementById("themeToggle");
const rootEl = document.documentElement;

themeToggle.addEventListener("click", () => {
  const isDark = rootEl.getAttribute("data-theme") === "dark";
  rootEl.setAttribute("data-theme", isDark ? "light" : "dark");
  themeToggle.textContent = isDark ? "◐ Studio Dark" : "☀ Warm Bone";
});

// Mobile Navigation
const mobileBtn = document.getElementById("mobileBtn");
const navMenu = document.getElementById("navMenu");
mobileBtn.addEventListener("click", () => navMenu.classList.toggle("open"));
navMenu.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => navMenu.classList.remove("open"));
});

// Hero Showcase Switcher
const heroSlides = [
  {
    img: "assets/hero-penthouse.jpg",
    tag: "RESIDENTIAL PENTHOUSE • 4,100 SQ FT",
    title: "Hudson Yards Concrete & Oak Loft"
  },
  {
    img: "assets/workspace-studio.jpg",
    tag: "CREATIVE WORKSPACE • 8,200 SQ FT",
    title: "Alder Creative Studio Headquarters"
  },
  {
    img: "assets/hospitality-lobby.jpg",
    tag: "BOUTIQUE HOSPITALITY • 3,600 SQ FT",
    title: "The Vespera Boutique Hotel Lobby"
  }
];

document.querySelectorAll(".slide-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".slide-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    const s = heroSlides[Number(pill.dataset.slide)];
    document.getElementById("heroSlideImg").src = s.img;
    document.getElementById("heroSlideTag").textContent = s.tag;
    document.getElementById("heroSlideTitle").textContent = s.title;
  });
});

// Engineering Standards Matrix
const standardsData = {
  living: [
    { val: "36\" – 44\"", title: "Primary Walkways", desc: "Unobstructed circulation corridors between major seating zones and architectural openings." },
    { val: "16\" – 18\"", title: "Coffee Table Reach", desc: "Optimal ergonomic reach distance from sofa cushion edge to table perimeter." },
    { val: "57\" Center", title: "Art Hanging Datum", desc: "Museum-standard eye-level datum line maintaining visual horizon continuity across rooms." },
    { val: "3 Layers", title: "Lighting Hierarchy", desc: "Ambient cove wash, 30° directional art spots, and low-glare reading lamps." }
  ],
  kitchen: [
    { val: "42\" – 48\"", title: "Island Aisle Clearance", desc: "Allows appliance doors to swing fully while a second cook passes effortlessly behind." },
    { val: "36\" High", title: "Counter Ergonomics", desc: "Standard prep height with 12–15\" cantilevered knee overhang for island barstools." },
    { val: "2% Slope", title: "Wet-Room Drainage", desc: "Precision subfloor laser pitch toward concealed linear stone drains for curbless showers." },
    { val: "600+ CFM", title: "Silent Extraction", desc: "Remote-mounted inline hood blowers achieving whisper-quiet culinary ventilation." }
  ],
  commercial: [
    { val: "0.75+ NRC", title: "Acoustic Absorption", desc: "Slatted timber baffles backed with recycled mineral wool eliminate open-office echo." },
    { val: "300 – 500 lx", title: "Task Illuminance", desc: "Glare-free UGR < 19 linear desk lighting calibrated to reduce visual fatigue." },
    { val: "STC 48+", title: "Glass Sound Isolation", desc: "Double-glazed acoustic partitions with drop seals for confidential boardrooms." },
    { val: "100k Martindale", title: "Contract Textiles", desc: "Commercial-grade stain-resistant wool & leather engineered for decade-long wear." }
  ],
  wellness: [
    { val: "0 g/L VOC", title: "Clean Air Finishes", desc: "Mineral silicate paints, plant-oil wood sealers, and formaldehyde-free cabinetry cores." },
    { val: "2700K – 4000K", title: "Circadian Tuning", desc: "Automated tunable LED drivers aligning indoor warmth with natural solar rhythms." },
    { val: "FSC 100%", title: "Certified Timber", desc: "Responsibly harvested white oak, American walnut, and reclaimed architectural teak." },
    { val: "Biophilic 14%", title: "Living Greenery", desc: "Integrated architectural planters with sub-irrigation improving air purity and focus." }
  ]
};

function renderStandards(key) {
  const grid = document.getElementById("stdGrid");
  grid.innerHTML = standardsData[key]
    .map(
      (item) => `
      <article class="std-card">
        <span class="std-value">${item.val}</span>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </article>`
    )
    .join("");
}
renderStandards("living");

document.querySelectorAll(".std-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".std-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    renderStandards(tab.dataset.std);
  });
});

// Project Category Filters
document.querySelectorAll(".proj-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".proj-filter").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const cat = btn.dataset.cat;
    document.querySelectorAll(".work-card").forEach((card) => {
      const show = cat === "all" || card.dataset.cat === cat;
      card.classList.toggle("hidden", !show);
    });
  });
});

// Spec Sheet Modal
const workSpecs = {
  penthouse: {
    cat: "Residential Architecture",
    title: "Hudson Yards Concrete & Oak Loft",
    img: "assets/hero-penthouse.jpg",
    table: [
      { k: "Area", v: "4,100 sq ft" },
      { k: "Timeline", v: "28 Weeks" },
      { k: "Acoustic", v: "STC 52 Glass" },
      { k: "Lighting", v: "Lutron 2700K" }
    ],
    summary:
      "A double-corner sky residence transformed with acoustic white oak ceiling slats, board-formed architectural concrete, and thermally broken black steel glazing framing panoramic dusk views.",
    bullets: [
      "Custom quarter-sawn white oak ceiling baffles integrating linear HVAC slot diffusers",
      "Honed dark basalt slab hearth and low-profile cognac aniline leather modular seating",
      "Motorized Lutron Palladiom shading integrated directly into recessed ceiling pockets",
      "Radiant hydronic subfloor beneath honed slate tiles"
    ]
  },
  workspace: {
    cat: "Commercial Workplace",
    title: "Alder Creative Studio Headquarters",
    img: "assets/workspace-studio.jpg",
    table: [
      { k: "Area", v: "8,200 sq ft" },
      { k: "Timeline", v: "20 Weeks" },
      { k: "Acoustic", v: "0.80 NRC" },
      { k: "Seating", v: "48 Workstations" }
    ],
    summary:
      "Designed to eliminate open-office fatigue, Alder's headquarters pairs warm timber acoustic baffling with smoked-glass acoustic pods and biophilic olive-tree breakout zones.",
    bullets: [
      "Custom 16-foot poured terrazzo conference table with concealed floor-box power",
      "Acoustic felt-backed oak baffles reducing ambient speech reverberation by 62%",
      "Circadian tunable overhead linear pendants synced to daylight sensors",
      "Indoor mature olive trees housed in breathable mineral planters"
    ]
  },
  lobby: {
    cat: "Boutique Hospitality",
    title: "The Vespera Boutique Hotel Lobby",
    img: "assets/hospitality-lobby.jpg",
    table: [
      { k: "Area", v: "3,600 sq ft" },
      { k: "Timeline", v: "22 Weeks" },
      { k: "Durability", v: "100k+ Martindale" },
      { k: "Certification", v: "WELL Silver" }
    ],
    summary:
      "An intimate neighborhood living room for travelers—featuring fluted dark basalt reception architecture, sculpted travertine banquettes, and layered theatrical lighting.",
    bullets: [
      "CNC-fluted solid dark basalt reception monolith with warm recessed toe-kick LED",
      "Custom travertine and bouclé island lounge clusters wired with discreet USB-C ports",
      "Lush subtropical indoor planters acting as natural wayfinding dividers",
      "Low-glare pin-spot ceiling optics emphasizing natural stone textures"
    ]
  },
  kitchen: {
    cat: "Culinary Architecture",
    title: "Pietra Grey Monolith Kitchen",
    img: "assets/modern-kitchen.jpg",
    table: [
      { k: "Area", v: "620 sq ft" },
      { k: "Timeline", v: "14 Weeks" },
      { k: "Ventilation", v: "900 CFM Inline" },
      { k: "Work Aisle", v: "44 Inches" }
    ],
    summary:
      "A hyper-functional minimalist kitchen where charcoal-stained rift oak cabinetry frames a monolithic honed Pietra Grey marble island and blackened steel open display shelving.",
    bullets: [
      "Zero-handle push-to-open matte charcoal oak tall pantry wall",
      "Flush-mounted induction cooktop integrated directly into honed Pietra Grey stone",
      "Blackened raw steel ceiling-hung shelving with concealed 2700K LED strip",
      "Counter-depth integrated wine column and hidden prep scullery"
    ]
  },
  courtyard: {
    cat: "Biophilic Architecture",
    title: "Courtyard Biophilic Atrium House",
    img: "assets/biophilic-courtyard.jpg",
    table: [
      { k: "Area", v: "2,950 sq ft" },
      { k: "Timeline", v: "24 Weeks" },
      { k: "Rating", v: "LEED Gold" },
      { k: "Glazing", v: "Zero-Threshold" }
    ],
    summary:
      "Blurring interior and landscape, pocket-retracting glass walls open the central slate living pavilion directly into a shaded drought-tolerant garden courtyard.",
    bullets: [
      "Continuous thermal-mass cleft slate paving running seamlessly indoors to outdoors",
      "FSC-certified architectural teak and weather-resistant Belgian linen lounge furniture",
      "Passive solar overhang angles blocking summer noon heat while welcoming winter light",
      "Zero-VOC natural lime plaster walls regulating passive indoor humidity"
    ]
  }
};

const specModal = document.getElementById("specModal");
document.querySelectorAll(".spec-trigger").forEach((btn) => {
  btn.addEventListener("click", () => {
    const d = workSpecs[btn.dataset.work];
    if (!d) return;
    document.getElementById("specImg").src = d.img;
    document.getElementById("specImg").alt = d.title;
    document.getElementById("specCat").textContent = d.cat;
    document.getElementById("specTitle").textContent = d.title;
    document.getElementById("specSummary").textContent = d.summary;
    document.getElementById("specTable").innerHTML = d.table
      .map((row) => `<div><small>${row.k}</small><strong>${row.v}</strong></div>`)
      .join("");
    document.getElementById("specBullets").innerHTML = d.bullets
      .map((b) => `<li>${b}</li>`)
      .join("");
    specModal.classList.add("open");
    specModal.setAttribute("aria-hidden", "false");
  });
});

const closeSpec = () => {
  specModal.classList.remove("open");
  specModal.setAttribute("aria-hidden", "true");
};
document.getElementById("specClose").addEventListener("click", closeSpec);
specModal.addEventListener("click", (e) => {
  if (e.target === specModal) closeSpec();
});

// Interactive 3-Step Style Finder
const quizState = { mood: "calm", material: "oak", priority: "entertain" };

const styleProfiles = {
  calm: {
    title: "Warm Architectural Minimalism",
    desc: "Clean structural lines softened by natural wood grain, textured linen upholstery, and concealed warm-dim architectural coves.",
    palette: ["#f4f2ed", "#d2b895", "#8b6d52", "#26292e"],
    light: "2700K indirect coves + CRI 95 glare-free spots"
  },
  bold: {
    title: "Sculptural Monolithic Modern",
    desc: "Dramatic stone volumes, architectural concrete, blackened steel sightlines, and high-contrast gallery lighting that command presence.",
    palette: ["#181b20", "#595e66", "#c45b3b", "#e8e3da"],
    light: "2700K–3000K focused accent beams + linear grazers"
  },
  organic: {
    title: "Biophilic Japandi Sanctuary",
    desc: "Earthy mineral plasters, low-slung timber silhouettes, indoor botanicals, and seamless indoor-outdoor daylight flow.",
    palette: ["#efeae1", "#b7a58d", "#6e7764", "#4b3b2e"],
    light: "Circadian tunable 2700K–3500K + filtered natural daylight"
  },
  sleek: {
    title: "Swiss Precision Contemporary",
    desc: "Flush concealed joinery, acoustic timber slat ceilings, disciplined geometry, and whisper-quiet functional efficiency.",
    palette: ["#f7f7f5", "#c8ccd1", "#484d54", "#121417"],
    light: "Recessed trimless micro-downlights + continuous slot LED"
  }
};

const materialNotes = {
  oak: "Rift-cut white oak joinery, bouclé seating, honed limestone",
  concrete: "Board-formed concrete planes, blackened steel frames, saddle leather",
  stone: "Unfilled Roman travertine plinths, terracotta clay, raw flax linen",
  slate: "Cleft charcoal slate floors, smoked walnut millwork, cognac leather"
};

function updateStyleResult() {
  const prof = styleProfiles[quizState.mood];
  document.getElementById("resTitle").textContent = prof.title;
  document.getElementById("resDesc").textContent = prof.desc;
  document.getElementById("resLight").textContent = prof.light;
  document.getElementById("resPieces").textContent = materialNotes[quizState.material];
  document.getElementById("resPalette").innerHTML = prof.palette
    .map((hex) => `<span style="background:${hex}"></span>`)
    .join("");
}

document.querySelectorAll(".quiz-options").forEach((group) => {
  const key = group.dataset.group;
  group.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      group.querySelectorAll(".quiz-opt").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      quizState[key] = btn.dataset.val;
      updateStyleResult();
    });
  });
});

document.getElementById("applyStyleBtn").addEventListener("click", () => {
  const title = document.getElementById("resTitle").textContent;
  const pieces = document.getElementById("resPieces").textContent;
  const briefField = document.getElementById("fBrief");
  briefField.value = `Style Direction: ${title}\nKey Materials: ${pieces}\nPriority: ${quizState.priority}\n\nAdditional details: `;
});

// Brief Form Submission
document.getElementById("briefForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const confirmEl = document.getElementById("briefConfirm");
  const name = document.getElementById("fName").value.trim();
  const sector = document.getElementById("fSector").value;
  confirmEl.textContent = `Brief logged for ${name || "your project"} (${sector}). Our Principal Architect will send your feasibility review within 48 hours.`;
  confirmEl.classList.add("show");
  e.target.reset();
});
