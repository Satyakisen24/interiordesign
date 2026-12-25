/**
 * Unit 2 Floorplan (Revised Layout) — True-to-Scale 3D Architectural Engine
 * Exact room dimensions from uploaded plan:
 *  - Bedroom 1 (Top-Left): 10'0" x 10'0"
 *  - Bedroom 2 (Top-Right): 10'0" x 12'0"
 *  - Balcony (Top-Center): 3'11" wide (9'0" x 3'11")
 *  - Living / Dining (Center): 9'0" x 18'3" (with Entry Door 2)
 *  - Kitchen (Middle-Left): 10'0" x 4'11" (plus passage to Living/Dining)
 *  - Lift Core (Bottom-Left)
 *  - Toilet 1 (Attached, Middle-Right): 10'0" x 4'1"
 *  - Toilet 2 (Common, Bottom-Right): 4'1" x 8'10"
 */
class Unit2Floorplan3D {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");

    this.onRoomFocus = options.onRoomFocus || (() => {});

    // Start in elevated 3/4 Top-Isometric view so top of every room is immediately visible
    this.cam = { yaw: -0.38, pitch: 0.92, dist: 13.8, panX: 0, panZ: 0 };
    this.target = { yaw: -0.38, pitch: 0.92, dist: 13.8, panX: 0, panZ: 0 };

    this.autoRotate = false;
    this.wallMode = "cutaway"; // "cutaway" | "full" | "plan"
    this.showLabels = true;
    this.showLifts = true;

    this.wallTone = "ivory";
    this.woodTone = "teak";
    this.floorTone = "oak";
    this.lightMode = "warm";
    this.activeRoom = "all";

    this.customColors = {
      wall: null,
      wood: null,
      floor: null,
      light: null,
      fabric: "#efe8dc"
    };
    this.lightIntensity = 0.60;

    this.furniture = {
      bed1: true,
      bed2: true,
      wardrobes: true,
      study: true,
      sofa: true,
      coffeeTable: true,
      tv: true,
      dining: true,
      kitchen: true,
      baths: true,
      balcony: true,
      rug: true
    };

    this.palettes = {
      wall: {
        ivory: { main: "#f2ebe0", side: "#e4d8c5" },
        sage: { main: "#d7dfd3", side: "#c0ccb9" },
        clay: { main: "#e0c8ba", side: "#caa694" },
        slate: { main: "#4a515b", side: "#383e47" },
        sky: { main: "#d5e2ea", side: "#b9ccd8" },
        butter: { main: "#efe3c6", side: "#d9c9a3" }
      },
      wood: {
        teak: { main: "#a96d3b", dark: "#7b4b22", light: "#c78b54" },
        walnut: { main: "#684630", dark: "#462d1d", light: "#875e43" },
        oak: { main: "#d2b38c", dark: "#ab8960", light: "#e5cba7" },
        charcoal: { main: "#373b42", dark: "#24272c", light: "#4f545e" },
        lacquerWhite: { main: "#edeae4", dark: "#cbc5ba", light: "#f9f7f2" }
      },
      floor: {
        oak: { living: "#dfd0ba", bed: "#d7c3a8", bath: "#c9d0d2", kitchen: "#dcd7cf", balcony: "#b89578" },
        marble: { living: "#ede9e1", bed: "#e5ded1", bath: "#cfd6d8", kitchen: "#e7e4de", balcony: "#bfa389" },
        terrazzo: { living: "#e2ded8", bed: "#d8cfc2", bath: "#c2cbce", kitchen: "#d5d2cc", balcony: "#a78f7b" },
        walnutFloor: { living: "#6e4b33", bed: "#5d3e29", bath: "#9da5a8", kitchen: "#8c7b6b", balcony: "#6a4c35" },
        slateTile: { living: "#565d66", bed: "#656d77", bath: "#4a525c", kitchen: "#5c646d", balcony: "#464d55" }
      },
      light: {
        warm: { tint: "#fff1d6", glow: "rgba(255, 206, 130, 0.92)", ambient: 0.60, bgTop: "#171412", bgBot: "#29231d" },
        daylight: { tint: "#ffffff", glow: "rgba(255, 252, 245, 0.96)", ambient: 0.74, bgTop: "#1a2027", bgBot: "#2c3540" },
        evening: { tint: "#ffd6a8", glow: "rgba(255, 168, 86, 0.94)", ambient: 0.42, bgTop: "#100e0d", bgBot: "#1c1815" },
        coolBlue: { tint: "#c8e1ff", glow: "rgba(170, 212, 255, 0.92)", ambient: 0.68, bgTop: "#101722", bgBot: "#1d2a3d" }
      },
      fabric: {
        linen: "#efe8dc",
        sage: "#6e8372",
        terracotta: "#a85b46",
        navy: "#2d3d52",
        mustard: "#c48e3b"
      }
    };

