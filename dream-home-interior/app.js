// Mobile Nav
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navLinks = document.getElementById("navLinks");
mobileMenuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => navLinks.classList.remove("open"));
});

// Initialize Interactive 3D Room Modeler
const hsCategory = document.getElementById("hsCategory");
const hsTitle = document.getElementById("hsTitle");
const hsSpec = document.getElementById("hsSpec");

const studio3D = new Interior3DStudio("room3DCanvas", {
  onHotspotSelect: (hs) => {
    hsCategory.textContent = `Component #${hs.num} Specification`;
    hsTitle.textContent = hs.title;
    hsSpec.textContent = hs.spec;
  },
  onSceneChange: (sceneKey) => {
    const names = {
      living: "Living Room & False Ceiling 3D",
      kitchen: "Modular Kitchen & Island 3D",
      bedroom: "Master Bedroom & Wardrobe 3D",
      bhk1: "1 BHK Smart Apartment Cutaway (580 sq.ft)",
      bhk2: "2 BHK Family Residence Cutaway (980 sq.ft)",
      bhk3: "3 BHK Corner Luxury Cutaway (1,420 sq.ft)",
      bhk4: "4 BHK Penthouse Floor Cutaway (2,100 sq.ft)"
    };
    hsCategory.textContent = "3D Model Loaded";
    hsTitle.textContent = names[sceneKey] || "3D Room Model";
    hsSpec.textContent = "Drag anywhere to orbit 360°, scroll to zoom, or click numbered pins (1–4) for specifications.";
  }
});

// Scene & BHK Layout Switcher Tabs
const sceneRoomsMap = {
  living: ["all", "living"],
  kitchen: ["all", "kitchen"],
  bedroom: ["all", "bed1"],
  bhk1: ["all", "living", "kitchen", "bed1", "bath"],
  bhk2: ["all", "living", "kitchen", "bed1", "bed2", "bath"],
  bhk3: ["all", "living", "kitchen", "bed1", "bed2", "bed3", "bath"],
  bhk4: ["all", "living", "kitchen", "bed1", "bed2", "bed3", "bed4", "bath"]
};

function syncTargetRoomPills(sceneKey) {
  const allowed = sceneRoomsMap[sceneKey] || ["all"];
  let activeStillValid = false;
  document.querySelectorAll("#roomTargetBar [data-targetroom]").forEach((btn) => {
    const rid = btn.dataset.targetroom;
    const ok = allowed.includes(rid);
    btn.classList.toggle("is-hidden", !ok);
    if (ok && rid === studio3D.activeTargetRoom) activeStillValid = true;
  });
  if (!activeStillValid) {
    studio3D.setTargetRoom("all");
    document.querySelectorAll("#roomTargetBar [data-targetroom]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.targetroom === "all");
    });
  }
}

function syncSceneButtons(sceneKey) {
  document.querySelectorAll("[data-scene]").forEach((el) => {
    el.classList.toggle("active", el.dataset.scene === sceneKey);
  });
  syncTargetRoomPills(sceneKey);
}

syncTargetRoomPills(studio3D.sceneKey);

document.querySelectorAll("#roomTargetBar [data-targetroom]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const rid = btn.dataset.targetroom;
    document.querySelectorAll("#roomTargetBar [data-targetroom]").forEach((b) => b.classList.toggle("active", b === btn));
    studio3D.setTargetRoom(rid);
    hsCategory.textContent = rid === "all" ? "Editing Whole Model" : `Editing Room: ${btn.textContent}`;
  });
});

document.getElementById("btnResetRooms").addEventListener("click", () => {
  studio3D.resetRoomOverrides();
  studio3D.setTargetRoom("all");
  document.querySelectorAll("#roomTargetBar [data-targetroom]").forEach((b) => {
    b.classList.toggle("active", b.dataset.targetroom === "all");
  });
  hsCategory.textContent = "Room Colors Reset";
});

