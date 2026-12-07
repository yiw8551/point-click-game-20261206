// The painter: every background, character and prop, drawn in code.
// One job: what the scenes LOOK like. No image files, no network.

import { VIEW_W, VIEW_H, PAL } from './config.js';

// Seeded twinkle so a staged screenshot is the same every run.
function starSeed(i) {
  let s = (i * 2654435761) % 4294967296;
  s = (s ^ (s >>> 15)) >>> 0;
  return s / 4294967296;
}

function nightSky(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, PAL.nightSkyTop);
  g.addColorStop(1, PAL.nightSkyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = PAL.star;
  for (let i = 0; i < 90; i++) {
    const x = starSeed(i) * w;
    const y = starSeed(i + 500) * h * 0.55;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = a * (0.4 + 0.6 * starSeed(i + 900));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(244, 234, 208, 0.35)');
  g.addColorStop(1, 'rgba(244, 234, 208, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
  ctx.fillStyle = PAL.moon;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 175, 140, 0.7)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, y0, y1, t) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, PAL.seaLight);
  g.addColorStop(1, PAL.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, VIEW_W, y1 - y0);
  // Slow wave lines.
  ctx.strokeStyle = 'rgba(190, 220, 240, 0.35)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const y = y0 + 14 + r * 16;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 0.8 + r * 1.7) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Moon road on the water.
  ctx.fillStyle = 'rgba(244, 234, 208, 0.16)';
  for (let r = 0; r < 5; r++) {
    const w = 60 + r * 26;
    ctx.fillRect(960 - w / 2, y0 + 8 + r * 18, w, 5);
  }
}

// --- the three scenes -------------------------------------------------------

