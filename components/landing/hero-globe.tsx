"use client";

import { useEffect, useRef } from "react";

const WORLD_GRID = [
  "........................................................................",
  "....................########............................................",
  "..................##########.............###...........########.........",
  ".....####...################............#####.......################....",
  "..##########################...........#######...######################.",
  "...########################.........###################################.",
  ".....###########..########.........##################################...",
  "......##################...........#################################....",
  ".......#################..........#################################.....",
  "........###############...........#################################.#...",
  "........##############...........###..###########################..##...",
  ".........###########.............##########.####################..#.....",
  "..........########..............###############.###############.........",
  "...........#####................################.#############..........",
  "............####................###############..#####..#####...........",
  ".............###................################..####...####...........",
  "..............###..###..........##############....###.....###...........",
  "...............##########........############.............####..#.......",
  "...............###########.......###########...............#####.##.....",
  "................###########......##########.................###..###....",
  "................##########.......#########...................#..#####...",
  ".................########........########.#....................######...",
  ".................#######.........#######..#...................#######...",
  "..................#####...........######......................#######...",
  "..................####.............####.......................######....",
  "..................###..........................................###...#..",
  "...................##...........................................#....#..",
  "...................#....................................................",
  "........................................................................",
  "........................................................................",
  "........................................................................",
  "........................................................................",
  "..............#####################################.....................",
  ".........######################################################.........",
  ".....##############################################################.....",
  "........................................................................",
] as const;

const MAP_COLS = 72;
const MAP_ROWS = WORLD_GRID.length;

type Biome = "ocean" | "ice" | "desert" | "forest" | "cloud";

interface GlobePoint {
  x: number;
  y: number;
  z: number;
  lat: number;
  lon: number;
  landVal: number;
  biome: Biome;
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  z: number;
  biome: Biome;
  shade: number;
  rimAlpha: number;
  landVal: number;
}

function degToRad(d: number) {
  return (d * Math.PI) / 180;
}

function isLandCell(col: number, row: number) {
  const wrapped = ((col % MAP_COLS) + MAP_COLS) % MAP_COLS;
  if (row < 0 || row >= MAP_ROWS) return false;
  return WORLD_GRID[row].charAt(wrapped) === "#";
}

function sampleLand(latRad: number, lonRad: number) {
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

  const landVal =
    (v00 * (1 - tx) + v10 * tx) * (1 - ty) +
    (v01 * (1 - tx) + v11 * tx) * ty;
  return { landVal, latDeg, lonDeg };
}

function isAridRegion(latDeg: number, lonDeg: number) {
  const saharaArabia =
    latDeg > 13 && latDeg < 33 && lonDeg > -14 && lonDeg < 56;
  const centralAsia =
    latDeg > 36 && latDeg < 48 && lonDeg > 55 && lonDeg < 102;
  const outback =
    latDeg > -30 && latDeg < -18 && lonDeg > 118 && lonDeg < 142;
  return saharaArabia || centralAsia || outback;
}

function rotateVec(
  v: { x: number; y: number; z: number },
  yaw: number,
  pitch: number
) {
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

function generateColoredPoints(count: number): GlobePoint[] {
  const pts: GlobePoint[] = [];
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

    let biome: Biome = "ocean";
    if (Math.abs(latDeg) > 68) {
      biome = "ice";
    } else if (landVal > 0.36) {
      biome = isAridRegion(latDeg, lonDeg) ? "desert" : "forest";
    }

    pts.push({ x, y, z, lat, lon, landVal, biome });
  }
  return pts;
}