document.querySelectorAll("#wallStyleTabs [data-wallmode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#wallStyleTabs [data-wallmode]").forEach((b) => b.classList.toggle("active", b === btn));
    studio3D.setWallMode(btn.dataset.wallmode);
  });
});

document.querySelectorAll("[data-scene]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const scene = btn.dataset.scene;
    syncSceneButtons(scene);
    studio3D.setScene(scene);
    if (scene.startsWith("bhk") && typeof setActiveBhkFrom3D === "function") {
      setActiveBhkFrom3D(scene.replace("bhk", ""));
    }
    syncNotesWith3D();
  });
});

// Jump to 3D Modeler from Service Cards
document.querySelectorAll("[data-jump-scene]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const raw = btn.dataset.jumpScene;
    const scene = raw === "fullhome" ? "bhk3" : raw;
    syncSceneButtons(scene);
    studio3D.setScene(scene);
    document.getElementById("studio-3d").scrollIntoView({ behavior: "smooth" });
  });
});

// Studio Control Tabs (Palettes vs Manual Furniture)
document.querySelectorAll("[data-dtab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll("[data-dtab]").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".ctrl-pane").forEach((p) => p.classList.remove("active"));
    document.getElementById(`dh-pane-${tab.dataset.dtab}`).classList.add("active");
  });
});

// Material, Floor, Light & Fabric Chips + Native Custom Color Pickers
document.querySelectorAll(".chip-row[data-finish]").forEach((row) => {
  const type = row.dataset.finish;
  row.querySelectorAll(".swatch-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      row.querySelectorAll(".swatch-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      if (chip.dataset.val === "custom" && chip.dataset.hex) {
        studio3D.setCustomColor(type, chip.dataset.hex);
      } else {
        studio3D.setFinish(type, chip.dataset.val);
      }
      const pMap = { wall: "dhPickWall", floor: "dhPickFloor", wood: "dhPickWood", light: "dhPickLight", fabric: "dhPickFabric" };
      const pk = document.getElementById(pMap[type]);
      if (pk && chip.dataset.hex) pk.value = chip.dataset.hex;
      syncNotesWith3D();
    });
  });
});

[
  { id: "dhPickWall", kind: "wall" },
  { id: "dhPickFloor", kind: "floor" },
  { id: "dhPickWood", kind: "wood" },
  { id: "dhPickLight", kind: "light" },
  { id: "dhPickFabric", kind: "fabric" }
].forEach(({ id, kind }) => {
  const el = document.getElementById(id);
  el.addEventListener("input", () => {
    const row = document.querySelector(`.chip-row[data-finish="${kind}"]`);
    if (row) row.querySelectorAll(".swatch-chip").forEach((c) => c.classList.remove("active"));
    studio3D.setCustomColor(kind, el.value);
    syncNotesWith3D();
  });
});

// Manual Furniture Checklist
const dhFurnCount = document.getElementById("dhFurnCount");
function refreshDhFurn() {
  const boxes = document.querySelectorAll("#dhFurnGrid input[data-dhfurn]");
  let count = 0;
  boxes.forEach((b) => {
    b.closest(".furn-check").classList.toggle("active", b.checked);
    if (b.checked) count++;
  });
  dhFurnCount.textContent = String(count);
}

document.querySelectorAll("#dhFurnGrid input[data-dhfurn]").forEach((cb) => {
  cb.addEventListener("change", () => {
    studio3D.setFurnitureItem(cb.dataset.dhfurn, cb.checked);
    refreshDhFurn();
  });
});

document.getElementById("dhAllFurn").addEventListener("click", () => {
  studio3D.setAllFurniture(true);
  document.querySelectorAll("#dhFurnGrid input[data-dhfurn]").forEach((cb) => { cb.checked = true; });
  refreshDhFurn();
});

