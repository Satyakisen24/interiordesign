const roomNotes = {
  all: ["Unit 2 — Complete 2BHK Layout", "True-to-scale 3D layout matching your plan: 10'×10' & 10'×12' bedrooms, 3'11\" balcony, 9'0\"×18'3\" living/dining, 10'0\"×4'11\" kitchen (left), lift core, and 10'×4'1\" + 4'1\"×8'10\" toilets (right)."],
  top: ["Top View (2D Architectural Plan)", "Looking straight down onto the floorplan—aligned with your uploaded drawing (Bed 1 left, Kitchen & Lift bottom-left, Living/Dining center, Bed 2 & 2 Toilets right)."],
  side: ["Side Architectural Elevation", "Low-angle 3D walkthrough view across furniture, beds, counters, and partition heights."],
  bed1: ["Bed Room 1 (10'0\" × 10'0\" — Top-Left)", "Queen bed on west wall, twin north windows, sliding wardrobe on east wall, and door into Living/Dining."],
  balcony: ["North Balcony (3'11\" Wide)", "Sliding glass door access from living/dining with glass balustrade, deck tile, bistro seating, and planters."],
  bed2: ["Bed Room 2 (10'0\" × 12'0\" — Top-Right)", "King bed on east wall, 6' sliding wardrobe on west wall, vanity console, and attached 10'0\"×4'1\" Toilet 1."],
  kitchen: ["Modular Kitchen (10'0\" × 4'11\" — Middle-Left)", "L-counter BWP 710 marine-ply layout along south & west window walls with chimney hood and hob."],
  living: ["Living & Dining (9'0\" × 18'3\" — Center)", "Upper 4-seater dining nook near Kitchen & Balcony plus lower 3-seater sofa, coffee table, and TV console."],
  toilets: ["Right-Side Toilets (10'0\"×4'1\" & 4'1\"×8'10\")", "Attached Toilet 1 beneath Bed Room 2 and common Toilet 2 opening directly from Living/Dining."],
  toilet1: ["Attached Toilet 1 (10'0\" × 4'1\")", "Accessible directly from Bed Room 2 with vanity, WC, glass shower zone, and east window."],
  toilet2: ["Common Toilet 2 (4'1\" × 8'10\")", "Accessible directly from Living/Dining near Entry Door 2 with vanity, WC, and shower zone."],
  entry: ["Main Entrance Door 2", "Inward-swinging entry door opening directly into the 9'0\"×18'3\" living/dining hall."]
};

const activeRoomTitle = document.getElementById("activeRoomTitle");
const activeRoomDesc = document.getElementById("activeRoomDesc");

function syncViewTabs(mode) {
  document.querySelectorAll("#cameraAngleTabs .v-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.viewangle === mode);
  });
}

const engine = new Unit2Floorplan3D("unit2Canvas", {
  onRoomFocus: (roomId) => {
    const info = roomNotes[roomId] || roomNotes.all;
    activeRoomTitle.textContent = info[0];
    activeRoomDesc.textContent = info[1];
    document.querySelectorAll("#roomFlyBar .v-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.focus === roomId);
    });
    if (roomId === "top") syncViewTabs("top");
    else if (roomId === "side") syncViewTabs("side");
    else if (roomId === "all") syncViewTabs("iso");
  }
});

// Top-bar Camera Angle Buttons (Isometric 3D / Top View / Side View)
document.querySelectorAll("#cameraAngleTabs .v-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const angle = btn.dataset.viewangle;
    syncViewTabs(angle);
    engine.setViewAngle(angle);
    const info = roomNotes[angle === "iso" ? "all" : angle];
    if (info) {
      activeRoomTitle.textContent = info[0];
      activeRoomDesc.textContent = info[1];
    }
  });
});

// Room fly-to buttons
document.querySelectorAll("#roomFlyBar .v-btn").forEach((btn) => {
  btn.addEventListener("click", () => engine.focusRoom(btn.dataset.focus));
});

document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => {
    engine.focusRoom(btn.dataset.jump);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// Wall height mode
document.querySelectorAll("#wallModeTabs .v-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#wallModeTabs .v-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    engine.setWallMode(btn.dataset.wallmode);
  });
});

// Panel tabs (Color Palettes vs Furniture List)
document.querySelectorAll("[data-ptab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.ptab;
    document.querySelectorAll("[data-ptab]").forEach((t) => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".tab-pane[data-pane]").forEach((p) => {
      p.classList.toggle("active", p.dataset.pane === target);
    });
  });
});

