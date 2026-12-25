const header = document.getElementById("siteHeader");
const mobileToggle = document.getElementById("mobileToggle");
const navLinks = document.getElementById("navLinks");

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 40);
});

mobileToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

// Portfolio filtering
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const category = btn.dataset.filter;

    projectCards.forEach((card) => {
      const match = category === "all" || card.dataset.category === category;
      card.classList.toggle("hidden", !match);
    });
  });
});

// Case Study Modal Data
const caseStudies = {
  salon: {
    category: "Living & Salon Architecture",
    title: "The Saint-Germain Salon",
    img: "assets/hero-living.jpg",
    specs: [
      { label: "Location", value: "Upper East Side, NY" },
      { label: "Floor Area", value: "3,400 sq ft" },
      { label: "Duration", value: "24 Weeks" },
      { label: "Scope", value: "Full Gut + FF&E" }
    ],
    narrative:
      "Designed for art collectors seeking warmth without visual clutter, this pre-war residence was opened up along its primary south-facing window axis. A monolithic honed travertine hearth anchors the room while curved ivory bouclé seating preserves effortless flow.",
    highlights: [
      "Custom hand-carved Roman travertine fireplace surround with concealed wood storage",
      "Wide-plank European white oak herringbone flooring finished in matte natural oil",
      "Layered 2700K Lutron HomeWorks dimming scenes from bright gallery mode to evening candlelight",
      "Double-layered sheer Belgian linen drapery for soft daylight diffusion and acoustic dampening"
    ]
  },
  kitchen: {
    category: "Culinary Architecture",
    title: "Calacatta & Fluted Walnut Kitchen",
    img: "assets/kitchen-marble.jpg",
    specs: [
      { label: "Location", value: "Tribeca, NY" },
      { label: "Floor Area", value: "680 sq ft" },
      { label: "Duration", value: "16 Weeks" },
      { label: "Scope", value: "Bespoke Millwork" }
    ],
    narrative:
      "We transformed an enclosed galley kitchen into an architectural entertaining centerpiece. Book-matched Calacatta Viola marble forms a waterfall monolith island, softened by custom quarter-sawn fluted American walnut cabinetry.",
    highlights: [
      "42-inch perimeter walkway clearances engineered around a true chef's work triangle",
      "Integrated panel-ready refrigeration and concealed pocket appliance pantry",
      "Unlacquered living brass bridge faucet and custom edge-pull hardware",
      "High-CRI 97 under-cabinet and toe-kick task lighting for shadow-free prep"
    ]
  },
  bedroom: {
    category: "Primary Suite Sanctuary",
    title: "The Limewash Sanctuary Suite",
    img: "assets/bedroom-suite.jpg",
    specs: [
      { label: "Location", value: "Pacific Heights, SF" },
      { label: "Floor Area", value: "520 sq ft" },
      { label: "Duration", value: "10 Weeks" },
      { label: "Scope", value: "Suite & Styling" }
    ],
    narrative:
      "Conceived around restorative sleep hygiene and tactile simplicity, this suite replaces glossy drywall with breathable mineral limewash plaster and acoustic wool-linen textiles that absorb street noise.",
    highlights: [
      "Zero-VOC artisan limewash plaster in warm oat undertone for subtle depth in morning light",
      "Floating honed travertine nightstands paired with warm bronze swing-arm reading sconces",
      "Motorized concealed ceiling pockets housing sheer linen + 100% blackout wool drapery",
      "Custom upholstered Belgian linen platform bed with integrated acoustic headboard"
    ]
  },
  bath: {
    category: "Bath & Wellness Spa",
    title: "Monolith Limestone Wet Spa",
    img: "assets/bathroom-spa.jpg",
    specs: [
      { label: "Location", value: "Aspen, CO" },
      { label: "Floor Area", value: "340 sq ft" },
      { label: "Duration", value: "14 Weeks" },
      { label: "Scope", value: "Wet-Room Architecture" }
    ],
    narrative:
      "Inspired by Roman thermal baths, every vertical and horizontal plane is clad in slip-resistant honed limestone. Indirect architectural cove lighting washes the arched niche without visible fixtures.",
    highlights: [
      "Curbless zero-threshold wet zone with linear concealed stone slot drain",
      "Hydronic radiant floor and heated towel wall warming stone surfaces year-round",
      "Sculptural carved stone soaking tub positioned to capture mountain daylight",
      "Thermostatic concealed valve trim in brushed warm bronze"
    ]
  },
  dining: {
    category: "Formal Dining Atelier",
    title: "Travertine & Saddle Leather Dining",
    img: "assets/dining-atelier.jpg",
    specs: [
      { label: "Location", value: "Beverly Hills, CA" },
      { label: "Floor Area", value: "460 sq ft" },
      { label: "Duration", value: "12 Weeks" },
      { label: "Scope", value: "Custom Furniture" }
    ],
    narrative:
      "Built for long, unhurried dinner gatherings, this dining atelier balances sculptural minimalism with ergonomic comfort—featuring curved saddle-leather seating and warm dim-to-warm pendant illumination.",
    highlights: [
      "Bespoke 11-foot chamfered travertine dining table seated on twin monolithic pedestals",
      "Commissioned large-scale textured mineral plaster relief artwork for acoustic absorption",
      "Sculptural brass and alabaster pendant hung precisely 32 inches above table height",
      "Integrated concealed wine & glassware credenza in smoked European oak"
    ]
  }
};

