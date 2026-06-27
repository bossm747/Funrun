import { useEffect, useRef } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

interface RunnerConfig {
  wx: number;           // world x (-4 = far left, 4 = far right)
  wz: number;           // world z depth (1 = nearest, 10 = far away)
  phaseOffset: number;
  skinColor: string;
  shirtColor: string;
  shortsColor: string;
  shoeColor?: string;
}

// ─── Perspective projection ──────────────────────────────────────────────────
// Camera sits at height CAM_H, looking forward along Z axis.
// focalLen controls how "zoomed" the view is.

const CAM_H = 70;   // camera height in pixels — below runner head so heads appear above horizon
const FOCAL = 250;  // focal length in pixels

function project(
  wx: number,  // world x in "pixels" at unit depth
  wy: number,  // world y in pixels (0 = ground, positive = up)
  wz: number,  // world z depth (bigger = further away)
  cw: number,
  horizonY: number
): { sx: number; sy: number; scale: number } {
  const scale = FOCAL / (wz + FOCAL);
  const sx = cw / 2 + wx * scale;
  const sy = horizonY + (CAM_H - wy) * scale;
  return { sx, sy, scale };
}

// ─── Drawing helpers ─────────────────────────────────────────────────────────

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function strokeLine(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  width: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function fillCircle(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, r: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fillRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, y, w, h);
  ctx.restore();
}

// ─── Runner drawing ──────────────────────────────────────────────────────────
// All dimensions are in "world pixels" at depth=0, then scaled by perspective.

