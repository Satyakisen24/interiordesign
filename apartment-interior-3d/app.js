document.addEventListener("DOMContentLoaded", () => {
  const roomDetails = {
    all: {
      title: "3D Color Studio",
      desc: "Starts in clean Pure Architectural White. Choose any preset swatch or custom color below for your Walls, Furniture, Cabinets/Wood, Flooring, and Lighting."
    },
    living: {
      title: "Living Hall — 3-Panel Moulding Wall & Cove",
      desc: "Three raised moulding frames, L-shaped sofa, center coffee table, TV console, and rounded-rectangle cove ceiling."
    },
    partition: {
      title: "Fluted & Open-Shelf Partition",
      desc: "Fluted lower paneling topped with asymmetric open display shelves and overhead arch beam separating living and dining."
    },
    dining: {
      title: "Dining Zone & Corner Washbasin Vanity",
      desc: "6-seater dining table beneath a circular cove ceiling, paired with the right-wall corner vanity cabinet and mirror."
    },
    balcony: {
      title: "Balcony — Sliding Glass & Vertical Rail",
      desc: "Wide sliding glass doors opening onto an airy balcony with vertical metal railings."
    },
    kitchen: {
      title: "Modular L-Shaped Kitchen",
      desc: "Upper & loft cabinets, L-shaped countertop, 3-burner hob, chimney hood, corner window, and sink."
    },
    bed1: {
      title: "Bedroom 1 Suite",
      desc: "Horizontal safety-grille window, queen bed, nightstands, and full-height wardrobe + overhead loft."
    },
    bed2: {
      title: "Bedroom 2 Suite",
      desc: "Gridded window, queen bed, side tables, and full-height wardrobe with overhead loft storage."
    },
    foyer: {
      title: "Entry Corridor, Wardrobe & Common Bath",
      desc: "Full-height corridor storage with over-door loft units and adjacent common washroom."
    }
  };

  const titleEl = document.getElementById("activeRoomTitle");
  const descEl = document.getElementById("activeRoomDesc");

  const syncChips = (state) => {
    const map = {
      wall: state.wall,
      furniture: state.furniture,
      joinery: state.joinery,
      floor: state.floor,
      light: state.light
    };
    Object.entries(map).forEach(([kind, val]) => {
      const group = document.querySelector(`.swatch-grid[data-kind="${kind}"]`);
      if (!group) return;
      group.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.val === val));
    });
  };

  const engine = new ApartmentInterior3D("apartmentCanvas", {
    onRoomFocus: (id) => {
      const info = roomDetails[id] || roomDetails.all;
      if (titleEl) titleEl.textContent = info.title;
      if (descEl) descEl.textContent = info.desc;
      document.querySelectorAll("#roomFlyBar .v-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.focus === id);
      });
    },
    onThemeSync: syncChips
  });

  document.querySelectorAll("#cameraAngleTabs .v-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#cameraAngleTabs .v-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      engine.setViewAngle(btn.dataset.viewangle);
    });
  });

  const setWallUI = (mode) => {
    document.querySelectorAll("#wallModeTabs .v-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.wallmode === mode);
    });
    engine.setWallMode(mode);
  };

  document.querySelectorAll("#wallModeTabs .v-btn").forEach((btn) => {
    btn.addEventListener("click", () => setWallUI(btn.dataset.wallmode));
  });

  document.getElementById("btnToggleCeiling")?.addEventListener("click", () => {
    setWallUI(engine.wallMode === "ceilings" ? "cutaway" : "ceilings");
  });

  document.querySelectorAll("#roomFlyBar .v-btn").forEach((btn) => {
    btn.addEventListener("click", () => engine.focusRoom(btn.dataset.focus));
  });

  document.getElementById("btnResetWhite")?.addEventListener("click", () => {
    engine.resetNeutral();
  });

  document.querySelectorAll(".swatch-grid").forEach((group) => {
    const kind = group.dataset.kind;
    group.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        engine.setFinish(kind, chip.dataset.val);
      });
    });
  });

  // Custom color pickers
  const pickers = [
    ["pickWall", "wall"],
    ["pickFurniture", "furniture"],
    ["pickJoinery", "joinery"],
    ["pickLight", "light"]
  ];
  pickers.forEach(([id, kind]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", (e) => engine.setCustomColor(kind, e.target.value));
    el.addEventListener("change", (e) => engine.setCustomColor(kind, e.target.value));
  });

  document.getElementById("btnLabels")?.addEventListener("click", (e) => {
    e.currentTarget.classList.toggle("active", engine.toggleLabels());
  });
  document.getElementById("btnOrbit")?.addEventListener("click", (e) => {
    e.currentTarget.classList.toggle("active", engine.toggleAutoRotate());
  });
  document.getElementById("btnZoomIn")?.addEventListener("click", () => engine.zoom(-1.6));
  document.getElementById("btnZoomOut")?.addEventListener("click", () => engine.zoom(1.6));
});