const modal = document.getElementById("caseModal");
const modalClose = document.getElementById("modalClose");

document.querySelectorAll(".case-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const data = caseStudies[btn.dataset.project];
    if (!data) return;

    document.getElementById("modalImg").src = data.img;
    document.getElementById("modalImg").alt = data.title;
    document.getElementById("modalCategory").textContent = data.category;
    document.getElementById("modalTitle").textContent = data.title;
    document.getElementById("modalNarrative").textContent = data.narrative;

    document.getElementById("modalSpecs").innerHTML = data.specs
      .map((s) => `<div><small>${s.label}</small><strong>${s.value}</strong></div>`)
      .join("");

    document.getElementById("modalHighlights").innerHTML = data.highlights
      .map((item) => `<li>${item}</li>`)
      .join("");

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

const closeModal = () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
};

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
});

// Material Library Interactive Swatches
const materials = {
  travertine: {
    title: "Honed Roman Travertine",
    desc: "Quarried near Tivoli, vein-cut Roman travertine brings quiet geological rhythm and warm ivory-sand undertones. Honed to a satin matte finish, it diffuses daylight softly without harsh specular glare.",
    use: "Fireplace surrounds, dining tables, bath vanities",
    care: "Penetrating matte sealer; pH-neutral stone wash",
    pair: "Smoked oak, unlacquered brass, ivory bouclé",
    gradient: "linear-gradient(135deg, #e5dac8 0%, #cfc0a8 50%, #dfd4c2 100%)"
  },
  walnut: {
    title: "Fluted American Walnut",
    desc: "Quarter-sawn FSC-certified walnut milled in vertical architectural fluting adds tactile shadow play and acoustic warmth to kitchens, wardrobes, and paneled salons.",
    use: "Kitchen islands, library millwork, feature walls",
    care: "Natural plant-oil rub; periodic dry microfiber dusting",
    pair: "Calacatta Viola marble, limewash plaster, bronze",
    gradient: "linear-gradient(135deg, #694933 0%, #4b3222 60%, #7c583e 100%)"
  },
  brass: {
    title: "Unlacquered Living Brass",
    desc: "Free of synthetic clear coats, solid unlacquered brass develops an authentic, warm honey-bronze patina wherever hands touch—giving doors, faucets, and sconces timeless character.",
    use: "Cabinet pulls, plumbing fixtures, custom lighting",
    care: "Allow natural oxidation or buff lightly with beeswax",
    pair: "Honed limestone, deep charcoal slate, cream linen",
    gradient: "linear-gradient(135deg, #c9a76a 0%, #8f6f3b 55%, #dfbe84 100%)"
  },
  limewash: {
    title: "Artisan Mineral Limewash",
    desc: "Crafted from aged slaked lime and natural earth pigments, hand-brushed limewash breathes naturally, regulates indoor humidity, and produces velvety tonal movement across walls.",
    use: "Living salons, bedrooms, ceiling vaults",
    care: "Zero-VOC mineral finish; spot-touchable with sponge",
    pair: "White oak parquet, raw linen, travertine stone",
    gradient: "linear-gradient(135deg, #ede7de 0%, #dcd2c4 50%, #e7dfd4 100%)"
  },
  viola: {
    title: "Honed Calacatta Viola Marble",
    desc: "Prized for its crisp creamy-white field interlaced with deep cabernet and plum brecciated veining, Calacatta Viola acts as natural sculpture in culinary and powder spaces.",
    use: "Kitchen waterfall islands, powder room basins, hearths",
    care: "Impregnating stone seal every 12 months; wipe citrus promptly",
    pair: "Fluted walnut, aged brass, blackened steel",
    gradient: "linear-gradient(135deg, #f3efec 0%, #6d404b 48%, #e5ded8 100%)"
  },
  linen: {
    title: "Heavyweight Belgian Linen",
    desc: "Woven from long-staple flax grown in Flanders, heavyweight Belgian linen drapes with architectural weight, softens room acoustics, and stays cool in summer and warm in winter.",
    use: "Floor-to-ceiling drapery, slipcovered sofas, headboards",
    care: "Professional dry clean or cold gentle wash for slipcovers",
    pair: "Limewash walls, bleached oak, ceramic lighting",
    gradient: "linear-gradient(135deg, #f2ede4 0%, #dfd6c7 60%, #ebe4d8 100%)"
  }
};

