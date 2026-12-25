const liveConfigNote = document.getElementById("liveConfigNote");
const airLegend = document.getElementById("airLegend");

const labelMaps = {
  pvc: { teak: "Golden Teak WPC-PVC", walnut: "Smoked Walnut PVC", charcoal: "Charcoal Matte PVC", ivory: "Fluted Ivory PVC" },
  glass: { blue: "Cool Blue Reflective Low-E Glass", bronze: "Smoked Bronze Glass", clear: "Crystal Clear Toughened Glass" },
  wall: { alabaster: "Warm Alabaster Plaster", grey: "Stone Grey Plaster", sand: "Sandstone Cream", graphite: "Modern Graphite" }
};

const engine = new FrontElevation3D("elevCanvas", {
  onSpecChange: (cfg) => {
    const vents = engine.openWindows ? "Operable Casement Sashes Open" : "Casement Sashes Closed";
    liveConfigNote.innerHTML = `<strong>Active:</strong> ${labelMaps.pvc[cfg.pvc]} · ${labelMaps.glass[cfg.glass]} · ${labelMaps.wall[cfg.wall]} · ${vents}.`;
  }
});

document.querySelectorAll("#camButtons .v-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#camButtons .v-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    engine.setCamera(btn.dataset.cam);
  });
});

document.querySelectorAll(".chip-row[data-opt]").forEach((row) => {
  const kind = row.dataset.opt;
  row.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      row.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      engine.setOption(kind, chip.dataset.val);
    });
  });
});

const btnAirflow = document.getElementById("btnAirflow");
btnAirflow.addEventListener("click", () => {
  const on = engine.toggleVentilation();
  btnAirflow.classList.toggle("active", on);
  airLegend.style.display = on ? "block" : "none";
});

const btnVents = document.getElementById("btnVents");
btnVents.addEventListener("click", () => {
  const open = engine.toggleWindows();
  btnVents.classList.toggle("active", open);
  btnVents.textContent = open ? "⊞ Open Vents" : "⊞ Closed Vents";
  engine.onSpecChange({ pvc: engine.pvcTone, glass: engine.glassTone, wall: engine.wallTone, time: engine.timeMode });
});

const btnAuto = document.getElementById("btnAuto");
btnAuto.addEventListener("click", () => btnAuto.classList.toggle("active", engine.toggleAutoRotate()));

document.getElementById("btnZoomIn").addEventListener("click", () => engine.zoom(-1.4));
document.getElementById("btnZoomOut").addEventListener("click", () => engine.zoom(1.4));
