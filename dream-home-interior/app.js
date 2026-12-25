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
      dining: "Dining Room & Crockery Wall 3D",
      bedroom: "Master Bedroom & Wardrobe 3D",
      bathroom: "Luxury Bathroom & Fittings 3D",
      balcony: "Glass & WPC Balcony Lounge 3D",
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
  dining: ["all", "dining"],
  bedroom: ["all", "bed1"],
  bathroom: ["all", "bath"],
  balcony: ["all", "balcony"],
  bhk1: ["all", "living", "kitchen", "bed1", "bath"],
  bhk2: ["all", "living", "kitchen", "dining", "bed1", "bed2", "bath", "balcony"],
  bhk3: ["all", "living", "kitchen", "dining", "bed1", "bed2", "bed3", "bath", "balcony"],
  bhk4: ["all", "living", "kitchen", "dining", "bed1", "bed2", "bed3", "bed4", "bath", "balcony"]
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
      const pMap = { wall: "dhPickWall", floor: "dhPickFloor", wood: "dhPickWood", light: "dhPickLight", fabric: "dhPickFabric", fittings: "dhPickFittings" };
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
  { id: "dhPickFabric", kind: "fabric" },
  { id: "dhPickFittings", kind: "fittings" }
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

// Consultation Form (Area + Distance Consultation Fee + Terms) -> Sandipan WhatsApp
const distanceFeeMap = {
  "0-100 km": { label: "FREE (₹0)", note: "0–100 km • Local site consultation complimentary" },
  "100-300 km": { label: "₹4,999/-", note: "100–300 km • On-site measurement & 3D planning fee" },
  "300-500 km": { label: "₹8,999/-", note: "300–500 km • Outstation visit, survey & 3D consultation" },
  "500 km & above": { label: "₹10,999/-", note: "500+ km • Long-distance site visit & architectural planning" }
};

const cDistanceEl = document.getElementById("cDistance");
const cFeeValue = document.getElementById("cFeeValue");
const cFeeNote = document.getElementById("cFeeNote");

function syncConsultFeeDisplay() {
  if (!cDistanceEl || !cFeeValue || !cFeeNote) return;
  const info = distanceFeeMap[cDistanceEl.value] || distanceFeeMap["0-100 km"];
  cFeeValue.textContent = info.label;
  cFeeNote.textContent = info.note;
}

if (cDistanceEl) {
  cDistanceEl.addEventListener("change", syncConsultFeeDisplay);
  syncConsultFeeDisplay();
}

const consultForm = document.getElementById("consult");
const waBtn = document.getElementById("waDirectBtn");

consultForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("cName").value.trim();
  const phone = document.getElementById("cPhone").value.trim();
  const area = document.getElementById("cArea").value;
  const dist = cDistanceEl ? cDistanceEl.value : "0-100 km";
  const fee = (distanceFeeMap[dist] || distanceFeeMap["0-100 km"]).label;
  const service = document.getElementById("cService").value;
  const notes = document.getElementById("cNotes").value.trim();

  const msg = encodeURIComponent(
    `Hello Sandipan (Dream Home Interior),\nName: ${name}\nPhone: ${phone}\nArea: ${area}\nDistance: ${dist} (Consultation Fee: ${fee})\nRequirement: ${service}\nEstimate: ${activeBhk} BHK (${inrEstimate.textContent})\nPayment Terms Agreed: Yes (10% -> 45% -> 35% -> 10%)\nNotes: ${notes}`
  );
  const waUrl = `https://wa.me/919748090966?text=${msg}`;
  waBtn.href = waUrl;
  window.open(waUrl, "_blank", "noopener");

  const status = document.getElementById("consultStatus");
  status.textContent = `Thank you, ${name}. Opening Sandipan Samadder's WhatsApp (+91 97480 90966) with your ${area} (${dist}, Fee: ${fee}) consultation request.`;
  status.classList.add("show");
});

// Popup Register & Client Login Gate -> Sends Registration to Sandipan's WhatsApp & Logs Client In
const DEV_WHATSAPP_NUMBER = "919748090966";
const CLIENTS_DB_KEY = "dhClientsDB_v1";
const ACTIVE_CLIENT_KEY = "dhActiveClient_v1";
const regModalBackdrop = document.getElementById("regModalBackdrop");
const regPopupForm = document.getElementById("regPopupForm");
const loginPopupForm = document.getElementById("loginPopupForm");
const loginErrorMsg = document.getElementById("loginErrorMsg");
const regSuccessToast = document.getElementById("regSuccessToast");
const regWaBackup = document.getElementById("regWaBackup");
const navClientBadge = document.getElementById("navClientBadge");
const btnLogout = document.getElementById("btnLogout");