function drawRunner(
  ctx: CanvasRenderingContext2D,
  runner: RunnerConfig,
  scrollY: number,
  cw: number,
  horizonY: number,
  groundScrollOffset: number
) {
  const { wx, wz, phaseOffset, skinColor, shirtColor, shortsColor, shoeColor = "#1a1a44" } = runner;
  const phase = scrollY * 0.013 + phaseOffset;
  const swing = Math.PI / 4.2;

  // Ground position — wx is in direct world-pixel units (no extra multiplier)
  const groundProj = project(wx, 0, wz, cw, horizonY);
  const { scale } = groundProj;

  // World y offsets for body parts (positive = up)
  const bobY = Math.abs(Math.sin(phase * 2)) * 5 * scale;
  const gx = groundProj.sx;
  const gy = groundProj.sy - bobY;

  // Body proportions (all scaled by `scale`)
  const S = scale * 0.9;
  const ankleY = gy;
  const kneeY = gy - 38 * S;
  const hipY = gy - 70 * S;
  const waistY = gy - 80 * S;
  const shoulderY = gy - 118 * S;
  const headY = gy - 140 * S;
  const headR = 11 * S;
  const bodyW = 18 * S;
  const limbW = 6 * S;

  // Leg angles (driven by phase)
  const leftHipAngle = Math.sin(phase) * swing;
  const rightHipAngle = Math.sin(phase + Math.PI) * swing;
  const leftKneeAngle = Math.max(0, Math.sin(phase + Math.PI)) * swing * 1.4;
  const rightKneeAngle = Math.max(0, Math.sin(phase)) * swing * 1.4;

  // Arm angles (opposite to legs)
  const leftShouldAngle = Math.sin(phase + Math.PI) * swing * 0.6;
  const rightShouldAngle = Math.sin(phase) * swing * 0.6;
  const leftElbowAngle = Math.max(0, Math.sin(phase + Math.PI)) * swing * 0.5;
  const rightElbowAngle = Math.max(0, Math.sin(phase)) * swing * 0.5;

  const upperLeg = 36 * S;
  const lowerLeg = 34 * S;
  const upperArm = 28 * S;
  const lowerArm = 24 * S;

  // Compute joint positions
  function legJoints(hipAngle: number, kneeAngle: number): {
    hip: [number, number];
    knee: [number, number];
    ankle: [number, number];
  } {
    const hip: [number, number] = [gx, hipY];
    const knee: [number, number] = [
      gx + Math.sin(hipAngle) * upperLeg,
      hipY + Math.cos(hipAngle) * upperLeg,
    ];
    const ankle: [number, number] = [
      knee[0] + Math.sin(hipAngle - kneeAngle) * lowerLeg,
      knee[1] + Math.cos(hipAngle - kneeAngle) * lowerLeg,
    ];
    return { hip, knee, ankle };
  }

  function armJoints(shouldAngle: number, elbowAngle: number): {
    shoulder: [number, number];
    elbow: [number, number];
    wrist: [number, number];
  } {
    const shoulder: [number, number] = [gx, shoulderY];
    const elbow: [number, number] = [
      gx + Math.sin(shouldAngle) * upperArm,
      shoulderY + Math.cos(shouldAngle) * upperArm,
    ];
    const wrist: [number, number] = [
      elbow[0] + Math.sin(shouldAngle - elbowAngle) * lowerArm,
      elbow[1] + Math.cos(shouldAngle - elbowAngle) * lowerArm,
    ];
    return { shoulder, elbow, wrist };
  }

  const leftLeg = legJoints(leftHipAngle, leftKneeAngle);
  const rightLeg = legJoints(rightHipAngle, rightKneeAngle);
  const leftArm = armJoints(leftShouldAngle, leftElbowAngle);
  const rightArm = armJoints(rightShouldAngle, rightElbowAngle);

  // Draw back limbs first (painter's algorithm)
  // Back leg
  strokeLine(ctx, rightLeg.hip[0], rightLeg.hip[1], rightLeg.knee[0], rightLeg.knee[1], limbW, shortsColor, 0.75);
  strokeLine(ctx, rightLeg.knee[0], rightLeg.knee[1], rightLeg.ankle[0], rightLeg.ankle[1], limbW * 0.88, skinColor, 0.75);
  // Back shoe
  fillCircle(ctx, rightLeg.ankle[0], rightLeg.ankle[1], limbW * 0.8, shoeColor, 0.75);

  // Back arm
  strokeLine(ctx, rightArm.shoulder[0], rightArm.shoulder[1], rightArm.elbow[0], rightArm.elbow[1], limbW * 0.85, skinColor, 0.75);
  strokeLine(ctx, rightArm.elbow[0], rightArm.elbow[1], rightArm.wrist[0], rightArm.wrist[1], limbW * 0.72, skinColor, 0.75);

  // Torso
  fillRect(ctx, gx, shoulderY, bodyW, waistY - shoulderY, shirtColor);

  // Shorts
  fillRect(ctx, gx, waistY, bodyW * 1.0, hipY - waistY, shortsColor);

  // Front leg
  strokeLine(ctx, leftLeg.hip[0], leftLeg.hip[1], leftLeg.knee[0], leftLeg.knee[1], limbW * 1.05, shortsColor);
  strokeLine(ctx, leftLeg.knee[0], leftLeg.knee[1], leftLeg.ankle[0], leftLeg.ankle[1], limbW * 0.92, skinColor);
  // Front shoe
  fillCircle(ctx, leftLeg.ankle[0], leftLeg.ankle[1], limbW * 0.9, shoeColor);

  // Front arm
  strokeLine(ctx, leftArm.shoulder[0], leftArm.shoulder[1], leftArm.elbow[0], leftArm.elbow[1], limbW * 0.9, skinColor);
  strokeLine(ctx, leftArm.elbow[0], leftArm.elbow[1], leftArm.wrist[0], leftArm.wrist[1], limbW * 0.75, skinColor);

  // Head
  fillCircle(ctx, gx, headY, headR, skinColor);

  // Hair (darker top)
  fillCircle(ctx, gx, headY - headR * 0.3, headR * 0.7, "#2a1a0a");
}

// ─── Road drawing ────────────────────────────────────────────────────────────

