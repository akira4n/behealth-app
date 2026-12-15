/* ==========================================================================
   HalfGlobeRenderer — Colored Dotted 3D Rotating Earth (Non-Pixelated)
   Circular Fibonacci Sphere Dots with Real-Earth Colors + Drifting Clouds
   ========================================================================== */

(function (global) {
  'use strict';

  // 72x36 Equirectangular World Landmass Mask (5-deg resolution, 100% procedural)
  const WORLD_GRID = [
    '........................................................................',
    '....................########............................................',
    '..................##########.............###...........########.........',
    '.....####...################............#####.......################....',
    '..##########################...........#######...######################.',
    '...########################.........###################################.',
    '.....###########..########.........##################################...',
    '......##################...........#################################....',
    '.......#################..........#################################.....',
    '........###############...........#################################.#...',
    '........##############...........###..###########################..##...',
    '.........###########.............##########.####################..#.....',
    '..........########..............###############.###############.........',
    '...........#####................################.#############..........',
    '............####................###############..#####..#####...........',
    '.............###................################..####...####...........',
    '..............###..###..........##############....###.....###...........',
    '...............##########........############.............####..#.......',
    '...............###########.......###########...............#####.##.....',
    '................###########......##########.................###..###....',
    '................##########.......#########...................#..#####...',
    '.................########........########.#....................######...',
    '.................#######.........#######..#...................#######...',
    '..................#####...........######......................#######...',
    '..................####.............####.......................######....',
    '..................###..........................................###...#..',
    '...................##...........................................#....#..',
    '...................#....................................................',
    '........................................................................',
    '........................................................................',
    '........................................................................',
    '........................................................................',
    '..............#####################################.....................',
    '.........######################################################.........',
    '.....##############################################################.....',
    '........................................................................'
  ];

  const MAP_COLS = 72;
  const MAP_ROWS = WORLD_GRID.length;

  function degToRad(d) {
    return (d * Math.PI) / 180;
  }

  function isLandCell(col, row) {
    const wrapped = ((col % MAP_COLS) + MAP_COLS) % MAP_COLS;
    if (row < 0 || row >= MAP_ROWS) return false;
    return WORLD_GRID[row].charAt(wrapped) === '#';
  }

  function sampleLand(latRad, lonRad) {
    const latDeg = (latRad * 180) / Math.PI;
    let lonDeg = (lonRad * 180) / Math.PI;
    lonDeg = ((((lonDeg + 180) % 360) + 360) % 360) - 180;

    const fx = ((lonDeg + 180) / 360) * MAP_COLS - 0.5;
    const fy = ((90 - latDeg) / 180) * MAP_ROWS - 0.5;

    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;

    const v00 = isLandCell(x0, y0) ? 1 : 0;
    const v10 = isLandCell(x0 + 1, y0) ? 1 : 0;
    const v01 = isLandCell(x0, y0 + 1) ? 1 : 0;
    const v11 = isLandCell(x0 + 1, y0 + 1) ? 1 : 0;

    const landVal = (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
    return { landVal, latDeg, lonDeg };
  }

  function isAridRegion(latDeg, lonDeg) {
    const saharaArabia = latDeg > 13 && latDeg < 33 && lonDeg > -14 && lonDeg < 56;
    const centralAsia = latDeg > 36 && latDeg < 48 && lonDeg > 55 && lonDeg < 102;
    const outback = latDeg > -30 && latDeg < -18 && lonDeg > 118 && lonDeg < 142;
    return saharaArabia || centralAsia || outback;
  }

  function rotateVec(v, yaw, pitch) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const x1 = v.x * cy + v.z * sy;
    const z1 = -v.x * sy + v.z * cy;
    const y1 = v.y;

    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const y2 = y1 * cp - z1 * sp;
    const z2 = y1 * sp + z1 * cp;

    return { x: x1, y: y2, z: z2 };
  }

  function generateColoredPoints(count) {
    const pts = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      const lat = Math.asin(y);
      const lon = Math.atan2(x, z);
      const { landVal, latDeg, lonDeg } = sampleLand(lat, lon);

      let biome = 'ocean';
      if (Math.abs(latDeg) > 68) {
        biome = 'ice';
      } else if (landVal > 0.36) {
        biome = isAridRegion(latDeg, lonDeg) ? 'desert' : 'forest';
      }

      pts.push({ x, y, z, lat, lon, landVal, biome });
    }
    return pts;
  }

  class HalfGlobeRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');

      // Start facing Asia-Pacific / Indonesia & Australia
      this.yaw = -degToRad(108);
      this.pitch = degToRad(14);
      this.velYaw = 0;
      this.velPitch = 0;
      this.isDragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.time = 0;
      this.lastTime = performance.now();

      this.points = generateColoredPoints(3600);
      this.width = 480;
      this.height = 480;
      this.dpr = 1;

      this._bindEvents();
      this.resize();
      this._loop();
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.width = Math.max(260, Math.floor(rect.width));
      this.height = Math.max(140, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    _bindEvents() {
      const el = this.canvas;
      const onDown = (x, y) => {
        this.isDragging = true;
        this.lastX = x;
        this.lastY = y;
        this.velYaw = 0;
        this.velPitch = 0;
      };
      const onMove = (x, y) => {
        if (!this.isDragging) return;
        const dx = x - this.lastX;
        const dy = y - this.lastY;
        this.lastX = x;
        this.lastY = y;
        this.velYaw = dx * 0.0055;
        this.velPitch = dy * 0.0045;
        this.yaw += this.velYaw;
        this.pitch = Math.max(-0.85, Math.min(0.85, this.pitch + this.velPitch));
      };
      const onUp = () => {
        this.isDragging = false;
      };

      el.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
      window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
      window.addEventListener('mouseup', onUp);

      el.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
        },
        { passive: true }
      );
      window.addEventListener(
        'touchmove',
        (e) => {
          if (this.isDragging && e.touches.length === 1) {
            onMove(e.touches[0].clientX, e.touches[0].clientY);
          }
        },
        { passive: true }
      );
      window.addEventListener('touchend', onUp);
      window.addEventListener('resize', () => this.resize());
    }

    _loop() {
      const step = (now) => {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;

        if (!document.hidden) {
          this.time += dt;
          if (!this.isDragging) {
            this.yaw += this.velYaw + 0.16 * dt;
            this.pitch = Math.max(-0.85, Math.min(0.85, this.pitch + this.velPitch));
            this.velYaw *= 0.92;
            this.velPitch *= 0.92;
          }
          this._render();
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    _render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      const radius = Math.min(w, h) * 0.43;
      const cx = w * 0.5;
      const cy = h * 0.5;

      // Soft ambient horizon glow behind sphere
      const horizonGlow = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius * 1.18);
      horizonGlow.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
      horizonGlow.addColorStop(0.55, 'rgba(56, 189, 248, 0.06)');
      horizonGlow.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Soft luminous sky-tint sphere base
      const baseGrad = ctx.createRadialGradient(
        cx - radius * 0.32,
        cy - radius * 0.35,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      baseGrad.addColorStop(0, '#F5FBFF');
      baseGrad.addColorStop(0.65, '#DFF2FE');
      baseGrad.addColorStop(1, '#BCE2FA');

      ctx.fillStyle = baseGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Light direction
      const lx = -0.45;
      const ly = 0.55;
      const lz = 0.7;

      const scaleFactor = radius / 200;
      const projected = [];

      for (let i = 0; i < this.points.length; i++) {
        const pt = this.points[i];
        const r = rotateVec(pt, this.yaw, this.pitch);
        if (r.z < -0.08) continue;

        const shade = Math.max(0.22, r.x * lx + r.y * ly + r.z * lz);
        const rimAlpha = Math.min(1, (r.z + 0.08) * 1.8);

        // Drifting subtle cloud check
        const u = pt.lon + this.time * 0.06;
        const cloudWave =
          Math.sin(u * 3.0 + Math.cos(pt.lat * 4.2)) +
          0.55 * Math.cos(u * 5.2 - pt.lat * 3.7);
        const isCloud = cloudWave > 1.24;

        const sy = cy - r.y * radius;

        projected.push({
          sx: cx + r.x * radius,
          sy,
          z: r.z,
          biome: isCloud ? 'cloud' : pt.biome,
          shade,
          rimAlpha,
          landVal: pt.landVal
        });
      }

      projected.sort((a, b) => a.z - b.z);

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        let color;
        let dotRadius;

        if (p.biome === 'cloud') {
          const alpha = (0.72 + p.shade * 0.25) * p.rimAlpha;
          color = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
          dotRadius = 2.0 * scaleFactor;
        } else if (p.biome === 'ice') {
          const alpha = (0.75 + p.shade * 0.25) * p.rimAlpha;
          color = `rgba(248, 250, 252, ${alpha.toFixed(2)})`;
          dotRadius = 1.9 * scaleFactor;
        } else if (p.biome === 'desert') {
          const alpha = (0.65 + p.shade * 0.35) * p.rimAlpha;
          color = p.shade > 0.6
            ? `rgba(255, 183, 64, ${alpha.toFixed(2)})`
            : `rgba(245, 158, 11, ${alpha.toFixed(2)})`;
          dotRadius = (2.1 + p.landVal * 0.5) * scaleFactor;
        } else if (p.biome === 'forest') {
          const alpha = (0.7 + p.shade * 0.3) * p.rimAlpha;
          color = p.shade > 0.62
            ? `rgba(52, 211, 153, ${alpha.toFixed(2)})`
            : `rgba(16, 185, 129, ${alpha.toFixed(2)})`;
          dotRadius = (2.15 + p.landVal * 0.55) * scaleFactor;
        } else {
          // Ocean dots
          const alpha = (0.38 + p.shade * 0.44) * p.rimAlpha;
          color = p.shade > 0.6
            ? `rgba(56, 189, 248, ${alpha.toFixed(2)})`
            : `rgba(14, 165, 233, ${(alpha * 0.75).toFixed(2)})`;
          dotRadius = 1.45 * scaleFactor;
        }

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.95, dotRadius), 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft atmospheric rim border matching BeHealth Emerald-Mint palette
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle glossy top-left highlight arc
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 8, Math.PI * 1.12, Math.PI * 1.38);
      ctx.stroke();
    }
  }

  global.HalfGlobeRenderer = HalfGlobeRenderer;
})(window);
