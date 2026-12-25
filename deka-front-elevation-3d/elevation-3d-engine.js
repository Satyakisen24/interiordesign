/**
 * G+3 Residential Building — Interactive 3D Front Elevation Studio
 * Footprint Width: 7.55 m (Left Balcony Bay 3.77m + Right Bedroom Bay 3.78m)
 * Levels: Ground Parking + 1st, 2nd, 3rd Floors + Rooftop Pergola Terrace
 * Features: Toughened Glass Windows & Curtain Panels, Operable Vent Sashes,
 *           Teak/Walnut/Charcoal PVC/WPC Louver Fins, PVC Balcony Soffits + LED Strips,
 *           Interactive Airflow/Ventilation Overlay & Day/Dusk/Night Lighting.
 */
class FrontElevation3D {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");

    this.onSpecChange = options.onSpecChange || (() => {});

    // Camera starts in crisp 3/4 Street-Front Perspective
    this.cam = { yaw: -0.46, pitch: 0.20, dist: 15.2, panY: 0 };
    this.target = { yaw: -0.46, pitch: 0.20, dist: 15.2, panY: 0 };

    this.autoRotate = false;
    this.showVentilation = true;
    this.openWindows = true;

    this.pvcTone = "teak";
    this.glassTone = "blue";
    this.wallTone = "alabaster";
    this.timeMode = "dusk";

    this.palettes = {
      pvc: {
        teak: { main: "#b5743c", dark: "#7d4a20", name: "Golden Teak WPC-PVC" },
        walnut: { main: "#6a452e", dark: "#442a1a", name: "Smoked Walnut PVC" },
        charcoal: { main: "#3c4149", dark: "#24272d", name: "Charcoal Matte PVC" },
        ivory: { main: "#ded3c2", dark: "#b6a791", name: "Fluted Ivory PVC" }
      },
      glass: {
        blue: { color: "#7db2cc", alpha: 0.52, name: "Cool Blue Reflective Low-E" },
        bronze: { color: "#9b8772", alpha: 0.54, name: "Smoked Warm Bronze" },
        clear: { color: "#bfe0ec", alpha: 0.38, name: "Crystal Clear Toughened" }
      },
      wall: {
        alabaster: { main: "#f2ede4", side: "#ddd5c7", name: "Warm Alabaster" },
        grey: { main: "#d2d5d9", side: "#b4b9c0", name: "Architectural Stone Grey" },
        sand: { main: "#e6dac7", side: "#cbbba3", name: "Sandstone Cream" },
        graphite: { main: "#545961", side: "#3d4148", name: "Modern Graphite" }
      },
      time: {
        day: { bgTop: "#6e9ec2", bgBot: "#d5e4ee", glow: "rgba(255, 224, 165, 0.35)", tint: "#ffffff", ambient: 0.78, led: false },
        dusk: { bgTop: "#1a2234", bgBot: "#4a3f4e", glow: "rgba(255, 198, 112, 0.94)", tint: "#ffe7c7", ambient: 0.54, led: true },
        night: { bgTop: "#0c1018", bgBot: "#1b212e", glow: "rgba(255, 188, 92, 0.98)", tint: "#ffd9a8", ambient: 0.34, led: true }
      }
    };

