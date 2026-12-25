/**
 * Bespoke Apartment 3D Interior Model — Neutral Default + Full Color Customizer
 * Starts in Pure Architectural White (no baked-in colors) with interactive options
 * for Wall Color, Furniture Color, Wood/Cabinets, Flooring, and Lighting Color.
 */
class ApartmentInterior3D {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");

    this.onRoomFocus = options.onRoomFocus || (() => {});
    this.onThemeSync = options.onThemeSync || (() => {});

    this.cam = { yaw: -0.44, pitch: 0.78, dist: 11.6, panX: 0, panZ: 0 };
    this.target = { yaw: -0.44, pitch: 0.78, dist: 11.6, panX: 0, panZ: 0 };

    this.autoRotate = false;
    this.wallMode = "cutaway"; // "cutaway" | "ceilings" | "full" | "plan"
    this.showLabels = true;
    this.activeRoom = "all";

    // Default: Clean Pure Architectural White (no colors)
    this.wallTone = "purewhite";
    this.furnitureTone = "linenwhite";
    this.joineryTone = "mattewhite";
    this.floorTone = "lightstone";
    this.lightMode = "daylight";

    this.customColors = {
      wall: "#d8cfc4",
      furniture: "#c9bfb2",
      joinery: "#8a5a36",
      light: "#ffd28a"
    };

    this.palettes = {
      wall: {
        purewhite: { main: "#f3f3f1", side: "#eaeae7", moulding: "#ffffff", beam: "#e2e2de" },
        alabaster: { main: "#efece6", side: "#e6e2da", moulding: "#faf8f4", beam: "#dcd7ce" },
        greige: { main: "#b5a798", side: "#ede7de", moulding: "#f7f4ef", beam: "#cec3b5" },
        sage: { main: "#8fa996", side: "#edf1ec", moulding: "#f7f8f5", beam: "#c6d4c9" },
        blush: { main: "#cfa193", side: "#f2ebe7", moulding: "#faf7f4", beam: "#ded4cd" },
        teal: { main: "#3d6b73", side: "#e8ecec", moulding: "#f6f7f6", beam: "#9cb3b6" },
        terracotta: { main: "#c57d62", side: "#efe6e0", moulding: "#faf6f2", beam: "#d8c5ba" },
        charcoal: { main: "#464b53", side: "#e4e5e7", moulding: "#f4f5f6", beam: "#94989f" }
      },
      furniture: {
        linenwhite: { sofa: "#ededeb", back: "#deded9", cushion: "#d2d2ce", bed: "#f0efec", throw: "#dcdbd7", chair: "#e0dfdb" },
        cream: { sofa: "#ebe3d5", back: "#dbd0be", cushion: "#c8b9a3", bed: "#efe9de", throw: "#d5c7b2", chair: "#e2d8c8" },
        taupe: { sofa: "#bfb3a4", back: "#a79a8b", cushion: "#8f8172", bed: "#ddd5ca", throw: "#b1a494", chair: "#c9beb0" },
        sagef: { sofa: "#a5b5a8", back: "#8b9d8e", cushion: "#6f8273", bed: "#dfe6df", throw: "#97aa9a", chair: "#b2c0b4" },
        blushf: { sofa: "#cfa89e", back: "#b78c82", cushion: "#9b7168", bed: "#efe4e0", throw: "#c79a8f", chair: "#d9b8af" },
        slatef: { sofa: "#545b64", back: "#3f454d", cushion: "#89919b", bed: "#cfd3d8", throw: "#666e78", chair: "#68707a" }
      },
      joinery: {
        mattewhite: { main: "#e5e5e2", dark: "#cececa", light: "#f4f4f2", slatAlt: "#ffffff", counter: "#d4d4d0", trim: "#eeeeec" },
        oak: { main: "#c7a378", dark: "#9c7850", light: "#dfc19a", slatAlt: "#f6f3ed", counter: "#222528", trim: "#e7d3b6" },
        teak: { main: "#a76938", dark: "#76461f", light: "#c88852", slatAlt: "#f6f3ed", counter: "#222528", trim: "#d7a375" },
        walnut: { main: "#744427", dark: "#4b2916", light: "#9a613c", slatAlt: "#f5f1ea", counter: "#1f2225", trim: "#b78663" },
        champagne: { main: "#cfc0ae", dark: "#a39380", light: "#e4d9cb", slatAlt: "#faf7f2", counter: "#1f2225", trim: "#eae1d6" },
        espresso: { main: "#46342a", dark: "#2d1f18", light: "#664e41", slatAlt: "#f0ebe3", counter: "#1c1f22", trim: "#7c6558" }
      },
      floor: {
        lightstone: { living: "#e9e9e6", bed: "#e4e4e0", kitchen: "#e7e7e4", bath: "#dedede", balcony: "#dadad6" },
        marble: { living: "#ede4d5", bed: "#e6dccb", kitchen: "#eae2d5", bath: "#cfd6d8", balcony: "#c7b39b" },
        oakf: { living: "#dfc8aa", bed: "#d7be9e", kitchen: "#e2d7c8", bath: "#ccd3d4", balcony: "#b89677" },
        terrazzo: { living: "#e3dfd8", bed: "#dad3c8", kitchen: "#ddd8d0", bath: "#c5cdcf", balcony: "#aa9683" },
        concrete: { living: "#dcdde0", bed: "#d6d8db", kitchen: "#d9dade", bath: "#cfd2d6", balcony: "#c9ccd0" }
      },
      light: {
        daylight: { tint: "#ffffff", glow: "#f7f7f4", ambient: 0.76, bgTop: "#191b1e", bgBot: "#2a2d32" },
        warm: { tint: "#fff0d4", glow: "#ffcf82", ambient: 0.64, bgTop: "#171411", bgBot: "#29221c" },
        amber: { tint: "#ffe0b2", glow: "#ffb85c", ambient: 0.56, bgTop: "#171310", bgBot: "#292018" },
        coolblue: { tint: "#dceeff", glow: "#9cd0ff", ambient: 0.68, bgTop: "#111720", bgBot: "#1f2a38" },
        sunset: { tint: "#ffd6c2", glow: "#ff9e75", ambient: 0.56, bgTop: "#1c1314", bgBot: "#2e1f21" },
        evening: { tint: "#ffd29e", glow: "#ffb35e", ambient: 0.44, bgTop: "#0e0c0b", bgBot: "#1c1714" }
      }
    };

