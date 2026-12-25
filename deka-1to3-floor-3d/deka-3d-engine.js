/**
 * Proposed G+3 Residential Building (Mr. Prahlad Ch. Deka — Guwahati)
 * Exact-Scale 1st to 3rd Floor 3D Interior Architecture Engine
 * Total Footprint: 7.547 m (W) x 24.672 m (L)
 * Zones:
 *  - North-West 1BHK: Bed (3.60x3.00), Toilet (2.25x1.15), Dining-cum-Kitchen (3.60x2.47), Living (3.60x3.00)
 *  - North-East 1BHK: Bed (3.60x3.00), Toilet (2.25x1.15), Dining-cum-Kitchen (3.60x2.47), Living (3.60x4.30)
 *  - Central Core: Lift (1.50x1.35) + Double-Flight Staircase (UP/DN)
 *  - South 3BHK: Drawing (3.60x5.95), Bed Mid (3.60x3.05), Toilet W (1.50x2.70), Dining (3.43x2.70),
 *                Kitchen (2.40x2.47), Toilet E (2.25x1.15), Bed SW (3.60x3.05), Bed SE (3.60x3.00), Balcony (3.50x1.35)
 */
class DekaFloor3D {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");

    this.onZoneChange = options.onZoneChange || (() => {});

    // Start in elevated 3/4 Isometric view showing full 7.55m x 24.67m floor clearly
    this.cam = { yaw: -0.78, pitch: 0.86, dist: 14.8, panX: 0, panZ: 0 };
    this.target = { yaw: -0.78, pitch: 0.86, dist: 14.8, panX: 0, panZ: 0 };

    this.autoRotate = false;
    this.wallMode = "cutaway"; // "cutaway" | "full" | "plan"
    this.showLabels = true;
    this.activeZone = "all";

    this.wallTone = "ivory";
    this.woodTone = "teak";
    this.floorTone = "marble";
    this.lightMode = "warm";

    this.customColors = {
      wall: null,
      wood: null,
      floor: null,
      light: null,
      fabric: "#cbb298"
    };
    this.lightIntensity = 0.62;

    this.furniture = {
      sofas: true,
      coffeeTable: true,
      tv: true,
      dining: true,
      kitchen: true,
      beds: true,
      wardrobes: true,
      baths: true,
      balcony: true,
      rug: true
    };

    this.palettes = {
      wall: {
        ivory: { main: "#f2ece2", side: "#e3d7c4" },
        sage: { main: "#d8e0d4", side: "#c0ccb9" },
        clay: { main: "#e0c8ba", side: "#c9a593" },
        slate: { main: "#4a515b", side: "#383e47" }
      },
      wood: {
        teak: { main: "#a96d3b", dark: "#794a22", light: "#c88d56" },
        walnut: { main: "#684630", dark: "#462d1d", light: "#875e43" },
        oak: { main: "#d2b38c", dark: "#aa8860", light: "#e5cba7" },
        charcoal: { main: "#373b42", dark: "#24272c", light: "#4f545e" }
      },
      floor: {
        marble: { main: "#ece7de", bed: "#e3dacb", bath: "#cdd5d7", kitchen: "#e4e0d8", balcony: "#bfa388" },
        oak: { main: "#dfd0ba", bed: "#d6c2a6", bath: "#c9d0d2", kitchen: "#dcd7cf", balcony: "#b89578" },
        terrazzo: { main: "#e2ded8", bed: "#d8cfc2", bath: "#c2cbce", kitchen: "#d5d2cc", balcony: "#a78f7b" }
      },
      light: {
        warm: { tint: "#fff1d6", glow: "rgba(255, 206, 130, 0.92)", ambient: 0.60, bgTop: "#161412", bgBot: "#28221c" },
        daylight: { tint: "#ffffff", glow: "rgba(255, 252, 245, 0.96)", ambient: 0.74, bgTop: "#1a2027", bgBot: "#2c3540" },
        evening: { tint: "#ffd6a8", glow: "rgba(255, 168, 86, 0.94)", ambient: 0.42, bgTop: "#100e0d", bgBot: "#1c1815" }
      }
    };

    // Room markers in meters (X: 0..7.55, Z: 0..24.67)
    this.markers = [
      { id: "nw1bhk", label: "NW 1BHK Bed", dim: "3.60 × 3.00 m", pos: [1.9, 1.4, 1.65] },
      { id: "nw1bhk", label: "NW Kitchen/Din", dim: "3.60 × 2.47 m", pos: [1.9, 1.4, 5.75] },
      { id: "nw1bhk", label: "NW Living", dim: "3.60 × 3.00 m", pos: [1.9, 1.4, 8.7] },
      { id: "ne1bhk", label: "NE 1BHK Bed", dim: "3.60 × 3.00 m", pos: [5.65, 1.4, 1.65] },
      { id: "ne1bhk", label: "NE Kitchen/Din", dim: "3.60 × 2.47 m", pos: [5.65, 1.4, 5.75] },
      { id: "ne1bhk", label: "NE Living", dim: "3.60 × 4.30 m", pos: [5.65, 1.4, 9.3] },
      { id: "core", label: "Lift & Stairs", dim: "1.50×1.35 + UP/DN", pos: [2.2, 1.5, 12.1] },
      { id: "drawing", label: "3BHK Drawing", dim: "3.60 × 5.95 m", pos: [5.65, 1.4, 14.7] },
      { id: "bedmid", label: "3BHK Bed Mid", dim: "3.60 × 3.05 m", pos: [1.9, 1.4, 15.6] },
      { id: "dining", label: "3BHK Dining", dim: "3.43 × 2.70 m", pos: [3.4, 1.4, 18.8] },
      { id: "kitchen3", label: "3BHK Kitchen", dim: "2.40 × 2.47 m", pos: [6.2, 1.4, 19.0] },
      { id: "bedsw", label: "3BHK Bed SW", dim: "3.60 × 3.05 m", pos: [1.9, 1.4, 21.8] },
      { id: "bedse", label: "3BHK Bed SE", dim: "3.60 × 3.00 m", pos: [5.65, 1.4, 22.8] },
      { id: "balcony", label: "Front Balcony", dim: "3.50 × 1.35 m", pos: [1.9, 1.2, 24.0] }
    ];