function drawRoad(
  ctx: CanvasRenderingContext2D,
  cw: number, ch: number,
  horizonY: number,
  scrollOffset: number
) {
  const cx = cw / 2;
  const roadHalfW = cw * 0.32;

  // Road surface
  ctx.beginPath();
  ctx.moveTo(cx - 2, horizonY);
  ctx.lineTo(cx + 2, horizonY);
  ctx.lineTo(cx + roadHalfW, ch);
  ctx.lineTo(cx - roadHalfW, ch);
  ctx.closePath();
  ctx.fillStyle = "#10123a";
  ctx.fill();

  // Coral side lines
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 2, horizonY);
    ctx.lineTo(cx + side * roadHalfW, ch);
    ctx.strokeStyle = "#ff5d3b";
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.9;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Center gold dashes (scrolling)
  const dashSpacing = 90; // pixels between dash starts
  const dashLen = 40;
  const dashCount = Math.ceil((ch - horizonY) / dashSpacing) + 2;
  const baseOffset = scrollOffset % dashSpacing;

  for (let i = 0; i < dashCount; i++) {
    // t = 0 at horizon, 1 at bottom
    const t1 = ((i + 0) * dashSpacing + baseOffset) / (ch - horizonY);
    const t2 = ((i + 0) * dashSpacing + baseOffset + dashLen) / (ch - horizonY);
    if (t1 > 1 || t2 < 0) continue;

    const y1 = horizonY + Math.min(1, Math.max(0, t1)) * (ch - horizonY);
    const y2 = horizonY + Math.min(1, Math.max(0, t2)) * (ch - horizonY);

    // Perspective width of dash at this y
    const scale1 = (y1 - horizonY) / (ch - horizonY);
    const scale2 = (y2 - horizonY) / (ch - horizonY);
    const dashW1 = 3 * scale1;
    const dashW2 = 3 * scale2;

    ctx.beginPath();
    ctx.moveTo(cx - dashW1, y1);
    ctx.lineTo(cx + dashW1, y1);
    ctx.lineTo(cx + dashW2, y2);
    ctx.lineTo(cx - dashW2, y2);
    ctx.closePath();
    ctx.fillStyle = "#ffc24b";
    ctx.globalAlpha = 0.75;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Inner lane markers
  for (const side of [-1, 1]) {
    const laneX_bottom = cx + side * roadHalfW * 0.42;
    for (let i = 0; i < dashCount; i++) {
      const t1 = ((i + 0.5) * dashSpacing + baseOffset * 0.7) / (ch - horizonY);
      const t2 = ((i + 0.5) * dashSpacing + baseOffset * 0.7 + dashLen * 0.7) / (ch - horizonY);
      if (t1 > 1 || t2 < 0) continue;
      const y1 = horizonY + Math.min(1, Math.max(0, t1)) * (ch - horizonY);
      const y2 = horizonY + Math.min(1, Math.max(0, t2)) * (ch - horizonY);
      const s1 = (y1 - horizonY) / (ch - horizonY);
      const s2 = (y2 - horizonY) / (ch - horizonY);
      const x1 = cx + (laneX_bottom - cx) * s1;
      const x2 = cx + (laneX_bottom - cx) * s2;
      ctx.beginPath();
      ctx.moveTo(x1 - s1, y1);
      ctx.lineTo(x1 + s1, y1);
      ctx.lineTo(x2 + s2, y2);
      ctx.lineTo(x2 - s2, y2);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.15;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

// ─── Sky & stars ─────────────────────────────────────────────────────────────

function drawSky(
  ctx: CanvasRenderingContext2D,
  cw: number,
  horizonY: number,
  stars: Float32Array
) {
  const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
  grad.addColorStop(0, "#04051a");
  grad.addColorStop(0.6, "#0a0c20");
  grad.addColorStop(1, "#12153a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cw, horizonY);

  // Stars
  ctx.fillStyle = "#eef0ff";
  for (let i = 0; i < stars.length; i += 3) {
    const sx = stars[i] * cw;
    const sy = stars[i + 1] * horizonY;
    const sr = stars[i + 2];
    ctx.globalAlpha = 0.5 + sr * 0.5;
    ctx.beginPath();
    ctx.arc(sx, sy, sr * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Building definitions — stable, never randomised inside the render loop
const BUILDINGS = [
  // Left cluster
  { x: 0.02, w: 0.08, h: 55,  color: "#131537" },
  { x: 0.08, w: 0.05, h: 40,  color: "#0e1130" },
  { x: 0.12, w: 0.10, h: 80,  color: "#141840" },
  { x: 0.20, w: 0.06, h: 65,  color: "#10132c" },
  { x: 0.25, w: 0.09, h: 100, color: "#111440" },
  { x: 0.32, w: 0.07, h: 70,  color: "#0d1028" },
  // Right cluster
  { x: 0.60, w: 0.07, h: 72,  color: "#0d1028" },
  { x: 0.66, w: 0.09, h: 105, color: "#111440" },
  { x: 0.73, w: 0.06, h: 68,  color: "#10132c" },
  { x: 0.78, w: 0.10, h: 83,  color: "#141840" },
  { x: 0.86, w: 0.05, h: 42,  color: "#0e1130" },
  { x: 0.90, w: 0.08, h: 58,  color: "#131537" },
];

// Pre-generate window positions once — avoids flickering from per-frame Math.random()
interface WindowDot { fx: number; fy: number; alpha: number; }
function generateWindows(seed = 42): WindowDot[] {
  const windows: WindowDot[] = [];
  let r = seed;
  const rng = () => { r = (r * 1664525 + 1013904223) & 0xffffffff; return (r >>> 0) / 0xffffffff; };

  for (const b of BUILDINGS) {
    if (b.h < 60) continue;
    const rows = Math.floor(b.h / 14);
    const cols = Math.max(1, Math.floor((b.w * 1000) / 14));
    for (let row = 0; row < rows - 1; row++) {
      for (let col = 0; col < cols; col++) {
        if (rng() > 0.38) continue;
        // Store as fractions of building width/height — scaled per frame
        windows.push({
          fx: b.x + (col * 14 + 7) / 1000,
          fy: b.h - (row * 14 + 8),    // px from building top
          alpha: 0.3 + rng() * 0.35,
        });
      }
    }
  }
  return windows;
}

function drawCityscape(
  ctx: CanvasRenderingContext2D,
  cw: number,
  horizonY: number,
  windows: WindowDot[]
) {
  // Buildings anchored to horizon — bottom edge always at horizonY
  for (const b of BUILDINGS) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x * cw, horizonY - b.h, b.w * cw, b.h);
  }

  // Pre-generated windows — stable across frames, no flicker
  ctx.fillStyle = "#ffc24b";
  for (const w of windows) {
    const wx = w.fx * cw;
    // Find which building this window belongs to and compute its screen y
    const b = BUILDINGS.find(b => wx >= b.x * cw && wx < (b.x + b.w) * cw);
    if (!b) continue;
    const wy = horizonY - w.fy;
    ctx.globalAlpha = w.alpha;
    ctx.fillRect(wx, wy, 3, 4);
  }
  ctx.globalAlpha = 1;
}

// ─── Ground plane tint ───────────────────────────────────────────────────────

function drawGroundGlow(
  ctx: CanvasRenderingContext2D,
  cw: number, ch: number,
  horizonY: number
) {
  const grad = ctx.createLinearGradient(0, horizonY, 0, ch);
  grad.addColorStop(0, "rgba(10,12,32,0.0)");
  grad.addColorStop(1, "rgba(10,12,32,0.85)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, horizonY, cw, ch - horizonY);
}

// ─── Main component ──────────────────────────────────────────────────────────

const RUNNERS: RunnerConfig[] = [
  // wx in world-pixel units — max ~±95px to stay within road perspective
  { wx:   0, wz:  50, phaseOffset: 0,   skinColor: "#c68642", shirtColor: "#ff5d3b", shortsColor: "#15173a" },
  { wx: -55, wz: 100, phaseOffset: 1.3, skinColor: "#e8b89a", shirtColor: "#ffc24b", shortsColor: "#1a1c3a" },
  { wx:  52, wz: 160, phaseOffset: 2.6, skinColor: "#8d5524", shirtColor: "#2a3080", shortsColor: "#ff5d3b" },
  { wx: -22, wz: 270, phaseOffset: 0.7, skinColor: "#d4a574", shirtColor: "#eef0ff", shortsColor: "#15173a" },
];

export function RunningScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pre-generate stars (stable positions across frames)
    const STAR_COUNT = 220;
    const stars = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      stars[i * 3] = Math.random();
      stars[i * 3 + 1] = Math.random();
      stars[i * 3 + 2] = Math.random() * 0.8 + 0.2;
    }

    // Pre-generate window positions — never re-randomised inside render loop
    const cityWindows = generateWindows(42);

    let scrollY = 0;
    const onScroll = () => { scrollY = window.scrollY; };
    window.addEventListener("scroll", onScroll, { passive: true });

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId: number;

    const render = () => {
      rafId = requestAnimationFrame(render);
      const cw = canvas.width;
      const ch = canvas.height;
      if (cw === 0 || ch === 0) return;

      const horizonY = ch * 0.60;

      // Road scroll offset — loops every dashSpacing pixels
      const groundScrollOffset = (scrollY * 1.1) % 90;

      // Clear
      ctx.clearRect(0, 0, cw, ch);

      // Draw layers back to front
      drawSky(ctx, cw, horizonY, stars);
      drawCityscape(ctx, cw, horizonY, cityWindows);
      drawRoad(ctx, cw, ch, horizonY, groundScrollOffset);
      drawGroundGlow(ctx, cw, ch, horizonY);

      // Sort runners back-to-front (painter's algorithm)
      const sorted = [...RUNNERS].sort((a, b) => b.wz - a.wz);
      for (const runner of sorted) {
        drawRunner(ctx, runner, scrollY, cw, horizonY, groundScrollOffset);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}
