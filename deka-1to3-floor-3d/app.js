const zoneNotes = {
  all: ["1st to 3rd Floor — 3 Units (7.55m × 24.67m)", "Extracted directly from Drawing PMS/2025-26/STR-01: two mirrored 1BHK units on the north half, central Lift (1.50×1.35m) + Staircase, and a spacious 3BHK residence on the south half with front balcony."],
  top: ["Top 2D Architectural Plan View", "Overhead projection aligned directly with the 1st to 3rd Floor Plan (7,547 mm × 24,672 mm) showing all 3 apartments and circulation."],
  nw1bhk: ["Unit A: North-West 1BHK", "Bed Room (3.60×3.00m) + C.B wardrobe, Toilet (2.25×1.15m), Dining-cum-Kitchen (3.60×2.47m), and Living Room (3.60×3.00m)."],
  ne1bhk: ["Unit B: North-East 1BHK", "Bed Room (3.60×3.00m) + C.B wardrobe, Toilet (2.25×1.15m), Dining-cum-Kitchen (3.60×2.47m), and Living Room (3.60×4.30m)."],
  core: ["Lift (1.50×1.35m) & Double-Flight Staircase", "Central vertical circulation hub connecting the two 1BHK apartments and the front 3BHK residence."],
  south3bhk: ["Unit C: South 3BHK Residence", "Drawing (3.60×5.95m), 3 Bedrooms (3.60×3.05m, 3.60×3.05m, 3.60×3.00m), Dining (3.43×2.70m), Kitchen (2.40×2.47m), 2 Toilets, and Balcony (3.50×1.35m)."],
  drawing: ["3BHK Drawing Room (3.60 × 5.95m)", "Formal seating lounge with 3-seater sofa, coffee table, rug, and TV console."],
  bedmid: ["3BHK Middle Bedroom (3.60 × 3.05m)", "Queen bed, west daylight window, and built-in C.B wardrobe."],
  dining: ["3BHK Dining (3.43 × 2.70m) & Kitchen (2.40 × 2.47m)", "Central 6-seater dining hall next to the L-counter modular kitchen and west toilet."],
  kitchen3: ["3BHK Modular Kitchen (2.40 × 2.47m)", "L-shaped counter with quartz top, hob, chimney, and east ventilation window."],
  bedsw: ["3BHK South-West Bedroom (3.60 × 3.05m)", "Front bedroom opening directly onto the 3.50 × 1.35m balcony."],
  bedse: ["3BHK South-East Bedroom (3.60 × 3.00m)", "Front master bedroom with built-in wardrobe and attached 2.25 × 1.15m toilet."],
  balcony: ["Front Balcony (3.50 × 1.35m)", "Glass balustrade balcony overlooking Santidan Path."]
};

const zoneTitle = document.getElementById("zoneTitle");
const zoneDesc = document.getElementById("zoneDesc");

function syncAngles(mode) {
  document.querySelectorAll("#cameraAngleTabs .v-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.viewangle === mode);
  });
}

const engine = new DekaFloor3D("dekaCanvas", {
  onZoneChange: (id) => {
    const info = zoneNotes[id] || zoneNotes.all;
    zoneTitle.textContent = info[0];
    zoneDesc.textContent = info[1];
    document.querySelectorAll("#zoneFlyBar .v-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.focus === id);
    });
    if (id === "top") syncAngles("top");
    else if (id === "all") syncAngles("iso");
  }
});

document.querySelectorAll("#cameraAngleTabs .v-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const a = btn.dataset.viewangle;
    syncAngles(a);
    engine.setViewAngle(a);
    const info = zoneNotes[a === "iso" ? "all" : a];
    if (info) {
      zoneTitle.textContent = info[0];
      zoneDesc.textContent = info[1];
    }
  });
});

document.getElementById("topViewQuick").addEventListener("click", () => {
  syncAngles("top");
  engine.focusZone("top");
});

document.querySelectorAll("#zoneFlyBar .v-btn").forEach((btn) => {
  btn.addEventListener("click", () => engine.focusZone(btn.dataset.focus));
});

document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => {
    engine.focusZone(btn.dataset.jump);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

document.querySelectorAll("#wallModeTabs .v-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#wallModeTabs .v-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    engine.setWallMode(btn.dataset.wallmode);
  });
});

