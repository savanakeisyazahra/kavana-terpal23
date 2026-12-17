export const CANVAS_W = 1600;
export const CANVAS_H = 900;
export const SCENE_DURATION_MS = 5000;
export const SCENE_COUNT = 6;
export const TOTAL_DURATION_MS = SCENE_DURATION_MS * SCENE_COUNT; // Exact 30,000 ms (30s)

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutSine(t: number): number {
  const c = clamp01(t);
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.arc(42, -10, 48, 0, Math.PI * 2);
  ctx.arc(92, 0, 36, 0, Math.PI * 2);
  ctx.arc(46, 14, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWaveRibbon(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  baseY: number,
  amp: number,
  freq: number,
  speed: number,
  color: string
) {
  ctx.beginPath();
  ctx.moveTo(0, CANVAS_H);
  for (let x = 0; x <= CANVAS_W; x += 24) {
    const y =
      baseY +
      Math.sin(x * freq + timeSec * speed) * amp +
      Math.cos(x * freq * 0.55 - timeSec * 1.1) * (amp * 0.4);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawBubbles(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  count: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  alpha = 0.65
) {
  const spanX = Math.max(10, maxX - minX);
  const spanY = Math.max(10, maxY - minY);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = i * 1.618;
    const cycle = (timeSec * (0.22 + (i % 5) * 0.04) + seed * 0.37) % 1;
    const x = minX + ((i * 97) % spanX) + Math.sin(timeSec * 2.4 + seed) * 14;
    const y = maxY - cycle * spanY;
    const r = 4 + (i % 4) * 3.4;
    const fade = Math.sin(cycle * Math.PI) * alpha;

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(224, 242, 254, ${fade})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${fade})`;
    ctx.fill();
  }
  ctx.restore();
}

function drawArticulatedFish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  bodyColor: string,
  bellyColor: string,
  finColor: string,
  timeSec: number,
  phase: number
) {
  const wag = Math.sin(timeSec * 9.5 + phase) * 8;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Tail fin
  ctx.fillStyle = finColor;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.quadraticCurveTo(-44, -14 + wag * 0.5, -52, -16 + wag);
  ctx.quadraticCurveTo(-40, 0, -52, 16 + wag);
  ctx.quadraticCurveTo(-44, 14 + wag * 0.5, -28, 0);
  ctx.fill();

  // Dorsal & pectoral fins
  ctx.beginPath();
  ctx.moveTo(-10, -12);
  ctx.quadraticCurveTo(4, -26, 14, -11);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(4, 9);
  ctx.quadraticCurveTo(-6, 22 + wag * 0.2, -14, 10);
  ctx.closePath();
  ctx.fill();

  // Body
  const bodyGrad = ctx.createLinearGradient(0, -14, 0, 14);
  bodyGrad.addColorStop(0, bodyColor);
  bodyGrad.addColorStop(0.65, bodyColor);
  bodyGrad.addColorStop(1, bellyColor);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(19, -3, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#041D3D';
  ctx.beginPath();
  ctx.arc(20, -3, 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTransitionWipe(
  ctx: CanvasRenderingContext2D,
  localP: number,
  timeSec: number
) {
  if (localP >= 0.14) return;
  const p = 1 - easeInOutSine(localP / 0.14);
  const waveX = CANVAS_W * p;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(waveX, 0);
  for (let y = 0; y <= CANVAS_H; y += 30) {
    const x = waveX + Math.sin(y * 0.012 + timeSec * 5) * 44 * p;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, 0, waveX + 40, CANVAS_H);
  grad.addColorStop(0, 'rgba(4, 29, 61, 0.96)');
  grad.addColorStop(0.85, 'rgba(2, 132, 199, 0.92)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0.85)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

/**
 * Adegan 1 (00:00 – 00:05): Fajar di Workshop Polokarto, Sukoharjo
 */
function renderSceneDawnWorkshop(ctx: CanvasRenderingContext2D, localP: number, timeSec: number) {
  const camZoom = lerp(1.0, 1.12, easeInOutSine(localP));

  ctx.save();
  ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2 + lerp(16, -8, localP));

  // Sunrise -> morning sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#0B3A75');
  sky.addColorStop(0.45, '#38BDF8');
  sky.addColorStop(0.85, '#BAE6FD');
  sky.addColorStop(1, '#FEF3C7');
  ctx.fillStyle = sky;
  ctx.fillRect(-100, -100, CANVAS_W + 200, CANVAS_H + 200);

  // Rising sun & warm halo
  const sunY = lerp(520, 290, easeOutCubic(localP));
  const sunHalo = ctx.createRadialGradient(340, sunY, 20, 340, sunY, 290);
  sunHalo.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  sunHalo.addColorStop(0.35, 'rgba(253, 224, 71, 0.42)');
  sunHalo.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(340, sunY, 290, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.arc(340, sunY, 64, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds
  drawCloud(ctx, lerp(120, 240, localP), 160, 1.15, 0.72);
  drawCloud(ctx, lerp(1080, 960, localP), 140, 1.35, 0.8);
  drawCloud(ctx, lerp(620, 710, localP), 210, 0.9, 0.55);

  // Distant Mount Lawu / Sukoharjo hills
  ctx.fillStyle = '#0F4C81';
  ctx.beginPath();
  ctx.moveTo(-100, 620);
  ctx.quadraticCurveTo(220, 380, 520, 540);
  ctx.quadraticCurveTo(860, 360, 1220, 520);
  ctx.quadraticCurveTo(1480, 420, 1750, 580);
  ctx.lineTo(1750, 950);
  ctx.lineTo(-100, 950);
  ctx.closePath();
  ctx.fill();

  // Midground emerald green hills
  ctx.fillStyle = '#15803D';
  ctx.beginPath();
  ctx.moveTo(-100, 660);
  ctx.quadraticCurveTo(380, 560, 820, 630);
  ctx.quadraticCurveTo(1260, 550, 1750, 660);
  ctx.lineTo(1750, 950);
  ctx.lineTo(-100, 950);
  ctx.closePath();
  ctx.fill();

  // Foreground yard
  const yardGrad = ctx.createLinearGradient(0, 650, 0, 950);
  yardGrad.addColorStop(0, '#16A34A');
  yardGrad.addColorStop(1, '#14532D');
  ctx.fillStyle = yardGrad;
  ctx.fillRect(-100, 650, CANVAS_W + 200, 320);

  // Kavana Workshop Building (center-right)
  const bx = 660;
  const by = 410;
  const bw = 560;
  const bh = 270;

  // Building shadow
  ctx.fillStyle = 'rgba(4, 29, 61, 0.25)';
  ctx.beginPath();
  ctx.ellipse(bx + bw / 2 + 20, by + bh + 18, bw * 0.55, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main workshop walls
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(bx, by, bw, bh);

  // Ocean blue roof fascia
  ctx.fillStyle = '#062A56';
  ctx.beginPath();
  ctx.moveTo(bx - 36, by + 12);
  ctx.lineTo(bx + bw / 2, by - 95);
  ctx.lineTo(bx + bw + 36, by + 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0284C7';
  ctx.fillRect(bx - 18, by - 4, bw + 36, 26);

  // Open workshop bay interior
  const doorX = bx + 90;
  const doorY = by + 68;
  const doorW = 380;
  const doorH = bh - 68;

  ctx.fillStyle = '#0F294A';
  ctx.fillRect(doorX, doorY, doorW, doorH);

  // Warm interior glow & visible tarpaulin rolls inside
  const glow = ctx.createLinearGradient(doorX, doorY, doorX, doorY + doorH);
  glow.addColorStop(0, '#38BDF8');
  glow.addColorStop(1, '#094382');
  ctx.fillStyle = glow;
  ctx.fillRect(doorX + 12, doorY + 12, doorW - 24, doorH - 12);

  // Stacked rolls visible inside workshop
  const rollColors = ['#0284C7', '#16A34A', '#EA580C', '#062A56'];
  for (let r = 0; r < 4; r++) {
    ctx.fillStyle = rollColors[r];
    ctx.beginPath();
    ctx.roundRect(doorX + 34, doorY + doorH - 36 - r * 30, 145, 24, 12);
    ctx.fill();
  }

  // Rolling shutter door smoothly rising open
  const shutterCloseRatio = clamp01(1 - easeOutCubic((localP - 0.1) / 0.55));
  if (shutterCloseRatio > 0.02) {
    const curH = doorH * shutterCloseRatio;
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(doorX, doorY, doorW, curH);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    for (let sy = doorY + 18; sy < doorY + curH; sy += 18) {
      ctx.beginPath();
      ctx.moveTo(doorX, sy);
      ctx.lineTo(doorX + doorW, sy);
      ctx.stroke();
    }
  }

  // Outdoor Showcase Round Pond on the left foreground catching morning ripples
  const px = 420;
  const py = 720;
  const prx = 185;
  const pry = 64;

  // Pond wall
  ctx.fillStyle = '#094382';
  ctx.beginPath();
  ctx.ellipse(px, py, prx, pry, 0, 0, Math.PI);
  ctx.lineTo(px - prx, py - 95);
  ctx.ellipse(px, py - 95, prx, pry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fill();

  // Wiremesh highlight bars
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.lineWidth = 2;
  for (let m = 1; m < 10; m++) {
    const ang = (m / 10) * Math.PI;
    const mx = px + Math.cos(ang) * prx;
    const my = py + Math.sin(ang) * pry;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx, my - 95);
    ctx.stroke();
  }

  // Water surface inside pond
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.ellipse(px, py - 95, prx - 6, pry - 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const rip = (timeSec * 0.7) % 1;
  ctx.strokeStyle = `rgba(255, 255, 255, ${1 - rip})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(px, py - 95, prx * 0.75 * rip, pry * 0.75 * rip, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // Foreground gentle water shimmer wave at bottom
  drawWaveRibbon(ctx, timeSec, CANVAS_H - 54, 14, 0.005, 1.5, 'rgba(14, 165, 233, 0.25)');
  drawWaveRibbon(ctx, timeSec, CANVAS_H - 28, 10, 0.007, -1.9, 'rgba(56, 189, 248, 0.35)');
}

/**
 * Adegan 2 (00:05 – 00:10): Gulungan Material A5–Orchid & Pemotongan Presisi
 */
function renderSceneMaterials(ctx: CanvasRenderingContext2D, localP: number, timeSec: number) {
  // Bright workshop studio interior
  const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  bg.addColorStop(0, '#E0F2FE');
  bg.addColorStop(0.6, '#F0F9FF');
  bg.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Perspective floor
  ctx.fillStyle = '#DCEEFF';
  ctx.fillRect(0, 610, CANVAS_W, 290);

  // Motorized Tarp Rack on Left with 4 rotating rolls
  const rackX = 140;
  ctx.fillStyle = '#1E3A5F';
  ctx.fillRect(rackX, 150, 24, 520);
  ctx.fillRect(rackX + 320, 150, 24, 520);

  const rolls = [
    { y: 210, c1: '#EA580C', c2: '#0284C7' }, // A12 Oren-Biru
    { y: 340, c1: '#15803D', c2: '#22C55E' }, // A20 Hijau
    { y: 470, c1: '#0369A1', c2: '#38BDF8' }, // Semikaret Biru
    { y: 600, c1: '#062A56', c2: '#0284C7' }, // Orchid Deep Blue
  ];

  const unrollDist = easeOutCubic(clamp01(localP / 0.65)) * 780;

  // Cutting Worktable
  ctx.fillStyle = '#0F294A';
  ctx.beginPath();
  ctx.roundRect(440, 565, 1020, 42, 10);
  ctx.fill();
  ctx.fillStyle = '#1E3A5F';
  ctx.fillRect(500, 607, 36, 175);
  ctx.fillRect(1360, 607, 36, 175);

  // Unrolled lively tarp sheet gliding onto cutting table
  const sheetW = 140 + unrollDist;
  const activeSheetGrad = ctx.createLinearGradient(440, 470, 440 + sheetW, 565);
  activeSheetGrad.addColorStop(0, '#062A56');
  activeSheetGrad.addColorStop(0.5, '#0284C7');
  activeSheetGrad.addColorStop(1, '#0EA5E9');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(450, 495);
  ctx.lineTo(450 + sheetW, 495);
  ctx.lineTo(450 + sheetW + 38, 565);
  ctx.lineTo(430, 565);
  ctx.closePath();
  ctx.fillStyle = activeSheetGrad;
  ctx.fill();

  // Animated laser cutter beam tracing across the unrolled sheet
  if (localP > 0.32) {
    const cutP = easeInOutSine((localP - 0.32) / 0.45);
    const beamX = lerp(520, 1280, cutP);
    const gantryY = 390;

    // Overhead precision gantry arm
    ctx.fillStyle = '#094382';
    ctx.fillRect(beamX - 18, gantryY, 36, 95);

    // Glowing cyan cutting laser line
    const laserGrad = ctx.createLinearGradient(beamX, gantryY + 95, beamX, 555);
    laserGrad.addColorStop(0, '#38BDF8');
    laserGrad.addColorStop(1, '#FEF08A');
    ctx.strokeStyle = laserGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(beamX, gantryY + 95);
    ctx.lineTo(beamX, 555);
    ctx.stroke();

    // Spark dot at cut intersection
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(beamX, 535, 9 + Math.sin(timeSec * 25) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Draw the 4 rotating rolls on the rack
  rolls.forEach((roll, idx) => {
    const rot = timeSec * (2.5 + idx * 0.3);
    const grad = ctx.createLinearGradient(rackX - 10, roll.y - 42, rackX + 350, roll.y + 42);
    grad.addColorStop(0, roll.c1);
    grad.addColorStop(0.5, roll.c2);
    grad.addColorStop(1, roll.c1);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(rackX + 12, roll.y - 40, 320, 80, 40);
    ctx.fill();

    // Roll end spiral core spinning
    ctx.save();
    ctx.translate(rackX + 322, roll.y);
    ctx.rotate(rot);
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = roll.c1;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.fillStyle = '#0F294A';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Floating 3D isometric lamination cross-section layers (top right)
  const layerColors = ['#38BDF8', '#0284C7', '#EA580C', '#15803D'];
  layerColors.forEach((col, i) => {
    const enter = easeOutBack(clamp01((localP - i * 0.08) / 0.35));
    const floatY = Math.sin(timeSec * 2.2 + i) * 7;
    const lx = 1140 + i * 28;
    const ly = 140 + i * 44 + floatY + (1 - enter) * -60;

    ctx.save();
    ctx.globalAlpha = 0.94 * clamp01(enter);
    ctx.translate(lx, ly);
    ctx.transform(1, -0.15, 0.38, 0.82, 0, 0);
    ctx.fillStyle = 'rgba(4, 29, 61, 0.16)';
    ctx.beginPath();
    ctx.roundRect(10, 14, 260, 110, 14);
    ctx.fill();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(0, 0, 260, 110, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  });

  drawTransitionWipe(ctx, localP, timeSec);
}

/**
 * Adegan 3 (00:10 – 00:15): Mesin Press Pemanas Ganda & Tetesan Kedap Air
 */
function renderSceneHeatPress(ctx: CanvasRenderingContext2D, localP: number, timeSec: number) {
  // Deep clean industrial studio backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, '#052347');
  bg.addColorStop(0.65, '#094382');
  bg.addColorStop(1, '#0284C7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle ambient workbench grid
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.09)';
  ctx.lineWidth = 1.5;
  for (let gx = 0; gx < CANVAS_W; gx += 80) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, CANVAS_H);
    ctx.stroke();
  }

  // Steel Press Anvil Table
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(140, 560, 1320, 120);
  ctx.fillStyle = '#334155';
  ctx.fillRect(140, 548, 1320, 18);

  // Two overlapping tarp sheets feeding from left & right into seam center
  const seamY = 526;
  const sheetLeft = ctx.createLinearGradient(80, seamY, 840, seamY);
  sheetLeft.addColorStop(0, '#0284C7');
  sheetLeft.addColorStop(1, '#38BDF8');
  ctx.fillStyle = sheetLeft;
  ctx.beginPath();
  ctx.roundRect(80, seamY - 12, 770, 26, 6);
  ctx.fill();

  const sheetRight = ctx.createLinearGradient(750, seamY, 1520, seamY);
  sheetRight.addColorStop(0, '#EA580C');
  sheetRight.addColorStop(1, '#F97316');
  ctx.fillStyle = sheetRight;
  ctx.beginPath();
  ctx.roundRect(750, seamY, 770, 26, 6);
  ctx.fill();

  // Hydraulic Press Head moving down -> bonding -> lifting
  let pressDrop = 0;
  let heating = 0;
  if (localP < 0.25) {
    pressDrop = easeOutCubic(localP / 0.25);
  } else if (localP < 0.58) {
    pressDrop = 1;
    heating = Math.sin(((localP - 0.25) / 0.33) * Math.PI);
  } else {
    pressDrop = 1 - easeInOutSine((localP - 0.58) / 0.2);
  }

  const headY = lerp(220, 424, pressDrop);

  // Hydraulic piston rods
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(620, 0, 48, headY);
  ctx.fillRect(932, 0, 48, headY);

  // Main upper press carriage
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(450, headY, 700, 96, 16);
  ctx.fill();
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(475, headY + 24, 650, 22);

  // Glowing Thermal Seal Line
  if (heating > 0.05 || localP >= 0.45) {
    const beamIntensity = heating > 0.05 ? heating : Math.max(0.25, 1 - (localP - 0.58) * 1.4);
    const glow = ctx.createRadialGradient(800, seamY, 10, 800, seamY, 260);
    glow.addColorStop(0, `rgba(253, 224, 71, ${0.95 * beamIntensity})`);
    glow.addColorStop(0.45, `rgba(56, 189, 248, ${0.65 * beamIntensity})`);
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(800, seamY, 260, 0, Math.PI * 2);
    ctx.fill();
  }

  // Waterproof test: bouncing crystal water droplets on top of the sealed seam (0.58 -> 1.0)
  if (localP > 0.52) {
    const dropPhase = (localP - 0.52) / 0.48;
    for (let d = 0; d < 9; d++) {
      const dx = 340 + d * 115;
      const tDrop = (dropPhase * 2.2 + d * 0.14) % 1;
      const bounceY = seamY - 18 - Math.abs(Math.sin(tDrop * Math.PI * 2)) * 95 * (1 - tDrop * 0.45);
      const r = 11 + (d % 3) * 3;

      const dGrad = ctx.createRadialGradient(dx - r * 0.3, bounceY - r * 0.3, 1, dx, bounceY, r);
      dGrad.addColorStop(0, '#FFFFFF');
      dGrad.addColorStop(0.55, '#7DD3FC');
      dGrad.addColorStop(1, '#0284C7');
      ctx.fillStyle = dGrad;
      ctx.beginPath();
      ctx.arc(dx, bounceY, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Brass eyelets (mata ayam) popping sequentially along the lower sheet
  for (let e = 0; e < 7; e++) {
    const ep = easeOutBack(clamp01((localP - 0.2 - e * 0.08) / 0.18));
    if (ep > 0) {
      const ex = 260 + e * 180;
      const ey = 612;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(ep, ep);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTransitionWipe(ctx, localP, timeSec);
}

/**
 * Adegan 4 (00:15 – 00:20): Perakitan Kolam Bulat Fullset Wiremesh + Kotak Oren-Biru
 */
function renderSceneAssembly(ctx: CanvasRenderingContext2D, localP: number, timeSec: number) {
  // Sunny outdoor farm yard
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#0284C7');
  sky.addColorStop(0.55, '#7DD3FC');
  sky.addColorStop(1, '#E0F2FE');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, 560);

  drawCloud(ctx, lerp(180, 290, localP), 140, 1.1, 0.85);
  drawCloud(ctx, lerp(1240, 1140, localP), 120, 1.3, 0.85);

  const grass = ctx.createLinearGradient(0, 520, 0, CANVAS_H);
  grass.addColorStop(0, '#4ADE80');
  grass.addColorStop(0.25, '#22C55E');
  grass.addColorStop(1, '#15803D');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 520, CANVAS_W, CANVAS_H - 520);

  // LEFT HERO: Round Fullset Wiremesh + Talang + Orchid Tarp building sequentially
  const cx = 560;
  const cy = 670;
  const rx = 290;
  const ry = 95;
  const wallH = 225;

  const baseP = easeOutCubic(localP / 0.24);
  const meshP = easeOutCubic((localP - 0.14) / 0.28);
  const talangP = easeOutCubic((localP - 0.34) / 0.25);
  const tarpP = easeOutCubic((localP - 0.5) / 0.28);
  const waterP = easeOutCubic((localP - 0.7) / 0.28);

  // Ground shadow
  ctx.fillStyle = 'rgba(20, 83, 45, 0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16, rx * 1.06 * baseP, ry * 1.06 * baseP, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base sand ring + Central Drain PVC
  if (baseP > 0) {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * baseP, ry * baseP, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 24 * baseP, 9 * baseP, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Galvanized wiremesh frame rising
  if (meshP > 0) {
    const mh = wallH * meshP;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3;
    for (let c = 0; c <= 16; c++) {
      const ang = (c / 16) * Math.PI;
      const x = cx + Math.cos(ang) * (rx + 4);
      const yB = cy + Math.sin(ang) * (ry + 2);
      ctx.beginPath();
      ctx.moveTo(x, yB);
      ctx.lineTo(x, yB - mh);
      ctx.stroke();
    }
    for (let r = 1; r <= 4; r++) {
      const yOff = (mh * r) / 4.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy - yOff, rx + 4, ry + 2, 0, 0, Math.PI);
      ctx.stroke();
    }
  }

  // Ribbed dark karpet talang wall inside wiremesh
  if (talangP > 0) {
    const th = (wallH - 6) * talangP;
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 3, ry - 2, 0, 0, Math.PI);
    ctx.lineTo(cx - (rx - 3), cy - th);
    ctx.ellipse(cx, cy - th, rx - 3, ry - 2, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();
  }

  // Bright Orchid blue tarpaulin liner dropping over rim
  if (tarpP > 0) {
    const dropOffset = (1 - tarpP) * -140;
    const topY = cy - wallH + dropOffset;
    const tGrad = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    tGrad.addColorStop(0, '#062A56');
    tGrad.addColorStop(0.45, '#0284C7');
    tGrad.addColorStop(1, '#0369A1');

    ctx.save();
    ctx.globalAlpha = tarpP;
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + dropOffset, rx - 8, ry - 4, 0, 0, Math.PI);
    ctx.lineTo(cx - (rx - 8), topY);
    ctx.ellipse(cx, topY, rx - 8, ry - 4, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();

    // Inner rim
    ctx.fillStyle = '#094382';
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx - 8, ry - 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Crystal water filling inside round pond
  if (waterP > 0) {
    const wy = cy - wallH * 0.92 * waterP;
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(cx, wy, rx - 16, ry - 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const rip = (timeSec * 0.8) % 1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - rip) * 0.7})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, wy, (rx - 20) * rip, (ry - 10) * rip, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // RIGHT HERO: Kolam Kotak Oren-Biru A12 assembling cleanly in 2.5D perspective
  const kx = 1000;
  const ky = 685;
  const boxScale = easeOutBack(clamp01((localP - 0.28) / 0.35));
  if (boxScale > 0) {
    ctx.save();
    ctx.translate(kx + 210, ky);
    ctx.scale(boxScale, boxScale);
    ctx.translate(-(kx + 210), -ky);

    // Outer Blue Walls (Isometric Box)
    ctx.fillStyle = '#0369A1';
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(kx + 320, ky + 32);
    ctx.lineTo(kx + 320, ky - 110);
    ctx.lineTo(kx, ky - 142);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#075985';
    ctx.beginPath();
    ctx.moveTo(kx + 320, ky + 32);
    ctx.lineTo(kx + 460, ky - 30);
    ctx.lineTo(kx + 460, ky - 168);
    ctx.lineTo(kx + 320, ky - 110);
    ctx.closePath();
    ctx.fill();

    // Inner Vibrant Reddish-Orange A12 Liner!
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.moveTo(kx + 14, ky - 134);
    ctx.lineTo(kx + 150, ky - 190);
    ctx.lineTo(kx + 446, ky - 162);
    ctx.lineTo(kx + 318, ky - 104);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#C2410C';
    ctx.beginPath();
    ctx.moveTo(kx + 150, ky - 190);
    ctx.lineTo(kx + 446, ky - 162);
    ctx.lineTo(kx + 446, ky - 115);
    ctx.lineTo(kx + 150, ky - 140);
    ctx.closePath();
    ctx.fill();

    // Corner PVC frame posts
    ctx.fillStyle = '#F8FAFC';
    [
      [kx - 6, ky - 148, 152],
      [kx + 314, ky - 114, 150],
      [kx + 454, ky - 172, 148],
    ].forEach(([px, py, ph]) => {
      ctx.fillRect(px, py, 12, ph);
    });

    ctx.restore();
  }

  drawTransitionWipe(ctx, localP, timeSec);
}

/**
 * Adegan 5 (00:20 – 00:25): Pengisian Air & Ekosistem Bawah Air Bioflok
 */
function renderSceneUnderwater(ctx: CanvasRenderingContext2D, localP: number, timeSec: number) {
  // Camera smoothly dives from surface splash (0 -> 0.35) into luminous turquoise underwater!
  const diveP = easeInOutSine(clamp01(localP / 0.38));

  // Underwater deep-to-bright aqua gradient
  const uwGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  uwGrad.addColorStop(0, '#38BDF8');
  uwGrad.addColorStop(0.35, '#0284C7');
  uwGrad.addColorStop(0.8, '#094382');
  uwGrad.addColorStop(1, '#041D3D');
  ctx.fillStyle = uwGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Sunlit caustic beams streaming downward from shimmering pond surface
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 6; i++) {
    const sway = Math.sin(timeSec * 1.1 + i * 1.4) * 55;
    const x0 = 120 + i * 260 + sway;
    const rayGrad = ctx.createLinearGradient(x0, 0, x0 + 180, CANVAS_H);
    rayGrad.addColorStop(0, 'rgba(224, 242, 254, 0.32)');
    rayGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.12)');
    rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 120, 0);
    ctx.lineTo(x0 + 300, CANVAS_H);
    ctx.lineTo(x0 + 130, CANVAS_H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Pond floor liner curve + central aerator disc releasing oxygen bubbles
  ctx.fillStyle = '#062A56';
  ctx.beginPath();
  ctx.moveTo(0, CANVAS_H - 95);
  ctx.quadraticCurveTo(CANVAS_W / 2, CANVAS_H - 130, CANVAS_W, CANVAS_H - 95);
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  ctx.fill();

  // Aerator disc at center floor
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(CANVAS_W / 2, CANVAS_H - 102, 54, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Central rising oxygen bubble column
  drawBubbles(ctx, timeSec * 1.4, 26, CANVAS_W / 2 - 90, CANVAS_W / 2 + 90, 90, CANVAS_H - 110, 0.82);
  // Ambient oxygen bubbles across pond
  drawBubbles(ctx, timeSec, 18, 120, CANVAS_W - 120, 120, CANVAS_H - 140, 0.45);

  // Articulated Fish Swimming Gracefully!
  const fishConfigs = [
    { cx: 480, cy: 360, rx: 320, ry: 80, speed: 0.72, scale: 1.55, c1: '#EA580C', c2: '#FED7AA', fin: '#FB923C', phase: 0 },
    { cx: 880, cy: 480, rx: 410, ry: 95, speed: -0.62, scale: 1.4, c1: '#94A3B8', c2: '#F1F5F9', fin: '#CBD5E1', phase: 1.4 },
    { cx: 740, cy: 290, rx: 360, ry: 70, speed: 0.84, scale: 1.25, c1: '#F97316', c2: '#FEF3C7', fin: '#FDBA74', phase: 2.3 },
    { cx: 1020, cy: 620, rx: 330, ry: 55, speed: -0.78, scale: 1.35, c1: '#334155', c2: '#94A3B8', fin: '#475569', phase: 3.1 },
    { cx: 520, cy: 580, rx: 280, ry: 65, speed: 0.68, scale: 1.15, c1: '#E2E8F0', c2: '#FFFFFF', fin: '#38BDF8', phase: 4.2 },
    { cx: 800, cy: 410, rx: 460, ry: 110, speed: 0.54, scale: 1.5, c1: '#DC2626', c2: '#FECACA', fin: '#F87171', phase: 5.1 },
  ];

  for (const f of fishConfigs) {
    const t = timeSec * f.speed + f.phase;
    const fx = f.cx + Math.cos(t) * f.rx;
    const fy = f.cy + Math.sin(t * 1.2) * f.ry;
    const dx = -Math.sin(t) * f.rx * f.speed;
    const dy = Math.cos(t * 1.2) * 1.2 * f.ry * f.speed;
    const ang = Math.atan2(dy, dx);
    drawArticulatedFish(ctx, fx, fy, ang, f.scale, f.c1, f.c2, f.fin, timeSec, f.phase);
  }

  // Opening above-water inlet pipe pouring stream that smoothly slides upward out of view as camera dives!
  if (diveP < 0.98) {
    const surfaceY = lerp(240, -140, diveP);
    ctx.save();
    // Sky above surface
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(0, 0, CANVAS_W, Math.max(0, surfaceY));

    // PVC pipe pouring water
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, surfaceY - 120, 320, 36);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(290, surfaceY - 120, 40, 62);

    // Curved gushing water stream
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(310, surfaceY - 60);
    ctx.quadraticCurveTo(360, surfaceY - 10, 390, surfaceY + 40);
    ctx.stroke();

    // Wavy waterline dividing air & water
    drawWaveRibbon(ctx, timeSec * 1.6, surfaceY, 16, 0.008, 2.8, 'rgba(56, 189, 248, 0.65)');
    ctx.restore();
  }

  drawTransitionWipe(ctx, localP, timeSec);
}

/**
 * Adegan 6 (00:25 – 00:30): Pengiriman COD Solo Raya & Panen Ikan Berlimpah
 */
function renderSceneDeliveryHarvest(ctx: CanvasRenderingContext2D, localP: number, timeSec: number) {
  // Golden warm afternoon sky
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#0369A1');
  sky.addColorStop(0.55, '#38BDF8');
  sky.addColorStop(1, '#FEF3C7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, 560);

  // Warm afternoon sun
  const sunG = ctx.createRadialGradient(1320, 170, 15, 1320, 170, 220);
  sunG.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  sunG.addColorStop(0.5, 'rgba(253, 224, 71, 0.35)');
  sunG.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(1320, 170, 220, 0, Math.PI * 2);
  ctx.fill();

  drawCloud(ctx, lerp(360, 440, localP), 130, 1.2, 0.82);
  drawCloud(ctx, lerp(860, 950, localP), 165, 0.95, 0.7);

  // Lush farmyard ground + asphalt delivery road at front
  ctx.fillStyle = '#16A34A';
  ctx.fillRect(0, 500, CANVAS_W, 250);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 720, CANVAS_W, 180);
  // Road dashes
  ctx.fillStyle = '#F8FAFC';
  for (let rx = -100; rx < CANVAS_W + 100; rx += 130) {
    const dashX = rx - ((timeSec * 120) % 130);
    ctx.fillRect(dashX, 804, 65, 10);
  }

  // Farmyard Background: 3 Thriving Round Ponds with Jumping Harvest Fish!
  const farmPonds = [
    { x: 430, y: 610, r: 165 },
    { x: 850, y: 590, r: 145 },
    { x: 1220, y: 615, r: 160 },
  ];

  farmPonds.forEach((fp, i) => {
    const pry = fp.r * 0.34;
    // Wall
    ctx.fillStyle = '#094382';
    ctx.beginPath();
    ctx.ellipse(fp.x, fp.y, fp.r, pry, 0, 0, Math.PI);
    ctx.lineTo(fp.x - fp.r, fp.y - 78);
    ctx.ellipse(fp.x, fp.y - 78, fp.r, pry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();

    // Water surface
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(fp.x, fp.y - 78, fp.r - 5, pry - 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Joyful leaping fish arc above each pond!
    const jumpPhase = (timeSec * 0.85 + i * 0.33) % 1;
    const jx = lerp(fp.x - 55, fp.x + 55, jumpPhase);
    const jy = fp.y - 84 - Math.sin(jumpPhase * Math.PI) * 95;
    const jAng = Math.atan2(-Math.cos(jumpPhase * Math.PI) * 95 * Math.PI, 110);
    drawArticulatedFish(
      ctx,
      jx,
      jy,
      jAng,
      0.85,
      i === 1 ? '#EA580C' : '#F97316',
      '#FEF3C7',
      '#FDBA74',
      timeSec,
      i * 2
    );
  });

  // Animated Kavana Terpal Delivery Pickup Truck driving across road!
  const truckX = lerp(-340, 960, easeOutCubic(clamp01(localP / 0.72)));
  const truckBounce = Math.sin(timeSec * 14) * (localP < 0.72 ? 2.5 : 0.4);
  const ty = 655 + truckBounce;

  ctx.save();
  ctx.translate(truckX, ty);

  // Truck shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
  ctx.beginPath();
  ctx.ellipse(175, 138 - truckBounce, 185, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rolled tarpaulins & wiremesh stacked neatly on pickup bed
  ctx.fillStyle = '#EA580C';
  ctx.beginPath();
  ctx.roundRect(14, -22, 175, 36, 16);
  ctx.fill();
  ctx.fillStyle = '#15803D';
  ctx.beginPath();
  ctx.roundRect(22, -52, 160, 32, 15);
  ctx.fill();
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.roundRect(4, 10, 190, 40, 14);
  ctx.fill();

  // Pickup bed
  ctx.fillStyle = '#062A56';
  ctx.beginPath();
  ctx.roundRect(0, 34, 205, 68, 8);
  ctx.fill();

  // Cab body
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(205, 102);
  ctx.lineTo(205, -24);
  ctx.lineTo(298, -24);
  ctx.lineTo(345, 34);
  ctx.lineTo(355, 102);
  ctx.closePath();
  ctx.fill();

  // Ocean blue accent stripe along cab
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(205, 48, 145, 20);

  // Cab window
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(222, 32);
  ctx.lineTo(222, -10);
  ctx.lineTo(288, -10);
  ctx.lineTo(324, 32);
  ctx.closePath();
  ctx.fill();

  // Spinning wheels
  const wheelRot = localP < 0.72 ? timeSec * 12 : 0;
  [70, 275].forEach((wx) => {
    ctx.save();
    ctx.translate(wx, 106);
    ctx.rotate(wheelRot);
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();
  });

  ctx.restore();

  // Closing ocean-wave sweep in final 0.8s so 30s loop wraps cleanly into Scene 1!
  if (localP > 0.84) {
    const closeP = easeInOutSine((localP - 0.84) / 0.16);
    drawWaveRibbon(ctx, timeSec * 1.4, lerp(CANVAS_H + 40, -60, closeP), 26, 0.005, 2.2, 'rgba(6, 42, 86, 0.92)');
  }

  drawTransitionWipe(ctx, localP, timeSec);
}

export function renderBrandFilmFrame(ctx: CanvasRenderingContext2D, ms: number): number {
  const wrappedMs = ((ms % TOTAL_DURATION_MS) + TOTAL_DURATION_MS) % TOTAL_DURATION_MS;
  const sceneIdx = Math.min(SCENE_COUNT - 1, Math.floor(wrappedMs / SCENE_DURATION_MS));
  const localMs = wrappedMs - sceneIdx * SCENE_DURATION_MS;
  const localP = clamp01(localMs / SCENE_DURATION_MS);
  const timeSec = wrappedMs / 1000;

  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  switch (sceneIdx) {
    case 0:
      renderSceneDawnWorkshop(ctx, localP, timeSec);
      break;
    case 1:
      renderSceneMaterials(ctx, localP, timeSec);
      break;
    case 2:
      renderSceneHeatPress(ctx, localP, timeSec);
      break;
    case 3:
      renderSceneAssembly(ctx, localP, timeSec);
      break;
    case 4:
      renderSceneUnderwater(ctx, localP, timeSec);
      break;
    default:
      renderSceneDeliveryHarvest(ctx, localP, timeSec);
      break;
  }

  return sceneIdx;
}