document.querySelectorAll(".swatch-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const mat = materials[btn.dataset.material];
    if (!mat) return;

    document.getElementById("matBanner").style.background = mat.gradient;
    document.getElementById("matTitle").textContent = mat.title;
    document.getElementById("matDesc").textContent = mat.desc;
    document.getElementById("matUse").textContent = mat.use;
    document.getElementById("matCare").textContent = mat.care;
    document.getElementById("matPair").textContent = mat.pair;
  });
});

// Six-Stage Process Interactive Tabs
const processSteps = [
  {
    time: "Weeks 1 – 2",
    title: "Architectural Discovery & Feasibility Audit",
    desc: "We begin with an on-site laser survey, daylight orientation study, structural assessment, and a deep lifestyle interview covering how you cook, host, work, and unwind.",
    items: [
      "As-built laser-measured floorplan & elevation survey",
      "Comprehensive lifestyle & functional brief",
      "Master budget allocation & phase schedule",
      "Contractor feasibility & structural review"
    ]
  },
  {
    time: "Weeks 3 – 5",
    title: "Spatial Concept & Material Direction",
    desc: "We re-architect floorplans for flow and proportion, pairing scaled furniture layouts with physical stone, wood, metal, and textile boards presented in our studio.",
    items: [
      "Optimized 2D spatial & circulation floorplans",
      "Curated physical material & finish tray",
      "Architectural color & lighting mood direction",
      "Preliminary custom millwork concepts"
    ]
  },
  {
    time: "Weeks 6 – 8",
    title: "Photorealistic 3D Spatial Modeling",
    desc: "Before a single wall is moved, you walk through photorealistic daylight and evening lighting simulations of every room to sign off on proportions and finishes with total confidence.",
    items: [
      "True-to-scale 3D interior architectural perspectives",
      "Daylight & 2700K evening scene simulations",
      "Furniture silhouette & artwork scale verification",
      "Final design sign-off package"
    ]
  },
  {
    time: "Weeks 9 – 13",
    title: "Technical Construction Drawings & Millwork",
    desc: "Our architectural team produces builder-ready CAD packages—detailing reflected ceiling plans, electrical switching, tile stonework elevations, and bespoke cabinetry joinery.",
    items: [
      "Demolition, partition & reflected ceiling plans",
      "Kitchen, bath & wardrobe millwork shop drawings",
      "Plumbing, HVAC grille & lighting fixture schedules",
      "Trade bidding support & contractor coordination"
    ]
  },
  {
    time: "Weeks 14 – 22",
    title: "Artisan Procurement & Site Supervision",
    desc: "We manage every custom fabricator, stone yard slab selection, furniture lead time, and weekly on-site architectural inspections to safeguard tolerances and finish quality.",
    items: [
      "Slab-by-slab natural stone inspection & tagging",
      "White-glove freight & consolidated warehousing",
      "Weekly site walkthroughs & RFI resolution",
      "Quality assurance punch-list management"
    ]
  },
  {
    time: "Final Week",
    title: "White-Glove Installation & Editorial Styling",
    desc: "Over a curated installation week, furniture, custom drapery, fine art, books, and botanicals are placed to the millimeter—welcoming you into a finished home.",
    items: [
      "Full furniture placement & lighting scene calibration",
      "Drapery steaming, rug padding & art rigging",
      "Curated tabletop, linen & object styling",
      "Homeowner care & maintenance dossier"
    ]
  }
];