// Panel Tabs (Color Palettes vs Furniture List)
document.querySelectorAll("[data-ptab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll("[data-ptab]").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
    document.getElementById(`pane-${tab.dataset.ptab}`).classList.add("active");
  });
});

// Swatch Chips + Custom Hex Presets
const hexLabels = {
  wall: document.getElementById("wallHexLabel"),
  floor: document.getElementById("floorHexLabel"),
  light: document.getElementById("lightHexLabel"),
  wood: document.getElementById("woodHexLabel"),
  fabric: document.getElementById("fabricHexLabel")
};

document.querySelectorAll(".swatch-grid[data-kind]").forEach((row) => {
  const kind = row.dataset.kind;
  row.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      row.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const val = chip.dataset.val;
      const hex = chip.dataset.hex;
      if (val === "custom" && hex) {
        engine.setCustomColor(kind, hex);
      } else {
        engine.setFinish(kind, val);
      }
      if (hex && hexLabels[kind]) {
        hexLabels[kind].textContent = kind === "light" ? `${hex.toUpperCase()} • ${Math.round(engine.lightIntensity * 100)}%` : hex.toUpperCase();
      }
      const pickerMap = { wall: "pickWall", floor: "pickFloor", light: "pickLight", wood: "pickWood", fabric: "pickFabric" };
      const picker = document.getElementById(pickerMap[kind]);
      if (picker && hex) picker.value = hex;
      if (kind === "light") document.getElementById("lightBrightRange").value = engine.lightIntensity;
    });
  });
});

// Live Native Color Pickers
[
  { id: "pickWall", kind: "wall" },
  { id: "pickFloor", kind: "floor" },
  { id: "pickLight", kind: "light" },
  { id: "pickWood", kind: "wood" },
  { id: "pickFabric", kind: "fabric" }
].forEach(({ id, kind }) => {
  const input = document.getElementById(id);
  input.addEventListener("input", () => {
    const row = document.querySelector(`.swatch-grid[data-kind="${kind}"]`);
    if (row) row.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    engine.setCustomColor(kind, input.value);
    if (hexLabels[kind]) {
      hexLabels[kind].textContent = kind === "light"
        ? `${input.value.toUpperCase()} • ${Math.round(engine.lightIntensity * 100)}%`
        : input.value.toUpperCase();
    }
  });
});

// Light Brightness Slider
const lightBrightRange = document.getElementById("lightBrightRange");
lightBrightRange.addEventListener("input", () => {
  engine.setLightIntensity(lightBrightRange.value);
  const curHex = document.getElementById("pickLight").value.toUpperCase();
  hexLabels.light.textContent = `${curHex} • ${Math.round(Number(lightBrightRange.value) * 100)}%`;
});

// Manual Furniture Checklist
const furnCount = document.getElementById("furnCount");
function refreshFurnCount() {
  const checkboxes = document.querySelectorAll("#furnitureList input[data-furn]");
  let count = 0;
  checkboxes.forEach((cb) => {
    cb.closest(".furn-item").classList.toggle("checked", cb.checked);
    if (cb.checked) count++;
  });
  furnCount.textContent = String(count);
}

document.querySelectorAll("#furnitureList input[data-furn]").forEach((cb) => {
  cb.addEventListener("change", () => {
    engine.setFurnitureItem(cb.dataset.furn, cb.checked);
    refreshFurnCount();
  });
});

document.getElementById("btnAllFurn").addEventListener("click", () => {
  engine.setAllFurniture(true);
  document.querySelectorAll("#furnitureList input[data-furn]").forEach((cb) => { cb.checked = true; });
  refreshFurnCount();
});

document.getElementById("btnClearFurn").addEventListener("click", () => {
  engine.setAllFurniture(false);
  document.querySelectorAll("#furnitureList input[data-furn]").forEach((cb) => { cb.checked = false; });
  refreshFurnCount();
});

const btnLabels = document.getElementById("btnLabels");
btnLabels.addEventListener("click", () => btnLabels.classList.toggle("active", engine.toggleLabels()));

const btnOrbit = document.getElementById("btnOrbit");
btnOrbit.addEventListener("click", () => btnOrbit.classList.toggle("active", engine.toggleAutoRotate()));

document.getElementById("btnZoomIn").addEventListener("click", () => engine.zoom(-1.5));
document.getElementById("btnZoomOut").addEventListener("click", () => engine.zoom(1.5));