    this.isDragging = false;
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
      this.lastPointer = getPos(e);
      this.autoRotate = false;
      this.canvas.style.cursor = "grabbing";
    };

    const onMove = (e) => {
      if (!this.isDragging) return;
      const p = getPos(e);
      const dx = p.x - this.lastPointer.x;
      const dy = p.y - this.lastPointer.y;
      this.target.yaw = Math.max(-1.45, Math.min(1.45, this.target.yaw + dx * 0.008));
      this.target.pitch = Math.max(-0.08, Math.min(1.05, this.target.pitch + dy * 0.007));
      this.lastPointer = p;
    };

    const onUp = () => {
      this.isDragging = false;
      this.canvas.style.cursor = "grab";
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
        this.target.dist = Math.max(8.5, Math.min(24.0, this.target.dist + e.deltaY * 0.01));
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

  setCamera(preset) {
    this.autoRotate = false;
    if (preset === "street") this.target = { yaw: -0.46, pitch: 0.20, dist: 15.2, panY: 0 };
    if (preset === "front") this.target = { yaw: 0.0, pitch: 0.06, dist: 14.4, panY: 0 };
    if (preset === "right") this.target = { yaw: 0.56, pitch: 0.22, dist: 14.8, panY: 0 };
    if (preset === "balcony") this.target = { yaw: -0.34, pitch: 0.14, dist: 10.2, panY: -0.6 };
    if (preset === "aerial") this.target = { yaw: -0.52, pitch: 0.72, dist: 16.5, panY: 0 };
  }

  setOption(kind, val) {
    if (kind === "pvc") this.pvcTone = val;
    if (kind === "glass") this.glassTone = val;
    if (kind === "wall") this.wallTone = val;
    if (kind === "time") this.timeMode = val;
    this.onSpecChange({ pvc: this.pvcTone, glass: this.glassTone, wall: this.wallTone, time: this.timeMode });
  }

  toggleVentilation() {
    this.showVentilation = !this.showVentilation;
    return this.showVentilation;
  }

  toggleWindows() {
    this.openWindows = !this.openWindows;
    return this.openWindows;
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  zoom(delta) {
    this.target.dist = Math.max(8.5, Math.min(24.0, this.target.dist + delta));
  }

  // World units in meters: X (-3.775..+3.775 = 7.55m), Y (0..13.8m tall), Z (-3.5..+3.5m)
  _m(x, y, z) {
    const S = 0.52;
    return [x * S, (y - 6.8) * S - this.cam.panY, z * S];
  }

  _hexToRgb(hex) {
    const n = parseInt(hex.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  _shadeColor(hex, factor) {
    const [r, g, b] = this._hexToRgb(hex);
    const t = this.palettes.time[this.timeMode];
    const [tr, tg, tb] = this._hexToRgb(t.tint);
    const f = Math.max(0.24, Math.min(1.22, factor));
    return `rgb(${Math.min(255, Math.round(r * f * 0.86 + tr * f * 0.14))}, ${Math.min(255, Math.round(g * f * 0.86 + tg * f * 0.14))}, ${Math.min(255, Math.round(b * f * 0.86 + tb * f * 0.14))})`;
  }

  _project(pt) {
    const cy = Math.cos(this.cam.yaw);
    const sy = Math.sin(this.cam.yaw);
    const cp = Math.cos(this.cam.pitch);
    const sp = Math.sin(this.cam.pitch);

    const x1 = pt[0] * cy - pt[2] * sy;
    const z1 = pt[0] * sy + pt[2] * cy;
    const y1 = pt[1];

    const y2 = y1 * cp - z1 * sp;
    const z2 = -y1 * sp - z1 * cp + this.cam.dist;

    const fov = Math.min(this.width, this.height) * 1.16;
    const scale = fov / Math.max(0.6, z2);
    return { x: this.width * 0.5 + x1 * scale, y: this.height * 0.52 - y2 * scale, z: z2 };
  }

  _addBox(faces, x1, x2, y1, y2, z1, z2, color, opts = {}) {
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
      { idx: [0, 4, 5, 1], n: [0, -1, 0], shade: 0.62 },
      { idx: [4, 7, 6, 5], n: [0, 0, 1], shade: 0.92 },
      { idx: [0, 1, 2, 3], n: [0, 0, -1], shade: 0.78 },
      { idx: [1, 5, 6, 2], n: [1, 0, 0], shade: 0.96 },
      { idx: [0, 3, 7, 4], n: [-1, 0, 0], shade: 0.74 }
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

  _buildFacade() {
    const faces = [];
    const pvc = this.palettes.pvc[this.pvcTone];
    const glass = this.palettes.glass[this.glassTone];
    const wall = this.palettes.wall[this.wallTone];
    const t = this.palettes.time[this.timeMode];

    // --- 1. SITE PLINTH, ROAD & COMPOUND ---
    this._addBox(faces, -6.2, 6.2, -0.35, 0.0, -4.5, 4.8, "#2a2d32", { layer: -1 });
    // Front 9.95m Road strip & sidewalk
    this._addBox(faces, -6.2, 6.2, -0.02, 0.05, 3.3, 4.8, "#3e4249", { layer: 0 });
    this._addBox(faces, -4.2, 4.2, 0.0, 0.25, -3.2, 2.4, "#c8c2b6", { layer: 0 });
    // Front boundary planter & modern entrance pillars
    this._addBox(faces, -3.85, -3.35, 0.25, 1.85, 2.75, 3.15, wall.side, { layer: 2 });
    this._addBox(faces, 3.35, 3.85, 0.25, 1.85, 2.75, 3.15, wall.side, { layer: 2 });
    // Slatted PVC + Steel Modern Sliding Gate
    for (let gx = -3.2; gx <= 0.1; gx += 0.28) {
      this._addBox(faces, gx, gx + 0.16, 0.35, 1.68, 2.90, 2.98, pvc.main, { layer: 2 });
    }
    this._addBox(faces, 0.35, 3.25, 0.35, 1.65, 2.90, 2.96, "#2c3037", { layer: 2 });
    // Planter box with greenery on left corner
    this._addBox(faces, -3.9, -2.5, 0.25, 0.72, 2.2, 2.75, "#5a5e66", { layer: 2 });
    this._addBox(faces, -3.75, -2.65, 0.72, 1.25, 2.32, 2.65, "#4d7843", { layer: 3 });

    // --- 2. GROUND FLOOR PARKING & MODERN LOBBY (Y: 0.25 .. 3.25m) ---
    // Structural RCC Columns (Left, Center, Right)
    for (const cx of [-3.65, 0.0, 3.65]) {
      this._addBox(faces, cx - 0.18, cx + 0.18, 0.25, 3.25, 1.55, 1.95, wall.side, { layer: 2 });
    }
    // Back lobby wall + warm backlit PVC feature wall
    this._addBox(faces, -3.75, 3.75, 0.25, 3.25, -2.8, -0.5, "#3a3d42", { layer: 1 });
    this._addBox(faces, 0.35, 3.55, 0.45, 3.05, -0.45, -0.32, pvc.main, { layer: 2 });
    // Ground floor soffit ceiling in warm PVC planks + recessed LEDs
    this._addBox(faces, -3.78, 3.78, 3.18, 3.30, -2.8, 2.1, pvc.dark, { layer: 2 });
    if (t.led) {
      this._addBox(faces, -3.2, 3.2, 3.14, 3.19, 1.65, 1.80, t.tint, { layer: 3, emissive: true });
    }

    // --- 3. FLOORS 1 TO 3 (Y: 3.30 .. 12.30m — 3.0m per floor) ---
    for (let fl = 0; fl < 3; fl++) {
      const y0 = 3.30 + fl * 3.0;
      const y1 = y0 + 2.85; // ceiling height
      const yTop = y0 + 3.0; // slab top

      // Main Building Body behind front facade (Z: -2.8 .. 1.4)
      this._addBox(faces, -3.77, 3.77, y0, yTop, -2.8, 0.5, wall.main, { layer: 1 });
      // Side walls
      this._addBox(faces, -3.77, -3.57, y0, yTop, -2.8, 1.5, wall.side, { layer: 2 });
      this._addBox(faces, 3.57, 3.77, y0, yTop, -2.8, 1.5, wall.side, { layer: 2 });

      // Interior warm room backdrop visible behind glass windows
      this._addBox(faces, -3.4, 3.4, y0 + 0.1, y1 - 0.1, 0.52, 0.60, t.led ? "#ffe4ba" : "#dfd8cc", {
        layer: 1,
        emissive: t.led
      });

      // === LEFT BAY: BALCONY (3.50m x 1.35m) + SLIDING GLASS VENT DOORS ===
      // Cantilevered Balcony Slab
      this._addBox(faces, -3.82, 0.05, y0 - 0.12, y0 + 0.05, 0.5, 2.25, wall.main, { layer: 2 });
      // PVC Wood Ceiling Soffit underneath Balcony + LED Cove Strip
      this._addBox(faces, -3.75, 0.0, y1 + 0.02, y1 + 0.14, 0.55, 2.20, pvc.main, { layer: 2 });
      if (t.led) {
        this._addBox(faces, -3.45, -0.25, y1 - 0.02, y1 + 0.03, 1.92, 2.04, t.tint, { layer: 3, emissive: true });
      }
      // Left-side Vertical PVC Louver Privacy Fins (for airflow + sun shade)
      for (let lz = 0.85; lz <= 2.05; lz += 0.30) {
        this._addBox(faces, -3.78, -3.66, y0 + 0.05, y1 + 0.04, lz, lz + 0.12, pvc.main, { layer: 2 });
      }
      // 12mm Toughened Glass Balcony Balustrade + Matte Black Handrail
      this._addBox(faces, -3.78, 0.02, y0 + 0.05, y0 + 1.05, 2.15, 2.23, glass.color, { layer: 3, alpha: glass.alpha });
      this._addBox(faces, -3.80, 0.05, y0 + 1.05, y0 + 1.12, 2.13, 2.25, "#23262b", { layer: 3 });

      // Multi-Panel Sliding Glass Window + Balcony Door (X: -3.55 .. -0.15)
      this._addBox(faces, -3.55, -0.15, y0 + 0.05, y0 + 0.12, 0.95, 1.08, "#26292f", { layer: 2 });
      this._addBox(faces, -3.55, -0.15, y1 - 0.08, y1, 0.95, 1.08, "#26292f", { layer: 2 });
      for (const mx of [-3.55, -2.42, -1.28, -0.15]) {
        this._addBox(faces, mx - 0.04, mx + 0.04, y0 + 0.05, y1, 0.95, 1.08, "#26292f", { layer: 3 });
      }
      // Sliding glass panes (center pane offset when open for ventilation!)
      const slideShift = this.openWindows ? 0.55 : 0.0;
      this._addBox(faces, -3.50, -2.44, y0 + 0.12, y1 - 0.08, 0.99, 1.04, glass.color, { layer: 3, alpha: glass.alpha });
      this._addBox(faces, -2.40 + slideShift, -1.30 + slideShift, y0 + 0.12, y1 - 0.08, 1.04, 1.09, glass.color, { layer: 3, alpha: glass.alpha });
      this._addBox(faces, -1.25, -0.18, y0 + 0.12, y1 - 0.08, 0.99, 1.04, glass.color, { layer: 3, alpha: glass.alpha });

      // === RIGHT BAY: MODERN GLASS CORNER WINDOW + PVC LOUVER CLADDING (X: 0.05 .. 3.77) ===
      // Low knee wall under bedroom window (0.65m sill height)
      this._addBox(faces, 0.05, 3.65, y0, y0 + 0.65, 1.35, 1.55, wall.main, { layer: 2 });
      // Architectural C-Frame Projection Border in Wall/Dark Charcoal
      this._addBox(faces, 0.02, 3.78, y1, y1 + 0.16, 1.32, 1.85, "#2d3138", { layer: 2 });
      this._addBox(faces, 0.02, 0.18, y0, y1 + 0.16, 1.32, 1.85, "#2d3138", { layer: 2 });
      this._addBox(faces, 3.62, 3.78, y0, y1 + 0.16, 1.32, 1.85, pvc.dark, { layer: 2 });

      // Vertical PVC/WPC Architectural Louvers flanking left & right of bedroom window
      for (let px = 0.24; px <= 0.88; px += 0.18) {
        this._addBox(faces, px, px + 0.08, y0 + 0.05, y1, 1.48, 1.72, pvc.main, { layer: 2 });
      }
      // Upper PVC Perforated Ventilation Transom Band above main window
      for (let vx = 1.05; vx <= 3.45; vx += 0.22) {
        this._addBox(faces, vx, vx + 0.10, y1 - 0.36, y1 - 0.06, 1.42, 1.56, pvc.main, { layer: 3 });
      }

      // Large Modern Glass Window Structure with Operable Awning/Casement Vent Sashes (X: 1.0 .. 3.55)
      this._addBox(faces, 0.98, 3.58, y0 + 0.65, y0 + 0.72, 1.38, 1.50, "#24272d", { layer: 3 });
      this._addBox(faces, 0.98, 3.58, y1 - 0.42, y1 - 0.36, 1.38, 1.50, "#24272d", { layer: 3 });
      for (const wx of [1.0, 1.85, 2.70, 3.55]) {
        this._addBox(faces, wx - 0.04, wx + 0.04, y0 + 0.65, y1 - 0.36, 1.38, 1.50, "#24272d", { layer: 3 });
      }
      // Fixed central picture glass + angled open casement vent wings when openWindows = true
      this._addBox(faces, 1.88, 2.68, y0 + 0.72, y1 - 0.42, 1.41, 1.46, glass.color, { layer: 3, alpha: glass.alpha });
      const ventZ = this.openWindows ? 1.76 : 1.44;
      this._addBox(faces, 1.04, 1.82, y0 + 0.72, y1 - 0.42, 1.42, ventZ, glass.color, { layer: 3, alpha: glass.alpha });
      this._addBox(faces, 2.74, 3.52, y0 + 0.72, y1 - 0.42, 1.42, ventZ, glass.color, { layer: 3, alpha: glass.alpha });

      // PVC soffit accent & warm downlight on right window frame
      if (t.led) {
        this._addBox(faces, 1.2, 3.4, y1 - 0.03, y1 + 0.02, 1.62, 1.72, t.tint, { layer: 3, emissive: true });
      }
    }

    // --- 4. ROOFTOP PARAPET & MODERN PVC PERGOLA CANOPY (Y: 12.30 .. 14.30m) ---
    const ry = 12.30;
    this._addBox(faces, -3.82, 3.82, ry, ry + 0.95, 1.35, 1.55, wall.main, { layer: 2 });
    this._addBox(faces, -3.82, 0.02, ry + 0.35, ry + 0.95, 2.05, 2.15, glass.color, { layer: 3, alpha: glass.alpha });
    // Cantilevered Rooftop Pergola Frame + PVC Slats
    this._addBox(faces, -3.65, 3.65, ry + 1.55, ry + 1.72, 0.4, 2.05, "#272a30", { layer: 2 });
    for (let px = -3.4; px <= 3.4; px += 0.38) {
      this._addBox(faces, px, px + 0.14, ry + 1.50, ry + 1.64, 0.45, 2.00, pvc.main, { layer: 3 });
    }
    // Side pergola support fins
    this._addBox(faces, -3.65, -3.45, ry, ry + 1.65, 1.85, 2.05, "#272a30", { layer: 2 });
    this._addBox(faces, 3.45, 3.65, ry, ry + 1.65, 1.85, 2.05, "#272a30", { layer: 2 });

    return faces;
  }

  _loop() {
    if (this.autoRotate && !this.isDragging) {
      this.target.yaw = Math.sin(performance.now() * 0.0005) * 0.58;
    }
    this.cam.yaw += (this.target.yaw - this.cam.yaw) * 0.12;
    this.cam.pitch += (this.target.pitch - this.cam.pitch) * 0.12;
    this.cam.dist += (this.target.dist - this.cam.dist) * 0.12;
    this.cam.panY += (this.target.panY - this.cam.panY) * 0.12;

    this._render();
    requestAnimationFrame(() => this._loop());
  }

  _render() {
    if (!this.width || !this.height) return;
    const ctx = this.ctx;
    const t = this.palettes.time[this.timeMode];

    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, t.bgTop);
    grad.addColorStop(1, t.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    const faces = this._buildFacade();
    const cy = Math.cos(this.cam.yaw);
    const sy = Math.sin(this.cam.yaw);
    const cp = Math.cos(this.cam.pitch);
    const sp = Math.sin(this.cam.pitch);

    const lx = 0.42, ly = 0.78, lz = 0.46;
    const drawList = [];

    for (const f of faces) {
      const nz1 = f.n[0] * sy + f.n[2] * cy;
      const nz2 = -f.n[1] * sp - nz1 * cp;
      if (nz2 > 0.08) continue;

      const pPts = f.pts.map((p) => this._project(p));
      const avgZ = pPts.reduce((s, p) => s + p.z, 0) / pPts.length;
      const ndotl = Math.max(0, f.n[0] * lx + f.n[1] * ly + f.n[2] * lz);
      const shade = f.emissive ? 1.15 : t.ambient + ndotl * 0.48 * (f.baseShade || 1);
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
        ctx.fillStyle = t.glow;
        ctx.shadowColor = t.glow;
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = this._shadeColor(f.color, shade);
        ctx.fill();
        if (f.stroke) {
          ctx.strokeStyle = "rgba(20, 18, 16, 0.18)";
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Animated Cross-Ventilation Airflow Arrows across floors 1–3
    if (this.showVentilation) {
      const phase = (performance.now() * 0.0014) % 1;
      for (let fl = 0; fl < 3; fl++) {
        const wy = 4.6 + fl * 3.0;
        // Fresh intake through right casement vents & balcony sliding door
        const pIn1 = this._project(this._m(-1.85, wy, 2.8 - phase * 1.6));
        const pIn2 = this._project(this._m(-1.85, wy, 1.9 - phase * 1.6));
        const pVent1 = this._project(this._m(2.25, wy + 0.6, 2.7 - phase * 1.4));
        const pVent2 = this._project(this._m(2.25, wy + 0.9, 1.5 - phase * 1.4));

        this._drawAirArrow(ctx, pIn1, pIn2, "#7be3ff");
        this._drawAirArrow(ctx, pVent1, pVent2, "#7be3ff");
      }
    }
  }

  _drawAirArrow(ctx, p1, p2, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    ctx.beginPath();
    ctx.moveTo(p2.x, p2.y);
    ctx.lineTo(p2.x - 7 * Math.cos(ang - 0.5), p2.y - 7 * Math.sin(ang - 0.5));
    ctx.lineTo(p2.x - 7 * Math.cos(ang + 0.5), p2.y - 7 * Math.sin(ang + 0.5));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