document.querySelectorAll(".process-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".process-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const step = processSteps[Number(tab.dataset.step)];
    if (!step) return;

    document.getElementById("procTime").textContent = step.time;
    document.getElementById("procTitle").textContent = step.title;
    document.getElementById("procDesc").textContent = step.desc;
    document.getElementById("procList").innerHTML = step.items
      .map((item) => `<li>${item}</li>`)
      .join("");
  });
});

// Interactive Scope Estimator
const sqftRange = document.getElementById("sqftRange");
const roomsRange = document.getElementById("roomsRange");
const sqftLabel = document.getElementById("sqftLabel");
const roomsLabel = document.getElementById("roomsLabel");
const estCost = document.getElementById("estCost");
const estTime = document.getElementById("estTime");
let activeTier = "full";

const tierRates = {
  styling: { minPerSqft: 35, maxPerSqft: 50, baseWeeks: 6, weekPerRoom: 0.7 },
  full: { minPerSqft: 62, maxPerSqft: 86, baseWeeks: 10, weekPerRoom: 1.5 },
  turnkey: { minPerSqft: 110, maxPerSqft: 155, baseWeeks: 14, weekPerRoom: 2.2 }
};

function updateEstimate() {
  const sqft = Number(sqftRange.value);
  const rooms = Number(roomsRange.value);
  const rate = tierRates[activeTier];

  sqftLabel.textContent = `${sqft.toLocaleString()} sq ft`;
  roomsLabel.textContent = `${rooms} ${rooms === 1 ? "Room" : "Rooms"}`;

  const low = Math.round((sqft * rate.minPerSqft + rooms * 3500) / 1000);
  const high = Math.round((sqft * rate.maxPerSqft + rooms * 5000) / 1000);
  const minW = Math.round(rate.baseWeeks + rooms * rate.weekPerRoom);
  const maxW = minW + 6;

  estCost.textContent = `$${low}k – $${high}k`;
  estTime.textContent = `${minW} – ${maxW} Weeks`;
}

sqftRange.addEventListener("input", updateEstimate);
roomsRange.addEventListener("input", updateEstimate);

document.querySelectorAll(".tier-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".tier-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeTier = pill.dataset.tier;
    updateEstimate();
  });
});
updateEstimate();

// Consultation Form
document.getElementById("consultForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const status = document.getElementById("formStatus");
  const name = document.getElementById("clientName").value.trim();
  status.textContent = `Thank you, ${name || "valued client"}. Your consultation request (${sqftLabel.textContent}, ${estCost.textContent}) has been received—our Senior Architectural Partner will reply within 24 business hours.`;
  status.classList.add("show");
  e.target.reset();
});