    this.roomMarkers = [
      { id: "bed1", label: "Bedroom 1", dim: "Master / Guest Suite", pos: [5.5, 2.2, 5.5] },
      { id: "balcony", label: "Balcony", dim: "Sliding Glass + Rail", pos: [16.5, 2.0, 1.4] },
      { id: "dining", label: "Dining & Vanity", dim: "Circular Cove + Basin", pos: [18.4, 2.2, 7.6] },
      { id: "partition", label: "Fluted Partition", dim: "Open Shelf Divider", pos: [13.5, 3.6, 12.2] },
      { id: "living", label: "Living Hall", dim: "Moulding Wall + Cove", pos: [16.5, 2.2, 21.2] },
      { id: "kitchen", label: "Modular Kitchen", dim: "L-Counter + Loft", pos: [5.5, 2.2, 18.6] },
      { id: "bed2", label: "Bedroom 2", dim: "Front / Rear Suite", pos: [27.5, 2.2, 6.8] },
      { id: "foyer", label: "Entry & Corridor", dim: "Wardrobe + Common Bath", pos: [27.5, 2.0, 20.5] }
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
        this.target.dist = Math.max(5.8, Math.min(22.0, this.target.dist + e.deltaY * 0.009));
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
      this.target = { yaw: 0.0, pitch: 1.54, dist: 12.2, panX: 0, panZ: 0 };
    } else if (view === "iso") {
      this.target = { yaw: -0.44, pitch: 0.78, dist: 11.6, panX: 0, panZ: 0 };
    } else if (view === "livingiso") {
      this.target = { yaw: 0.48, pitch: 0.56, dist: 8.6, panX: 0.0, panZ: 1.2 };
    } else if (view === "side") {
      this.target = { yaw: -0.52, pitch: 0.24, dist: 12.0, panX: 0, panZ: 0 };
    }
  }

  focusRoom(roomId) {
    this.autoRotate = false;
    this.activeRoom = roomId;
    const presets = {
      all: { yaw: -0.44, pitch: 0.78, dist: 11.6, panX: 0, panZ: 0 },
      top: { yaw: 0.0, pitch: 1.54, dist: 12.2, panX: 0, panZ: 0 },
      living: { yaw: 0.46, pitch: 0.62, dist: 8.6, panX: 0.0, panZ: 1.35 },
      partition: { yaw: -0.24, pitch: 0.54, dist: 7.4, panX: -0.35, panZ: -0.25 },
      dining: { yaw: -0.36, pitch: 0.72, dist: 8.0, panX: 0.0, panZ: -1.35 },
      balcony: { yaw: 0.08, pitch: 0.78, dist: 7.5, panX: 0.0, panZ: -2.45 },
      kitchen: { yaw: -0.56, pitch: 0.74, dist: 8.2, panX: -2.45, panZ: 1.1 },
      bed1: { yaw: -0.46, pitch: 0.82, dist: 8.4, panX: -2.45, panZ: -1.65 },
      bed2: { yaw: 0.46, pitch: 0.82, dist: 8.4, panX: 2.45, panZ: -1.5 },
      foyer: { yaw: 0.42, pitch: 0.86, dist: 8.4, panX: 2.45, panZ: 1.5 }
    };
    const p = presets[roomId] || presets.all;
    this.target = { ...p };
    this.onRoomFocus(roomId);
  }

  setWallMode(mode) {
    this.wallMode = mode;
  }

  resetNeutral() {
    this.wallTone = "purewhite";
    this.furnitureTone = "linenwhite";
    this.joineryTone = "mattewhite";
    this.floorTone = "lightstone";
    this.lightMode = "daylight";
    this.onThemeSync(this.getThemeState());
  }

  setFinish(kind, val) {
    if (kind === "wall") this.wallTone = val;
    if (kind === "furniture") this.furnitureTone = val;
    if (kind === "joinery") this.joineryTone = val;
    if (kind === "floor") this.floorTone = val;
    if (kind === "light") this.lightMode = val;
    this.onThemeSync(this.getThemeState());
  }

  setCustomColor(kind, hex) {
    this.customColors[kind] = hex;
    if (kind === "wall") this.wallTone = "custom";
    if (kind === "furniture") this.furnitureTone = "custom";
    if (kind === "joinery") this.joineryTone = "custom";
    if (kind === "light") this.lightMode = "custom";
    this.onThemeSync(this.getThemeState());
  }

  getThemeState() {
    return {
      wall: this.wallTone,
      furniture: this.furnitureTone,
      joinery: this.joineryTone,
      floor: this.floorTone,
      light: this.lightMode
    };
  }

  zoom(delta) {
    this.target.dist = Math.max(5.8, Math.min(22.0, this.target.dist + delta));
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  toggleLabels() {
    this.showLabels = !this.showLabels;
    return this.showLabels;
  }

  _ft(x, y, z) {
    const S = 0.23;
    return [(x - 16.5) * S - this.cam.panX, y * S, (z - 13.5) * S - this.cam.panZ];
  }

  _hexToRgb(hex) {
    const n = parseInt(hex.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  _mixHex(hexA, hexB, t) {
    const [r1, g1, b1] = this._hexToRgb(hexA);
    const [r2, g2, b2] = this._hexToRgb(hexB);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("");
  }

  _getActivePalettes() {
    let wPal = this.palettes.wall[this.wallTone];
    if (!wPal) {
      const c = this.customColors.wall;
      wPal = {
        main: c,
        side: this._mixHex(c, "#f2f2ef", 0.65),
        moulding: "#ffffff",
        beam: this._mixHex(c, "#ffffff", 0.35)
      };
    }

    let fPal = this.palettes.furniture[this.furnitureTone];
    if (!fPal) {
      const c = this.customColors.furniture;
      fPal = {
        sofa: c,
        back: this._mixHex(c, "#1a1a1a", 0.16),
        cushion: this._mixHex(c, "#ffffff", 0.32),
        bed: this._mixHex(c, "#ffffff", 0.45),
        throw: c,
        chair: this._mixHex(c, "#ffffff", 0.22)
      };
    }

    let jPal = this.palettes.joinery[this.joineryTone];
    if (!jPal) {
      const c = this.customColors.joinery;
      jPal = {
        main: c,
        dark: this._mixHex(c, "#181512", 0.28),
        light: this._mixHex(c, "#ffffff", 0.28),
        slatAlt: "#f6f5f2",
        counter: this._mixHex(c, "#1f2225", 0.72),
        trim: this._mixHex(c, "#ffffff", 0.42)
      };
    }

    const fl = this.palettes.floor[this.floorTone] || this.palettes.floor.lightstone;

    let light = this.palettes.light[this.lightMode];
    if (!light) {
      const c = this.customColors.light;
      light = {
        tint: this._mixHex(c, "#ffffff", 0.35),
        glow: c,
        ambient: 0.64,
        bgTop: "#15171b",
        bgBot: "#24272d"
      };
    }

    return { wPal, fPal, jPal, fl, light };
  }

  _shadeColor(hex, factor, light) {
    const [r, g, b] = this._hexToRgb(hex);
    const [tr, tg, tb] = this._hexToRgb(light.tint);
    const f = Math.max(0.26, Math.min(1.24, factor));
    return `rgb(${Math.min(255, Math.round(r * f * 0.86 + tr * f * 0.14))}, ${Math.min(255, Math.round(g * f * 0.86 + tg * f * 0.14))}, ${Math.min(255, Math.round(b * f * 0.86 + tb * f * 0.14))})`;
  }

  _project(pt) {
    const cy = Math.cos(this.cam.yaw);
    const sy = Math.sin(this.cam.yaw);
    const cp = Math.cos(this.cam.pitch);
    const sp = Math.sin(this.cam.pitch);

    const x1 = pt[0] * cy - pt[2] * sy;
    const z1 = pt[0] * sy + pt[2] * cy;
    const y1 = pt[1] - 0.52;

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
      { idx: [3, 2, 6, 7], n: [0, 1, 0], shade: 1.05 },
      { idx: [0, 4, 5, 1], n: [0, -1, 0], shade: 0.64 },
      { idx: [4, 7, 6, 5], n: [0, 0, 1], shade: 0.90 },
      { idx: [0, 1, 2, 3], n: [0, 0, -1], shade: 0.80 },
      { idx: [1, 5, 6, 2], n: [1, 0, 0], shade: 0.95 },
      { idx: [0, 3, 7, 4], n: [-1, 0, 0], shade: 0.76 }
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
        const topY = Math.min(h - 0.2, op.top);
        this._addBoxFt(faces, op.a, op.b, op.sill, topY, zCenter - 0.05, zCenter + 0.05, "#d8e0e4", { layer: 3, alpha: 0.42 });
        if (op.grille) {
          for (let gy = op.sill + 0.7; gy < topY; gy += 0.75) {
            this._addBoxFt(faces, op.a, op.b, gy, gy + 0.07, zCenter - 0.08, zCenter + 0.08, "#9ea3a8", { layer: 3 });
          }
        }
      }
      if (op.type === "door" && h > 0.4) {
        this._addBoxFt(faces, op.a, op.b, 0, 0.08, z1, z2, "#d2d1cd", { layer: 1 });
        if (h > 7.4) {
          this._addBoxFt(faces, op.a, op.b, 7.2, h, z1, z2, color, { layer: 2 });
        }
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
        const topY = Math.min(h - 0.2, op.top);
        this._addBoxFt(faces, xCenter - 0.05, xCenter + 0.05, op.sill, topY, op.a, op.b, "#d8e0e4", { layer: 3, alpha: 0.42 });
        if (op.grille) {
          for (let gy = op.sill + 0.7; gy < topY; gy += 0.75) {
            this._addBoxFt(faces, xCenter - 0.08, xCenter + 0.08, gy, gy + 0.07, op.a, op.b, "#9ea3a8", { layer: 3 });
          }
        }
      }
      if (op.type === "door") {
        this._addBoxFt(faces, x1, x2, 0, 0.08, op.a, op.b, "#d2d1cd", { layer: 1 });
        if (h > 7.4) {
          this._addBoxFt(faces, x1, x2, 7.2, h, op.a, op.b, color, { layer: 2 });
        }
      }
      cur = op.b;
    }
    if (cur < zEnd) this._wallSeg(faces, x1, x2, cur, zEnd, h, color);
  }

  _buildLayout(p) {
    const faces = [];
    const { wPal, fPal, jPal, fl, light } = p;

    const hasCeiling = this.wallMode === "ceilings";
    const wh = this.wallMode === "full" || hasCeiling ? 9.2 : this.wallMode === "cutaway" ? 5.6 : 0.45;
    const t = 0.45;

    // --- 1. BASE PLINTH & FLOOR SLABS ---
    this._addBoxFt(faces, -0.5, 33.5, -0.45, -0.15, -0.5, 27.0, "#2b2c2f", { layer: -1 });
    this._addBoxFt(faces, 0.0, 11.0, -0.15, 0, 0.0, 12.2, fl.bed, { layer: 0 });
    this._addBoxFt(faces, 11.0, 22.0, -0.15, 0, 0.0, 3.6, fl.balcony, { layer: 0 });
    this._addBoxFt(faces, 11.0, 22.0, -0.15, 0, 3.6, 26.5, fl.living, { layer: 0 });
    this._addBoxFt(faces, 0.0, 11.0, -0.15, 0, 12.2, 24.5, fl.kitchen, { layer: 0 });
    this._addBoxFt(faces, 22.0, 33.0, -0.15, 0, 0.0, 13.5, fl.bed, { layer: 0 });
    this._addBoxFt(faces, 22.0, 33.0, -0.15, 0, 13.5, 26.5, fl.bath, { layer: 0 });

    // --- 2. WALLS ---
    // Bedroom 1
    this._wallX(faces, 0.0, 11.0, 0.0, t, wh, wPal.main);
    if (wh > 5.0) {
      this._addBoxFt(faces, 0.25, 10.75, Math.min(wh, 7.9), wh, 0.22, 0.42, wPal.beam, { layer: 2 });
    }
    this._wallZ(faces, 0.0, 0.0, 12.2, t, wh, wPal.side, [{ a: 2.8, b: 8.6, sill: 2.2, top: 7.4, type: "window", grille: true }]);
    this._wallX(faces, 0.0, 11.0, 12.2, 0.36, wh, wPal.side);
    this._wallZ(faces, 11.0, 0.0, 12.2, 0.38, wh, wPal.side, [{ a: 8.4, b: 11.2, sill: 0, top: 7.4, type: "door" }]);

    // Balcony Railing & Sliding Glass Doors
    this._addBoxFt(faces, 11.0, 22.0, 0, Math.min(3.4, wh), 0.0, 0.16, "#b4b8bc", { layer: 3, alpha: 0.35 });
    this._addBoxFt(faces, 11.0, 22.0, Math.min(3.4, wh) - 0.14, Math.min(3.4, wh), -0.05, 0.2, "#8f9499", { layer: 3 });
    for (let bx = 11.6; bx < 21.8; bx += 0.9) {
      this._addBoxFt(faces, bx, bx + 0.08, 0, Math.min(3.3, wh), 0.02, 0.12, "#8f9499", { layer: 3 });
    }
    this._wallX(faces, 11.0, 22.0, 3.6, 0.34, wh, wPal.side, [{ a: 12.2, b: 20.8, sill: 0.0, top: 7.6, type: "window" }]);
    if (wh > 1.0) {
      this._addBoxFt(faces, 16.4, 16.6, 0.0, Math.min(wh - 0.2, 7.6), 3.48, 3.72, "#ffffff", { layer: 3 });
    }

    // Living Hall Left Feature Wall — Kitchen Arch + 3 Moulding Frames
    this._wallZ(faces, 11.0, 12.2, 26.5, 0.42, wh, wPal.main, [{ a: 12.6, b: 15.6, sill: 0, top: 7.4, type: "door" }]);
    if (wh > 1.6) {
      const mTop = Math.min(wh - 0.65, 7.4);
      const frames = [
        [16.1, 18.2],
        [18.9, 22.8],
        [23.5, 25.6]
      ];
      for (const [za, zb] of frames) {
        this._addBoxFt(faces, 11.21, 11.27, 1.35, mTop, za, zb, wPal.moulding, { layer: 3 });
        this._addBoxFt(faces, 11.24, 11.29, 1.62, mTop - 0.27, za + 0.25, zb - 0.25, wPal.beam, { layer: 3 });
      }
      if (wh > 5.2) {
        this._addBoxFt(faces, 11.25, 11.65, mTop + 0.18, mTop + 0.32, 20.0, 21.7, light.glow, { layer: 4, emissive: true });
      }
    }

    // Living South Entry Wall
    this._wallX(faces, 11.0, 22.0, 26.5, t, wh, wPal.side, [{ a: 14.0, b: 19.0, sill: 2.5, top: 7.4, type: "window" }]);

    // Kitchen Perimeter
    this._wallZ(faces, 0.0, 12.2, 24.5, t, wh, wPal.side, [{ a: 16.5, b: 20.5, sill: 3.2, top: 6.8, type: "window" }]);
    this._wallX(faces, 0.0, 11.0, 24.5, t, wh, wPal.side);

    // Bedroom 2
    this._wallX(faces, 22.0, 33.0, 0.0, t, wh, wPal.side, [{ a: 24.8, b: 30.2, sill: 2.2, top: 7.4, type: "window", grille: true }]);
    this._wallZ(faces, 33.0, 0.0, 13.5, t, wh, wPal.main);
    if (wh > 5.0) {
      this._addBoxFt(faces, 32.58, 32.78, Math.min(wh, 7.9), wh, 0.25, 13.25, wPal.beam, { layer: 2 });
    }
    this._wallZ(faces, 22.0, 3.6, 26.5, 0.38, wh, wPal.side, [
      { a: 4.3, b: 7.1, sill: 0, top: 7.4, type: "door" },
      { a: 15.2, b: 18.6, sill: 0, top: 7.4, type: "door" }
    ]);
    this._wallX(faces, 22.0, 33.0, 13.5, 0.36, wh, wPal.side, [{ a: 23.0, b: 26.0, sill: 0, top: 7.4, type: "door" }]);
    this._wallZ(faces, 33.0, 13.5, 26.5, t, wh, wPal.side, [{ a: 15.0, b: 18.0, sill: 3.0, top: 7.0, type: "window" }]);
    this._wallX(faces, 22.0, 33.0, 26.5, t, wh, wPal.side, [{ a: 26.2, b: 29.4, sill: 0, top: 7.5, type: "door" }]);

    // --- 3. FLUTED & OPEN-SHELF PARTITION ---
    if (wh > 0.6) {
      const pH = Math.min(wh, 8.2);
      this._addBoxFt(faces, 11.2, 17.5, 0, Math.min(3.1, pH), 11.95, 12.45, jPal.main, { layer: 2 });
      const slatCount = 7;
      for (let i = 0; i < slatCount; i++) {
        const sx = 11.4 + i * 0.86;
        const slatCol = i % 2 === 1 ? jPal.slatAlt : jPal.dark;
        this._addBoxFt(faces, sx, sx + 0.56, 0.15, Math.min(2.95, pH), 11.90, 12.50, slatCol, { layer: 3 });
      }
      if (pH > 3.2) {
        const uprights = [11.25, 13.2, 15.3, 17.3];
        for (const ux of uprights) {
          this._addBoxFt(faces, ux, ux + 0.22, 3.1, pH, 11.96, 12.44, jPal.main, { layer: 3 });
        }
        const shelves = [
          [11.4, 17.3, 4.7],
          [13.4, 17.3, 6.2],
          [11.4, 15.3, 6.8]
        ];
        for (const [sa, sb, sy] of shelves) {
          if (pH > sy) {
            this._addBoxFt(faces, sa, sb, sy, sy + 0.18, 11.96, 12.44, jPal.light, { layer: 3 });
          }
        }
        if (pH > 4.2) {
          this._addBoxFt(faces, 13.9, 14.4, 3.15, 3.9, 12.02, 12.38, "#ffffff", { layer: 4 });
          this._addBoxFt(faces, 13.75, 14.55, 3.9, 4.45, 11.98, 12.42, "#dcdcd8", { layer: 4 });
          this._addBoxFt(faces, 15.7, 16.7, 6.38, 7.1, 11.96, 12.44, "#d4d4d0", { layer: 4 });
        }
        if (wh > 7.6) {
          this._addBoxFt(faces, 11.2, 21.8, 7.8, Math.min(wh, 8.7), 11.85, 12.55, jPal.dark, { layer: 3 });
        }
      }
    }

    // --- 4. LIVING HALL FURNITURE ---
    this._addBoxFt(faces, 12.6, 19.6, 0.01, 0.05, 16.0, 24.4, fPal.cushion, { layer: 1 });
    this._addBoxFt(faces, 11.6, 14.4, 0, 1.4, 16.2, 23.8, fPal.sofa, { layer: 2 });
    this._addBoxFt(faces, 11.6, 12.35, 1.4, 2.7, 16.2, 23.8, fPal.back, { layer: 2 });
    this._addBoxFt(faces, 14.4, 17.8, 0, 1.4, 21.4, 23.8, fPal.sofa, { layer: 2 });
    this._addBoxFt(faces, 12.3, 12.9, 1.4, 2.2, 17.0, 18.2, fPal.cushion, { layer: 3 });
    this._addBoxFt(faces, 12.3, 12.9, 1.4, 2.2, 20.3, 21.5, fPal.cushion, { layer: 3 });
    // Coffee table
    this._addBoxFt(faces, 15.2, 17.6, 0.05, 1.1, 17.4, 20.2, "#f7f7f5", { layer: 2 });
    this._addBoxFt(faces, 15.4, 17.4, 0.0, 0.9, 17.6, 20.0, jPal.dark, { layer: 1 });
    // TV Console & Screen
    this._addBoxFt(faces, 20.4, 21.7, 0, 1.6, 19.6, 25.0, jPal.main, { layer: 2 });
    this._addBoxFt(faces, 21.45, 21.68, 2.4, 5.1, 20.3, 24.4, "#30343a", { layer: 3 });
    // Corner Planter
    this._addBoxFt(faces, 11.5, 12.6, 0, 1.3, 24.6, 25.7, "#f5f5f3", { layer: 2 });
    this._addBoxFt(faces, 11.4, 12.7, 1.3, 3.2, 24.5, 25.8, fPal.cushion, { layer: 3 });

    // --- 5. DINING ZONE & CORNER WASHBASIN VANITY ---
    this._addBoxFt(faces, 14.5, 18.2, 2.3, 2.55, 5.8, 10.2, "#f5f4f1", { layer: 2 });
    this._addBoxFt(faces, 15.6, 17.1, 0, 2.3, 7.2, 8.8, jPal.dark, { layer: 2 });
    for (const cz of [6.4, 8.0, 9.4]) {
      this._addBoxFt(faces, 13.4, 14.3, 0, 1.5, cz - 0.5, cz + 0.5, fPal.chair, { layer: 2 });
      this._addBoxFt(faces, 18.4, 19.3, 0, 1.5, cz - 0.5, cz + 0.5, fPal.chair, { layer: 2 });
    }
    this._addBoxFt(faces, 20.0, 21.8, 0, 2.6, 7.6, 10.5, jPal.light, { layer: 2 });
    this._addBoxFt(faces, 20.2, 21.2, 2.6, 3.1, 8.3, 9.7, "#ffffff", { layer: 3 });
    if (wh > 4.2) {
      this._addBoxFt(faces, 21.62, 21.78, 3.3, Math.min(wh - 0.8, 6.6), 7.8, 9.8, "#dce2e6", { layer: 3, alpha: 0.78 });
      this._addBoxFt(faces, 21.55, 21.62, 3.3, Math.min(wh - 0.8, 6.6), 7.75, 9.85, light.glow, { layer: 2, emissive: true });
    }

    // --- 6. MODULAR L-SHAPED KITCHEN ---
    this._addBoxFt(faces, 0.3, 2.6, 0, 2.75, 13.2, 24.1, jPal.main, { layer: 2 });
    this._addBoxFt(faces, 2.6, 9.6, 0, 2.75, 21.8, 24.1, jPal.main, { layer: 2 });
    this._addBoxFt(faces, 0.25, 2.72, 2.75, 2.95, 13.1, 24.2, jPal.counter, { layer: 3 });
    this._addBoxFt(faces, 2.72, 9.7, 2.75, 2.95, 21.7, 24.2, jPal.counter, { layer: 3 });
    this._addBoxFt(faces, 0.65, 2.25, 2.95, 3.10, 14.0, 16.3, "#9ea3a8", { layer: 4 });
    if (wh > 5.0) {
      this._addBoxFt(faces, 0.35, 2.4, 4.9, 5.4, 13.8, 16.5, "#cfd2d6", { layer: 3 });
      this._addBoxFt(faces, 0.4, 1.35, 5.4, Math.min(wh, 7.6), 14.6, 15.7, "#dcdfe2", { layer: 3 });
    }
    this._addBoxFt(faces, 5.8, 8.2, 2.86, 3.00, 22.1, 23.6, "#c2c6ca", { layer: 4 });
    if (wh > 5.0) {
      this._addBoxFt(faces, 0.35, 1.65, 4.82, 4.92, 13.2, 24.0, light.glow, { layer: 4, emissive: true });
      this._addBoxFt(faces, 1.65, 9.5, 4.82, 4.92, 22.4, 24.0, light.glow, { layer: 4, emissive: true });
      this._addBoxFt(faces, 0.3, 1.7, 4.92, Math.min(wh, 7.2), 13.2, 16.4, jPal.light, { layer: 2 });
      this._addBoxFt(faces, 0.3, 1.7, 4.92, Math.min(wh, 7.2), 20.6, 24.1, jPal.light, { layer: 2 });
      this._addBoxFt(faces, 1.7, 9.6, 4.92, Math.min(wh, 7.2), 22.5, 24.1, jPal.light, { layer: 2 });
      if (wh > 7.2) {
        this._addBoxFt(faces, 0.3, 1.9, 7.2, wh, 13.0, 24.1, jPal.trim, { layer: 2 });
        this._addBoxFt(faces, 1.9, 9.8, 7.2, wh, 22.3, 24.1, jPal.trim, { layer: 2 });
      }
    }

    // --- 7. BEDROOM 1 ---
    this._addBoxFt(faces, 2.7, 8.3, 0, 1.35, 0.45, 7.2, fPal.bed, { layer: 2 });
    this._addBoxFt(faces, 2.5, 8.5, 1.35, 3.8, 0.35, 0.72, jPal.main, { layer: 2 });
    this._addBoxFt(faces, 2.9, 8.1, 1.35, 1.65, 2.5, 7.0, fPal.throw, { layer: 3 });
    this._addBoxFt(faces, 3.3, 5.2, 1.4, 1.85, 0.85, 1.9, "#ffffff", { layer: 3 });
    this._addBoxFt(faces, 5.8, 7.7, 1.4, 1.85, 0.85, 1.9, "#ffffff", { layer: 3 });
    this._addBoxFt(faces, 1.1, 2.4, 0, 1.5, 0.45, 1.9, jPal.dark, { layer: 2 });
    this._addBoxFt(faces, 8.6, 9.9, 0, 1.5, 0.45, 1.9, jPal.dark, { layer: 2 });
    this._addBoxFt(faces, 1.2, 7.4, 0, Math.min(wh, 7.2), 10.1, 11.95, jPal.light, { layer: 2 });
    if (wh > 7.2) {
      this._addBoxFt(faces, 1.2, 10.6, 7.2, wh, 10.1, 11.95, jPal.main, { layer: 2 });
    }

    // --- 8. BEDROOM 2 ---
    this._addBoxFt(faces, 25.6, 32.5, 0, 1.35, 3.8, 9.4, fPal.bed, { layer: 2 });
    this._addBoxFt(faces, 32.25, 32.65, 1.35, 3.8, 3.6, 9.6, jPal.main, { layer: 2 });
    this._addBoxFt(faces, 25.8, 30.2, 1.35, 1.65, 4.0, 9.2, fPal.throw, { layer: 3 });
    this._addBoxFt(faces, 30.8, 32.0, 1.4, 1.85, 4.3, 6.2, "#ffffff", { layer: 3 });
    this._addBoxFt(faces, 30.8, 32.0, 1.4, 1.85, 7.0, 8.9, "#ffffff", { layer: 3 });
    this._addBoxFt(faces, 31.0, 32.5, 0, 1.5, 2.1, 3.4, jPal.dark, { layer: 2 });
    this._addBoxFt(faces, 31.0, 32.5, 0, 1.5, 9.8, 11.1, jPal.dark, { layer: 2 });
    this._addBoxFt(faces, 26.5, 32.5, 0, Math.min(wh, 7.2), 11.4, 13.25, jPal.light, { layer: 2 });
    if (wh > 7.2) {
      this._addBoxFt(faces, 22.5, 32.5, 7.2, wh, 11.4, 13.25, jPal.main, { layer: 2 });
    }

    // --- 9. FOYER & COMMON BATH ---
    this._addBoxFt(faces, 22.4, 24.4, 0, Math.min(wh, 7.2), 19.6, 25.4, jPal.main, { layer: 2 });
    if (wh > 7.2) {
      this._addBoxFt(faces, 22.4, 24.4, 7.2, wh, 19.6, 25.4, jPal.light, { layer: 2 });
    }
    this._wallZ(faces, 27.5, 13.5, 19.5, 0.32, wh, fl.bath, [{ a: 16.5, b: 19.0, sill: 0, top: 7.2, type: "door" }]);
    this._wallX(faces, 27.5, 33.0, 19.5, 0.32, wh, wPal.side);
    this._addBoxFt(faces, 28.5, 32.4, 0, 1.45, 14.0, 15.8, "#f5f5f3", { layer: 2 });

    // --- 10. TOGGLEABLE FALSE CEILINGS & COVE LIGHTING ---
    if (hasCeiling) {
      this._addBoxFt(faces, 11.2, 21.8, 8.9, 9.2, 12.6, 26.2, "#f7f7f5", { layer: 5, alpha: 0.72 });
      this._addBoxFt(faces, 12.5, 20.5, 8.65, 8.9, 14.2, 24.6, light.glow, { layer: 5, emissive: true, alpha: 0.90 });
      this._addBoxFt(faces, 13.4, 19.6, 8.45, 8.78, 15.2, 23.4, "#ffffff", { layer: 5, alpha: 0.85 });
      this._addBoxFt(faces, 11.2, 21.8, 8.9, 9.2, 3.8, 12.0, "#f7f7f5", { layer: 5, alpha: 0.68 });
      this._addBoxFt(faces, 14.2, 18.8, 8.65, 8.9, 5.5, 10.1, light.glow, { layer: 5, emissive: true, alpha: 0.88 });
      this._addBoxFt(faces, 0.4, 10.6, 8.9, 9.2, 12.5, 24.1, "#f7f7f5", { layer: 5, alpha: 0.72 });
      this._addBoxFt(faces, 4.2, 6.8, 8.68, 8.9, 14.0, 22.0, light.glow, { layer: 5, emissive: true, alpha: 0.90 });
      this._addBoxFt(faces, 0.4, 10.6, 8.9, 9.2, 0.4, 11.8, "#f7f7f5", { layer: 5, alpha: 0.66 });
      this._addBoxFt(faces, 2.5, 8.5, 8.72, 8.88, 3.0, 9.0, light.glow, { layer: 5, emissive: true, alpha: 0.85 });
      this._addBoxFt(faces, 22.4, 32.6, 8.9, 9.2, 0.4, 13.1, "#f7f7f5", { layer: 5, alpha: 0.66 });
      this._addBoxFt(faces, 24.5, 30.5, 8.72, 8.88, 3.2, 9.8, light.glow, { layer: 5, emissive: true, alpha: 0.85 });
    }

    return faces;
  }

  _drawFrame() {
    const ctx = this.ctx;
    const p = this._getActivePalettes();
    const { light } = p;

    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, light.bgTop);
    grad.addColorStop(1, light.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let g = -6; g <= 38; g += 4) {
      const a = this._project(this._ft(g, -0.2, -4));
      const b = this._project(this._ft(g, -0.2, 30));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    const faces = this._buildLayout(p);
    const lightDir = [-0.45, 0.78, 0.42];
    const renderList = [];

    for (const f of faces) {
      const p2 = f.pts.map((pt) => this._project(pt));
      const avgZ = p2.reduce((s, pt) => s + pt.z, 0) / p2.length;
      const dot = f.n[0] * lightDir[0] + f.n[1] * lightDir[1] + f.n[2] * lightDir[2];
      const shade = f.emissive ? 1.0 : f.baseShade * (light.ambient + Math.max(0, dot) * 0.48);
      renderList.push({
        p2,
        avgZ,
        layer: f.layer,
        fill: f.emissive ? f.color : this._shadeColor(f.color, shade, light),
        alpha: f.alpha,
        stroke: f.stroke,
        emissive: f.emissive
      });
    }

    renderList.sort((a, b) => {
      if (a.layer !== b.layer) return a.layer - b.layer;
      return b.avgZ - a.avgZ;
    });

    for (const r of renderList) {
      ctx.save();
      ctx.globalAlpha = r.alpha;
      ctx.beginPath();
      ctx.moveTo(r.p2[0].x, r.p2[0].y);
      for (let i = 1; i < r.p2.length; i++) ctx.lineTo(r.p2[i].x, r.p2[i].y);
      ctx.closePath();
      ctx.fillStyle = r.fill;
      ctx.fill();
      if (r.stroke && !r.emissive) {
        ctx.strokeStyle = r.layer === 0 ? "rgba(0,0,0,0.08)" : "rgba(25,25,28,0.15)";
        ctx.lineWidth = r.layer === 0 ? 0.6 : 0.85;
        ctx.stroke();
      }
      ctx.restore();
    }

    this.screenMarkers = [];
    if (this.showLabels) {
      for (const m of this.roomMarkers) {
        const sp = this._project(this._ft(m.pos[0], m.pos[1], m.pos[2]));
        this.screenMarkers.push({ id: m.id, x: sp.x, y: sp.y });
        const active = this.activeRoom === m.id;

        ctx.save();
        ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
        const w1 = ctx.measureText(m.label).width;
        ctx.font = "500 10px 'Plus Jakarta Sans', sans-serif";
        const w2 = ctx.measureText(m.dim).width;
        const bw = Math.max(w1, w2) + 18;
        const bh = 32;
        const bx = sp.x - bw / 2;
        const by = sp.y - bh / 2;

        ctx.fillStyle = active ? "rgba(244, 244, 242, 0.96)" : "rgba(20, 22, 26, 0.86)";
        ctx.strokeStyle = active ? "#ffffff" : "rgba(220, 222, 226, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 8);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = active ? "#141618" : "#f7f7f5";
        ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(m.label, sp.x, by + 13);
        ctx.fillStyle = active ? "#4a4e54" : "#c7cbd1";
        ctx.font = "500 9.5px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(m.dim, sp.x, by + 25);
        ctx.restore();
      }
    }
  }

  _loop() {
    if (this.autoRotate) this.target.yaw += 0.0042;
    this.cam.yaw += (this.target.yaw - this.cam.yaw) * 0.11;
    this.cam.pitch += (this.target.pitch - this.cam.pitch) * 0.11;
    this.cam.dist += (this.target.dist - this.cam.dist) * 0.11;
    this.cam.panX += (this.target.panX - this.cam.panX) * 0.11;
    this.cam.panZ += (this.target.panZ - this.cam.panZ) * 0.11;

    this._drawFrame();
    requestAnimationFrame(() => this._loop());
  }
}

window.ApartmentInterior3D = ApartmentInterior3D;
