/**
 * Dream Home Interior — Real-Time 3D Architectural Room Engine
 * Zero-dependency 3D perspective renderer with orbit, zoom, cutaway walls,
 * directional/cove lighting, ground shadows, live material finishes, and 3D hotspots.
 */
class Interior3DStudio {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");

    this.onHotspotSelect = options.onHotspotSelect || (() => {});
    this.onSceneChange = options.onSceneChange || (() => {});

    // Camera state + smooth targets
    this.cam = { yaw: -0.68, pitch: 0.44, dist: 10.6 };
    this.target = { yaw: -0.68, pitch: 0.44, dist: 10.6 };
    this.autoRotate = true;
    this.showDimensions = false;
    this.showCeiling = true;
    this.christmasTheme = true;
    this.wallMode = "cutaway"; // "cutaway" | "low" | "full"

    // Active configuration & per-room customization
    this.sceneKey = "living";
    this.activeTargetRoom = "all"; // "all" | "living" | "kitchen" | "bed1" | "bed2" | "bed3" | "bed4" | "bath"
    this.wallTone = "ivory";
    this.woodTone = "teak";
    this.lightMode = "warm";
    this.activeHotspotId = null;
    this.roomOverrides = {};

    this.customColors = {
      wall: null,
      floor: null,
      wood: null,
      light: null,
      fabric: "#efe8dc",
      fittings: "#c79a4b"
    };
    this.lightIntensity = 0.58;

    this.furniture = {
      sofa: true,
      coffeeTable: true,
      tv: true,
      dining: true,
      crockery: true,
      balcony: true,
      rug: true,
      plant: true,
      chandelier: true,
      cabinets: true,
      island: true,
      barstools: true,
      bed: true,
      nightstands: true,
      wardrobe: true,
      study: true,
      baths: true
    };

    this.palettes = {
      wall: {
        ivory: { base: "#f3ece1", accent: "#e4d7c4", name: "Warm Ivory Limewash" },
        sage: { base: "#d6ddd2", accent: "#bac5b4", name: "Pistachio Sage Matte" },
        terracotta: { base: "#dec5b8", accent: "#c79e8b", name: "Terracotta Clay" },
        slate: { base: "#454b54", accent: "#32373e", name: "Architectural Slate" }
      },
      wood: {
        teak: { main: "#a96d3b", dark: "#7d4c23", light: "#c68952", name: "Burmese Teak Veneer" },
        walnut: { main: "#6a4731", dark: "#482e1e", light: "#865d43", name: "American Walnut" },
        oak: { main: "#cfb18a", dark: "#a88862", light: "#e1c8a5", name: "Scandi White Oak" },
        charcoal: { main: "#36393f", dark: "#23262b", light: "#4d5159", name: "Matte Charcoal Ash" }
      },
      light: {
        warm: { glow: "rgba(255, 204, 128, 0.92)", tint: "#fff3de", bgTop: "#1a1714", bgBot: "#2b2520", ambient: 0.56, name: "2700K Warm Gold" },
        daylight: { glow: "rgba(255, 250, 240, 0.95)", tint: "#ffffff", bgTop: "#1c2229", bgBot: "#2c343d", ambient: 0.72, name: "4000K Natural Daylight" },
        evening: { glow: "rgba(255, 168, 86, 0.95)", tint: "#ffd9b3", bgTop: "#100e0d", bgBot: "#1c1816", ambient: 0.36, name: "Evening Lounge Mood" }
      }
    };