export function paintCottage(ctx, t, state) {
  // Walls and floor.
  ctx.fillStyle = PAL.cottageWall;
  ctx.fillRect(0, 0, VIEW_W, 560);
  ctx.fillStyle = PAL.cottageWallDark;
  ctx.fillRect(0, 548, VIEW_W, 14);
  ctx.fillStyle = PAL.floorWood;
  ctx.fillRect(0, 562, VIEW_W, 238);
  ctx.strokeStyle = PAL.floorWoodDark;
  ctx.lineWidth = 3;
  for (let y = 590; y < VIEW_H; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Window: night, moon, sea.
  ctx.fillStyle = '#101c33';
  ctx.fillRect(712, 272, 140, 150);
  ctx.save();
  ctx.beginPath();
  ctx.rect(712, 272, 140, 150);
  ctx.clip();
  ctx.fillStyle = '#1d3357';
  ctx.fillRect(712, 272, 140, 150);
  moon(ctx, 800, 310, 16);
  ctx.fillStyle = '#2b5a7d';
  ctx.fillRect(712, 380, 140, 42);
  ctx.restore();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 10;
  ctx.strokeRect(712, 272, 140, 150);
  ctx.beginPath();
  ctx.moveTo(782, 272);
  ctx.lineTo(782, 422);
  ctx.moveTo(712, 347);
  ctx.lineTo(852, 347);
  ctx.stroke();
  // Fireplace with a low fire.
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(486, 372, 210, 196);
  ctx.fillStyle = '#2e2e35';
  ctx.fillRect(516, 420, 150, 148);
  const flick = 0.75 + 0.25 * Math.sin(t * 6) * Math.sin(t * 3.7);
  const fg = ctx.createRadialGradient(591, 520, 8, 591, 520, 110);
  fg.addColorStop(0, `rgba(255, 154, 60, ${0.55 * flick})`);
  fg.addColorStop(1, 'rgba(255, 154, 60, 0)');
  ctx.fillStyle = fg;
  ctx.fillRect(481, 410, 220, 160);
  ctx.fillStyle = PAL.fireOrange;
  ctx.beginPath();
  ctx.moveTo(556, 560);
  ctx.quadraticCurveTo(566, 500 - 18 * flick, 591, 486);
  ctx.quadraticCurveTo(616, 500 - 18 * flick, 626, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.fireYellow;
  ctx.beginPath();
  ctx.moveTo(572, 560);
  ctx.quadraticCurveTo(580, 516 - 12 * flick, 591, 508);
  ctx.quadraticCurveTo(602, 516 - 12 * flick, 610, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.fillRect(506, 552, 170, 16);
  // Mantelpiece shelf with the matches box.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(108, 384, 240, 16);
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(150, 352, 66, 32);
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(150, 352, 66, 8);
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('MATCHES', 156, 374);
  }
  // A brass candlestick, for warmth.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(286, 356, 8, 28);
  ctx.fillRect(278, 350, 24, 8);
  // Rug.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 720, 300, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8b96a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 720, 268, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Teapot on a side table.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(344, 576, 120, 12);
  ctx.fillRect(356, 588, 10, 80);
  ctx.fillRect(442, 588, 10, 80);
  ctx.fillStyle = '#5e7d8c';
  ctx.beginPath();
  ctx.ellipse(404, 556, 34, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5e7d8c';
  ctx.fillRect(394, 528, 20, 12);
  // Drawer cabinet.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(64, 470, 168, 150);
  ctx.fillStyle = '#6e4f30';
  ctx.fillRect(76, 482, 144, 56);
  ctx.fillRect(76, 550, 144, 56);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(148, 510, 7, 0, Math.PI * 2);
  ctx.arc(148, 578, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#2e2012';
    ctx.fillRect(76, 482, 144, 20);
  }
  // Door to the cliff.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(1148, 372, 116, 296);
  ctx.fillStyle = '#54391f';
  ctx.fillRect(1160, 384, 92, 272);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1236, 520, 7, 0, Math.PI * 2);
  ctx.fill();
  // Warm lamp glow over the room.
  const warm = ctx.createRadialGradient(640, 420, 40, 640, 420, 620);
  warm.addColorStop(0, 'rgba(255, 190, 110, 0.10)');
  warm.addColorStop(1, 'rgba(255, 190, 110, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function paintCliff(ctx, t, state) {
  nightSky(ctx, VIEW_W, 640, t);
  moon(ctx, 980, 120, 34);
  // Distant headland.
  ctx.fillStyle = '#16233c';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(220, 470);
  ctx.lineTo(420, 540);
  ctx.lineTo(560, 500);
  ctx.lineTo(700, 560);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  sea(ctx, 560, 660, t);
  // Rocky cliff and path.
  ctx.fillStyle = PAL.rock;
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.lineTo(0, 660);
  ctx.lineTo(180, 640);
  ctx.lineTo(420, 660);
  ctx.lineTo(700, 640);
  ctx.lineTo(980, 660);
  ctx.lineTo(1280, 640);
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.rockDark;
  ctx.beginPath();
  ctx.moveTo(120, 800);
  ctx.lineTo(200, 668);
  ctx.lineTo(300, 800);
  ctx.closePath();
  ctx.moveTo(900, 800);
  ctx.lineTo(980, 664);
  ctx.lineTo(1080, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.path;
  ctx.beginPath();
  ctx.ellipse(640, 730, 560, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.grass;
  ctx.beginPath();
  ctx.ellipse(200, 668, 120, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(1120, 664, 130, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // The lighthouse tower.
  ctx.fillStyle = '#cfc4ae';
  ctx.beginPath();
  ctx.moveTo(920, 660);
  ctx.lineTo(946, 300);
  ctx.lineTo(1034, 300);
  ctx.lineTo(1060, 660);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(932, 520);
  ctx.lineTo(1048, 520);
  ctx.lineTo(1052, 580);
  ctx.lineTo(928, 580);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(938, 400);
  ctx.lineTo(1042, 400);
  ctx.lineTo(1046, 460);
  ctx.lineTo(934, 460);
  ctx.closePath();
  ctx.fill();
  // Lamp room at the top, dark glass (or lit gold after the ending).
  ctx.fillStyle = '#2b303e';
  ctx.fillRect(930, 232, 120, 70);
  if (state.flags.lampLit) {
    ctx.fillStyle = PAL.lampGold;
    ctx.fillRect(942, 242, 96, 50);
    const beam = ctx.createLinearGradient(1050, 260, 1280, 220);
    beam.addColorStop(0, 'rgba(255, 207, 94, 0.5)');
    beam.addColorStop(1, 'rgba(255, 207, 94, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(1050, 246);
    ctx.lineTo(1280, 190);
    ctx.lineTo(1280, 300);
    ctx.lineTo(1050, 278);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#5a6a80';
    ctx.fillRect(942, 242, 96, 50);
    ctx.strokeStyle = '#1c2432';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(974, 242);
    ctx.lineTo(974, 292);
    ctx.moveTo(1006, 242);
    ctx.lineTo(1006, 292);
    ctx.stroke();
  }
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(920, 232);
  ctx.lineTo(1060, 232);
  ctx.lineTo(1040, 196);
  ctx.lineTo(940, 196);
  ctx.closePath();
  ctx.fill();
  // Lighthouse door.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(958, 560, 64, 100);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1012, 610, 5, 0, Math.PI * 2);
  ctx.fill();
  // Oil shed.
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(118, 428, 220, 224);
  ctx.fillStyle = '#4a3520';
  ctx.beginPath();
  ctx.moveTo(100, 432);
  ctx.lineTo(228, 372);
  ctx.lineTo(356, 432);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(228, 428);
  ctx.lineTo(228, 652);
  ctx.stroke();
  if (state.flags.shedOpen) {
    ctx.fillStyle = '#171008';
    ctx.fillRect(140, 470, 80, 182);
    if (!state.flags.oilTaken) {
      ctx.fillStyle = '#8a8f96';
      ctx.fillRect(168, 580, 34, 44);
      ctx.fillRect(178, 566, 14, 16);
    }
  } else {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(228, 540, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e2012';
    ctx.fillRect(222, 536, 12, 8);
  }
  // Gull on a post.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(570, 460, 12, 60);
  drawGull(ctx, 576, 452, t, state.flags.lampLit);
  // Signpost.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(684, 500, 10, 120);
  ctx.fillStyle = '#6e4f30';
  ctx.fillRect(648, 470, 84, 34);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('GULLSTONE', 654, 492);
  // Cottage door, left edge.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(36, 452, 92, 240);
  ctx.fillStyle = '#54391f';
  ctx.fillRect(48, 464, 68, 216);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(104, 570, 6, 0, Math.PI * 2);
  ctx.fill();
}

export function paintLampRoom(ctx, t, state) {
  // Round stone room.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#233246');
  g.addColorStop(1, '#101a2c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Big round window with the sea.
  ctx.fillStyle = '#0a1226';
  ctx.beginPath();
  ctx.arc(172, 316, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(172, 316, 88, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#1d3357';
  ctx.fillRect(84, 228, 176, 100);
  moon(ctx, 220, 270, 18);
  ctx.fillStyle = '#2b5a7d';
  ctx.fillRect(84, 330, 176, 74);
  ctx.restore();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(172, 316, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(172, 224);
  ctx.lineTo(172, 408);
  ctx.moveTo(80, 316);
  ctx.lineTo(264, 316);
  ctx.stroke();
  // Floor.
  ctx.fillStyle = '#3a4152';
  ctx.fillRect(0, 640, VIEW_W, 160);
  ctx.strokeStyle = '#2b303e';
  ctx.lineWidth = 3;
  for (let x = 0; x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 640);
    ctx.lineTo(x - 40, 800);
    ctx.stroke();
  }
  // Gears on the right wall.
  drawGear(ctx, 990, 520, 62, t * 0.25);
  drawGear(ctx, 1085, 600, 42, -t * 0.4);
  // Stairs down, right edge.
  ctx.fillStyle = '#2b303e';
  ctx.fillRect(1120, 496, 160, 240);
  ctx.fillStyle = '#4a4a52';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(1136, 520 + i * 40, 128, 14);
  }
  // The great lamp: pedestal, brass cage, Fresnel glass.
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(588, 560, 104, 80);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(576, 540, 128, 22);
  ctx.fillRect(604, 180, 72, 20);
  // Glass dome.
  const lit = state.flags.lampLit;
  const glow = ctx.createRadialGradient(640, 360, 20, 640, 360, 320);
  if (lit) {
    glow.addColorStop(0, 'rgba(255, 207, 94, 0.75)');
    glow.addColorStop(1, 'rgba(255, 207, 94, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(320, 40, 640, 640);
  }
  ctx.fillStyle = lit ? '#ffe9a8' : '#7d94ad';
  ctx.beginPath();
  ctx.arc(640, 360, 148, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // Fresnel ribs.
  ctx.strokeStyle = lit ? 'rgba(160, 110, 20, 0.8)' : 'rgba(30, 45, 65, 0.8)';
  ctx.lineWidth = 4;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(640, 360, 148, Math.PI + (i * 0.28), Math.PI + (i * 0.28) + 0.02);
    ctx.moveTo(640 + Math.cos(Math.PI + i * 0.28 + 0.45) * 148, 360 + Math.sin(Math.PI + i * 0.28 + 0.45) * 148);
    ctx.lineTo(640 + Math.cos(Math.PI + i * 0.28 + 0.45) * 60, 360 + Math.sin(Math.PI + i * 0.28 + 0.45) * 60);
    ctx.stroke();
  }
  // Vertical cage bars.
  ctx.strokeStyle = '#8a6d1f';
  ctx.lineWidth = 6;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 56, 214);
    ctx.lineTo(640 + i * 56, 360);
    ctx.stroke();
  }
  // The flame / wick.
  if (lit) {
    ctx.fillStyle = PAL.fireYellow;
    ctx.beginPath();
    ctx.moveTo(622, 360);
    ctx.quadraticCurveTo(632, 300, 640, 292);
    ctx.quadraticCurveTo(648, 300, 658, 360);
    ctx.closePath();
    ctx.fill();
    // Rotating beam through the window.
    const ang = t * 0.35;
    const bx = 640 + Math.cos(ang) * 600;
    const by = 360 + Math.sin(ang) * 220;
    const beam = ctx.createLinearGradient(640, 360, bx, by);
    beam.addColorStop(0, 'rgba(255, 220, 120, 0.4)');
    beam.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(640, 330);
    ctx.lineTo(bx, by - 40);
    ctx.lineTo(bx, by + 40);
    ctx.lineTo(640, 390);
    ctx.closePath();
    ctx.fill();
  } else if (state.flags.oilInLamp) {
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(632, 330, 16, 30);
  }
  // Oil stain note: a small brass plate on the pedestal.
  ctx.fillStyle = '#8a6d1f';
  ctx.fillRect(612, 580, 56, 26);
}

// --- characters -------------------------------------------------------------

export function drawGear(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#8a6d1f';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -r - 10, 14, 20);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b303e';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Pip, the apprentice: dark coat, red scarf, little lantern in hand.
export function drawPip(ctx, x, y, facing, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 4 : 0;
  const legSwing = moving ? Math.sin(walkPhase) * 10 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Legs.
  ctx.strokeStyle = '#1d2a44';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(0, -46);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PAL.pipCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -46);
  ctx.lineTo(-11, -96);
  ctx.quadraticCurveTo(0, -104, 11, -96);
  ctx.lineTo(14, -46);
  ctx.closePath();
  ctx.fill();
  // Red scarf.
  ctx.fillStyle = PAL.pipScarf;
  ctx.fillRect(-12, -98, 24, 9);
  ctx.beginPath();
  ctx.moveTo(8, -90);
  ctx.lineTo(20, -72 + Math.sin(walkPhase * 0.5) * 2);
  ctx.lineTo(12, -70);
  ctx.lineTo(4, -90);
  ctx.closePath();
  ctx.fill();
  // Head and cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -112, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3e5e';
  ctx.beginPath();
  ctx.arc(0, -116, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -118, 28, 5);
  // Arm holding the lantern forward.
  ctx.strokeStyle = PAL.pipCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(6, -88);
  ctx.lineTo(24, -70);
  ctx.stroke();
  // Little lantern, glowing.
  const lg = ctx.createRadialGradient(30, -62, 2, 30, -62, 26);
  lg.addColorStop(0, 'rgba(255, 210, 122, 0.9)');
  lg.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(4, -88, 52, 52);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(25, -72, 11, 18);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(27, -69, 7, 12);
  ctx.restore();
}

// Old Bram, seated in his armchair, white beard, pipe.
export function drawBram(ctx, x, y, pipeLit, t) {
  // Armchair.
  ctx.fillStyle = '#5e2f27';
  ctx.fillRect(x - 78, y - 150, 156, 150);
  ctx.fillRect(x - 88, y - 210, 176, 70);
  ctx.fillStyle = '#7a3b30';
  ctx.fillRect(x - 78, y - 150, 156, 26);
  // Body: blue coat, white beard.
  ctx.fillStyle = PAL.bramCoat;
  ctx.beginPath();
  ctx.moveTo(x - 44, y);
  ctx.lineTo(x - 38, y - 108);
  ctx.quadraticCurveTo(x, y - 122, x + 38, y - 108);
  ctx.lineTo(x + 44, y);
  ctx.closePath();
  ctx.fill();
  // Beard.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 128);
  ctx.quadraticCurveTo(x, y - 84, x + 22, y - 128);
  ctx.quadraticCurveTo(x + 14, y - 96, x, y - 92);
  ctx.quadraticCurveTo(x - 14, y - 96, x - 22, y - 128);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 142, 24, 0, Math.PI * 2);
  ctx.fill();
  // White hair and bushy brows.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(x, y - 152, 24, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 24, y - 152, 48, 6);
  // Eyes.
  ctx.fillStyle = '#1c2432';
  ctx.fillRect(x - 12, y - 144, 5, 4);
  ctx.fillRect(x + 7, y - 144, 5, 4);
  // Pipe.
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 128);
  ctx.lineTo(x + 34, y - 120);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(x + 38, y - 118, 7, 0, Math.PI * 2);
  ctx.fill();
  if (pipeLit) {
    // Smoke wisps.
    ctx.strokeStyle = 'rgba(220, 220, 220, 0.6)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const sy = y - 130 - i * 16 - ((t * 12 + i * 20) % 48);
      const sx = x + 38 + Math.sin(t * 2 + i * 2) * 6;
      ctx.beginPath();
      ctx.arc(sx, sy, 5 + i * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = PAL.fireOrange;
    ctx.beginPath();
    ctx.arc(x + 38, y - 122, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // One hand resting on the chair arm.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + 58, y - 60, 9, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGull(ctx, x, y, t, asleep) {
  const hop = asleep ? 0 : Math.abs(Math.sin(t * 1.4)) * 3;
  ctx.save();
  ctx.translate(x, y - hop);
  // Body.
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#9aa5b1';
  ctx.beginPath();
  ctx.ellipse(-4, -4, 20, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(20, -14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07830';
  ctx.beginPath();
  ctx.moveTo(28, -16);
  ctx.lineTo(40, -12);
  ctx.lineTo(28, -10);
  ctx.closePath();
  ctx.fill();
  // Eye (closed when asleep).
  ctx.fillStyle = '#1c2432';
  if (asleep) {
    ctx.fillRect(17, -16, 6, 2);
  } else {
    ctx.beginPath();
    ctx.arc(20, -16, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tail.
  ctx.fillStyle = '#9aa5b1';
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.lineTo(-36, -12);
  ctx.lineTo(-34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// --- inventory icons, drawn small into the strip ----------------------------

export function drawItemIcon(ctx, itemId, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'matches') {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-s * 0.5, -s * 0.32, s, s * 0.64);
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(-s * 0.5, -s * 0.32, s, s * 0.16);
    ctx.strokeStyle = '#f2ead8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.1);
    ctx.lineTo(s * 0.2, -s * 0.1);
    ctx.moveTo(s * 0.2, s * 0.1);
    ctx.lineTo(-s * 0.2, -s * 0.1);
    ctx.stroke();
  } else if (itemId === 'key') {
    ctx.strokeStyle = '#d8b96a';
    ctx.lineWidth = s * 0.12;
    ctx.beginPath();
    ctx.arc(-s * 0.18, 0, s * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.04, 0);
    ctx.lineTo(s * 0.5, 0);
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.32, s * 0.18);
    ctx.moveTo(s * 0.46, 0);
    ctx.lineTo(s * 0.46, s * 0.18);
    ctx.stroke();
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.28);
    ctx.lineTo(-s * 0.1, -s * 0.32);
    ctx.lineTo(s * 0.42, -s * 0.1);
    ctx.lineTo(s * 0.2, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s * 0.1, -s * 0.42);
    ctx.lineTo(s * 0.28, -s * 0.2);
    ctx.moveTo(s * 0.3, -s * 0.44);
    ctx.lineTo(s * 0.42, -s * 0.26);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(-s * 0.32, -s * 0.28, s * 0.64, s * 0.56);
    ctx.fillStyle = '#6e737a';
    ctx.fillRect(-s * 0.32, -s * 0.28, s * 0.64, s * 0.12);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.moveTo(s * 0.1, -s * 0.28);
    ctx.lineTo(s * 0.42, -s * 0.44);
    ctx.lineTo(s * 0.5, -s * 0.3);
    ctx.lineTo(s * 0.3, -s * 0.14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