const colorPickerMap = {
  wall: { picker: document.getElementById("u2PickWall"), hexEl: document.getElementById("u2WallHex"), presets: { ivory: "#f2ebe0", sage: "#d7dfd3", clay: "#e0c8ba", slate: "#4a515b", sky: "#d5e2ea", butter: "#efe3c6" } },
  floor: { picker: document.getElementById("u2PickFloor"), hexEl: document.getElementById("u2FloorHex"), presets: { oak: "#c69c72", marble: "#ebe5dc", terrazzo: "#d7d1c7", walnutFloor: "#6e4b33", slateTile: "#565d66" } },
  light: { picker: document.getElementById("u2PickLight"), hexEl: document.getElementById("u2LightHex"), presets: { warm: "#ffe3bc", daylight: "#f5f9ff", evening: "#f2b872", coolBlue: "#c8e1ff" } },
  wood: { picker: document.getElementById("u2PickWood"), hexEl: document.getElementById("u2WoodHex"), presets: { teak: "#a96d3b", walnut: "#684630", oak: "#d2b38c", charcoal: "#373b42", lacquerWhite: "#edeae4" } },
  fabric: { picker: document.getElementById("u2PickFabric"), hexEl: document.getElementById("u2FabricHex"), presets: { linen: "#efe8dc", sage: "#6e8372", terracotta: "#a85b46", navy: "#2d3d52", mustard: "#c48e3b" } }
};

// Finish & lighting chips
document.querySelectorAll(".swatch-grid[data-kind]").forEach((row) => {
  const kind = row.dataset.kind;
  row.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      row.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      engine.setFinish(kind, chip.dataset.val);
      if (kind === "light") {
        const range = document.getElementById("u2LightRange");
        if (range) range.value = Math.round(engine.lightIntensity * 100);
      }
      const entry = colorPickerMap[kind];
      const presetHex = entry && entry.presets[chip.dataset.val];
      if (presetHex && entry.picker && entry.hexEl) {
        entry.picker.value = presetHex;
        entry.hexEl.textContent = presetHex.toUpperCase();
      }
    });
  });
});

// Free custom color pickers
Object.entries(colorPickerMap).forEach(([kind, entry]) => {
  if (!entry.picker) return;
  entry.picker.addEventListener("input", (e) => {
    const hex = e.target.value;
    if (entry.hexEl) entry.hexEl.textContent = hex.toUpperCase();
    const row = document.querySelector(`.swatch-grid[data-kind="${kind}"]`);
    if (row) row.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    engine.setCustomColor(kind, hex);
  });
});

// Lighting brightness slider
const u2LightRange = document.getElementById("u2LightRange");
if (u2LightRange) {
  u2LightRange.addEventListener("input", (e) => {
    engine.setLightIntensity(Number(e.target.value) / 100);
  });
}

// Manual furniture checklist
const u2FurnChecks = Array.from(document.querySelectorAll("#u2FurnList input[type='checkbox'][data-furn]"));
const u2FurnCount = document.getElementById("u2FurnCount");
function syncU2FurnCount() {
  if (!u2FurnCount) return;
  const active = u2FurnChecks.filter((c) => c.checked).length;
  u2FurnCount.textContent = `${active} / ${u2FurnChecks.length} items active`;
}

u2FurnChecks.forEach((cb) => {
  cb.addEventListener("change", () => {
    engine.setFurnitureItem(cb.dataset.furn, cb.checked);
    syncU2FurnCount();
  });
});

const u2AllFurn = document.getElementById("u2AllFurn");
if (u2AllFurn) {
  u2AllFurn.addEventListener("click", () => {
    u2FurnChecks.forEach((c) => { c.checked = true; });
    engine.setAllFurniture(true);
    syncU2FurnCount();
  });
}

const u2ClearFurn = document.getElementById("u2ClearFurn");
if (u2ClearFurn) {
  u2ClearFurn.addEventListener("click", () => {
    u2FurnChecks.forEach((c) => { c.checked = false; });
    engine.setAllFurniture(false);
    syncU2FurnCount();
  });
}

// Toggles & Zoom
const btnLabels = document.getElementById("btnLabels");
btnLabels.addEventListener("click", () => btnLabels.classList.toggle("active", engine.toggleLabels()));

const btnLifts = document.getElementById("btnLifts");
btnLifts.addEventListener("click", () => btnLifts.classList.toggle("active", engine.toggleLifts()));

const btnOrbit = document.getElementById("btnOrbit");
btnOrbit.addEventListener("click", () => btnOrbit.classList.toggle("active", engine.toggleAutoRotate()));

document.getElementById("btnZoomIn").addEventListener("click", () => engine.zoom(-1.4));
document.getElementById("btnZoomOut").addEventListener("click", () => engine.zoom(1.4));