    this.hotspotScreenCoords = [];
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };
    this.dragDist = 0;

    this._bindEvents();
    this._resize();
    this._loop();
  }

  _bindEvents() {
    window.addEventListener("resize", () => this._resize());

    const getPos = (e) => {
      if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      return { x: e.clientX, y: e.clientY };
    };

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
      this.target.yaw += dx * 0.0085;
      this.target.pitch = Math.max(-0.08, Math.min(1.52, this.target.pitch + dy * 0.0075));
      this.lastPointer = p;
    };

    const onUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.style.cursor = "grab";

      // Treat short click as hotspot selection
      if (this.dragDist < 7) {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
        const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
        const cx = clientX - rect.left;
        const cy = clientY - rect.top;
        for (const hs of this.hotspotScreenCoords) {
          if (Math.hypot(cx - hs.x, cy - hs.y) <= 20) {
            this.activeHotspotId = hs.id;
            this.onHotspotSelect(hs);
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
        this.target.dist = Math.max(6.2, Math.min(24.5, this.target.dist + e.deltaY * 0.009));
      },
      { passive: false }
    );
  }

  _resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _defaultDistForScene(key = this.sceneKey) {
    if (key === "bhk1") return 12.8;
    if (key === "bhk2") return 15.2;
    if (key === "bhk3" || key === "fullhome") return 17.6;
    if (key === "bhk4") return 20.4;
    return 10.6;
  }

  setScene(key) {
    const normalized = key === "fullhome" ? "bhk3" : key;
    this.sceneKey = normalized;
    this.activeHotspotId = null;
    const isBhk = normalized.startsWith("bhk");
    this.target = {
      yaw: isBhk ? -0.72 : -0.68,
      pitch: isBhk ? 0.72 : 0.44,
      dist: this._defaultDistForScene(normalized)
    };
    this.onSceneChange(normalized);
  }

  setTargetRoom(roomId) {
    this.activeTargetRoom = roomId || "all";
  }

  setWallMode(mode) {
    if (["cutaway", "low", "full"].includes(mode)) {
      this.wallMode = mode;
    }
  }

  setChristmasMode(enabled) {
    this.christmasTheme = Boolean(enabled);
  }

  resetRoomOverrides() {
    this.roomOverrides = {};
  }

  _clearRoomOverrideField(kind) {
    Object.keys(this.roomOverrides).forEach((rid) => {
      if (this.roomOverrides[rid]) delete this.roomOverrides[rid][kind];
    });
  }

  _applyFinishHex(kind, hex) {
    if (this.activeTargetRoom && this.activeTargetRoom !== "all") {
      if (!this.roomOverrides[this.activeTargetRoom]) this.roomOverrides[this.activeTargetRoom] = {};
      this.roomOverrides[this.activeTargetRoom][kind] = hex;
      return true;
    }
    this._clearRoomOverrideField(kind);
    return false;
  }

  setFinish(type, val) {
    if (type === "wall") {
      const preset = this.palettes.wall[val];
      if (!this._applyFinishHex("wall", preset?.base || val)) {
        this.wallTone = val;
        this.customColors.wall = null;
      }
    }
    if (type === "wood") {
      const preset = this.palettes.wood[val];
      if (!this._applyFinishHex("wood", preset?.main || val)) {
        this.woodTone = val;
        this.customColors.wood = null;
      }
    }
    if (type === "floor") {
      if (!this._applyFinishHex("floor", val)) {
        this.customColors.floor = val;
      }
    }
    if (type === "fabric") {
      if (!this._applyFinishHex("fabric", val)) {
        this.customColors.fabric = val;
      }
    }
    if (type === "fittings") {
      if (!this._applyFinishHex("fittings", val)) {
        this.customColors.fittings = val;
      }
    }
    if (type === "light") {
      this.lightMode = val;
      this.customColors.light = null;
      this.lightIntensity = this.palettes.light[val]?.ambient ?? 0.58;
    }
  }

  setCustomColor(kind, hex) {
    if (["wall", "floor", "wood", "fabric", "fittings"].includes(kind) && this._applyFinishHex(kind, hex)) {
      return;
    }
    this.customColors[kind] = hex;
  }

  _roomStyle(roomId = "all") {
    const ov = (roomId && roomId !== "all" && this.roomOverrides[roomId]) || {};
    const wallHex = ov.wall;
    const wall = wallHex
      ? { base: wallHex, accent: this._scaleHex(wallHex, 0.92) }
      : this._activeWall();
    const woodHex = ov.wood;
    const wood = woodHex
      ? { main: woodHex, dark: this._scaleHex(woodHex, 0.74), light: this._scaleHex(woodHex, 1.18) }
      : this._activeWood();
    const floor = ov.floor || this.customColors.floor || "#e6dfd3";
    const fab = ov.fabric || this.customColors.fabric || "#efe8dc";
    const fabBack = this._scaleHex(fab, 0.92);
    const fittings = ov.fittings || this.customColors.fittings || "#c79a4b";
    return { wall, wood, floor, fab, fabBack, fittings };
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
      return { base: this.customColors.wall, accent: this._scaleHex(this.customColors.wall, 0.92) };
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

  _activeLight() {
    const base = this.palettes.light[this.lightMode];
    if (this.customColors.light) {
      const [r, g, b] = this._hexToRgb(this.customColors.light);
      return { ...base, tint: this.customColors.light, glow: `rgba(${r}, ${g}, ${b}, 0.92)`, ambient: this.lightIntensity };
    }
    return { ...base, ambient: this.lightIntensity };
  }

  setCameraPreset(preset) {
    this.autoRotate = false;
    const baseDist = this._defaultDistForScene();
    if (preset === "iso") this.target = { yaw: -0.68, pitch: this.sceneKey.startsWith("bhk") ? 0.72 : 0.54, dist: baseDist };
    if (preset === "walk") this.target = { yaw: -0.25, pitch: 0.14, dist: baseDist * 0.74 };
    if (preset === "top") this.target = { yaw: 0.0, pitch: 1.48, dist: baseDist * 1.12 };
    if (preset === "ceiling") this.target = { yaw: -0.85, pitch: -0.06, dist: baseDist * 0.88 };
  }

  zoom(delta) {
    this.target.dist = Math.max(6.2, Math.min(24.5, this.target.dist + delta));
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  toggleCeiling() {
    this.showCeiling = !this.showCeiling;
    return this.showCeiling;
  }

  // --- Color Helpers ---
  _hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  _shadeColor(hex, factor) {
    const [r, g, b] = this._hexToRgb(hex);
    const l = this._activeLight();
    const [tr, tg, tb] = this._hexToRgb(l.tint);
    const f = Math.max(0.22, Math.min(1.22, factor));
    const nr = Math.min(255, Math.round(r * f * 0.85 + tr * f * 0.15));
    const ng = Math.min(255, Math.round(g * f * 0.85 + tg * f * 0.15));
    const nb = Math.min(255, Math.round(b * f * 0.85 + tb * f * 0.15));
    return `rgb(${nr}, ${ng}, ${nb})`;
  }

  // --- 3D Projection ---
  _project(pt) {
    const cy = Math.cos(this.cam.yaw);
    const sy = Math.sin(this.cam.yaw);
    const cp = Math.cos(this.cam.pitch);
    const sp = Math.sin(this.cam.pitch);

    // Rotate around Y (yaw)
    const x1 = pt[0] * cy - pt[2] * sy;
    const z1 = pt[0] * sy + pt[2] * cy;
    const y1 = pt[1] - 1.15; // center room vertically

    // Rotate around X (pitch)
    const y2 = y1 * cp - z1 * sp;
    const z2 = -y1 * sp - z1 * cp + this.cam.dist;

    const fov = Math.min(this.width, this.height) * 1.18;
    const scale = fov / Math.max(0.6, z2);
    return {
      x: this.width * 0.5 + x1 * scale,
      y: this.height * 0.53 - y2 * scale,
      z: z2,
      scale,
      camPos: [x1, y2, z2]
    };
  }

  _addBox(faces, cx, cy, cz, w, h, d, color, opts = {}) {
    const hw = w / 2;
    const hh = h / 2;
    const hd = d / 2;
    const v = [
      [cx - hw, cy - hh, cz - hd], // 0
      [cx + hw, cy - hh, cz - hd], // 1
      [cx + hw, cy + hh, cz - hd], // 2
      [cx - hw, cy + hh, cz - hd], // 3
      [cx - hw, cy - hh, cz + hd], // 4
      [cx + hw, cy - hh, cz + hd], // 5
      [cx + hw, cy + hh, cz + hd], // 6
      [cx - hw, cy + hh, cz + hd]  // 7
    ];

    const quads = [
      { idx: [3, 2, 6, 7], n: [0, 1, 0], shade: 1.04 },  // top
      { idx: [0, 4, 5, 1], n: [0, -1, 0], shade: 0.62 }, // bottom
      { idx: [4, 7, 6, 5], n: [0, 0, 1], shade: 0.90 },  // front (+z)
      { idx: [0, 1, 2, 3], n: [0, 0, -1], shade: 0.80 }, // back (-z)
      { idx: [1, 5, 6, 2], n: [1, 0, 0], shade: 0.96 },  // right (+x)
      { idx: [0, 3, 7, 4], n: [-1, 0, 0], shade: 0.74 }  // left (-x)
    ];

    for (const q of quads) {
      if (opts.skipTop && q.n[1] === 1) continue;
      if (opts.skipBottom && q.n[1] === -1) continue;
      const pts = q.idx.map((i) => v[i]);
      faces.push({
        pts,
        n: q.n,
        color,
        baseShade: q.shade,
        layer: opts.layer || 2,
        emissive: opts.emissive || false,
        alpha: opts.alpha ?? 1,
        stroke: opts.stroke !== false,
        marble: opts.marble || false
      });
    }
  }

  _addShadow(faces, cx, cz, w, d, y = 0.015) {
    const hw = w / 2;
    const hd = d / 2;
    faces.push({
      pts: [
        [cx - hw, y, cz - hd],
        [cx + hw, y, cz - hd],
        [cx + hw, y, cz + hd],
        [cx - hw, y, cz + hd]
      ],
      n: [0, 1, 0],
      color: "#000000",
      alpha: 0.16,
      layer: 1,
      stroke: false,
      isShadow: true
    });
  }

  _buildRoomShell(faces, w, h, d, options = {}) {
    const style = this._roomStyle(options.roomId || "all");
    const wall = style.wall;
    const wood = style.wood;
    const light = this._activeLight();
    const isBhk = this.sceneKey.startsWith("bhk");
    const shellH = isBhk
      ? (this.wallMode === "low" ? 1.15 : this.wallMode === "full" ? h : 2.15)
      : h;

    if (isBhk) {
      // Base structural subfloor slab; individual rooms draw their own customizable floor pads on layer 0
      this._addBox(faces, 0, -0.09, 0, w + 0.34, 0.16, d + 0.34, "#2c2823", { layer: -1 });
      this._addBox(faces, 0, -0.21, 0, w + 0.44, 0.08, d + 0.44, "#1b1815", { layer: -1 });
    } else {
      const floorColor = (style.floor !== "#e6dfd3" ? style.floor : options.floorColor) || "#dfd5c6";
      this._addBox(faces, 0, -0.09, 0, w + 0.3, 0.18, d + 0.3, floorColor, {
        layer: 0,
        marble: options.marbleFloor
      });
      this._addBox(faces, 0, -0.22, 0, w + 0.42, 0.08, d + 0.42, "#24211d", { layer: -1 });
    }

    // Determine visible cutaway walls dynamically based on yaw
    const camX = Math.sin(this.cam.yaw);
    const camZ = Math.cos(this.cam.yaw);

    const wallThick = 0.14;
    // Back wall (-Z)
    if (camZ > -0.32 || this.cam.pitch > 0.9) {
      this._addBox(faces, 0, shellH / 2, -d / 2 - wallThick / 2, w + wallThick * 2, shellH, wallThick, wall.base, { layer: 1 });
      this._addBox(faces, 0, 0.06, -d / 2 + 0.02, w, 0.12, 0.04, wood.dark, { layer: 2 });
    }
    // Front wall (+Z)
    if (camZ < 0.32 && this.cam.pitch < 0.85) {
      this._addBox(faces, 0, shellH / 2, d / 2 + wallThick / 2, w + wallThick * 2, shellH, wallThick, wall.base, { layer: 1 });
    }
    // Left wall (-X)
    if (camX > -0.32 || this.cam.pitch > 0.9) {
      this._addBox(faces, -w / 2 - wallThick / 2, shellH / 2, 0, wallThick, shellH, d, wall.accent, { layer: 1 });
      this._addBox(faces, -w / 2 + 0.02, 0.06, 0, 0.04, 0.12, d, wood.dark, { layer: 2 });
    }
    // Right wall (+X)
    if (camX < 0.32 && this.cam.pitch < 0.85) {
      this._addBox(faces, w / 2 + wallThick / 2, shellH / 2, 0, wallThick, shellH, d, wall.accent, { layer: 1 });
    }

    // Designer False Ceiling with LED Cove (keep BHK roofs open in elevated cutaway views)
    const ceilingPitchCutoff = isBhk ? 0.32 : 0.72;
    if (this.showCeiling && this.cam.pitch < ceilingPitchCutoff) {
      const ch = h - 0.08;
      // Outer soffit frame
      this._addBox(faces, 0, ch, 0, w, 0.14, d, "#f6f2eb", { layer: 4, alpha: 0.92 });
      // Recessed glowing cove tray
      this._addBox(faces, 0, ch - 0.11, 0, w - 0.9, 0.06, d - 0.9, light.tint, {
        layer: 4,
        emissive: true,
        alpha: 0.95
      });
    }
  }

  _getSceneData() {
    const faces = [];
    const hotspots = [];
    const wood = this._activeWood();
    const light = this._activeLight();
    const fab = this.customColors.fabric || "#efe8dc";
    const fabBack = this._scaleHex(fab, 0.92);

    if (this.sceneKey === "living") {
      const st = this._roomStyle("living");
      const rWood = st.wood;
      const rFab = st.fab;
      const rFabBack = st.fabBack;
      this._buildRoomShell(faces, 5.6, 2.95, 4.6, { floorColor: "#e6dccb", marbleFloor: true, roomId: "living" });

      // Fluted Wood Feature Wall + TV Unit (-Z wall)
      if (this.furniture.tv) {
        for (let i = -5; i <= 5; i++) {
          this._addBox(faces, i * 0.18, 1.45, -2.23, 0.08, 2.6, 0.06, rWood.main, { layer: 2 });
        }
        this._addShadow(faces, 0, -1.96, 2.7, 0.56);
        this._addBox(faces, 0, 0.34, -1.98, 2.6, 0.38, 0.48, rWood.dark, { layer: 2 });
        this._addBox(faces, 0, 0.55, -1.98, 2.66, 0.05, 0.52, "#f0ebe3", { layer: 2, marble: true });
        this._addBox(faces, 0, 1.38, -2.16, 1.75, 0.98, 0.05, "#191c22", { layer: 3 });
        this._addBox(faces, 0, 1.38, -2.13, 1.66, 0.9, 0.02, "#2f3c4c", { layer: 3, emissive: true });
      }

      if (this.furniture.rug) {
        this._addBox(faces, -0.1, 0.02, 0.45, 3.2, 0.03, 2.35, this._scaleHex(rFab, 0.88), { layer: 1 });
      }

      if (this.furniture.sofa) {
        this._addShadow(faces, -0.2, 0.85, 2.85, 1.9);
        this._addBox(faces, -0.15, 0.22, 1.25, 2.65, 0.34, 0.92, rFab, { layer: 2 });
        this._addBox(faces, -0.15, 0.56, 1.62, 2.65, 0.48, 0.2, rFabBack, { layer: 2 });
        this._addBox(faces, -1.04, 0.22, 0.38, 0.88, 0.34, 1.65, rFab, { layer: 2 });
        this._addBox(faces, 0.82, 0.52, 1.4, 0.36, 0.32, 0.16, "#b8744c", { layer: 3 });
        this._addBox(faces, -0.95, 0.52, 1.4, 0.36, 0.32, 0.16, "#7e8a74", { layer: 3 });
      }

      if (this.furniture.coffeeTable) {
        this._addShadow(faces, 0.25, 0.12, 1.25, 0.78);
        this._addBox(faces, -0.1, 0.18, 0.15, 0.32, 0.3, 0.32, "#cbbba4", { layer: 2 });
        this._addBox(faces, 0.6, 0.18, 0.15, 0.32, 0.3, 0.32, "#cbbba4", { layer: 2 });
        this._addBox(faces, 0.25, 0.36, 0.15, 1.28, 0.07, 0.74, "#eae1d2", { layer: 2, marble: true });
      }

      if (this.furniture.plant) {
        this._addShadow(faces, -2.25, -1.75, 0.55, 0.55);
        this._addBox(faces, -2.25, 0.28, -1.75, 0.44, 0.52, 0.44, "#c9b9a3", { layer: 2 });
        this._addBox(faces, -2.25, 0.85, -1.75, 0.1, 0.75, 0.1, "#5f4936", { layer: 2 });
        this._addBox(faces, -2.25, 1.22, -1.75, 0.65, 0.48, 0.65, "#59734d", { layer: 3 });
        this._addBox(faces, -2.18, 1.48, -1.7, 0.46, 0.35, 0.46, "#6f8c60", { layer: 3 });
      }

      if (this.christmasTheme) {
        this._addChristmasTree(faces, 2.08, -1.68);
      }

      if (this.furniture.chandelier) {
        this._addBox(faces, 0.2, 2.45, 0.15, 0.04, 0.85, 0.04, "#b8955a", { layer: 4 });
        this._addBox(faces, 0.2, 2.02, 0.15, 0.88, 0.12, 0.88, light.tint, { layer: 4, emissive: true });
      }

      hotspots.push(
        { id: "tv", num: "1", pos: [0, 1.45, -2.0], title: "Fluted TV Media Wall", spec: "FSC Teak/Walnut vertical fluting • Floating HDHMR credenza • Concealed wire management • ₹1.1L – ₹1.8L" },
        { id: "sofa", num: "2", pos: [-0.2, 0.65, 1.2], title: "Bespoke Modular Sectional", spec: "Kiln-dried hardwood frame • High-resilience 40-density foam • Belgian linen upholstery • ₹85k – ₹1.6L" },
        { id: "ceiling", num: "3", pos: [0.2, 2.55, 0.15], title: "Designer POP False Ceiling", spec: "Saint-Gobain 12.5mm gypsum board • 2700K indirect LED cove + dimmable spots • ₹95 – ₹140 / sq ft" },
        { id: "table", num: "4", pos: [0.25, 0.48, 0.15], title: "Travertine Plinth Table", spec: "Honed natural stone top • Twin monolithic pedestals • Matte sealer • ₹42k – ₹75k" }
      );
    } else if (this.sceneKey === "kitchen") {
      const st = this._roomStyle("kitchen");
      const rWood = st.wood;
      const rFab = st.fab;
      this._buildRoomShell(faces, 5.4, 2.95, 4.6, { floorColor: "#e8e3da", marbleFloor: true, roomId: "kitchen" });

      if (this.furniture.cabinets) {
        this._addBox(faces, 0.35, 0.42, -1.92, 4.2, 0.82, 0.66, rWood.main, { layer: 2 });
        this._addBox(faces, -2.28, 0.42, -0.35, 0.66, 0.82, 3.6, rWood.main, { layer: 2 });
        this._addBox(faces, 0.35, 0.86, -1.92, 4.24, 0.06, 0.7, "#f5f1eb", { layer: 2, marble: true });
        this._addBox(faces, -2.28, 0.86, -0.35, 0.7, 0.06, 3.64, "#f5f1eb", { layer: 2, marble: true });
        this._addBox(faces, 0.45, 2.08, -2.06, 3.8, 0.78, 0.4, "#f2ede4", { layer: 3 });
        this._addBox(faces, 0.45, 1.67, -2.06, 3.74, 0.03, 0.36, light.tint, { layer: 3, emissive: true });
        this._addBox(faces, 0.3, 0.9, -1.92, 0.86, 0.03, 0.52, "#1f2226", { layer: 3 });
        this._addBox(faces, 0.3, 2.1, -1.96, 0.92, 0.38, 0.52, "#2f3339", { layer: 3 });
        this._addBox(faces, 0.3, 2.58, -2.04, 0.32, 0.65, 0.32, "#3f444c", { layer: 3 });
        this._addBox(faces, -2.25, 1.18, 1.65, 0.72, 2.34, 0.95, rWood.dark, { layer: 2 });
        this._addBox(faces, -1.87, 1.25, 1.65, 0.04, 0.65, 0.62, "#191c20", { layer: 3 });
      }

      if (this.furniture.island) {
        this._addShadow(faces, 0.45, 0.35, 2.5, 1.05);
        this._addBox(faces, 0.45, 0.44, 0.35, 2.35, 0.86, 0.92, rWood.dark, { layer: 2 });
        this._addBox(faces, 0.45, 0.9, 0.35, 2.42, 0.07, 0.98, "#f7f3ed", { layer: 2, marble: true });
        this._addBox(faces, 1.62, 0.46, 0.35, 0.07, 0.92, 0.98, "#f7f3ed", { layer: 2, marble: true });
      }

      if (this.furniture.barstools) {
        for (const sx of [-0.3, 0.45, 1.2]) {
          this._addShadow(faces, sx, 1.12, 0.42, 0.42);
          this._addBox(faces, sx, 0.34, 1.12, 0.07, 0.64, 0.07, "#24262b", { layer: 2 });
          this._addBox(faces, sx, 0.68, 1.12, 0.38, 0.07, 0.38, rFab, { layer: 3 });
        }
      }

      if (this.furniture.chandelier) {
        for (const px of [-0.05, 0.95]) {
          this._addBox(faces, px, 2.42, 0.35, 0.03, 0.9, 0.03, "#b8955a", { layer: 4 });
          this._addBox(faces, px, 1.94, 0.35, 0.24, 0.18, 0.24, light.tint, { layer: 4, emissive: true });
        }
      }

      hotspots.push(
        { id: "island", num: "1", pos: [0.45, 0.95, 0.35], title: "Waterfall Quartz Island", spec: "20mm Kalinga Quartz / Italian Marble waterfall • 42\" perimeter aisle • Breakfast bar overhang • ₹1.4L – ₹2.5L" },
        { id: "cabinets", num: "2", pos: [0.45, 0.65, -1.9], title: "BWP 710 Modular Cabinetry", spec: "Century/Greenply BWR Marine Ply • Merino anti-fingerprint acrylic • Hettich soft-close tandem boxes • ₹2.2L – ₹4.5L" },
        { id: "chimney", num: "3", pos: [0.3, 2.1, -1.95], title: "Baffle Extraction & Built-In", spec: "1200 m³/hr silent suction hood • Toughened glass 4-burner hob • Under-cabinet 3000K task LED" },
        { id: "pendants", num: "4", pos: [0.95, 1.94, 0.35], title: "Brass Island Pendants", spec: "Hung 32\" above countertop • CRI 95+ warm dimming • Zero-glare opal diffuser" }
      );
    } else if (this.sceneKey === "bedroom") {
      const st = this._roomStyle("bed1");
      const rWood = st.wood;
      const rFab = st.fab;
      const rFabBack = st.fabBack;
      this._buildRoomShell(faces, 5.4, 2.95, 4.8, { floorColor: "#e3d6c4", marbleFloor: false, roomId: "bed1" });

      if (this.furniture.rug) {
        this._addBox(faces, 0, 0.02, -0.35, 3.1, 0.03, 2.6, this._scaleHex(rFab, 0.9), { layer: 1 });
      }

      if (this.furniture.bed) {
        this._addShadow(faces, 0, -0.82, 2.25, 2.45);
        this._addBox(faces, 0, 0.72, -2.14, 2.5, 1.38, 0.14, rWood.main, { layer: 2 });
        this._addBox(faces, 0, 0.76, -2.04, 1.98, 1.08, 0.12, rFab, { layer: 2 });
        this._addBox(faces, 0, 0.2, -1.02, 2.02, 0.36, 2.2, "#c8beb0", { layer: 2 });
        this._addBox(faces, 0, 0.45, -1.04, 1.92, 0.22, 2.08, "#f7f4ee", { layer: 2 });
        this._addBox(faces, 0, 0.49, -0.62, 1.96, 0.2, 1.24, rFabBack, { layer: 3 });
        this._addBox(faces, -0.48, 0.62, -1.78, 0.68, 0.16, 0.42, "#ffffff", { layer: 3 });
        this._addBox(faces, 0.48, 0.62, -1.78, 0.68, 0.16, 0.42, "#ffffff", { layer: 3 });
      }

      if (this.furniture.nightstands) {
        for (const nx of [-1.42, 1.42]) {
          this._addShadow(faces, nx, -1.9, 0.56, 0.48);
          this._addBox(faces, nx, 0.38, -1.92, 0.52, 0.24, 0.44, rWood.dark, { layer: 2 });
          this._addBox(faces, nx, 0.62, -1.92, 0.08, 0.24, 0.08, "#b8955a", { layer: 3 });
          this._addBox(faces, nx, 0.82, -1.92, 0.26, 0.2, 0.26, light.tint, { layer: 3, emissive: true });
        }
      }

      if (this.furniture.wardrobe) {
        this._addShadow(faces, -2.32, -0.2, 0.72, 2.9);
        this._addBox(faces, -2.35, 1.38, -0.2, 0.65, 2.74, 2.85, rWood.main, { layer: 2 });
        this._addBox(faces, -2.01, 1.38, -0.2, 0.03, 2.66, 0.92, "#2f333a", { layer: 3, alpha: 0.75 });
        this._addBox(faces, -2.01, 1.38, -1.16, 0.03, 2.66, 0.9, rWood.light, { layer: 3 });
        this._addBox(faces, -2.01, 1.38, 0.76, 0.03, 2.66, 0.9, rWood.light, { layer: 3 });
      }

      if (this.furniture.study) {
        this._addShadow(faces, 2.15, 0.2, 0.65, 1.65);
        this._addBox(faces, 2.25, 0.76, 0.2, 0.55, 0.07, 1.55, rWood.dark, { layer: 2 });
        this._addBox(faces, 2.25, 0.38, 0.88, 0.5, 0.72, 0.07, rWood.dark, { layer: 2 });
        this._addBox(faces, 2.25, 0.38, -0.48, 0.5, 0.72, 0.07, rWood.dark, { layer: 2 });
      }

      hotspots.push(
        { id: "bed", num: "1", pos: [0, 0.72, -1.2], title: "Hydraulic King Storage Bed", spec: "Plywood box with 150kg gas-lift hydraulics • Upholstered bouclé headboard • ₹75k – ₹1.4L" },
        { id: "wardrobe", num: "2", pos: [-2.05, 1.4, -0.2], title: "Floor-to-Ceiling Wardrobe", spec: "Soft-close aluminum sliding profiles • Fluted smoked glass + internal LED sensor strips • ₹1.2L – ₹2.4L" },
        { id: "lamps", num: "3", pos: [1.42, 0.82, -1.92], title: "Warm Ambient Bedside Lighting", spec: "Two-way bed-head switching • 2700K glare-free shade • Floating veneer nightstands" },
        { id: "study", num: "4", pos: [2.25, 0.84, 0.2], title: "Integrated Vanity & Study", spec: "Compact 22\" deep floating console • Concealed power grommets • Custom matching mirror" }
      );
    } else if (this.sceneKey === "dining") {
      const st = this._roomStyle("dining");
      const rWood = st.wood;
      const rFab = st.fab;
      const fit = st.fittings;
      this._buildRoomShell(faces, 5.4, 2.95, 4.6, { floorColor: "#e6ded2", marbleFloor: true, roomId: "dining" });

      if (this.furniture.rug) {
        this._addBox(faces, -0.1, 0.02, 0.25, 3.3, 0.03, 2.45, this._scaleHex(rFab, 0.89), { layer: 1 });
      }
      if (this.furniture.dining) {
        this._addShadow(faces, -0.1, 0.25, 2.55, 1.45);
        this._addBox(faces, -0.1, 0.77, 0.25, 2.15, 0.07, 1.05, "#f5f0e7", { layer: 2, marble: true });
        this._addBox(faces, -0.78, 0.38, 0.25, 0.18, 0.74, 0.56, rWood.dark, { layer: 2 });
        this._addBox(faces, 0.58, 0.38, 0.25, 0.18, 0.74, 0.56, rWood.dark, { layer: 2 });
        this._addBox(faces, -0.1, 0.72, 0.25, 1.45, 0.04, 0.12, fit, { layer: 2 });
        for (const dx of [-0.75, -0.1, 0.55]) {
          for (const sz of [-0.74, 0.74]) {
            this._addBox(faces, dx, 0.45, 0.25 + sz, 0.44, 0.08, 0.44, rFab, { layer: 2 });
            this._addBox(faces, dx, 0.74, 0.25 + sz + (sz < 0 ? -0.19 : 0.19), 0.44, 0.5, 0.06, rWood.main, { layer: 2 });
          }
        }
      }
      if (this.furniture.crockery) {
        this._addShadow(faces, 0, -1.98, 3.2, 0.55);
        this._addBox(faces, 0, 0.46, -2.02, 3.0, 0.88, 0.48, rWood.main, { layer: 2 });
        this._addBox(faces, 0, 0.92, -2.02, 3.04, 0.05, 0.52, "#f3eee6", { layer: 2, marble: true });
        this._addBox(faces, -0.85, 1.72, -2.1, 1.15, 1.45, 0.34, rWood.dark, { layer: 2 });
        this._addBox(faces, -0.85, 1.72, -1.92, 1.05, 1.32, 0.03, "#9eb5c4", { layer: 3, alpha: 0.48 });
        this._addBox(faces, -0.85, 2.38, -2.08, 1.05, 0.04, 0.28, light.tint, { layer: 3, emissive: true });
        // Metallic brass/chrome framing & handles
        this._addBox(faces, 0.55, 1.55, -2.23, 1.25, 0.95, 0.03, fit, { layer: 2 });
        this._addBox(faces, 0.55, 1.55, -2.21, 1.15, 0.85, 0.02, "#cbd7e0", { layer: 3, alpha: 0.72 });
      }
      if (this.furniture.plant) {
        this._addBox(faces, 2.2, 0.28, -1.8, 0.42, 0.52, 0.42, "#c9b9a3", { layer: 2 });
        this._addBox(faces, 2.2, 1.05, -1.8, 0.58, 0.55, 0.58, "#59734d", { layer: 3 });
      }
      if (this.furniture.chandelier) {
        this._addBox(faces, -0.5, 2.42, 0.25, 0.04, 0.82, 0.04, fit, { layer: 4 });
        this._addBox(faces, 0.3, 2.42, 0.25, 0.04, 0.82, 0.04, fit, { layer: 4 });
        this._addBox(faces, -0.1, 1.98, 0.25, 1.45, 0.1, 0.32, fit, { layer: 4 });
        this._addBox(faces, -0.1, 1.91, 0.25, 1.38, 0.06, 0.24, light.tint, { layer: 4, emissive: true });
      }

      hotspots.push(
        { id: "dn_table", num: "1", pos: [-0.1, 0.82, 0.25], title: "6-Seater Stone Dining Table", spec: "Honed Italian marble / quartz top • Fluted hardwood pedestals • Custom fabric chairs • ₹95k – ₹1.8L" },
        { id: "dn_crockery", num: "2", pos: [-0.5, 1.55, -2.0], title: "Crockery Showcase & Sideboard", spec: "BWP ply credenza • Fluted smoked glass shutter + LED strip & mirror accent • ₹85k – ₹1.5L" },
        { id: "dn_chandelier", num: "3", pos: [-0.1, 1.98, 0.25], title: "Linear Dining Pendant", spec: "Custom metal finish (Brass / Matte Black / Chrome) • 2700K warm dimming LED bar" },
        { id: "dn_rug", num: "4", pos: [-1.2, 0.08, 0.8], title: "Woven Dining Area Rug", spec: "Stain-resistant flatweave runner coordinated with chair upholstery" }
      );
    } else if (this.sceneKey === "bathroom") {
      const st = this._roomStyle("bath");
      const rWood = st.wood;
      const fit = st.fittings;
      this._buildRoomShell(faces, 4.6, 2.95, 3.8, { floorColor: "#d3d9dc", marbleFloor: true, roomId: "bath" });

      if (this.furniture.baths) {
        // Feature textured accent wet wall behind shower
        this._addBox(faces, 1.15, 1.42, -1.82, 2.05, 2.7, 0.04, this._scaleHex(st.wall.base, 0.88), { layer: 1 });
        // Floating Vanity + Countertop + Vessel Basin + Tap + LED Backlit Mirror
        this._addShadow(faces, -1.05, -1.5, 1.85, 0.58);
        this._addBox(faces, -1.05, 0.58, -1.56, 1.75, 0.48, 0.52, rWood.main, { layer: 2 });
        this._addBox(faces, -1.05, 0.84, -1.56, 1.8, 0.06, 0.56, "#f7f5f0", { layer: 2, marble: true });
        this._addBox(faces, -1.05, 0.94, -1.54, 0.62, 0.16, 0.42, "#ffffff", { layer: 3 });
        // Vanity mixer tap & handles in selected fitting finish
        this._addBox(faces, -1.05, 1.04, -1.7, 0.06, 0.22, 0.06, fit, { layer: 3 });
        this._addBox(faces, -1.05, 1.12, -1.62, 0.05, 0.05, 0.16, fit, { layer: 3 });
        this._addBox(faces, -1.5, 0.6, -1.29, 0.35, 0.03, 0.03, fit, { layer: 3 });
        this._addBox(faces, -0.6, 0.6, -1.29, 0.35, 0.03, 0.03, fit, { layer: 3 });
        // LED Backlit Vanity Mirror
        this._addBox(faces, -1.05, 1.66, -1.85, 1.56, 1.04, 0.03, light.tint, { layer: 2, emissive: true });
        this._addBox(faces, -1.05, 1.66, -1.82, 1.46, 0.96, 0.03, fit, { layer: 3 });
        this._addBox(faces, -1.05, 1.66, -1.8, 1.38, 0.88, 0.02, "#b8cdd9", { layer: 3, alpha: 0.86 });
        // Wall-hung WC & flush plate
        this._addBox(faces, -1.68, 0.36, 0.35, 0.56, 0.36, 0.42, "#f4f2ed", { layer: 2 });
        this._addBox(faces, -2.02, 0.78, 0.35, 0.26, 1.1, 0.68, this._scaleHex(st.wall.accent, 0.94), { layer: 2 });
        this._addBox(faces, -1.88, 0.98, 0.35, 0.03, 0.16, 0.24, fit, { layer: 3 });
        // Towel rail fitting
        this._addBox(faces, -2.22, 1.08, 1.18, 0.06, 0.05, 0.72, fit, { layer: 3 });
        // Rain Shower Cubicle + Mixer + Illuminated Niche + Frameless Glass Partition
        this._addBox(faces, 1.35, 1.55, -1.8, 0.06, 1.45, 0.06, fit, { layer: 3 });
        this._addBox(faces, 1.35, 2.26, -1.55, 0.38, 0.04, 0.38, fit, { layer: 3 });
        this._addBox(faces, 1.35, 1.08, -1.78, 0.28, 0.12, 0.08, fit, { layer: 3 });
        this._addBox(faces, 2.22, 1.35, -0.95, 0.1, 0.42, 0.75, light.tint, { layer: 3, emissive: true });
        this._addBox(faces, 0.25, 1.15, -0.75, 0.04, 2.25, 2.05, "#a9d0e4", { layer: 4, alpha: 0.35 });
        this._addBox(faces, 0.25, 2.28, -0.75, 0.08, 0.05, 2.08, fit, { layer: 4 });
      }
      if (this.furniture.plant) {
        this._addBox(faces, -1.85, 0.22, 1.35, 0.34, 0.4, 0.34, "#c9b9a3", { layer: 2 });
        this._addBox(faces, -1.85, 0.62, 1.35, 0.44, 0.42, 0.44, "#59734d", { layer: 3 });
      }

      hotspots.push(
        { id: "ba_vanity", num: "1", pos: [-1.05, 0.85, -1.55], title: "BWP 710 Vanity & LED Mirror", spec: "Moisture-proof HDHMR/BWP vanity • Countertop basin + backlit mirror • ₹48k – ₹90k" },
        { id: "ba_shower", num: "2", pos: [1.35, 2.15, -1.55], title: "Thermostatic Rain Shower", spec: "Concealed diverter + overhead rain shower + LED wall niche in your selected fitting finish" },
        { id: "ba_glass", num: "3", pos: [0.25, 1.25, -0.75], title: "10mm Toughened Glass Partition", spec: "Frameless shower enclosure with anodized Brass / Black / Chrome clamps" },
        { id: "ba_wc", num: "4", pos: [-1.68, 0.48, 0.35], title: "Wall-Hung WC & Concealed Tank", spec: "Anti-skid matte floor tiles + Geberit/Kohler concealed cistern + designer flush plate" }
      );
    } else if (this.sceneKey === "balcony") {
      const st = this._roomStyle("balcony");
      const rWood = st.wood;
      const rFab = st.fab;
      const fit = st.fittings;
      this._buildRoomShell(faces, 5.6, 2.85, 3.0, { floorColor: "#c5a482", marbleFloor: false, roomId: "balcony" });

      // Outdoor WPC slatted wall panel + architectural sconces
      for (let i = -10; i <= 10; i++) {
        this._addBox(faces, i * 0.22, 1.4, -1.42, 0.08, 2.55, 0.06, rWood.main, { layer: 2 });
      }
      if (this.furniture.chandelier) {
        for (const sx of [-1.6, 1.6]) {
          this._addBox(faces, sx, 1.85, -1.36, 0.14, 0.28, 0.12, fit, { layer: 3 });
          this._addBox(faces, sx, 1.85, -1.32, 0.1, 0.18, 0.06, light.tint, { layer: 3, emissive: true });
        }
      }
      // Frameless Glass Balustrade along Front (+Z) with hardware posts & top rail
      this._addBox(faces, 0, 0.58, 1.38, 5.45, 1.06, 0.05, "#a8cde0", { layer: 4, alpha: 0.38 });
      this._addBox(faces, 0, 1.12, 1.38, 5.52, 0.06, 0.09, fit, { layer: 4 });
      for (const px of [-2.65, -0.9, 0.9, 2.65]) {
        this._addBox(faces, px, 0.56, 1.38, 0.07, 1.12, 0.09, fit, { layer: 4 });
      }
      if (this.furniture.rug) {
        this._addBox(faces, 0, 0.025, 0.15, 2.9, 0.03, 1.6, this._scaleHex(rFab, 0.88), { layer: 1 });
      }
      if (this.furniture.balcony) {
        // Two outdoor lounge armchairs + round/square bistro table
        for (const cx of [-1.05, 1.05]) {
          this._addShadow(faces, cx, 0.15, 0.82, 0.82);
          this._addBox(faces, cx, 0.28, 0.15, 0.72, 0.32, 0.72, rFab, { layer: 2 });
          this._addBox(faces, cx, 0.58, -0.15, 0.72, 0.42, 0.14, rWood.dark, { layer: 2 });
          this._addBox(faces, cx - 0.32, 0.46, 0.15, 0.08, 0.28, 0.68, rWood.dark, { layer: 2 });
          this._addBox(faces, cx + 0.32, 0.46, 0.15, 0.08, 0.28, 0.68, rWood.dark, { layer: 2 });
        }
        this._addBox(faces, 0, 0.24, 0.25, 0.1, 0.42, 0.1, fit, { layer: 2 });
        this._addBox(faces, 0, 0.46, 0.25, 0.74, 0.06, 0.74, "#efe9de", { layer: 2, marble: true });
      }
      if (this.furniture.plant) {
        this._addBox(faces, -2.2, 0.26, 0.72, 0.58, 0.48, 0.92, rWood.dark, { layer: 2 });
        this._addBox(faces, -2.2, 0.78, 0.72, 0.64, 0.58, 0.96, "#58724b", { layer: 3 });
        this._addBox(faces, 2.2, 0.26, -0.75, 0.52, 0.48, 0.52, "#c2ae96", { layer: 2 });
        this._addBox(faces, 2.2, 0.85, -0.75, 0.66, 0.68, 0.66, "#658255", { layer: 3 });
      }

      hotspots.push(
        { id: "bl_rail", num: "1", pos: [0, 1.05, 1.38], title: "12mm Toughened Glass Railing", spec: "Laminated safety glass with Brass / Matte Black / Chrome spigot posts & top rail" },
        { id: "bl_lounge", num: "2", pos: [-1.05, 0.48, 0.15], title: "Weatherproof Balcony Lounge", spec: "Teak/WPC outdoor frames + UV-resistant Sunbrella cushions + marble side table" },
        { id: "bl_wpc", num: "3", pos: [0, 1.45, -1.35], title: "Exterior WPC Fluted Cladding", spec: "Moisture & UV-proof wood-polymer louvers with warm IP65 outdoor sconces" },
        { id: "bl_planter", num: "4", pos: [-2.2, 0.72, 0.72], title: "Built-In Deck & Planter Box", spec: "Anti-skid wooden deck tile / outdoor stone flooring + waterproofed planter troughs" }
      );
    } else {
      this._buildBhkLayout(faces, hotspots, this.sceneKey);
    }

    return { faces, hotspots };
  }

  _addChristmasTree(faces, cx, cz) {
    // Festive tiered pine tree with warm lights & golden star topper (temporary holiday mode)
    this._addShadow(faces, cx, cz, 0.78, 0.78);
    this._addBox(faces, cx, 0.16, cz, 0.32, 0.28, 0.32, "#8f1d2c", { layer: 2 });
    this._addBox(faces, cx, 0.52, cz, 0.76, 0.44, 0.76, "#1a4d33", { layer: 3 });
    this._addBox(faces, cx, 0.92, cz, 0.58, 0.42, 0.58, "#1f5c3d", { layer: 3 });
    this._addBox(faces, cx, 1.28, cz, 0.38, 0.38, 0.38, "#256e49", { layer: 3 });
    // Glowing golden star & festive ornaments
    this._addBox(faces, cx, 1.56, cz, 0.16, 0.16, 0.16, "#ffd875", { layer: 4, emissive: true });
    this._addBox(faces, cx - 0.26, 0.62, cz + 0.32, 0.08, 0.08, 0.08, "#d42c3b", { layer: 4 });
    this._addBox(faces, cx + 0.22, 0.98, cz + 0.24, 0.08, 0.08, 0.08, "#ffe28a", { layer: 4, emissive: true });
  }

  _addRoomFloor(faces, cx, cz, w, d, roomId, marble = true) {
    const style = this._roomStyle(roomId);
    this._addBox(faces, cx, 0.0, cz, w, 0.036, d, style.floor, { layer: 0, marble });
  }

  _addDualWallSegment(faces, axis, pos, start, end, wh, colorNeg, colorPos) {
    const len = end - start;
    if (len <= 0.04) return;
    const mid = (start + end) / 2;
    const halfT = 0.065;
    if (axis === "z") {
      // Runs along Z at x = pos: negative side (-X) & positive side (+X)
      this._addBox(faces, pos - halfT / 2, wh / 2, mid, halfT, wh, len, colorNeg, { layer: 1 });
      this._addBox(faces, pos + halfT / 2, wh / 2, mid, halfT, wh, len, colorPos, { layer: 1 });
    } else {
      // Runs along X at z = pos: negative side (-Z) & positive side (+Z)
      this._addBox(faces, mid, wh / 2, pos - halfT / 2, len, wh, halfT, colorNeg, { layer: 1 });
      this._addBox(faces, mid, wh / 2, pos + halfT / 2, len, wh, halfT, colorPos, { layer: 1 });
    }
  }

  _addDualWallWithDoor(faces, axis, pos, start, end, doorCenter, doorWidth, wh, roomNeg, roomPos) {
    const cNeg = this._roomStyle(roomNeg).wall.base;
    const cPos = this._roomStyle(roomPos).wall.accent;
    const frameWood = this._roomStyle(roomPos).wood.dark;
    if (doorCenter == null || doorWidth <= 0) {
      this._addDualWallSegment(faces, axis, pos, start, end, wh, cNeg, cPos);
      return;
    }
    const dStart = Math.max(start + 0.06, doorCenter - doorWidth / 2);
    const dEnd = Math.min(end - 0.06, doorCenter + doorWidth / 2);
    this._addDualWallSegment(faces, axis, pos, start, dStart, wh, cNeg, cPos);
    this._addDualWallSegment(faces, axis, pos, dEnd, end, wh, cNeg, cPos);

    // Slim architectural door frame jambs + optional header lintel in full wall mode
    const jambH = Math.min(wh, 2.08);
    if (axis === "z") {
      this._addBox(faces, pos, jambH / 2, dStart + 0.025, 0.16, jambH, 0.05, frameWood, { layer: 2 });
      this._addBox(faces, pos, jambH / 2, dEnd - 0.025, 0.16, jambH, 0.05, frameWood, { layer: 2 });
      if (wh > 2.25) {
        this._addDualWallSegment(faces, "z", pos, dStart, dEnd, wh - 2.08, cNeg, cPos);
      }
    } else {
      this._addBox(faces, dStart + 0.025, jambH / 2, pos, 0.05, jambH, 0.16, frameWood, { layer: 2 });
      this._addBox(faces, dEnd - 0.025, jambH / 2, pos, 0.05, jambH, 0.16, frameWood, { layer: 2 });
    }
  }

  _addBedroomUnit(faces, cx, cz, opts = {}) {
    const st = this._roomStyle(opts.roomId || "bed1");
    const wood = st.wood;
    const light = this._activeLight();
    const fab = st.fab;
    const fabBack = st.fabBack;
    const bedW = opts.bedW || 1.75;
    const bedD = opts.bedD || 1.95;
    const wallSide = opts.wardrobeSide || "east"; // "east" | "west" | "north"
    const wShift = opts.wardrobeShift ?? 1.05;

    if (this.furniture.rug) {
      this._addBox(faces, cx, 0.028, cz + 0.15, bedW + 0.55, 0.03, bedD + 0.35, this._scaleHex(fab, 0.9), { layer: 1 });
    }
    if (this.furniture.bed) {
      this._addShadow(faces, cx, cz, bedW + 0.15, bedD + 0.15);
      this._addBox(faces, cx, 0.58, cz - bedD / 2 - 0.04, bedW + 0.25, 1.08, 0.12, wood.main, { layer: 2 });
      this._addBox(faces, cx, 0.22, cz, bedW, 0.34, bedD, "#c8beb0", { layer: 2 });
      this._addBox(faces, cx, 0.43, cz, bedW - 0.08, 0.18, bedD - 0.08, "#f7f4ee", { layer: 2 });
      this._addBox(faces, cx, 0.48, cz + bedD * 0.18, bedW - 0.04, 0.16, bedD * 0.56, fabBack, { layer: 3 });
      this._addBox(faces, cx - bedW * 0.23, 0.58, cz - bedD * 0.34, bedW * 0.32, 0.14, 0.36, "#ffffff", { layer: 3 });
      this._addBox(faces, cx + bedW * 0.23, 0.58, cz - bedD * 0.34, bedW * 0.32, 0.14, 0.36, "#ffffff", { layer: 3 });
    }
    if (this.furniture.nightstands && opts.lamps !== false) {
      const nxOff = bedW / 2 + 0.26;
      for (const s of [-1, 1]) {
        const nx = cx + s * nxOff;
        const nz = cz - bedD / 2 + 0.2;
        this._addBox(faces, nx, 0.28, nz, 0.36, 0.28, 0.36, wood.dark, { layer: 2 });
        this._addBox(faces, nx, 0.56, nz, 0.2, 0.18, 0.2, light.tint, { layer: 3, emissive: true });
      }
    }
    if (this.furniture.wardrobe) {
      const wx = wallSide === "east" ? cx + wShift : wallSide === "west" ? cx - wShift : cx;
      const wz = opts.wardrobeZ ?? cz + 0.2;
      const wardH = this.wallMode === "low" ? 1.15 : 2.35;
      if (wallSide === "north") {
        this._addBox(faces, wx, wardH / 2, wz, 1.85, wardH, 0.54, wood.main, { layer: 2 });
        this._addBox(faces, wx, wardH / 2, wz + 0.28, 0.58, wardH - 0.08, 0.02, "#2f333a", { layer: 3, alpha: 0.72 });
      } else {
        const faceSign = wallSide === "east" ? -0.28 : 0.28;
        this._addBox(faces, wx, wardH / 2, wz, 0.54, wardH, 1.95, wood.main, { layer: 2 });
        this._addBox(faces, wx + faceSign, wardH / 2, wz, 0.02, wardH - 0.08, 0.65, "#2f333a", { layer: 3, alpha: 0.72 });
      }
    }
    if (this.furniture.study && opts.studyPos) {
      const [sx, sz, vertical] = opts.studyPos;
      if (vertical) {
        this._addBox(faces, sx, 0.74, sz, 0.48, 0.06, 1.15, wood.dark, { layer: 2 });
        this._addBox(faces, sx, 0.37, sz - 0.5, 0.44, 0.7, 0.06, wood.dark, { layer: 2 });
        this._addBox(faces, sx, 0.37, sz + 0.5, 0.44, 0.7, 0.06, wood.dark, { layer: 2 });
      } else {
        this._addBox(faces, sx, 0.74, sz, 1.15, 0.06, 0.48, wood.dark, { layer: 2 });
        this._addBox(faces, sx - 0.5, 0.37, sz, 0.06, 0.7, 0.44, wood.dark, { layer: 2 });
        this._addBox(faces, sx + 0.5, 0.37, sz, 0.06, 0.7, 0.44, wood.dark, { layer: 2 });
      }
    }
  }

  _addBathZone(faces, cx, cz, w, d) {
    const st = this._roomStyle("bath");
    const floorHex = this.roomOverrides.bath?.floor || this.customColors.floor || "#cbd3d6";
    this._addBox(faces, cx, 0.018, cz, w - 0.08, 0.032, d - 0.08, floorHex, { layer: 0 });
    if (!this.furniture.baths) return;
    const wood = st.wood;
    const fit = st.fittings;
    this._addBox(faces, cx - w * 0.25, 0.44, cz - d * 0.28, 0.88, 0.46, 0.46, wood.dark, { layer: 2 });
    this._addBox(faces, cx - w * 0.25, 0.7, cz - d * 0.28, 0.52, 0.12, 0.38, "#f7f5f0", { layer: 3 });
    this._addBox(faces, cx - w * 0.25, 0.84, cz - d * 0.39, 0.05, 0.14, 0.08, fit, { layer: 3 });
    this._addBox(faces, cx - w * 0.25, 1.24, cz - d * 0.44, 0.76, 0.68, 0.04, fit, { layer: 3 });
    this._addBox(faces, cx + w * 0.24, 0.24, cz - d * 0.26, 0.42, 0.42, 0.58, "#f4f2ed", { layer: 2 });
    this._addBox(faces, cx + w * 0.24, 0.56, cz - d * 0.42, 0.42, 0.42, 0.22, "#f4f2ed", { layer: 2 });
    this._addBox(faces, cx + w * 0.28, 1.65, cz + d * 0.35, 0.16, 0.04, 0.16, fit, { layer: 3 });
    const glassH = this.wallMode === "low" ? 1.1 : 1.95;
    this._addBox(faces, cx + w * 0.06, glassH / 2, cz + d * 0.22, 0.04, glassH, d * 0.46, "#b9d4e2", { layer: 4, alpha: 0.36 });
  }

  _addDiningSet(faces, cx, cz, seats = 4) {
    if (!this.furniture.dining) return;
    const st = this._roomStyle("dining");
    const wood = st.wood;
    const fab = st.fab;
    const tw = seats >= 6 ? 1.85 : 1.35;
    const td = 0.88;
    this._addShadow(faces, cx, cz, tw + 0.5, td + 0.5);
    this._addBox(faces, cx, 0.75, cz, tw, 0.06, td, "#f4efe7", { layer: 2, marble: true });
    this._addBox(faces, cx - tw * 0.34, 0.37, cz, 0.12, 0.72, 0.48, wood.dark, { layer: 2 });
    this._addBox(faces, cx + tw * 0.34, 0.37, cz, 0.12, 0.72, 0.48, wood.dark, { layer: 2 });
    const cols = seats >= 6 ? [-0.6, 0, 0.6] : [-0.36, 0.36];
    for (const dx of cols) {
      for (const sz of [-0.62, 0.62]) {
        this._addBox(faces, cx + dx, 0.44, cz + sz, 0.4, 0.07, 0.4, fab, { layer: 2 });
        this._addBox(faces, cx + dx, 0.68, cz + sz + (sz < 0 ? -0.17 : 0.17), 0.4, 0.42, 0.06, wood.main, { layer: 2 });
      }
    }
  }

  _addBalconyStrip(faces, cx, cz, w, d) {
    const st = this._roomStyle("balcony");
    const balFloor = this.roomOverrides.balcony?.floor || this.customColors.floor || "#b99776";
    this._addBox(faces, cx, 0.025, cz, w, 0.04, d, balFloor, { layer: 1 });
    this._addBox(faces, cx, 0.56, cz + d / 2 - 0.04, w, 1.02, 0.05, "#a8cde0", { layer: 4, alpha: 0.4 });
    this._addBox(faces, cx, 1.08, cz + d / 2 - 0.04, w + 0.04, 0.05, 0.08, st.fittings, { layer: 4 });
    if (this.furniture.balcony) {
      this._addBox(faces, cx - 0.45, 0.24, cz, 0.48, 0.3, 0.48, st.fab, { layer: 2 });
      this._addBox(faces, cx + 0.45, 0.24, cz, 0.48, 0.3, 0.48, st.fab, { layer: 2 });
      this._addBox(faces, cx, 0.22, cz, 0.36, 0.32, 0.36, st.wood.dark, { layer: 2 });
    }
    if (this.furniture.plant) {
      this._addBox(faces, cx - w * 0.38, 0.25, cz + 0.1, 0.36, 0.42, 0.36, "#c2ae96", { layer: 2 });
      this._addBox(faces, cx - w * 0.38, 0.65, cz + 0.1, 0.46, 0.44, 0.46, "#58724b", { layer: 3 });
    }
  }

  _buildBhkLayout(faces, hotspots, bhkKey) {
    const light = this._activeLight();
    const h = 2.75;
    const wh = this.wallMode === "low" ? 1.15 : this.wallMode === "full" ? 2.75 : 2.15;
    const lv = this._roomStyle("living");
    const kt = this._roomStyle("kitchen");

    if (bhkKey === "bhk1") {
      // 1 BHK (~580 sq.ft) — 6.8m x 5.4m
      this._buildRoomShell(faces, 6.8, h, 5.4, { roomId: "living" });
      this._addRoomFloor(faces, -1.52, -1.45, 3.65, 2.45, "kitchen", true);
      this._addRoomFloor(faces, -1.52, 1.25, 3.65, 2.85, "living", true);
      this._addRoomFloor(faces, 1.88, -0.92, 2.95, 3.5, "bed1", false);

      // Internal walls dividing Kitchen / Living / Bedroom 1 / Bath cleanly
      this._addDualWallWithDoor(faces, "z", 0.35, -2.7, 0.85, -0.05, 0.9, wh, "living", "bed1");
      this._addDualWallWithDoor(faces, "z", 0.35, 0.85, 2.7, 1.85, 0.82, wh, "living", "bath");
      this._addDualWallWithDoor(faces, "x", -0.22, -3.4, 0.35, -1.25, 1.55, wh, "kitchen", "living");
      this._addDualWallWithDoor(faces, "x", 0.85, 0.35, 3.4, null, 0, wh, "bed1", "bath");

      if (this.furniture.cabinets) {
        this._addBox(faces, -1.55, 0.42, -2.35, 3.3, 0.82, 0.58, kt.wood.main, { layer: 2 });
        this._addBox(faces, -1.55, 0.86, -2.35, 3.34, 0.06, 0.62, "#f7f3ed", { layer: 2, marble: true });
        this._addBox(faces, -1.55, 1.85, -2.44, 3.1, 0.6, 0.36, "#f2ede4", { layer: 3 });
      }
      if (this.furniture.island) {
        this._addBox(faces, -1.25, 0.44, -1.15, 1.85, 0.84, 0.64, kt.wood.dark, { layer: 2 });
        this._addBox(faces, -1.25, 0.89, -1.15, 1.92, 0.06, 0.7, "#f7f3ed", { layer: 2, marble: true });
      }
      if (this.furniture.barstools) {
        for (const sx of [-1.7, -0.8]) {
          this._addBox(faces, sx, 0.34, -0.62, 0.06, 0.62, 0.06, "#24262b", { layer: 2 });
          this._addBox(faces, sx, 0.66, -0.62, 0.34, 0.06, 0.34, kt.fab, { layer: 3 });
        }
      }
      if (this.furniture.rug) this._addBox(faces, -1.65, 0.028, 1.45, 2.45, 0.03, 1.75, this._scaleHex(lv.fab, 0.9), { layer: 1 });
      if (this.furniture.sofa) {
        this._addBox(faces, -1.75, 0.22, 2.1, 2.2, 0.34, 0.8, lv.fab, { layer: 2 });
        this._addBox(faces, -1.75, 0.52, 2.42, 2.2, 0.42, 0.16, lv.fabBack, { layer: 2 });
      }
      if (this.furniture.coffeeTable) this._addBox(faces, -1.75, 0.28, 1.2, 1.05, 0.26, 0.56, "#e6dccb", { layer: 2, marble: true });
      if (this.furniture.tv) {
        this._addBox(faces, -1.75, 0.32, 0.28, 1.85, 0.36, 0.36, lv.wood.dark, { layer: 2 });
        this._addBox(faces, -1.75, 1.12, 0.18, 1.35, 0.74, 0.05, "#1b1f26", { layer: 3 });
      }
      if (this.furniture.chandelier) {
        this._addBox(faces, -1.65, 2.05, 1.25, 0.65, 0.1, 0.65, light.tint, { layer: 4, emissive: true });
      }
      if (this.furniture.plant) {
        this._addBox(faces, -3.05, 0.25, 2.25, 0.36, 0.44, 0.36, "#c2ae96", { layer: 2 });
        this._addBox(faces, -3.05, 0.72, 2.25, 0.5, 0.48, 0.5, "#59734d", { layer: 3 });
      }

      this._addBedroomUnit(faces, 1.85, -1.05, {
        roomId: "bed1",
        bedW: 1.72,
        bedD: 1.92,
        wardrobeSide: "east",
        wardrobeShift: 1.15,
        studyPos: [0.92, -0.35, true]
      });
      this._addBathZone(faces, 1.9, 1.78, 2.8, 1.65);

      hotspots.push(
        { id: "bhk1_living", num: "1", pos: [-1.75, 0.55, 1.95], title: "1 BHK Living & TV Lounge", spec: "12' × 10' living zone • Fluted TV media wall • Sofa & custom coffee plinth • Est. ₹1.1L – ₹1.6L" },
        { id: "bhk1_kitchen", num: "2", pos: [-1.25, 0.92, -1.15], title: "Enclosed Modular Kitchen", spec: "Internal partition + pass-through doorway • BWP 710 marine-ply & quartz counter • Est. ₹1.3L – ₹2.0L" },
        { id: "bhk1_bed", num: "3", pos: [1.85, 0.58, -1.05], title: "1 BHK Master Suite", spec: "Private room with framed doorway • King storage bed, 7-ft wardrobe & study • Est. ₹1.2L – ₹1.8L" },
        { id: "bhk1_bath", num: "4", pos: [1.9, 0.75, 1.78], title: "Modern Glass Shower Bath", spec: "Floating vanity, anti-skid tile floor, concealed cistern & glass enclosure" }
      );
      return;
    }

    if (bhkKey === "bhk2") {
      // 2 BHK (~980 sq.ft) — 8.6m x 6.4m
      this._buildRoomShell(faces, 8.6, h, 6.4, { roomId: "living" });
      this._addRoomFloor(faces, 0, -2.05, 3.05, 2.25, "kitchen", true);
      this._addRoomFloor(faces, 0, 1.15, 3.05, 4.05, "living", true);
      this._addRoomFloor(faces, -2.92, -1.05, 2.65, 4.15, "bed2", false);
      this._addRoomFloor(faces, 2.92, -1.0, 2.65, 4.25, "bed1", false);

      // Twin-leaf internal walls separating every room cleanly
      this._addDualWallWithDoor(faces, "z", -1.55, -3.2, 3.2, 0.35, 0.95, wh, "bed2", "living");
      this._addDualWallWithDoor(faces, "z", 1.55, -3.2, 3.2, 0.45, 0.95, wh, "living", "bed1");
      this._addDualWallWithDoor(faces, "x", -0.92, -1.55, 1.55, 0.0, 1.35, wh, "kitchen", "living");
      this._addDualWallWithDoor(faces, "x", 1.05, -4.28, -1.55, -2.25, 0.85, wh, "bed2", "bath");
      this._addDualWallWithDoor(faces, "x", 1.15, 1.55, 4.28, 2.25, 0.85, wh, "bed1", "bath");

      if (this.furniture.cabinets) {
        this._addBox(faces, 0, 0.42, -2.82, 2.75, 0.82, 0.6, kt.wood.main, { layer: 2 });
        this._addBox(faces, 0, 0.86, -2.82, 2.8, 0.06, 0.64, "#f7f3ed", { layer: 2, marble: true });
        this._addBox(faces, 0, 1.88, -2.92, 2.55, 0.62, 0.36, "#f2ede4", { layer: 3 });
      }
      if (this.furniture.island) {
        this._addBox(faces, 0, 0.44, -1.78, 1.85, 0.84, 0.62, kt.wood.dark, { layer: 2 });
        this._addBox(faces, 0, 0.89, -1.78, 1.9, 0.06, 0.66, "#f7f3ed", { layer: 2, marble: true });
      }
      if (this.furniture.barstools) {
        for (const sx of [-0.45, 0.45]) {
          this._addBox(faces, sx, 0.34, -1.28, 0.06, 0.62, 0.06, "#24262b", { layer: 2 });
          this._addBox(faces, sx, 0.66, -1.28, 0.34, 0.06, 0.34, kt.fab, { layer: 3 });
        }
      }

      this._addDiningSet(faces, 0, -0.08, 4);
      if (this.furniture.rug) this._addBox(faces, 0, 0.028, 1.45, 2.35, 0.03, 1.55, this._scaleHex(lv.fab, 0.9), { layer: 1 });
      if (this.furniture.sofa) {
        this._addBox(faces, -0.58, 0.22, 1.55, 0.8, 0.34, 1.8, lv.fab, { layer: 2 });
        this._addBox(faces, -0.9, 0.5, 1.55, 0.16, 0.42, 1.8, lv.fabBack, { layer: 2 });
      }
      if (this.furniture.coffeeTable) this._addBox(faces, 0.15, 0.28, 1.45, 0.58, 0.26, 0.92, "#e6dccb", { layer: 2, marble: true });
      if (this.furniture.tv) {
        this._addBox(faces, 1.15, 0.32, 1.45, 0.36, 0.36, 1.65, lv.wood.dark, { layer: 2 });
        this._addBox(faces, 1.25, 1.12, 1.45, 0.05, 0.72, 1.25, "#1b1f26", { layer: 3 });
      }
      if (this.furniture.chandelier) this._addBox(faces, 0, 2.05, 0.75, 0.72, 0.1, 0.72, light.tint, { layer: 4, emissive: true });
      this._addBalconyStrip(faces, 0, 2.75, 2.85, 0.85);

      this._addBedroomUnit(faces, -2.95, -1.25, {
        roomId: "bed2",
        bedW: 1.58,
        bedD: 1.88,
        wardrobeSide: "west",
        wardrobeShift: 1.0,
        studyPos: [-2.15, 0.3, true]
      });
      this._addBathZone(faces, -2.95, 2.1, 2.5, 1.8);

      this._addBedroomUnit(faces, 2.95, -1.25, {
        roomId: "bed1",
        bedW: 1.75,
        bedD: 1.95,
        wardrobeSide: "east",
        wardrobeShift: 1.0,
        studyPos: [2.15, 0.35, true]
      });
      this._addBathZone(faces, 2.95, 2.15, 2.5, 1.8);

      hotspots.push(
        { id: "bhk2_living", num: "1", pos: [0, 0.55, 1.45], title: "2 BHK Central Living & Balcony", spec: "Open-plan living + 4-seat dining + front glass balcony • Est. ₹1.9L – ₹2.8L" },
        { id: "bhk2_kitchen", num: "2", pos: [0, 0.92, -1.78], title: "Enclosed Kitchen & Quartz Bar", spec: "Partitioned kitchen with BWP 710 marine ply & chimney • Est. ₹1.6L – ₹2.4L" },
        { id: "bhk2_master", num: "3", pos: [2.95, 0.58, -1.25], title: "Bedroom 1 (Master Suite)", spec: "Custom paintable Master bedroom + sliding wardrobe & attached bath" },
        { id: "bhk2_bed2", num: "4", pos: [-2.95, 0.58, -1.25], title: "Bedroom 2 & Study", spec: "Independent interior color customization, wardrobe & study console" }
      );
      return;
    }

    if (bhkKey === "bhk3" || bhkKey === "fullhome") {
      // 3 BHK (~1,420 sq.ft) — 10.2m x 7.6m
      this._buildRoomShell(faces, 10.2, h, 7.6, { roomId: "living" });
      this._addRoomFloor(faces, 0, -2.5, 3.65, 2.55, "kitchen", true);
      this._addRoomFloor(faces, 0, 1.25, 3.65, 5.0, "living", true);
      this._addRoomFloor(faces, -3.48, -1.9, 3.2, 3.75, "bed2", false);
      this._addRoomFloor(faces, -3.48, 1.9, 3.2, 3.75, "bed3", false);
      this._addRoomFloor(faces, 3.48, -1.72, 3.2, 4.1, "bed1", false);

      // Enclosing internal twin-leaf walls
      this._addDualWallWithDoor(faces, "z", -1.85, -3.8, 0.0, -0.9, 0.95, wh, "bed2", "living");
      this._addDualWallWithDoor(faces, "z", -1.85, 0.0, 3.8, 0.95, 0.95, wh, "bed3", "living");
      this._addDualWallWithDoor(faces, "x", 0.0, -5.08, -1.85, null, 0, wh, "bed2", "bed3");
      this._addDualWallWithDoor(faces, "x", -1.2, -1.85, 1.85, 0.0, 1.55, wh, "kitchen", "living");
      this._addDualWallWithDoor(faces, "z", 1.85, -3.8, 0.3, -0.7, 0.95, wh, "living", "bed1");
      this._addDualWallWithDoor(faces, "z", 1.85, 0.3, 3.8, 2.85, 0.85, wh, "living", "bath");
      this._addDualWallWithDoor(faces, "x", 0.3, 1.85, 5.08, 2.6, 0.85, wh, "bed1", "bath");
      this._addDualWallWithDoor(faces, "x", 2.05, 1.85, 5.08, null, 0, wh, "bath", "bath");

      this._addBedroomUnit(faces, -3.45, -1.95, {
        roomId: "bed2",
        bedW: 1.65,
        bedD: 1.9,
        wardrobeSide: "west",
        wardrobeShift: 1.28,
        studyPos: [-2.65, -0.55, true]
      });
      this._addBedroomUnit(faces, -3.45, 1.85, {
        roomId: "bed3",
        bedW: 1.5,
        bedD: 1.85,
        wardrobeSide: "west",
        wardrobeShift: 1.28,
        studyPos: [-2.65, 3.15, true],
        lamps: false
      });

      if (this.furniture.cabinets) {
        this._addBox(faces, 0, 0.42, -3.42, 3.3, 0.82, 0.6, kt.wood.main, { layer: 2 });
        this._addBox(faces, 0, 0.86, -3.42, 3.36, 0.06, 0.64, "#f7f3ed", { layer: 2, marble: true });
        this._addBox(faces, 0, 1.88, -3.52, 3.05, 0.64, 0.36, "#f2ede4", { layer: 3 });
      }
      if (this.furniture.island) {
        this._addBox(faces, 0, 0.44, -2.25, 2.15, 0.84, 0.7, kt.wood.dark, { layer: 2 });
        this._addBox(faces, 0, 0.89, -2.25, 2.22, 0.06, 0.74, "#f7f3ed", { layer: 2, marble: true });
      }
      if (this.furniture.barstools) {
        for (const sx of [-0.6, 0, 0.6]) {
          this._addBox(faces, sx, 0.34, -1.7, 0.06, 0.62, 0.06, "#24262b", { layer: 2 });
          this._addBox(faces, sx, 0.66, -1.7, 0.34, 0.06, 0.34, kt.fab, { layer: 3 });
        }
      }

      this._addDiningSet(faces, 0, -0.35, 6);
      if (this.furniture.rug) this._addBox(faces, 0, 0.028, 1.55, 2.75, 0.03, 1.75, this._scaleHex(lv.fab, 0.9), { layer: 1 });
      if (this.furniture.sofa) {
        this._addBox(faces, -0.82, 0.22, 1.55, 0.82, 0.34, 2.1, lv.fab, { layer: 2 });
        this._addBox(faces, -1.16, 0.52, 1.55, 0.16, 0.42, 2.1, lv.fabBack, { layer: 2 });
        this._addBox(faces, -0.1, 0.22, 2.25, 1.65, 0.34, 0.75, lv.fab, { layer: 2 });
      }
      if (this.furniture.coffeeTable) this._addBox(faces, 0.12, 0.28, 1.45, 0.68, 0.26, 1.05, "#e6dccb", { layer: 2, marble: true });
      if (this.furniture.tv) {
        this._addBox(faces, 1.38, 0.32, 1.55, 0.38, 0.36, 1.85, lv.wood.dark, { layer: 2 });
        this._addBox(faces, 1.5, 1.15, 1.55, 0.05, 0.78, 1.35, "#1b1f26", { layer: 3 });
      }
      if (this.furniture.chandelier) this._addBox(faces, 0, 2.05, 0.65, 0.85, 0.12, 0.85, light.tint, { layer: 4, emissive: true });
      this._addBalconyStrip(faces, 0, 3.3, 3.35, 0.9);

      this._addBedroomUnit(faces, 3.45, -1.85, {
        roomId: "bed1",
        bedW: 1.82,
        bedD: 2.0,
        wardrobeSide: "east",
        wardrobeShift: 1.28,
        studyPos: [2.65, -0.35, true]
      });
      this._addBathZone(faces, 3.45, 1.18, 2.9, 1.55);
      this._addBathZone(faces, 3.45, 2.9, 2.9, 1.55);

      hotspots.push(
        { id: "bhk3_living", num: "1", pos: [0, 0.55, 1.55], title: "3 BHK Salon, Dining & Balcony", spec: "Open 6-seat dining, L-sectional lounge, fluted TV wall & balcony • Est. ₹3.1L – ₹4.4L" },
        { id: "bhk3_kitchen", num: "2", pos: [0, 0.92, -2.25], title: "Enclosed Island Kitchen", spec: "Dedicated kitchen partition, BWP 710 marine ply + 3-seat island bar • Est. ₹2.2L – ₹3.4L" },
        { id: "bhk3_master", num: "3", pos: [3.45, 0.58, -1.85], title: "Bedroom 1 (Master Suite)", spec: "Customize Master Bedroom walls/floors independently from Bed 2 & Bed 3" },
        { id: "bhk3_wing", num: "4", pos: [-3.45, 0.58, 0.0], title: "Bedrooms 2 & 3 (West Wing)", spec: "Two private partitioned bedrooms, each with customizable walls, floor & wardrobe" }
      );
      return;
    }

    // 4 BHK (~2,100 sq.ft) — 12.2m x 8.8m
    this._buildRoomShell(faces, 12.2, h, 8.8, { roomId: "living" });
    this._addRoomFloor(faces, 0, -2.95, 4.45, 2.85, "kitchen", true);
    this._addRoomFloor(faces, 0, 1.45, 4.45, 5.85, "living", true);
    this._addRoomFloor(faces, -4.18, -2.4, 3.8, 3.9, "bed1", false);
    this._addRoomFloor(faces, -4.18, 2.7, 3.8, 3.3, "bed2", false);
    this._addRoomFloor(faces, 4.18, -2.45, 3.8, 3.8, "bed3", false);
    this._addRoomFloor(faces, 4.18, 2.75, 3.8, 3.25, "bed4", false);

    // Enclosing twin-leaf internal walls across all 4 bedrooms, kitchen, living & baths
    this._addDualWallWithDoor(faces, "z", -2.25, -4.4, -0.45, -1.35, 0.95, wh, "bed1", "living");
    this._addDualWallWithDoor(faces, "z", -2.25, -0.45, 1.05, 0.3, 0.85, wh, "bath", "living");
    this._addDualWallWithDoor(faces, "z", -2.25, 1.05, 4.4, 2.0, 0.95, wh, "bed2", "living");
    this._addDualWallWithDoor(faces, "x", -0.45, -6.08, -2.25, -3.1, 0.85, wh, "bed1", "bath");
    this._addDualWallWithDoor(faces, "x", 1.05, -6.08, -2.25, null, 0, wh, "bath", "bed2");

    this._addDualWallWithDoor(faces, "x", -1.48, -2.25, 2.25, 0.0, 1.75, wh, "kitchen", "living");

    this._addDualWallWithDoor(faces, "z", 2.25, -4.4, -0.55, -1.4, 0.95, wh, "living", "bed3");
    this._addDualWallWithDoor(faces, "z", 2.25, -0.55, 1.15, 0.3, 0.85, wh, "living", "bath");
    this._addDualWallWithDoor(faces, "z", 2.25, 1.15, 4.4, 2.05, 0.95, wh, "living", "bed4");
    this._addDualWallWithDoor(faces, "x", -0.55, 2.25, 6.08, 3.1, 0.85, wh, "bed3", "bath");
    this._addDualWallWithDoor(faces, "x", 1.15, 2.25, 6.08, null, 0, wh, "bath", "bed4");
    this._addDualWallWithDoor(faces, "z", 4.15, -0.55, 1.15, null, 0, wh, "bath", "bath");

    this._addBedroomUnit(faces, -4.15, -2.55, {
      roomId: "bed1",
      bedW: 1.88,
      bedD: 2.02,
      wardrobeSide: "west",
      wardrobeShift: 1.52,
      studyPos: [-3.15, -1.05, true]
    });
    this._addBathZone(faces, -4.15, 0.3, 3.4, 1.35);
    this._addBedroomUnit(faces, -4.15, 2.65, {
      roomId: "bed2",
      bedW: 1.68,
      bedD: 1.92,
      wardrobeSide: "west",
      wardrobeShift: 1.52,
      studyPos: [-3.1, 3.8, false]
    });

    if (this.furniture.cabinets) {
      this._addBox(faces, 0, 0.42, -4.02, 4.05, 0.82, 0.62, kt.wood.main, { layer: 2 });
      this._addBox(faces, 0, 0.86, -4.02, 4.1, 0.06, 0.66, "#f7f3ed", { layer: 2, marble: true });
      this._addBox(faces, 0, 1.92, -4.12, 3.8, 0.64, 0.36, "#f2ede4", { layer: 3 });
    }
    if (this.furniture.island) {
      this._addBox(faces, 0, 0.44, -2.72, 2.55, 0.84, 0.74, kt.wood.dark, { layer: 2 });
      this._addBox(faces, 0, 0.89, -2.72, 2.62, 0.06, 0.78, "#f7f3ed", { layer: 2, marble: true });
    }
    if (this.furniture.barstools) {
      for (const sx of [-0.8, 0, 0.8]) {
        this._addBox(faces, sx, 0.34, -2.14, 0.06, 0.62, 0.06, "#24262b", { layer: 2 });
        this._addBox(faces, sx, 0.66, -2.14, 0.34, 0.06, 0.34, kt.fab, { layer: 3 });
      }
    }
    this._addDiningSet(faces, 0, -0.55, 6);
    if (this.furniture.rug) this._addBox(faces, 0, 0.028, 1.85, 3.2, 0.03, 2.0, this._scaleHex(lv.fab, 0.9), { layer: 1 });
    if (this.furniture.sofa) {
      this._addBox(faces, -1.02, 0.22, 1.85, 0.84, 0.34, 2.35, lv.fab, { layer: 2 });
      this._addBox(faces, -1.36, 0.52, 1.85, 0.16, 0.42, 2.35, lv.fabBack, { layer: 2 });
      this._addBox(faces, -0.08, 0.22, 2.65, 1.85, 0.34, 0.78, lv.fab, { layer: 2 });
    }
    if (this.furniture.coffeeTable) this._addBox(faces, 0.18, 0.28, 1.78, 0.76, 0.26, 1.15, "#e6dccb", { layer: 2, marble: true });
    if (this.furniture.tv) {
      this._addBox(faces, 1.76, 0.32, 1.85, 0.38, 0.36, 2.1, lv.wood.dark, { layer: 2 });
      this._addBox(faces, 1.88, 1.16, 1.85, 0.05, 0.82, 1.5, "#1b1f26", { layer: 3 });
    }
    if (this.furniture.chandelier) this._addBox(faces, 0, 2.08, 0.8, 1.0, 0.12, 1.0, light.tint, { layer: 4, emissive: true });
    this._addBalconyStrip(faces, 0, 3.85, 4.15, 0.95);

    this._addBedroomUnit(faces, 4.15, -2.55, {
      roomId: "bed3",
      bedW: 1.68,
      bedD: 1.92,
      wardrobeSide: "east",
      wardrobeShift: 1.52,
      studyPos: [3.15, -1.05, true]
    });
    this._addBathZone(faces, 3.2, 0.3, 1.75, 1.48);
    this._addBathZone(faces, 5.1, 0.3, 1.75, 1.48);
    this._addBedroomUnit(faces, 4.15, 2.75, {
      roomId: "bed4",
      bedW: 1.55,
      bedD: 1.86,
      wardrobeSide: "east",
      wardrobeShift: 1.52,
      studyPos: [3.15, 3.85, false],
      lamps: false
    });

    hotspots.push(
      { id: "bhk4_salon", num: "1", pos: [0, 0.55, 1.85], title: "4 BHK Penthouse Grand Salon", spec: "Sectional lounge + 6-seat marble dining + 14-ft veranda balcony • Est. ₹4.8L – ₹7.0L" },
      { id: "bhk4_kitchen", num: "2", pos: [0, 0.92, -2.72], title: "Chef Island Kitchen & Partition", spec: "Partitioned kitchen with island bar & independent finishes • Est. ₹3.2L – ₹4.8L" },
      { id: "bhk4_west", num: "3", pos: [-4.15, 0.58, 0.0], title: "Bedrooms 1 & 2 (West Wing)", spec: "Master Suite 1 & Suite 2 separated by full twin-leaf interior walls" },
      { id: "bhk4_east", num: "4", pos: [4.15, 0.58, 0.2], title: "Bedrooms 3 & 4 + Dual Baths", spec: "Bedroom 3 + Home-Office Bedroom 4, each independently customizable" }
    );
  }

  _loop() {
    // Auto-orbit gently when idle
    if (this.autoRotate && !this.isDragging) {
      this.target.yaw += 0.0032;
    }

    // Smooth camera damping
    this.cam.yaw += (this.target.yaw - this.cam.yaw) * 0.12;
    this.cam.pitch += (this.target.pitch - this.cam.pitch) * 0.12;
    this.cam.dist += (this.target.dist - this.cam.dist) * 0.12;

    this._render();
    requestAnimationFrame(() => this._loop());
  }

  _render() {
    if (!this.width || !this.height) return;
    const ctx = this.ctx;
    const light = this._activeLight();

    // Architectural studio gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, light.bgTop);
    grad.addColorStop(1, light.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle radial ambient floor halo
    const halo = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.54,
      20,
      this.width * 0.5,
      this.height * 0.54,
      this.width * 0.48
    );
    halo.addColorStop(0, "rgba(214, 175, 118, 0.14)");
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, this.width, this.height);

    const { faces, hotspots } = this._getSceneData();
    const cy = Math.cos(this.cam.yaw);
    const sy = Math.sin(this.cam.yaw);
    const cp = Math.cos(this.cam.pitch);
    const sp = Math.sin(this.cam.pitch);

    // Light vector (warm overhead + diagonal key)
    const lx = 0.45;
    const ly = 0.82;
    const lz = -0.35;

    const projectedFaces = [];
    for (const face of faces) {
      // Transform normal to view space for back-face culling
      const nx1 = face.n[0] * cy - face.n[2] * sy;
      const nz1 = face.n[0] * sy + face.n[2] * cy;
      const ny2 = face.n[1] * cp - nz1 * sp;
      const nz2 = -face.n[1] * sp - nz1 * cp;

      // Backface cull (facing away from camera)
      if (!face.isShadow && nz2 > 0.08) continue;

      const pPts = face.pts.map((p) => this._project(p));
      const avgZ = pPts.reduce((acc, p) => acc + p.z, 0) / pPts.length;

      // Directional lighting intensity
      const ndotl = Math.max(0, face.n[0] * lx + face.n[1] * ly + face.n[2] * lz);
      const shade = face.emissive ? 1.15 : light.ambient + ndotl * 0.52 * (face.baseShade || 1);

      projectedFaces.push({
        pPts,
        avgZ,
        face,
        shade
      });
    }

    // Painter's depth sort (layer first, then farthest Z first)
    projectedFaces.sort((a, b) => {
      if (a.face.layer !== b.face.layer) return a.face.layer - b.face.layer;
      return b.avgZ - a.avgZ;
    });

    for (const item of projectedFaces) {
      const { pPts, face, shade } = item;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pPts[0].x, pPts[0].y);
      for (let i = 1; i < pPts.length; i++) ctx.lineTo(pPts[i].x, pPts[i].y);
      ctx.closePath();

      ctx.globalAlpha = face.alpha ?? 1;
      if (face.isShadow) {
        ctx.fillStyle = "rgba(10, 8, 6, 0.22)";
        ctx.fill();
      } else if (face.emissive) {
        ctx.fillStyle = light.glow;
        ctx.shadowColor = light.glow;
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = this._shadeColor(face.color, shade);
        ctx.fill();
        if (face.stroke) {
          ctx.strokeStyle = "rgba(25, 20, 16, 0.14)";
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Project and render interactive 3D Hotspots
    this.hotspotScreenCoords = [];
    for (const hs of hotspots) {
      const proj = this._project(hs.pos);
      this.hotspotScreenCoords.push({ ...hs, x: proj.x, y: proj.y });
      const active = this.activeHotspotId === hs.id;

      ctx.save();
      // Outer pulse ring
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, active ? 18 : 14, 0, Math.PI * 2);
      ctx.fillStyle = active ? "rgba(196, 148, 78, 0.35)" : "rgba(255, 255, 255, 0.18)";
      ctx.fill();

      // Inner badge
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, 11, 0, Math.PI * 2);
      ctx.fillStyle = active ? "#c4944e" : "#1d1916";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#f4dfb8";
      ctx.stroke();

      ctx.fillStyle = active ? "#1d1916" : "#f7ebd4";
      ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(hs.num, proj.x, proj.y + 0.5);
      ctx.restore();
    }
  }
}