function normPhone(p) {
  const digits = String(p || "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function loadClientsDB() {
  try {
    return JSON.parse(localStorage.getItem(CLIENTS_DB_KEY) || "[]");
  } catch (err) {
    return [];
  }
}

function saveClientsDB(list) {
  try {
    localStorage.setItem(CLIENTS_DB_KEY, JSON.stringify(list));
  } catch (err) {}
}

function switchAuthTab(tabName) {
  document.querySelectorAll("[data-authtab]").forEach((t) => t.classList.toggle("active", t.dataset.authtab === tabName));
  document.querySelectorAll("[data-authpane]").forEach((p) => p.classList.toggle("active", p.dataset.authpane === tabName));
  if (loginErrorMsg) loginErrorMsg.classList.remove("show");
}

document.querySelectorAll("[data-authtab]").forEach((btn) => {
  btn.addEventListener("click", () => switchAuthTab(btn.dataset.authtab));
});

function prefillFromClient(client) {
  if (!client) return;
  if (client.bhk && bhkBase[client.bhk]) {
    setActiveBhkFrom3D(client.bhk);
    const targetScene = `bhk${client.bhk}`;
    syncSceneButtons(targetScene);
    studio3D.setScene(targetScene);
  }
  const cName = document.getElementById("cName");
  const cPhone = document.getElementById("cPhone");
  const cArea = document.getElementById("cArea");
  const cService = document.getElementById("cService");
  if (cName) cName.value = client.name || "";
  if (cPhone) cPhone.value = client.phone || "";
  if (cArea && client.area) cArea.value = client.area;
  if (cDistanceEl && client.distKey) {
    cDistanceEl.value = client.distKey;
    syncConsultFeeDisplay();
  }
  if (cService && client.service) cService.value = client.service;
  if (navClientBadge) {
    navClientBadge.textContent = `Logged in: ${client.name}`;
    navClientBadge.hidden = false;
  }
  if (btnLogout) btnLogout.hidden = false;
}

function unlockWebsiteView() {
  document.body.classList.remove("reg-locked");
  if (regModalBackdrop) regModalBackdrop.classList.remove("active");
}

function lockWithRegistrationPopup(defaultTab = "register") {
  switchAuthTab(defaultTab);
  document.body.classList.add("reg-locked");
  if (regModalBackdrop) regModalBackdrop.classList.add("active");
}

function initRegistrationGate() {
  const forceShow = window.location.search.includes("register=1");
  let active = null;
  try {
    const raw = localStorage.getItem(ACTIVE_CLIENT_KEY);
    if (raw) active = JSON.parse(raw);
  } catch (err) {
    active = null;
  }

  if (active && !forceShow) {
    prefillFromClient(active);
    unlockWebsiteView();
  } else {
    const hasRegisteredUsers = loadClientsDB().length > 0;
    lockWithRegistrationPopup(hasRegisteredUsers ? "login" : "register");
  }
}

initRegistrationGate();

if (regPopupForm) {
  regPopupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const area = document.getElementById("regArea").value;
    const distKey = document.getElementById("regDistance").value;
    const feeLabel = (distanceFeeMap[distKey] || distanceFeeMap["0-100 km"]).label;
    const distance = `${distKey} (${feeLabel})`;
    const bhk = document.getElementById("regBhk").value;
    const pin = document.getElementById("regPin").value.trim();
    const service = document.getElementById("regService").value;
    const notes = document.getElementById("regNotes").value.trim();

    if (!name || !phone || !pin) return;

    const clientProfile = { name, phone, phoneKey: normPhone(phone), pin, area, distance, distKey, bhk, service, notes, ts: Date.now() };
    const db = loadClientsDB().filter((c) => c.phoneKey !== clientProfile.phoneKey);
    db.push(clientProfile);
    saveClientsDB(db);
    try {
      localStorage.setItem(ACTIVE_CLIENT_KEY, JSON.stringify(clientProfile));
    } catch (err) {}

    const waText = [
      "New Client Registration — Dream Home Interior",
      `Name: ${name}`,
      `Client Mobile / WhatsApp: ${phone}`,
      `Area: ${area}`,
      `Distance Slab: ${distance}`,
      `Selected Layout: ${bhk} BHK`,
      `Service: ${service}`,
      notes ? `Notes: ${notes}` : null
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = `https://wa.me/${DEV_WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    waBtn.href = waUrl;
    if (regWaBackup) regWaBackup.href = waUrl;

    prefillFromClient(clientProfile);
    window.open(waUrl, "_blank", "noopener");
    unlockWebsiteView();
    if (regSuccessToast) regSuccessToast.classList.add("show");
  });
}

if (loginPopupForm) {
  loginPopupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const phoneKey = normPhone(document.getElementById("loginPhone").value);
    const pin = document.getElementById("loginPin").value.trim();
    const db = loadClientsDB();
    const match = db.find((c) => c.phoneKey === phoneKey && c.pin === pin);

    if (!match) {
      if (loginErrorMsg) {
        loginErrorMsg.textContent = db.length
          ? "Mobile number or PIN did not match a registered client. Please check your details or register below."
          : "No registered account found on this browser yet. Please register first under New Client Register.";
        loginErrorMsg.classList.add("show");
      }
      return;
    }

    try {
      localStorage.setItem(ACTIVE_CLIENT_KEY, JSON.stringify(match));
    } catch (err) {}
    prefillFromClient(match);
    unlockWebsiteView();
  });
}

if (btnLogout) {
  btnLogout.addEventListener("click", () => {
    try {
      localStorage.removeItem(ACTIVE_CLIENT_KEY);
    } catch (err) {}
    if (navClientBadge) navClientBadge.hidden = true;
    btnLogout.hidden = true;
    lockWithRegistrationPopup("login");
  });
}

const btnOpenRegModal = document.getElementById("btnOpenRegModal");
if (btnOpenRegModal) {
  btnOpenRegModal.addEventListener("click", () => lockWithRegistrationPopup("register"));
}

const btnCloseToast = document.getElementById("btnCloseToast");
if (btnCloseToast && regSuccessToast) {
  btnCloseToast.addEventListener("click", () => regSuccessToast.classList.remove("show"));
}

// Temporary Christmas Theme + Light Snowfall Toggle
const XMAS_STORAGE_KEY = "dhXmasTheme_v1";
const btnXmasToggle = document.getElementById("btnXmasToggle");
const xmasSnowCanvas = document.getElementById("xmasSnowCanvas");
let xmasEnabled = true;

function applyChristmasTheme(enabled) {
  xmasEnabled = Boolean(enabled);
  document.body.classList.toggle("xmas-theme", xmasEnabled);
  if (typeof studio3D !== "undefined" && studio3D.setChristmasMode) {
    studio3D.setChristmasMode(xmasEnabled);
  }
  if (btnXmasToggle) {
    btnXmasToggle.textContent = xmasEnabled ? "❄ Christmas Theme: ON" : "🎄 Enable Christmas Theme";
  }
  try {
    localStorage.setItem(XMAS_STORAGE_KEY, xmasEnabled ? "1" : "0");
  } catch (err) {}
}

try {
  const savedXmas = localStorage.getItem(XMAS_STORAGE_KEY);
  if (savedXmas === "0") applyChristmasTheme(false);
  else applyChristmasTheme(true);
} catch (err) {
  applyChristmasTheme(true);
}

if (btnXmasToggle) {
  btnXmasToggle.addEventListener("click", () => applyChristmasTheme(!xmasEnabled));
}

if (xmasSnowCanvas) {
  const sCtx = xmasSnowCanvas.getContext("2d");
  const flakes = Array.from({ length: 44 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.5 + Math.random() * 2.4,
    speed: 0.4 + Math.random() * 0.85,
    drift: (Math.random() - 0.5) * 0.4
  }));

  function resizeSnow() {
    xmasSnowCanvas.width = window.innerWidth;
    xmasSnowCanvas.height = window.innerHeight;
  }
  resizeSnow();
  window.addEventListener("resize", resizeSnow);

  function tickSnow() {
    if (xmasEnabled && sCtx) {
      const w = xmasSnowCanvas.width;
      const h = xmasSnowCanvas.height;
      sCtx.clearRect(0, 0, w, h);
      sCtx.fillStyle = "rgba(255, 250, 244, 0.72)";
      for (const f of flakes) {
        f.y += f.speed / Math.max(400, h);
        f.x += f.drift / Math.max(600, w);
        if (f.y > 1) { f.y = -0.02; f.x = Math.random(); }
        if (f.x < 0) f.x = 1;
        if (f.x > 1) f.x = 0;
        sCtx.beginPath();
        sCtx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
        sCtx.fill();
      }
    }
    requestAnimationFrame(tickSnow);
  }
  tickSnow();
}