export function HeroGlobe() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let yaw = -degToRad(108);
    let pitch = degToRad(14);
    let velYaw = 0;
    let velPitch = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let time = 0;
    let lastTime = performance.now();
    let width = 480;
    let height = 480;
    let dpr = 1;
    let rafId = 0;

    const points = generateColoredPoints(3600);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(140, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onDown = (x: number, y: number) => {
      isDragging = true;
      lastX = x;
      lastY = y;
      velYaw = 0;
      velPitch = 0;
    };

    const onMove = (x: number, y: number) => {
      if (!isDragging) return;
      const dx = x - lastX;
      const dy = y - lastY;
      lastX = x;
      lastY = y;
      velYaw = dx * 0.0055;
      velPitch = dy * 0.0045;
      yaw += velYaw;
      pitch = Math.max(-0.85, Math.min(0.85, pitch + velPitch));
    };

    const onUp = () => {
      isDragging = false;
    };

    const handleMouseDown = (e: MouseEvent) => onDown(e.clientX, e.clientY);
    const handleMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (isDragging && e.touches.length === 1) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    canvas.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", onUp);
    window.addEventListener("resize", resize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const radius = Math.min(width, height) * 0.43;
      const cx = width * 0.5;
      const cy = height * 0.5;

      const horizonGlow = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.72,
        cx,
        cy,
        radius * 1.18
      );
      horizonGlow.addColorStop(0, "rgba(16, 185, 129, 0.14)");
      horizonGlow.addColorStop(0.55, "rgba(56, 189, 248, 0.06)");
      horizonGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = horizonGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      const baseGrad = ctx.createRadialGradient(
        cx - radius * 0.32,
        cy - radius * 0.35,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      baseGrad.addColorStop(0, "#F5FBFF");
      baseGrad.addColorStop(0.65, "#DFF2FE");
      baseGrad.addColorStop(1, "#BCE2FA");

      ctx.fillStyle = baseGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      const lx = -0.45;
      const ly = 0.55;
      const lz = 0.7;

      const scaleFactor = radius / 200;
      const projected: ProjectedPoint[] = [];

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const r = rotateVec(pt, yaw, pitch);
        if (r.z < -0.08) continue;

        const shade = Math.max(0.22, r.x * lx + r.y * ly + r.z * lz);
        const rimAlpha = Math.min(1, (r.z + 0.08) * 1.8);

        const u = pt.lon + time * 0.06;
        const cloudWave =
          Math.sin(u * 3.0 + Math.cos(pt.lat * 4.2)) +
          0.55 * Math.cos(u * 5.2 - pt.lat * 3.7);
        const isCloud = cloudWave > 1.24;

        projected.push({
          sx: cx + r.x * radius,
          sy: cy - r.y * radius,
          z: r.z,
          biome: isCloud ? "cloud" : pt.biome,
          shade,
          rimAlpha,
          landVal: pt.landVal,
        });
      }

      projected.sort((a, b) => a.z - b.z);

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        let color: string;
        let dotRadius: number;

        if (p.biome === "cloud") {
          const alpha = (0.72 + p.shade * 0.25) * p.rimAlpha;
          color = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
          dotRadius = 2.0 * scaleFactor;
        } else if (p.biome === "ice") {
          const alpha = (0.75 + p.shade * 0.25) * p.rimAlpha;
          color = `rgba(248, 250, 252, ${alpha.toFixed(2)})`;
          dotRadius = 1.9 * scaleFactor;
        } else if (p.biome === "desert") {
          const alpha = (0.65 + p.shade * 0.35) * p.rimAlpha;
          color =
            p.shade > 0.6
              ? `rgba(255, 183, 64, ${alpha.toFixed(2)})`
              : `rgba(245, 158, 11, ${alpha.toFixed(2)})`;
          dotRadius = (2.1 + p.landVal * 0.5) * scaleFactor;
        } else if (p.biome === "forest") {
          const alpha = (0.7 + p.shade * 0.3) * p.rimAlpha;
          color =
            p.shade > 0.62
              ? `rgba(52, 211, 153, ${alpha.toFixed(2)})`
              : `rgba(16, 185, 129, ${alpha.toFixed(2)})`;
          dotRadius = (2.15 + p.landVal * 0.55) * scaleFactor;
        } else {
          const alpha = (0.38 + p.shade * 0.44) * p.rimAlpha;
          color =
            p.shade > 0.6
              ? `rgba(56, 189, 248, ${alpha.toFixed(2)})`
              : `rgba(14, 165, 233, ${(alpha * 0.75).toFixed(2)})`;
          dotRadius = 1.45 * scaleFactor;
        }

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.95, dotRadius), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(16, 185, 129, 0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 8, Math.PI * 1.12, Math.PI * 1.38);
      ctx.stroke();
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!document.hidden) {
        time += dt;
        if (!isDragging) {
          yaw += velYaw + 0.16 * dt;
          pitch = Math.max(-0.85, Math.min(0.85, pitch + velPitch));
          velYaw *= 0.92;
          velPitch *= 0.92;
        }
        render();
      }
      rafId = requestAnimationFrame(step);
    };

    resize();
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="heroGlobeCanvas"
      aria-label="Bumi 3D interaktif BeHealth"
    />
  );
}