    // Room marker positions in feet (X: 0..34.5, Z: 0..25.8)
    this.roomMarkers = [
      { id: "bed1", label: "Bed Room 1", dim: "10'0\" × 10'0\"", pos: [10.5, 2.2, 7.0] },
      { id: "balcony", label: "Balcony", dim: "3'11\" wide", pos: [20.0, 1.8, 5.5] },
      { id: "bed2", label: "Bed Room 2", dim: "10'0\" × 12'0\"", pos: [29.5, 2.2, 6.0] },
      { id: "kitchen", label: "Kitchen", dim: "10'0\" × 4'11\"", pos: [7.0, 2.2, 14.5] },
      { id: "living", label: "Living / Dining", dim: "9'0\" × 18'3\"", pos: [20.0, 2.2, 16.5] },
      { id: "toilet1", label: "Toilet 1", dim: "10'0\" × 4'1\"", pos: [29.5, 1.9, 14.0] },
      { id: "toilet2", label: "Toilet 2", dim: "4'1\" × 8'10\"", pos: [26.5, 1.9, 20.5] },
      { id: "entry", label: "Entry Door 2", dim: "Main Entry", pos: [20.0, 1.8, 25.0] }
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
      // Strict clamp [0.14 .. 1.54] ensures model NEVER flips underneath to bottom view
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
            this.focusRoom(m.id);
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
        this.target.dist = Math.max(6.0, Math.min(21.0, this.target.dist + e.deltaY * 0.009));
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
      this.target = { yaw: 0.0, pitch: 1.54, dist: 14.5, panX: 0, panZ: 0 };
    } else if (view === "iso") {
      this.target = { yaw: -0.38, pitch: 0.92, dist: 13.8, panX: 0, panZ: 0 };
    } else if (view === "side") {
      this.target = { yaw: -0.45, pitch: 0.24, dist: 13.5, panX: 0, panZ: 0 };
    }
  }

  focusRoom(roomId) {
    this.autoRotate = false;
    this.activeRoom = roomId;
    // Scale S = 0.23, center = (17.25, 12.9)
    const presets = {
      all: { yaw: -0.38, pitch: 0.92, dist: 13.8, panX: 0, panZ: 0 },
      top: { yaw: 0.0, pitch: 1.54, dist: 14.5, panX: 0, panZ: 0 },
      side: { yaw: -0.45, pitch: 0.24, dist: 13.5, panX: 0, panZ: 0 },
      bed1: { yaw: -0.48, pitch: 0.88, dist: 8.2, panX: -1.55, panZ: -1.35 },
      balcony: { yaw: 0.08, pitch: 0.85, dist: 7.5, panX: 0.63, panZ: -1.7 },
      bed2: { yaw: 0.45, pitch: 0.88, dist: 8.4, panX: 2.8, panZ: -1.6 },
      kitchen: { yaw: -0.40, pitch: 0.92, dist: 8.2, panX: -2.35, panZ: 0.35 },
      living: { yaw: -0.22, pitch: 0.88, dist: 9.0, panX: 0.63, panZ: 0.8 },
      toilets: { yaw: 0.48, pitch: 0.94, dist: 8.2, panX: 2.6, panZ: 0.95 },
      toilet1: { yaw: 0.48, pitch: 0.94, dist: 7.8, panX: 2.8, panZ: 0.25 },
      toilet2: { yaw: 0.48, pitch: 0.94, dist: 7.8, panX: 2.15, panZ: 1.75 },
      entry: { yaw: -0.15, pitch: 0.82, dist: 8.5, panX: 0.63, panZ: 2.6 }
    };
    const p = presets[roomId] || presets.all;
    this.target = { ...p };
    this.onRoomFocus(roomId);
  }

  setWallMode(mode) {
    this.wallMode = mode;
  }

  setFinish(kind, val) {
    if (kind === "wall") { this.wallTone = val; this.customColors.wall = null; }
    if (kind === "wood") { this.woodTone = val; this.customColors.wood = null; }
    if (kind === "floor") { this.floorTone = val; this.customColors.floor = null; }
    if (kind === "fabric") { this.customColors.fabric = this.palettes.fabric[val] || val; }
    if (kind === "light") {
      this.lightMode = val;
      this.customColors.light = null;
      this.lightIntensity = this.palettes.light[val]?.ambient ?? 0.60;
    }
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
        living: h,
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
      return { ...base, tint: this.customColors.light, glow: `rgba(${r}, ${g}, ${b}, 0.92)`, ambient: this.lightIntensity };
    }
    return { ...base, ambient: this.lightIntensity };
  }

  zoom(delta) {
    this.target.dist = Math.max(6.0, Math.min(21.0, this.target.dist + delta));
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  toggleLabels() {
    this.showLabels = !this.showLabels;
    return this.showLabels;
  }

  toggleLifts() {
    this.showLifts = !this.showLifts;
    return this.showLifts;
  }

  // Convert floorplan feet (X: 0..34.5, Z: 0..25.8) to centered world units
  _ft(x, y, z) {
    const S = 0.23;
    return [(x - 17.25) * S - this.cam.panX, y * S, (z - 12.9) * S - this.cam.panZ];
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
    const y1 = pt[1] - 0.45;

    const y2 = y1 * cp - z1 * sp;
    const z2 = -y1 * sp - z1 * cp + this.cam.dist;

    const fov = Math.min(this.width, this.height) * 1.18;
    const scale = fov / Math.max(0.6, z2);
    return { x: this.width * 0.5 + x1 * scale, y: this.height * 0.52 - y2 * scale, z: z2 };
  }

  _addBoxFt(faces, x1, x2, y1, y2, z1, z2, color, opts = {}) {
    const p = [
      this._ft(x1, y1, z1),
      this._ft(x2, y1, z1),
      this._ft(x2, y2, z1),
      this._ft(x1, y2, z1),
      this._ft(x1, y1, z2),
      this._ft(x2, y1, z2),
      this._ft(x2, y2, z2),
      this._ft(x1, y2, z2)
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

  _wallSeg(faces, x1, x2, z1, z2, h, color, opts = {}) {
    if (h <= 0.05) return;
    this._addBoxFt(faces, x1, x2, 0, h, z1, z2, color, { layer: opts.layer ?? 2, alpha: opts.alpha ?? 1 });
  }

  _wallX(faces, xStart, xEnd, zCenter, thick, h, color, openings = []) {
    const z1 = zCenter - thick / 2;
    const z2 = zCenter + thick / 2;
    let cur = xStart;
    const sorted = [...openings].sort((a, b) => a.a - b.a);
    for (const op of sorted) {
      if (op.a > cur) this._wallSeg(faces, cur, op.a, z1, z2, h, color);
      if (op.sill > 0) this._wallSeg(faces, op.a, op.b, z1, z2, Math.min(op.sill, h), color);
      if (op.type === "window" && h > op.sill + 0.3) {
        this._addBoxFt(faces, op.a, op.b, op.sill, Math.min(h - 0.3, op.top), zCenter - 0.06, zCenter + 0.06, "#9dc3d4", { layer: 3, alpha: 0.45 });
      }
      if (op.type === "door" && h > 0.5) {
        this._addBoxFt(faces, op.a, op.b, 0, 0.08, z1, z2, "#7f5b3a", { layer: 1 });
      }
      cur = op.b;
    }
    if (cur < xEnd) this._wallSeg(faces, cur, xEnd, z1, z2, h, color);
  }

  _wallZ(faces, xCenter, zStart, zEnd, thick, h, color, openings = []) {
    const x1 = xCenter - thick / 2;
    const x2 = xCenter + thick / 2;
    let cur = zStart;
    const sorted = [...openings].sort((a, b) => a.a - b.a);
    for (const op of sorted) {
      if (op.a > cur) this._wallSeg(faces, x1, x2, cur, op.a, h, color);
      if (op.sill > 0) this._wallSeg(faces, x1, x2, op.a, op.b, Math.min(op.sill, h), color);
      if (op.type === "window" && h > op.sill + 0.3) {
        this._addBoxFt(faces, xCenter - 0.06, xCenter + 0.06, op.sill, Math.min(h - 0.3, op.top), op.a, op.b, "#9dc3d4", { layer: 3, alpha: 0.45 });
      }
      if (op.type === "door") {
        this._addBoxFt(faces, x1, x2, 0, 0.08, op.a, op.b, "#7f5b3a", { layer: 1 });
      }
      cur = op.b;
    }
    if (cur < zEnd) this._wallSeg(faces, x1, x2, cur, zEnd, h, color);
  }

  _buildLayout() {
    const faces = [];
    const wall = this._activeWall();
    const wood = this._activeWood();
    const fl = this._activeFloor();
    const light = this._activeLight();

    const wh = this.wallMode === "full" ? 9.0 : this.wallMode === "cutaway" ? 4.6 : 0.45;
    const t = 0.45;

    // --- 1. EXACT FLOOR SLABS MATCHING UPLOADED PLAN ---
    // Base architectural plinth on layer -1 so room floors (layer 0) never z-fight with it
    this._addBoxFt(faces, -0.4, 34.9, -0.45, -0.15, -0.4, 26.2, "#25211d", { layer: -1 });
    // Bed Room 1 (Top-Left, 10'0" x 10'0": X 5.5..15.5, Z 2.0..12.0)
    this._addBoxFt(faces, 5.5, 15.5, -0.15, 0, 2.0, 12.0, fl.bed, { layer: 0 });
    // Balcony (Top-Center, 9'0" x 3'11": X 15.5..24.5, Z 3.6..7.5)
    this._addBoxFt(faces, 15.5, 24.5, -0.15, 0, 3.6, 7.5, fl.balcony, { layer: 0 });
    // Living / Dining (Center, 9'0" x 18'3": X 15.5..24.5, Z 7.5..25.75)
    this._addBoxFt(faces, 15.5, 24.5, -0.15, 0, 7.5, 25.75, fl.living, { layer: 0 });
    // Kitchen (Middle-Left, 10'0" x 4'11" + opening to Living/Dining: X 0..15.5, Z 12.0..16.92)
    this._addBoxFt(faces, 0.0, 15.5, -0.15, 0, 12.0, 16.92, fl.kitchen, { layer: 0 });
    // Bed Room 2 (Top-Right, 10'0" x 12'0": X 24.5..34.5, Z 0.0..12.0)
    this._addBoxFt(faces, 24.5, 34.5, -0.15, 0, 0.0, 12.0, fl.bed, { layer: 0 });
    // Toilet 1 Attached (Middle-Right, 10'0" x 4'1": X 24.5..34.5, Z 12.0..16.08)
    this._addBoxFt(faces, 24.5, 34.5, -0.15, 0, 12.0, 16.08, fl.bath, { layer: 0 });
    // Toilet 2 Common (Bottom-Right, 4'1" x 8'10": X 24.5..28.58, Z 16.08..24.92)
    this._addBoxFt(faces, 24.5, 28.58, -0.15, 0, 16.08, 24.92, fl.bath, { layer: 0 });

    // --- 2. EXTERIOR & INTERIOR WALLS ---
    // Bed Room 1 North (Z=2.0, X 5.5..15.5) with twin windows
    this._wallX(faces, 5.5, 15.5, 2.0, t, wh, wall.main, [
      { a: 7.0, b: 9.5, sill: 2.5, top: 7.2, type: "window" },
      { a: 11.5, b: 14.0, sill: 2.5, top: 7.2, type: "window" }
    ]);
    // Bed Room 1 West (X=5.5, Z 2.0..12.0)
    this._wallZ(faces, 5.5, 2.0, 12.0, t, wh, wall.side);
    // Bed Room 1 <-> Kitchen (Z=12.0, X 0..15.5) with Kitchen top wall step
    this._wallX(faces, 0.0, 15.5, 12.0, 0.36, wh, wall.side, [{ a: 6.2, b: 9.0, sill: 0, top: 7.2, type: "door" }]);
    // Bed Room 1 <-> Living/Dining (X=15.5, Z 2.0..12.0) with door at Z 9.2..11.8
    this._wallZ(faces, 15.5, 2.0, 12.0, 0.36, wh, wall.main, [{ a: 9.2, b: 11.8, sill: 0, top: 7.2, type: "door" }]);

    // Balcony railing & sliding glass wall
    this._addBoxFt(faces, 15.5, 24.5, 0, Math.min(3.3, wh), 3.55, 3.75, "#8bb5c9", { layer: 3, alpha: 0.42 });
    this._addBoxFt(faces, 15.5, 24.5, Math.min(3.3, wh) - 0.14, Math.min(3.3, wh), 3.52, 3.78, "#303338", { layer: 3 });
    this._wallX(faces, 15.5, 24.5, 7.5, 0.35, wh, wall.side, [{ a: 16.8, b: 23.2, sill: 0, top: 7.4, type: "window" }]);

    // Kitchen West & South walls
    this._wallZ(faces, 0.0, 12.0, 16.92, t, wh, wall.side, [{ a: 13.0, b: 15.8, sill: 2.8, top: 7.0, type: "window" }]);
    this._wallX(faces, 0.0, 15.5, 16.92, t, wh, wall.main);
    // Kitchen <-> Living/Dining passage (X=15.5, Z 12.0..16.92)
    this._wallZ(faces, 15.5, 12.0, 16.92, 0.36, wh, wall.main, [{ a: 12.4, b: 16.4, sill: 0, top: 7.4, type: "door" }]);

    // Living/Dining West wall bordering Lift (X=15.5, Z 16.92..25.75)
    this._wallZ(faces, 15.5, 16.92, 25.75, t, wh, wall.side);
    // Main Entry Door "2" at bottom (Z=25.75, X 15.5..24.5)
    this._wallX(faces, 15.5, 24.5, 25.75, t, wh, wall.main, [{ a: 20.6, b: 23.6, sill: 0, top: 7.5, type: "door" }]);
    this._addBoxFt(faces, 23.4, 23.65, 0, Math.min(7.2, wh), 22.8, 25.5, wood.dark, { layer: 3 });

    // Bed Room 2 North, East, West, South walls
    this._wallX(faces, 24.5, 34.5, 0.0, t, wh, wall.main, [{ a: 26.8, b: 32.2, sill: 2.5, top: 7.4, type: "window" }]);
    this._wallZ(faces, 34.5, 0.0, 16.08, t, wh, wall.side, [{ a: 12.8, b: 15.2, sill: 3.4, top: 7.0, type: "window" }]);
    // Living/Dining <-> Bed Room 2 (X=24.5, Z 0..12.0) with door at Z 8.8..11.6
    this._wallZ(faces, 24.5, 0.0, 12.0, 0.36, wh, wall.main, [{ a: 8.8, b: 11.6, sill: 0, top: 7.2, type: "door" }]);
    // Bed Room 2 <-> Attached Toilet 1 (Z=12.0, X 24.5..34.5) with door at X 25.8..28.4
    this._wallX(faces, 24.5, 34.5, 12.0, 0.36, wh, wall.side, [{ a: 25.8, b: 28.4, sill: 0, top: 7.2, type: "door" }]);

    // Toilet 1 & Toilet 2 walls
    this._wallZ(faces, 24.5, 12.0, 24.92, 0.36, wh, wall.main, [{ a: 17.0, b: 19.6, sill: 0, top: 7.2, type: "door" }]);
    this._wallX(faces, 24.5, 34.5, 16.08, 0.36, wh, wall.side);
    this._wallZ(faces, 28.58, 16.08, 24.92, t, wh, wall.side);
    this._wallX(faces, 24.5, 28.58, 24.92, t, wh, wall.main, [{ a: 25.4, b: 27.6, sill: 3.4, top: 7.0, type: "window" }]);

    // --- 3. LIFT CORE & SHAFT REFERENCE (Bottom-Left) ---
    if (this.showLifts) {
      const lh = Math.min(wh, 4.2);
      this._addBoxFt(faces, 0.0, 15.1, -0.15, 0, 17.3, 25.2, "#8c9196", { layer: -1, alpha: 0.48 });
      // Shaft box left + Lift car shaft
      this._addBoxFt(faces, 0.4, 5.2, 0, lh, 17.6, 24.8, "#aeb3b9", { layer: 2, alpha: 0.48 });
      this._addBoxFt(faces, 5.8, 14.6, 0, lh, 17.6, 24.8, "#c2c6cc", { layer: 2, alpha: 0.54 });
    }

    // --- 4. CUSTOM FURNITURE LAYOUT (MANUALLY SELECTABLE) ---
    const fab = this.customColors.fabric || "#efe8dc";
    const fabBack = this._scaleHex(fab, 0.92);

    // A. BED ROOM 1 (10'0" x 10'0": X 5.5..15.5, Z 2.0..12.0)
    if (this.furniture.bed1) {
      this._addBoxFt(faces, 5.8, 6.2, 0, 3.4, 3.4, 9.0, wood.main, { layer: 2 });
      this._addBoxFt(faces, 6.2, 12.1, 0, 1.25, 3.7, 8.7, "#efeae1", { layer: 2 });
      this._addBoxFt(faces, 8.2, 12.15, 1.25, 1.5, 3.65, 8.75, fab, { layer: 3 });
      this._addBoxFt(faces, 6.3, 7.4, 1.25, 1.7, 4.1, 5.9, "#ffffff", { layer: 3 });
      this._addBoxFt(faces, 6.3, 7.4, 1.25, 1.7, 6.5, 8.3, "#ffffff", { layer: 3 });
      this._addBoxFt(faces, 5.8, 7.2, 0, 1.55, 9.2, 10.7, wood.dark, { layer: 2 });
      this._addBoxFt(faces, 6.2, 6.9, 1.55, 2.2, 9.6, 10.3, light.tint, { layer: 3, emissive: true });
    }
    if (this.furniture.wardrobes) {
      this._addBoxFt(faces, 13.4, 15.2, 0, Math.min(7.4, Math.max(wh - 0.2, 3.2)), 2.4, 8.2, wood.main, { layer: 2 });
    }

    // B. BED ROOM 2 (10'0" x 12'0": X 24.5..34.5, Z 0.0..12.0)
    if (this.furniture.bed2) {
      this._addBoxFt(faces, 33.8, 34.2, 0, 3.6, 2.4, 8.6, wood.main, { layer: 2 });
      this._addBoxFt(faces, 27.6, 33.8, 0, 1.3, 2.7, 8.3, "#f3eee6", { layer: 2 });
      this._addBoxFt(faces, 27.55, 31.6, 1.3, 1.55, 2.65, 8.35, fabBack, { layer: 3 });
      this._addBoxFt(faces, 32.5, 33.7, 1.3, 1.75, 3.1, 5.1, "#ffffff", { layer: 3 });
      this._addBoxFt(faces, 32.5, 33.7, 1.3, 1.75, 5.9, 7.9, "#ffffff", { layer: 3 });
      this._addBoxFt(faces, 32.6, 34.2, 0, 1.6, 0.7, 2.2, wood.dark, { layer: 2 });
      this._addBoxFt(faces, 33.1, 33.8, 1.6, 2.3, 1.1, 1.8, light.tint, { layer: 3, emissive: true });
    }
    if (this.furniture.wardrobes) {
      this._addBoxFt(faces, 24.8, 26.7, 0, Math.min(7.5, Math.max(wh - 0.2, 3.2)), 1.5, 7.6, wood.main, { layer: 2 });
    }
    if (this.furniture.study) {
      this._addBoxFt(faces, 29.6, 34.0, 0, 2.45, 10.2, 11.75, wood.dark, { layer: 2 });
    }

    // C. BALCONY (9'0" x 3'11")
    if (this.furniture.balcony) {
      this._addBoxFt(faces, 16.5, 18.1, 0, 1.4, 4.3, 5.8, wood.dark, { layer: 2 });
      this._addBoxFt(faces, 21.8, 23.4, 0, 1.4, 4.3, 5.8, wood.dark, { layer: 2 });
      this._addBoxFt(faces, 19.3, 20.6, 0, 1.3, 4.5, 5.6, "#f1ece3", { layer: 2 });
      this._addBoxFt(faces, 15.8, 16.4, 0, 2.2, 6.2, 6.9, "#58754b", { layer: 3 });
    }

    // D. LIVING / DINING (9'0" x 18'3")
    if (this.furniture.rug) {
      this._addBoxFt(faces, 16.6, 23.4, 0.01, 0.08, 8.2, 13.8, this._scaleHex(fab, 0.9), { layer: 1 });
      this._addBoxFt(faces, 16.4, 23.6, 0.01, 0.08, 17.2, 23.8, this._scaleHex(fab, 0.9), { layer: 1 });
    }
    if (this.furniture.dining) {
      this._addBoxFt(faces, 18.4, 21.8, 2.35, 2.55, 12.6, 15.2, "#f0ebe2", { layer: 2 });
      this._addBoxFt(faces, 19.8, 20.4, 0, 2.35, 13.6, 14.2, wood.dark, { layer: 2 });
      for (const cz of [13.2, 14.6]) {
        this._addBoxFt(faces, 17.6, 18.3, 0, 1.45, cz - 0.5, cz + 0.5, wood.light, { layer: 2 });
        this._addBoxFt(faces, 21.9, 22.6, 0, 1.45, cz - 0.5, cz + 0.5, wood.light, { layer: 2 });
      }
    }
    if (this.furniture.sofa) {
      this._addBoxFt(faces, 15.85, 18.6, 0, 1.35, 17.6, 23.2, fab, { layer: 2 });
      this._addBoxFt(faces, 15.85, 16.6, 1.35, 2.6, 17.6, 23.2, fabBack, { layer: 2 });
    }
    if (this.furniture.coffeeTable) {
      this._addBoxFt(faces, 19.8, 21.6, 0, 1.25, 19.0, 21.8, "#ebe2d3", { layer: 2 });
    }
    if (this.furniture.tv) {
      this._addBoxFt(faces, 23.4, 24.25, 0.7, 1.85, 19.8, 23.6, wood.dark, { layer: 2 });
      this._addBoxFt(faces, 24.05, 24.25, 2.2, 4.4, 20.1, 23.3, "#1e2228", { layer: 3 });
    }

    // E. KITCHEN (10'0" x 4'11")
    if (this.furniture.kitchen) {
      this._addBoxFt(faces, 0.3, 11.2, 0, 2.75, 14.8, 16.7, wood.main, { layer: 2 });
      this._addBoxFt(faces, 0.25, 11.25, 2.75, 2.95, 14.75, 16.75, "#f6f2eb", { layer: 2 });
      this._addBoxFt(faces, 0.3, 2.3, 0, 2.75, 12.2, 14.8, wood.main, { layer: 2 });
      this._addBoxFt(faces, 0.25, 2.35, 2.75, 2.95, 12.2, 14.8, "#f6f2eb", { layer: 2 });
      this._addBoxFt(faces, 5.2, 7.6, 2.95, 3.05, 15.0, 16.4, "#1f2226", { layer: 3 });
      this._addBoxFt(faces, 0.6, 2.0, 2.95, 3.02, 12.8, 14.3, "#b8c0c7", { layer: 3 });
      if (wh > 4.2) {
        this._addBoxFt(faces, 2.5, 5.1, 5.2, Math.min(7.5, wh - 0.3), 15.5, 16.7, "#f2ede4", { layer: 3 });
        this._addBoxFt(faces, 7.8, 11.2, 5.2, Math.min(7.5, wh - 0.3), 15.5, 16.7, "#f2ede4", { layer: 3 });
        this._addBoxFt(faces, 5.2, 7.6, 5.0, Math.min(6.4, wh - 0.3), 15.3, 16.7, "#2f3339", { layer: 3 });
      }
    }

    // F. TOILET 1 & TOILET 2
    if (this.furniture.baths) {
      this._addBoxFt(faces, 29.0, 31.6, 1.4, 2.7, 12.3, 13.8, wood.dark, { layer: 2 });
      this._addBoxFt(faces, 32.4, 34.1, 0, 1.45, 12.4, 14.0, "#ffffff", { layer: 2 });
      this._addBoxFt(faces, 31.8, 31.95, 0, Math.min(6.4, wh - 0.2), 12.2, 15.8, "#9ec3d4", { layer: 3, alpha: 0.45 });

      this._addBoxFt(faces, 26.8, 28.3, 1.4, 2.7, 16.6, 19.2, wood.dark, { layer: 2 });
      this._addBoxFt(faces, 26.8, 28.3, 0, 1.45, 20.2, 21.8, "#ffffff", { layer: 2 });
      this._addBoxFt(faces, 24.8, 28.3, 0, Math.min(6.4, wh - 0.2), 22.3, 22.45, "#9ec3d4", { layer: 3, alpha: 0.45 });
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

    const faces = this._buildLayout();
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
      for (const rm of this.roomMarkers) {
        const p = this._project(this._ft(rm.pos[0], rm.pos[1], rm.pos[2]));
        this.screenMarkers.push({ ...rm, x: p.x, y: p.y });

        ctx.save();
        ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
        const tw = Math.max(ctx.measureText(rm.label).width, ctx.measureText(rm.dim).width) + 18;
        const bh = 34;

        ctx.fillStyle = this.activeRoom === rm.id ? "rgba(180, 131, 65, 0.94)" : "rgba(22, 18, 15, 0.78)";
        ctx.strokeStyle = "rgba(235, 205, 152, 0.55)";
        ctx.lineWidth = 1;
        this._roundedRect(ctx, p.x - tw / 2, p.y - bh / 2, tw, bh, 8);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = this.activeRoom === rm.id ? "#181410" : "#faf5ec";
        ctx.fillText(rm.label, p.x, p.y - 3);
        ctx.font = "500 10px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = this.activeRoom === rm.id ? "#2c2218" : "#dfc28d";
        ctx.fillText(rm.dim, p.x, p.y + 10);
        ctx.restore();
      }
    }
  }
}