document.getElementById("dhClearFurn").addEventListener("click", () => {
  studio3D.setAllFurniture(false);
  document.querySelectorAll("#dhFurnGrid input[data-dhfurn]").forEach((cb) => { cb.checked = false; });
  refreshDhFurn();
});

// Camera Presets & Toolbar Buttons
document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => studio3D.setCameraPreset(btn.dataset.preset));
});

const btnAutoRotate = document.getElementById("btnAutoRotate");
btnAutoRotate.addEventListener("click", () => {
  const active = studio3D.toggleAutoRotate();
  btnAutoRotate.classList.toggle("active", active);
});

const btnCeiling = document.getElementById("btnCeiling");
btnCeiling.addEventListener("click", () => {
  const active = studio3D.toggleCeiling();
  btnCeiling.classList.toggle("active", active);
});

document.getElementById("btnZoomIn").addEventListener("click", () => studio3D.zoom(-1.2));
document.getElementById("btnZoomOut").addEventListener("click", () => studio3D.zoom(1.2));

// Subtle 3D Mouse Tilt on Service Cards
document.querySelectorAll("[data-tilt]").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

// Kolkata Interior Cost Estimator (INR)
let activeBhk = "3";
let activePkg = "premium";
const inrEstimate = document.getElementById("inrEstimate");
const daysEstimate = document.getElementById("daysEstimate");

const bhkBase = {
  "1": { min: 3.4, max: 4.8, days: 35 },
  "2": { min: 5.8, max: 8.2, days: 45 },
  "3": { min: 8.5, max: 12.5, days: 55 },
  "4": { min: 13.5, max: 19.5, days: 70 }
};
const pkgMult = {
  essential: 0.82,
  premium: 1.0,
  luxury: 1.38
};

function updateBudget() {
  const b = bhkBase[activeBhk];
  const m = pkgMult[activePkg];
  const low = (b.min * m).toFixed(1);
  const high = (b.max * m).toFixed(1);
  const dMin = Math.round(b.days * (m > 1 ? 1.1 : 1));
  const dMax = dMin + 15;
  inrEstimate.textContent = `₹${low}L – ₹${high}L`;
  daysEstimate.textContent = `${dMin} – ${dMax} Days`;
}

function setActiveBhkFrom3D(numStr) {
  if (!bhkBase[numStr]) return;
  activeBhk = numStr;
  document.querySelectorAll("#bhkPills .opt-pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.bhk === numStr);
  });
  updateBudget();
}

document.querySelectorAll("#bhkPills .opt-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#bhkPills .opt-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeBhk = btn.dataset.bhk;
    updateBudget();
    const targetScene = `bhk${activeBhk}`;
    syncSceneButtons(targetScene);
    studio3D.setScene(targetScene);
    syncNotesWith3D();
  });
});

document.querySelectorAll("#pkgPills .opt-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#pkgPills .opt-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activePkg = btn.dataset.pkg;
    updateBudget();
  });
});
updateBudget();

function syncNotesWith3D() {
  const notes = document.getElementById("cNotes");
  if (!notes.value.trim() || notes.dataset.auto === "1") {
    notes.dataset.auto = "1";
    notes.value = `3D Config: ${studio3D.sceneKey.toUpperCase()} | Wall: ${studio3D.wallTone} | Wood: ${studio3D.woodTone} | Light: ${studio3D.lightMode} (${activeBhk} BHK, ${inrEstimate.textContent})`;
  }
}

// Consultation Form + Dynamic WhatsApp Link
const consultForm = document.getElementById("consult");
const waBtn = document.getElementById("waDirectBtn");

consultForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("cName").value.trim();
  const phone = document.getElementById("cPhone").value.trim();
  const area = document.getElementById("cArea").value.trim();
  const service = document.getElementById("cService").value;
  const notes = document.getElementById("cNotes").value.trim();

  const msg = encodeURIComponent(
    `Hello Dream Home Interior Kolkata,\nName: ${name}\nPhone: ${phone}\nLocality: ${area}\nRequirement: ${service}\nEstimate: ${activeBhk} BHK (${inrEstimate.textContent})\nNotes: ${notes}`
  );
  const waUrl = `https://wa.me/919748090966?text=${msg}`;
  waBtn.href = waUrl;
  window.open(waUrl, "_blank", "noopener");

  const status = document.getElementById("consultStatus");
  status.textContent = `Thank you, ${name}. Opening WhatsApp to send your ${area} consultation brief directly to Sandipan Samadder (+91 97480 90966).`;
  status.classList.add("show");
});

// Popup Registration Gate -> Sends to Developer WhatsApp & Unlocks Website
const DEV_WHATSAPP_NUMBER = "919748090966";
const REG_STORAGE_KEY = "dhClientRegistered_v1";
const regModalBackdrop = document.getElementById("regModalBackdrop");
const regPopupForm = document.getElementById("regPopupForm");
const regSuccessToast = document.getElementById("regSuccessToast");
const regWaBackup = document.getElementById("regWaBackup");

function unlockWebsiteView() {
  document.body.classList.remove("reg-locked");
  if (regModalBackdrop) regModalBackdrop.classList.remove("active");
}

function lockWithRegistrationPopup() {
  document.body.classList.add("reg-locked");
  if (regModalBackdrop) regModalBackdrop.classList.add("active");
}

function initRegistrationGate() {
  const forceShow = window.location.search.includes("register=1");
  let saved = null;
  try {
    const raw = localStorage.getItem(REG_STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch (err) {
    saved = null;
  }

  if (saved && !forceShow) {
    unlockWebsiteView();
  } else {
    lockWithRegistrationPopup();
  }
}

initRegistrationGate();

if (regPopupForm) {
  regPopupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const area = document.getElementById("regArea").value.trim();
    const bhk = document.getElementById("regBhk").value;
    const service = document.getElementById("regService").value;
    const notes = document.getElementById("regNotes").value.trim();

    if (!name || !phone || !area) return;

    const waText = [
      "New Client Registration — Dream Home Interior 3D Website",
      `Name: ${name}`,
      `Phone / WhatsApp: ${phone}`,
      `Locality / Project: ${area}`,
      `Selected Layout: ${bhk} BHK`,
      `Service Requirement: ${service}`,
      notes ? `Notes: ${notes}` : null
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = `https://wa.me/${DEV_WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;

    try {
      localStorage.setItem(
        REG_STORAGE_KEY,
        JSON.stringify({ name, phone, area, bhk, service, notes, ts: Date.now() })
      );
    } catch (err) {
      // Ignore storage failures in restricted contexts
    }

    // Sync selected BHK layout & pre-fill consultation form
    setActiveBhkFrom3D(bhk);
    const targetScene = `bhk${bhk}`;
    syncSceneButtons(targetScene);
    studio3D.setScene(targetScene);

    const cName = document.getElementById("cName");
    const cPhone = document.getElementById("cPhone");
    const cArea = document.getElementById("cArea");
    const cService = document.getElementById("cService");
    if (cName) cName.value = name;
    if (cPhone) cPhone.value = phone;
    if (cArea) cArea.value = area;
    if (cService) cService.value = service;
    waBtn.href = waUrl;
    if (regWaBackup) regWaBackup.href = waUrl;

    // Send to Developer WhatsApp and unlock full website for client
    window.open(waUrl, "_blank", "noopener");
    unlockWebsiteView();
    if (regSuccessToast) regSuccessToast.classList.add("show");
  });
}

const btnOpenRegModal = document.getElementById("btnOpenRegModal");
if (btnOpenRegModal) {
  btnOpenRegModal.addEventListener("click", () => lockWithRegistrationPopup());
}

const btnCloseToast = document.getElementById("btnCloseToast");
if (btnCloseToast && regSuccessToast) {
  btnCloseToast.addEventListener("click", () => regSuccessToast.classList.remove("show"));
}