    this.screenMarkers = [];
    this.isDragging = false;
    this.dragDist = 0;
    this.lastPointer = { x: 0, y: 0 };

    this._bindEvents();
    this._resize();
    this._loop();
  }

  _bindEvents() {
    window.addEventListener("resize", () => this._resize());
    const getPos = (e) => (e.touches && e.touches[0] ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY });

    const onDown = (e) => {
      this.isDragging = true;
      this.dragDist = 0;
      this.lastPointer = getPos(e);
      this.autoRotate = false;
      this.canvas.style.cursor = "grabbing";
    };

    const onMove = (e) => {
      if (!this.isDragging) return;
      const p = getPos(e);
      const dx = p.x - this.lastPointer.x;
      const dy = p.y - this.lastPointer.y;
      this.dragDist += Math.hypot(dx, dy);
      this.target.yaw += dx * 0.008;
      this.target.pitch = Math.max(0.14, Math.min(1.54, this.target.pitch + dy * 0.007));
      this.lastPointer = p;
    };

    const onUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.style.cursor = "grab";

      if (this.dragDist < 7) {
        const rect = this.canvas.getBoundingClientRect();
        const cx = (e.changedTouches ? e.changedTouches[0].clientX : e.clientX) - rect.left;
        const cy = (e.changedTouches ? e.changedTouches[0].clientY : e.clientY) - rect.top;
        for (const m of this.screenMarkers) {
          if (Math.hypot(cx - m.x, cy - m.y) <= 28) {
            this.focusZone(m.id);
            return;
          }
        }
      }
    };

    this.canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    this.canvas.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);

    this.canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.target.dist = Math.max(5.5, Math.min(24.0, this.target.dist + e.deltaY * 0.01));
      },
      { passive: false }
    );
  }

  _resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = parent.clientWidth;
    this.height = parent.clientHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setViewAngle(view) {
    this.autoRotate = false;
    if (view === "top") {
      this.target = { yaw: 0.0, pitch: 1.54, dist: 16.5, panX: 0, panZ: 0 };
    } else if (view === "iso") {
      this.target = { yaw: -0.78, pitch: 0.86, dist: 14.8, panX: 0, panZ: 0 };
    } else if (view === "side") {
      this.target = { yaw: -1.15, pitch: 0.24, dist: 14.5, panX: 0, panZ: 0 };
    }
  }

  focusZone(zoneId) {
    this.autoRotate = false;
    this.activeZone = zoneId;
    // Scale S = 0.44 per meter, center = (3.775, 12.34)
    const presets = {
      all: { yaw: -0.78, pitch: 0.86, dist: 14.8, panX: 0, panZ: 0 },
      top: { yaw: 0.0, pitch: 1.54, dist: 16.5, panX: 0, panZ: 0 },
      nw1bhk: { yaw: -0.62, pitch: 0.88, dist: 8.2, panX: -0.8, panZ: -3.2 },
      ne1bhk: { yaw: 0.62, pitch: 0.88, dist: 8.2, panX: 0.8, panZ: -3.0 },
      core: { yaw: -0.55, pitch: 0.88, dist: 7.4, panX: -0.2, panZ: -0.2 },
      south3bhk: { yaw: -0.68, pitch: 0.86, dist: 10.6, panX: 0.0, panZ: 2.9 },
      drawing: { yaw: 0.55, pitch: 0.86, dist: 7.8, panX: 0.8, panZ: 1.0 },
      bedmid: { yaw: -0.55, pitch: 0.88, dist: 7.4, panX: -0.8, panZ: 1.4 },
      dining: { yaw: -0.25, pitch: 0.90, dist: 7.4, panX: -0.1, panZ: 2.8 },
      kitchen3: { yaw: 0.55, pitch: 0.92, dist: 7.2, panX: 1.0, panZ: 2.9 },
      bedsw: { yaw: -0.55, pitch: 0.88, dist: 7.6, panX: -0.8, panZ: 4.1 },
      bedse: { yaw: 0.55, pitch: 0.88, dist: 7.6, panX: 0.8, panZ: 4.5 },
      balcony: { yaw: -0.20, pitch: 0.80, dist: 7.0, panX: -0.8, panZ: 5.1 }
    };
    const p = presets[zoneId] || presets.all;
    this.target = { ...p };
    this.onZoneChange(zoneId);
  }

  setWallMode(mode) {
    this.wallMode = mode;
  }

  setFinish(kind, val) {
    if (kind === "wall") { this.wallTone = val; this.customColors.wall = null; }
    if (kind === "wood") { this.woodTone = val; this.customColors.wood = null; }
    if (kind === "floor") { this.floorTone = val; this.customColors.floor = null; }
    if (kind === "light") {
      this.lightMode = val;
      this.customColors.light = null;
      this.lightIntensity = this.palettes.light[val]?.ambient ?? 0.62;
    }
    if (kind === "fabric") { this.customColors.fabric = val; }
  }

  setCustomColor(kind, hex) {
    this.customColors[kind] = hex;
  }

  setLightIntensity(val) {
    this.lightIntensity = Math.max(0.25, Math.min(0.95, Number(val)));
  }

  setFurnitureItem(key, enabled) {
    if (key in this.furniture) this.furniture[key] = Boolean(enabled);
  }

  setAllFurniture(enabled) {
    Object.keys(this.furniture).forEach((k) => { this.furniture[k] = Boolean(enabled); });
  }

  _scaleHex(hex, mult) {
    const [r, g, b] = this._hexToRgb(hex);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const toH = (v) => clamp(v).toString(16).padStart(2, "0");
    return `#${toH(r * mult)}${toH(g * mult)}${toH(b * mult)}`;
  }

  _activeWall() {
    if (this.customColors.wall) {
      return { main: this.customColors.wall, side: this._scaleHex(this.customColors.wall, 0.91) };
    }
    return this.palettes.wall[this.wallTone];
  }

  _activeWood() {
    if (this.customColors.wood) {
      const h = this.customColors.wood;
      return { main: h, dark: this._scaleHex(h, 0.74), light: this._scaleHex(h, 1.18) };
    }
    return this.palettes.wood[this.woodTone];
  }

  _activeFloor() {
    if (this.customColors.floor) {
      const h = this.customColors.floor;
      return {
        main: h,
        bed: this._scaleHex(h, 0.96),
        bath: this._scaleHex(h, 0.88),
        kitchen: this._scaleHex(h, 0.94),
        balcony: this._scaleHex(h, 0.84)
      };
    }
    return this.palettes.floor[this.floorTone];
  }

  _activeLight() {
    const base = this.palettes.light[this.lightMode];
    if (this.customColors.light) {
      const [r, g, b] = this._hexToRgb(this.customColors.light);
      return {
        ...base,
        tint: this.customColors.light,
        glow: `rgba(${r}, ${g}, ${b}, 0.92)`,
        ambient: this.lightIntensity
      };
    }
    return { ...base, ambient: this.lightIntensity };
  }

  zoom(delta) {
    this.target.dist = Math.max(5.5, Math.min(24.0, this.target.dist + delta));
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  toggleLabels() {
    this.showLabels = !this.showLabels;
    return this.showLabels;
  }

  // Convert architectural meters (X: 0..7.55m, Y: height m, Z: 0..24.67m) to world units
  _m(x, y, z) {
    const S = 0.44;
    return [(x - 3.775) * S - this.cam.panX, y * S, (z - 12.34) * S - this.cam.panZ];
  }

  _hexToRgb(hex) {
    const n = parseInt(hex.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  _shadeColor(hex, factor) {
    const [r, g, b] = this._hexToRgb(hex);
    const l = this._activeLight();
    const [tr, tg, tb] = this._hexToRgb(l.tint);
    const f = Math.max(0.24, Math.min(1.22, factor));
    return `rgb(${Math.min(255, Math.round(r * f * 0.84 + tr * f * 0.16))}, ${Math.min(255, Math.round(g * f * 0.84 + tg * f * 0.16))}, ${Math.min(255, Math.round(b * f * 0.84 + tb * f * 0.16))})`;
  }

  _project(pt) {
    const cy = Math.cos(this.cam.yaw);
    const sy = Math.sin(this.cam.yaw);
    const cp = Math.cos(this.cam.pitch);
    const sp = Math.sin(this.cam.pitch);

    const x1 = pt[0] * cy - pt[2] * sy;
    const z1 = pt[0] * sy + pt[2] * cy;
    const y1 = pt[1] - 0.35;

    const y2 = y1 * cp - z1 * sp;
    const z2 = -y1 * sp - z1 * cp + this.cam.dist;

    const fov = Math.min(this.width, this.height) * 1.18;
    const scale = fov / Math.max(0.6, z2);
    return { x: this.width * 0.5 + x1 * scale, y: this.height * 0.52 - y2 * scale, z: z2 };
  }

  _addBoxM(faces, x1, x2, y1, y2, z1, z2, color, opts = {}) {
    const p = [
      this._m(x1, y1, z1),
      this._m(x2, y1, z1),
      this._m(x2, y2, z1),
      this._m(x1, y2, z1),
      this._m(x1, y1, z2),
      this._m(x2, y1, z2),
      this._m(x2, y2, z2),
      this._m(x1, y2, z2)
    ];

    const quads = [
      { idx: [3, 2, 6, 7], n: [0, 1, 0], shade: 1.06 },
      { idx: [0, 4, 5, 1], n: [0, -1, 0], shade: 0.60 },
      { idx: [4, 7, 6, 5], n: [0, 0, 1], shade: 0.88 },
      { idx: [0, 1, 2, 3], n: [0, 0, -1], shade: 0.80 },
      { idx: [1, 5, 6, 2], n: [1, 0, 0], shade: 0.95 },
      { idx: [0, 3, 7, 4], n: [-1, 0, 0], shade: 0.75 }
    ];

    for (const q of quads) {
      faces.push({
        pts: q.idx.map((i) => p[i]),
        n: q.n,
        color,
        baseShade: q.shade,
        layer: opts.layer ?? 2,
        alpha: opts.alpha ?? 1,
        emissive: opts.emissive || false,
        stroke: opts.stroke !== false
      });
    }
  }

  _wallX(faces, x1, x2, zc, thick, h, color, gaps = []) {
    if (h <= 0.05) return;
    const zA = zc - thick / 2;
    const zB = zc + thick / 2;
    let cur = x1;
    for (const g of [...gaps].sort((a, b) => a.a - b.a)) {
      if (g.a > cur) this._addBoxM(faces, cur, g.a, 0, h, zA, zB, color, { layer: 2 });
      if (g.sill > 0) this._addBoxM(faces, g.a, g.b, 0, Math.min(g.sill, h), zA, zB, color, { layer: 2 });
      if (g.type === "window" && h > g.sill + 0.15) {
        this._addBoxM(faces, g.a, g.b, g.sill, Math.min(h - 0.15, g.top), zc - 0.03, zc + 0.03, "#9ec3d4", { layer: 3, alpha: 0.48 });
      }
      if (g.type === "door") {
        this._addBoxM(faces, g.a, g.b, 0, 0.03, zA, zB, "#85603d", { layer: 1 });
      }
      cur = g.b;
    }
    if (cur < x2) this._addBoxM(faces, cur, x2, 0, h, zA, zB, color, { layer: 2 });
  }

  _wallZ(faces, xc, z1, z2, thick, h, color, gaps = []) {
    if (h <= 0.05) return;
    const xA = xc - thick / 2;
    const xB = xc + thick / 2;
    let cur = z1;
    for (const g of [...gaps].sort((a, b) => a.a - b.a)) {
      if (g.a > cur) this._addBoxM(faces, xA, xB, 0, h, cur, g.a, color, { layer: 2 });
      if (g.sill > 0) this._addBoxM(faces, xA, xB, 0, Math.min(g.sill, h), g.a, g.b, color, { layer: 2 });
      if (g.type === "window" && h > g.sill + 0.15) {
        this._addBoxM(faces, xc - 0.03, xc + 0.03, g.sill, Math.min(h - 0.15, g.top), g.a, g.b, "#9ec3d4", { layer: 3, alpha: 0.48 });
      }
      if (g.type === "door") {
        this._addBoxM(faces, xA, xB, 0, 0.03, g.a, g.b, "#85603d", { layer: 1 });
      }
      cur = g.b;
    }
    if (cur < z2) this._addBoxM(faces, xA, xB, 0, h, cur, z2, color, { layer: 2 });
  }

  _buildFloorPlan() {
    const faces = [];
    const wall = this._activeWall();
    const wood = this._activeWood();
    const fl = this._activeFloor();
    const light = this._activeLight();

    const wh = this.wallMode === "full" ? 2.95 : this.wallMode === "cutaway" ? 1.45 : 0.18;
    const extT = 0.20;
    const intT = 0.14;

    // --- 1. RCC BASE SLAB (layer -1 so it never paints over room floors) ---
    this._addBoxM(faces, -0.15, 7.70, -0.22, -0.06, -0.15, 24.85, "#231f1b", { layer: -1 });

    // --- 2. EXACT FLOOR ZONES (7.55m x 24.67m) ---
    // North-West 1BHK (X: 0..3.77)
    this._addBoxM(faces, 0.0, 3.77, -0.06, 0, 0.0, 3.15, fl.bed, { layer: 0 });          // Bed Room 3.60x3.00
    this._addBoxM(faces, 0.0, 2.35, -0.06, 0, 3.15, 4.40, fl.bath, { layer: 0 });         // Toilet 2.25x1.15
    this._addBoxM(faces, 2.35, 3.77, -0.06, 0, 3.15, 4.40, fl.main, { layer: 0 });        // Passage
    this._addBoxM(faces, 0.0, 3.77, -0.06, 0, 4.40, 6.95, fl.kitchen, { layer: 0 });      // Dining cum Kitchen 3.60x2.47
    this._addBoxM(faces, 0.0, 3.77, -0.06, 0, 6.95, 10.10, fl.main, { layer: 0 });        // Living 3.60x3.00
    // North-East 1BHK (X: 3.77..7.55)
    this._addBoxM(faces, 3.77, 7.55, -0.06, 0, 0.0, 3.15, fl.bed, { layer: 0 });          // Bed Room 3.60x3.00
    this._addBoxM(faces, 5.20, 7.55, -0.06, 0, 3.15, 4.40, fl.bath, { layer: 0 });        // Toilet 2.25x1.15
    this._addBoxM(faces, 3.77, 5.20, -0.06, 0, 3.15, 4.40, fl.main, { layer: 0 });        // Passage
    this._addBoxM(faces, 3.77, 7.55, -0.06, 0, 4.40, 6.95, fl.kitchen, { layer: 0 });     // Dining cum Kitchen 3.60x2.47
    this._addBoxM(faces, 3.77, 7.55, -0.06, 0, 6.95, 11.40, fl.main, { layer: 0 });       // Living 3.60x4.30

    // Core (Lift 1.50x1.35 + Staircase UP/DN)
    this._addBoxM(faces, 0.0, 3.77, -0.06, 0, 10.10, 14.00, "#cfc9c0", { layer: 0 });

    // South 3BHK Residence (Z: 11.40..24.67)
    this._addBoxM(faces, 3.77, 7.55, -0.06, 0, 11.40, 17.50, fl.main, { layer: 0 });      // Drawing 3.60x5.95
    this._addBoxM(faces, 0.0, 3.77, -0.06, 0, 14.00, 17.20, fl.bed, { layer: 0 });        // Bed Room Mid 3.60x3.05
    this._addBoxM(faces, 0.0, 1.65, -0.06, 0, 17.20, 20.05, fl.bath, { layer: 0 });       // Toilet West 1.50x2.70
    this._addBoxM(faces, 1.65, 5.05, -0.06, 0, 17.20, 20.05, fl.main, { layer: 0 });      // Dining 3.43x2.70
    this._addBoxM(faces, 5.05, 7.55, -0.06, 0, 17.50, 20.05, fl.kitchen, { layer: 0 });   // Kitchen 2.40x2.47
    this._addBoxM(faces, 3.77, 5.20, -0.06, 0, 20.05, 21.30, fl.main, { layer: 0 });      // Passage outside Toilet East
    this._addBoxM(faces, 5.20, 7.55, -0.06, 0, 20.05, 21.30, fl.bath, { layer: 0 });      // Toilet East 2.25x1.15
    this._addBoxM(faces, 0.0, 3.77, -0.06, 0, 20.05, 23.25, fl.bed, { layer: 0 });        // Bed Room SW 3.60x3.05
    this._addBoxM(faces, 3.77, 7.55, -0.06, 0, 21.30, 24.67, fl.bed, { layer: 0 });       // Bed Room SE 3.60x3.00
    this._addBoxM(faces, 0.0, 3.77, -0.06, 0, 23.25, 24.67, fl.balcony, { layer: 0 });    // Balcony 3.50x1.35

    // --- 3. EXTERIOR & INTERIOR WALLS ---
    // North outer wall + West/East outer walls
    this._wallX(faces, 0.0, 7.55, 0.0, extT, wh, wall.main, [
      { a: 1.0, b: 2.6, sill: 0.8, top: 2.2, type: "window" },
      { a: 4.9, b: 6.5, sill: 0.8, top: 2.2, type: "window" }
    ]);
    this._wallZ(faces, 0.0, 0.0, 23.25, extT, wh, wall.side, [
      { a: 3.35, b: 4.15, sill: 1.1, top: 2.1, type: "window" },
      { a: 5.0, b: 6.2, sill: 0.9, top: 2.2, type: "window" },
      { a: 15.0, b: 16.2, sill: 0.8, top: 2.2, type: "window" },
      { a: 18.0, b: 19.2, sill: 1.1, top: 2.1, type: "window" }
    ]);
    this._wallZ(faces, 7.55, 0.0, 24.67, extT, wh, wall.side, [
      { a: 3.35, b: 4.15, sill: 1.1, top: 2.1, type: "window" },
      { a: 5.0, b: 6.2, sill: 0.9, top: 2.2, type: "window" },
      { a: 13.8, b: 15.4, sill: 0.8, top: 2.2, type: "window" },
      { a: 18.2, b: 19.4, sill: 0.9, top: 2.2, type: "window" },
      { a: 20.3, b: 21.0, sill: 1.1, top: 2.1, type: "window" }
    ]);

    // Central spine dividing left & right halves (X = 3.77)
    this._wallZ(faces, 3.77, 0.0, 11.40, intT, wh, wall.main, [
      { a: 10.2, b: 11.2, sill: 0, top: 2.2, type: "door" }
    ]);
    this._wallZ(faces, 3.77, 11.40, 17.20, intT, wh, wall.main, [
      { a: 12.2, b: 13.6, sill: 0, top: 2.2, type: "door" }
    ]);
    this._wallZ(faces, 3.77, 20.05, 24.67, intT, wh, wall.main);

    // NW 1BHK partitions
    this._wallX(faces, 0.0, 3.77, 3.15, intT, wh, wall.side, [{ a: 2.5, b: 3.4, sill: 0, top: 2.1, type: "door" }]);
    this._wallX(faces, 0.0, 2.35, 4.40, intT, wh, wall.side);
    this._wallZ(faces, 2.35, 3.15, 4.40, intT, wh, wall.main, [{ a: 3.4, b: 4.15, sill: 0, top: 2.1, type: "door" }]);
    this._wallX(faces, 0.0, 3.77, 6.95, intT, wh, wall.side, [{ a: 2.4, b: 3.5, sill: 0, top: 2.2, type: "door" }]);
    this._wallX(faces, 0.0, 3.77, 10.10, intT, wh, wall.main, [{ a: 2.5, b: 3.5, sill: 0, top: 2.2, type: "door" }]);

    // NE 1BHK partitions
    this._wallX(faces, 3.77, 7.55, 3.15, intT, wh, wall.side, [{ a: 4.1, b: 5.0, sill: 0, top: 2.1, type: "door" }]);
    this._wallX(faces, 5.20, 7.55, 4.40, intT, wh, wall.side);
    this._wallZ(faces, 5.20, 3.15, 4.40, intT, wh, wall.main, [{ a: 3.4, b: 4.15, sill: 0, top: 2.1, type: "door" }]);
    this._wallX(faces, 3.77, 7.55, 6.95, intT, wh, wall.side, [{ a: 4.0, b: 5.1, sill: 0, top: 2.2, type: "door" }]);
    this._wallX(faces, 3.77, 7.55, 11.40, intT, wh, wall.main, [{ a: 4.0, b: 5.0, sill: 0, top: 2.2, type: "door" }]);

    // Lift Shaft (1.50 x 1.35) + Staircase steps
    this._addBoxM(faces, 0.15, 1.65, 0, Math.min(wh, 1.35), 10.2, 11.55, "#b7bcc2", { layer: 2, alpha: 0.72 });
    // Staircase treads
    for (let s = 0; s < 8; s++) {
      const sz = 11.8 + s * 0.24;
      const sh = (s + 1) * 0.16;
      this._addBoxM(faces, 0.25, 1.75, 0, Math.min(sh, wh), sz, sz + 0.22, "#bfb8ae", { layer: 2 });
      this._addBoxM(faces, 1.85, 3.35, 0, Math.min(sh, wh), sz, sz + 0.22, "#c8c1b7", { layer: 2 });
    }

    // South 3BHK Partitions
    this._wallX(faces, 0.0, 3.77, 14.00, intT, wh, wall.main, [{ a: 2.6, b: 3.55, sill: 0, top: 2.2, type: "door" }]);
    this._wallX(faces, 0.0, 3.77, 17.20, intT, wh, wall.side, [{ a: 2.5, b: 3.5, sill: 0, top: 2.2, type: "door" }]);
    this._wallZ(faces, 1.65, 17.20, 20.05, intT, wh, wall.main, [{ a: 18.2, b: 19.0, sill: 0, top: 2.1, type: "door" }]);
    this._wallX(faces, 0.0, 5.05, 20.05, intT, wh, wall.side, [{ a: 2.5, b: 3.5, sill: 0, top: 2.2, type: "door" }]);
    this._wallX(faces, 3.77, 7.55, 17.50, intT, wh, wall.side, [{ a: 3.9, b: 5.0, sill: 0, top: 2.2, type: "door" }]);
    this._wallZ(faces, 5.05, 17.50, 20.05, intT, wh, wall.main, [{ a: 18.0, b: 19.2, sill: 0, top: 2.2, type: "door" }]);
    this._wallX(faces, 5.05, 7.55, 20.05, intT, wh, wall.side);
    this._wallX(faces, 3.77, 7.55, 21.30, intT, wh, wall.side, [{ a: 3.95, b: 4.95, sill: 0, top: 2.2, type: "door" }]);
    this._wallZ(faces, 5.20, 20.05, 21.30, intT, wh, wall.main, [{ a: 20.25, b: 21.05, sill: 0, top: 2.1, type: "door" }]);
    // Balcony sliding glass + front glass balustrade
    this._wallX(faces, 0.0, 3.77, 23.25, intT, wh, wall.main, [{ a: 0.9, b: 2.8, sill: 0, top: 2.2, type: "window" }]);
    this._addBoxM(faces, 0.0, 3.77, 0, Math.min(1.05, wh), 24.55, 24.67, "#8bb5c9", { layer: 3, alpha: 0.45 });
    this._wallX(faces, 3.77, 7.55, 24.67, extT, wh, wall.main, [{ a: 4.8, b: 6.5, sill: 0.8, top: 2.2, type: "window" }]);

    // --- 4. BESPOKE INTERIOR DESIGN FURNISHING (MANUALLY SELECTABLE) ---
    const fab = this.customColors.fabric || "#cbb298";
    const sofaCol = this._scaleHex(fab, 1.12);
    const sofaBack = this._scaleHex(fab, 0.96);

    const addBed = (cx, cz, orient = "Z", accent = fab) => {
      if (!this.furniture.beds) return;
      if (orient === "Z") {
        this._addBoxM(faces, cx - 0.85, cx + 0.85, 0, 1.05, cz - 1.02, cz - 0.90, wood.main, { layer: 2 });
        this._addBoxM(faces, cx - 0.82, cx + 0.82, 0, 0.42, cz - 0.90, cz + 1.02, "#f5f1ea", { layer: 2 });
        this._addBoxM(faces, cx - 0.84, cx + 0.84, 0.42, 0.49, cz - 0.15, cz + 1.04, accent, { layer: 3 });
        this._addBoxM(faces, cx - 0.70, cx - 0.10, 0.42, 0.56, cz - 0.84, cz - 0.46, "#ffffff", { layer: 3 });
        this._addBoxM(faces, cx + 0.10, cx + 0.70, 0.42, 0.56, cz - 0.84, cz - 0.46, "#ffffff", { layer: 3 });
      } else {
        this._addBoxM(faces, cx - 1.02, cx - 0.90, 0, 1.05, cz - 0.85, cz + 0.85, wood.main, { layer: 2 });
        this._addBoxM(faces, cx - 0.90, cx + 1.02, 0, 0.42, cz - 0.82, cz + 0.82, "#f5f1ea", { layer: 2 });
        this._addBoxM(faces, cx - 0.15, cx + 1.04, 0.42, 0.49, cz - 0.84, cz + 0.84, accent, { layer: 3 });
        this._addBoxM(faces, cx - 0.84, cx - 0.46, 0.42, 0.56, cz - 0.70, cz - 0.10, "#ffffff", { layer: 3 });
        this._addBoxM(faces, cx - 0.84, cx - 0.46, 0.42, 0.56, cz + 0.10, cz + 0.70, "#ffffff", { layer: 3 });
      }
    };

    // NW 1BHK Furnishings
    addBed(1.55, 1.45, "Z", fab);
    if (this.furniture.wardrobes) this._addBoxM(faces, 0.15, 0.65, 0, Math.min(2.1, Math.max(wh - 0.05, 0.9)), 1.5, 2.95, wood.main, { layer: 2 });
    if (this.furniture.baths) this._addBoxM(faces, 0.2, 1.2, 0, 0.45, 3.25, 3.75, "#ffffff", { layer: 2 });
    if (this.furniture.kitchen) {
      this._addBoxM(faces, 0.2, 1.9, 0, 0.85, 6.2, 6.82, wood.main, { layer: 2 });
      this._addBoxM(faces, 0.2, 1.9, 0.85, 0.91, 6.18, 6.84, "#f6f2eb", { layer: 2 });
    }
    if (this.furniture.sofas) this._addBoxM(faces, 0.4, 2.2, 0, 0.45, 7.6, 8.5, sofaCol, { layer: 2 });

    // NE 1BHK Furnishings
    addBed(5.95, 1.45, "Z", fab);
    if (this.furniture.wardrobes) this._addBoxM(faces, 6.90, 7.40, 0, Math.min(2.1, Math.max(wh - 0.05, 0.9)), 1.5, 2.95, wood.main, { layer: 2 });
    if (this.furniture.baths) this._addBoxM(faces, 6.3, 7.3, 0, 0.45, 3.25, 3.75, "#ffffff", { layer: 2 });
    if (this.furniture.kitchen) {
      this._addBoxM(faces, 5.65, 7.35, 0, 0.85, 6.2, 6.82, wood.main, { layer: 2 });
      this._addBoxM(faces, 5.65, 7.35, 0.85, 0.91, 6.18, 6.84, "#f6f2eb", { layer: 2 });
    }
    if (this.furniture.sofas) this._addBoxM(faces, 5.4, 7.2, 0, 0.45, 8.3, 9.2, sofaCol, { layer: 2 });
    if (this.furniture.tv) this._addBoxM(faces, 4.1, 4.5, 0.4, 1.2, 8.1, 9.5, wood.dark, { layer: 2 });

    // South 3BHK Furnishings
    if (this.furniture.rug) this._addBoxM(faces, 4.3, 6.9, 0.01, 0.04, 13.0, 16.0, this._scaleHex(fab, 0.92), { layer: 1 });
    if (this.furniture.sofas) {
      this._addBoxM(faces, 6.45, 7.35, 0, 0.45, 12.6, 15.8, sofaCol, { layer: 2 });
      this._addBoxM(faces, 7.10, 7.38, 0.45, 0.82, 12.6, 15.8, sofaBack, { layer: 2 });
    }
    if (this.furniture.coffeeTable) this._addBoxM(faces, 5.2, 6.0, 0, 0.40, 13.5, 15.0, "#ebe2d3", { layer: 2 });
    if (this.furniture.tv) {
      this._addBoxM(faces, 3.9, 4.3, 0.25, 0.65, 13.6, 15.6, wood.dark, { layer: 2 });
      this._addBoxM(faces, 3.92, 4.02, 0.8, 1.45, 13.8, 15.4, "#1e2228", { layer: 3 });
    }

    // Bed Room Mid (3.60 x 3.05)
    addBed(1.55, 15.65, "X", fab);
    if (this.furniture.wardrobes) this._addBoxM(faces, 2.8, 3.6, 0, Math.min(2.1, Math.max(wh - 0.05, 0.9)), 14.15, 14.65, wood.main, { layer: 2 });

    // Dining Hall (3.43 x 2.70)
    if (this.furniture.dining) {
      this._addBoxM(faces, 2.55, 4.15, 0.72, 0.78, 18.0, 19.3, "#f0ebe2", { layer: 2 });
      this._addBoxM(faces, 3.15, 3.55, 0, 0.72, 18.5, 18.8, wood.dark, { layer: 2 });
      for (const cx of [2.85, 3.85]) {
        this._addBoxM(faces, cx - 0.2, cx + 0.2, 0, 0.45, 17.6, 17.95, wood.light, { layer: 2 });
        this._addBoxM(faces, cx - 0.2, cx + 0.2, 0, 0.45, 19.35, 19.7, wood.light, { layer: 2 });
      }
    }

    // 3BHK Kitchen (2.40 x 2.47)
    if (this.furniture.kitchen) {
      this._addBoxM(faces, 5.2, 7.4, 0, 0.85, 19.3, 19.95, wood.main, { layer: 2 });
      this._addBoxM(faces, 5.18, 7.42, 0.85, 0.91, 19.28, 19.97, "#f6f2eb", { layer: 2 });
      this._addBoxM(faces, 6.75, 7.4, 0, 0.85, 17.65, 19.3, wood.main, { layer: 2 });
      this._addBoxM(faces, 6.73, 7.42, 0.85, 0.91, 17.65, 19.3, "#f6f2eb", { layer: 2 });
      this._addBoxM(faces, 5.7, 6.4, 0.91, 0.94, 19.4, 19.85, "#1f2226", { layer: 3 });
    }

    // 3BHK Toilets
    if (this.furniture.baths) {
      this._addBoxM(faces, 0.2, 0.8, 0, 0.45, 17.5, 18.2, "#ffffff", { layer: 2 });
      this._addBoxM(faces, 0.2, 0.7, 0.4, 0.8, 18.8, 19.7, wood.dark, { layer: 2 });
      this._addBoxM(faces, 6.4, 7.3, 0, 0.45, 20.2, 20.7, "#ffffff", { layer: 2 });
    }

    // South-West & South-East Bed Rooms
    addBed(1.55, 21.65, "X", fab);
    if (this.furniture.wardrobes) this._addBoxM(faces, 3.1, 3.62, 0, Math.min(2.1, Math.max(wh - 0.05, 0.9)), 20.25, 22.1, wood.main, { layer: 2 });

    addBed(5.95, 22.95, "Z", fab);
    if (this.furniture.wardrobes) this._addBoxM(faces, 3.92, 4.42, 0, Math.min(2.1, Math.max(wh - 0.05, 0.9)), 21.5, 23.4, wood.main, { layer: 2 });

    // Front Balcony Seating & Planters
    if (this.furniture.balcony) {
      this._addBoxM(faces, 0.5, 1.05, 0, 0.45, 23.7, 24.25, wood.dark, { layer: 2 });
      this._addBoxM(faces, 2.6, 3.15, 0, 0.45, 23.7, 24.25, wood.dark, { layer: 2 });
      this._addBoxM(faces, 3.25, 3.60, 0, 0.72, 23.9, 24.3, "#58754b", { layer: 3 });
    }

    return faces;
  }

  _roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  _loop() {
    if (this.autoRotate && !this.isDragging) {
      this.target.yaw += 0.0028;
    }

    this.cam.yaw += (this.target.yaw - this.cam.yaw) * 0.14;
    this.cam.pitch += (this.target.pitch - this.cam.pitch) * 0.14;
    this.cam.dist += (this.target.dist - this.cam.dist) * 0.14;
    this.cam.panX += (this.target.panX - this.cam.panX) * 0.14;
    this.cam.panZ += (this.target.panZ - this.cam.panZ) * 0.14;

    this._render();
    requestAnimationFrame(() => this._loop());
  }

  _render() {
    if (!this.width || !this.height) return;
    const ctx = this.ctx;
    const light = this._activeLight();

    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, light.bgTop);
    grad.addColorStop(1, light.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    const faces = this._buildFloorPlan();
    const cy = Math.cos(this.cam.yaw);
    const sy = Math.sin(this.cam.yaw);
    const cp = Math.cos(this.cam.pitch);
    const sp = Math.sin(this.cam.pitch);

    const lx = 0.45, ly = 0.85, lz = -0.32;
    const drawList = [];

    for (const f of faces) {
      const nz1 = f.n[0] * sy + f.n[2] * cy;
      const nz2 = -f.n[1] * sp - nz1 * cp;
      if (nz2 > 0.06) continue;

      const pPts = f.pts.map((p) => this._project(p));
      const avgZ = pPts.reduce((s, p) => s + p.z, 0) / pPts.length;
      const ndotl = Math.max(0, f.n[0] * lx + f.n[1] * ly + f.n[2] * lz);
      const shade = f.emissive ? 1.15 : light.ambient + ndotl * 0.5 * (f.baseShade || 1);
      drawList.push({ pPts, avgZ, f, shade });
    }

    drawList.sort((a, b) => {
      if (a.f.layer !== b.f.layer) return a.f.layer - b.f.layer;
      return b.avgZ - a.avgZ;
    });

    for (const item of drawList) {
      const { pPts, f, shade } = item;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pPts[0].x, pPts[0].y);
      for (let i = 1; i < pPts.length; i++) ctx.lineTo(pPts[i].x, pPts[i].y);
      ctx.closePath();

      ctx.globalAlpha = f.alpha ?? 1;
      if (f.emissive) {
        ctx.fillStyle = light.glow;
        ctx.shadowColor = light.glow;
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = this._shadeColor(f.color, shade);
        ctx.fill();
        if (f.stroke) {
          ctx.strokeStyle = "rgba(25, 20, 16, 0.16)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    this.screenMarkers = [];
    if (this.showLabels) {
      for (const rm of this.markers) {
        const p = this._project(this._m(rm.pos[0], rm.pos[1], rm.pos[2]));
        this.screenMarkers.push({ ...rm, x: p.x, y: p.y });

        ctx.save();
        ctx.font = "700 10.5px 'Plus Jakarta Sans', sans-serif";
        const tw = Math.max(ctx.measureText(rm.label).width, ctx.measureText(rm.dim).width) + 14;
        const bh = 30;

        ctx.fillStyle = this.activeZone === rm.id ? "rgba(180, 131, 65, 0.94)" : "rgba(22, 18, 15, 0.78)";
        ctx.strokeStyle = "rgba(235, 205, 152, 0.55)";
        ctx.lineWidth = 1;
        this._roundedRect(ctx, p.x - tw / 2, p.y - bh / 2, tw, bh, 7);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = this.activeZone === rm.id ? "#181410" : "#faf5ec";
        ctx.fillText(rm.label, p.x, p.y - 2);
        ctx.font = "500 9.5px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = this.activeZone === rm.id ? "#2c2218" : "#dfc28d";
        ctx.fillText(rm.dim, p.x, p.y + 9);
        ctx.restore();
      }
    }
  }
}
