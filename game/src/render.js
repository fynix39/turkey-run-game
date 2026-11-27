// Gobble Dash — all drawing: farmyard, kitchen and forest legs, the turkey,
// the farmer, knives, ovens, HUD and every screen. Vector art only, no assets.
import {
  FINISH_M, FINISH_PX, GROUND_Y, KNIFE_R, LEGS, TURKEY_DUCK_H, TURKEY_H,
  TURKEY_W, TURKEY_X, VIEW_H, VIEW_W,
} from './config.js';
import { mulberry32 } from './random.js';
import { drawParticles } from './particles.js';

const FONT = 'Trebuchet MS, Verdana, sans-serif';

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function skyColors(legIndex) {
  if (legIndex === 1) return { top: '#f7c873', mid: '#f2a65a', bot: '#e08a4c' };
  if (legIndex === 2) return { top: '#7ec8e3', mid: '#a8dba8', bot: '#d8f3c0' };
  return { top: '#6ec1ff', mid: '#aee3ff', bot: '#e8f7ff' };
}

function groundColors(legIndex) {
  if (legIndex === 1) return { top: '#b5763f', main: '#8a5a2b', line: '#6e4520' };
  if (legIndex === 2) return { top: '#5d8a4a', main: '#3f6b34', line: '#2f5226' };
  return { top: '#9c7a4a', main: '#7a5c33', line: '#5d4526' };
}

function drawSky(ctx, game) {
  const c = skyColors(game.legIndex);
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, c.top);
  g.addColorStop(0.55, c.mid);
  g.addColorStop(1, c.bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  // Sun (farmyard/forest) or a warm kitchen lamp glow.
  if (game.legIndex === 1) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1120, 90, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(1120, 90, 80, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(150, 80, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 242, 176, 0.4)';
    ctx.beginPath();
    ctx.arc(150, 80, 74, 0, Math.PI * 2);
    ctx.fill();
  }
  // Clouds drift slowly with time; positions are deterministic per seed.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  for (let i = 0; i < 7; i++) {
    const base = i * 311 + game.seed * 97;
    const cx = (((base - game.time * 12) % 1500) + 1500) % 1500 - 110;
    const cy = 56 + ((i * 53) % 150);
    const s = 0.7 + hash(i + game.seed) * 0.7;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 6 * s, 36 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36 * s, cy + 8 * s, 30 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawScenery(ctx, game) {
  const rel = game.distancePx;
  // Mid-ground band (parallax 0.55): barns, trees, kitchen shelves, pines.
  const band = 430;
  const start = Math.floor((rel * 0.55) / band) * band;
  for (let k = -1; k < 5; k++) {
    const wx = start + k * band;
    const sx = TURKEY_X + (wx - rel * 0.55);
    const r = hash(wx + game.seed * 7);
    if (game.legIndex === 0) {
      if (r < 0.3) drawBarn(ctx, sx, GROUND_Y);
      else if (r < 0.75) drawTree(ctx, sx, GROUND_Y, 1);
      else drawHaystack(ctx, sx, GROUND_Y);
    } else if (game.legIndex === 1) {
      if (r < 0.45) drawShelf(ctx, sx, GROUND_Y - 210);
      else drawHangingPot(ctx, sx, GROUND_Y - 260);
    } else if (r < 0.7) drawPine(ctx, sx, GROUND_Y);
    else drawBush(ctx, sx, GROUND_Y);
  }
  // Ground.
  const gc = groundColors(game.legIndex);
  ctx.fillStyle = gc.main;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = gc.top;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  // Ground texture dashes scroll with the world.
  ctx.strokeStyle = gc.line;
  ctx.lineWidth = 3;
  const step = 90;
  const g0 = Math.floor(rel / step) * step;
  for (let k = -1; k < 17; k++) {
    const wx = g0 + k * step;
    const sx = TURKEY_X + (wx - rel);
    ctx.beginPath();
    ctx.moveTo(sx, GROUND_Y + 26);
    ctx.lineTo(sx + 26, GROUND_Y + 26);
    ctx.stroke();
    if (game.legIndex === 2 && hash(wx) < 0.5) {
      ctx.fillStyle = '#6fae56';
      ctx.beginPath();
      ctx.ellipse(sx + 14, GROUND_Y + 52, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The freedom gate at the finish line.
  const gateX = TURKEY_X + (FINISH_PX - rel);
  if (gateX > -120 && gateX < VIEW_W + 120) drawGate(ctx, gateX, GROUND_Y);
}

function drawBarn(ctx, x, groundY) {
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(x - 70, groundY - 130, 140, 130);
  ctx.fillStyle = '#8e2b21';
  ctx.beginPath();
  ctx.moveTo(x - 80, groundY - 130);
  ctx.lineTo(x, groundY - 185);
  ctx.lineTo(x + 80, groundY - 130);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f5e6c8';
  ctx.lineWidth = 5;
  ctx.strokeRect(x - 26, groundY - 84, 52, 84);
  ctx.beginPath();
  ctx.moveTo(x - 26, groundY - 84);
  ctx.lineTo(x + 26, groundY);
  ctx.moveTo(x + 26, groundY - 84);
  ctx.lineTo(x - 26, groundY);
  ctx.stroke();
}

function drawTree(ctx, x, groundY, s) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 6 * s, groundY - 70 * s, 12 * s, 70 * s);
  ctx.fillStyle = '#3f7d33';
  ctx.beginPath();
  ctx.arc(x, groundY - 96 * s, 34 * s, 0, Math.PI * 2);
  ctx.arc(x - 24 * s, groundY - 70 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, groundY - 70 * s, 22 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawPine(ctx, x, groundY) {
  ctx.fillStyle = '#2f6b2a';
  for (let i = 0; i < 3; i++) {
    const w = 64 - i * 16;
    const y = groundY - 40 - i * 42;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - 52);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 6, groundY - 34, 12, 34);
}

function drawBush(ctx, x, groundY) {
  ctx.fillStyle = '#4c8a3f';
  ctx.beginPath();
  ctx.arc(x, groundY - 16, 26, 0, Math.PI * 2);
  ctx.arc(x + 22, groundY - 10, 18, 0, Math.PI * 2);
  ctx.arc(x - 22, groundY - 10, 18, 0, Math.PI * 2);
  ctx.fill();
}

function drawHaystack(ctx, x, groundY) {
  ctx.fillStyle = '#e3b93c';
  ctx.beginPath();
  ctx.arc(x, groundY - 34, 44, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b98a1e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 14, groundY - 72 + Math.abs(i) * 8);
    ctx.lineTo(x + i * 14, groundY - 30);
    ctx.stroke();
  }
}

function drawShelf(ctx, x, y) {
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x - 60, y, 120, 10);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x - 44, y - 34, 26, 34);
  ctx.fillStyle = '#2980b9';
  ctx.fillRect(x - 6, y - 28, 22, 28);
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.arc(x + 34, y - 14, 13, 0, Math.PI * 2);
  ctx.fill();
}

function drawHangingPot(ctx, x, y) {
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 60);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.fillStyle = '#3d3d3d';
  ctx.beginPath();
  ctx.arc(x, y + 22, 30, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 34, y + 14, 68, 10);
}

function drawGate(ctx, x, groundY) {
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x - 70, groundY);
  ctx.lineTo(x - 70, groundY - 190);
  ctx.moveTo(x + 70, groundY);
  ctx.lineTo(x + 70, groundY - 190);
  ctx.stroke();
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(x - 84, groundY - 212, 168, 26);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', x, groundY - 192);
}

function drawFence(ctx, sx, o) {
  const top = GROUND_Y - o.h;
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(sx + 2, top, 6, o.h);
  ctx.fillRect(sx + o.w - 8, top, 6, o.h);
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(sx, top + 8, o.w, 9);
  ctx.fillRect(sx, top + 30, o.w, 9);
  ctx.fillStyle = '#c98f4e';
  ctx.fillRect(sx, top + 8, o.w, 3);
}

function drawHay(ctx, sx, o) {
  const top = GROUND_Y - o.h;
  ctx.fillStyle = '#e3b93c';
  ctx.beginPath();
  ctx.roundRect(sx, top, o.w, o.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#b98a1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sx + o.w / 2, top + o.h / 2, 16, 0, Math.PI * 1.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx + o.w / 2, top + o.h / 2, 8, 0.5, Math.PI * 1.8);
  ctx.stroke();
}

function drawLog(ctx, sx, o) {
  const top = GROUND_Y - o.h;
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.roundRect(sx, top, o.w, o.h, 18);
  ctx.fill();
  ctx.fillStyle = '#c89a6a';
  ctx.beginPath();
  ctx.ellipse(sx + 8, top + o.h / 2, 7, o.h / 2 - 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(sx + 8, top + o.h / 2, 3.5, o.h / 2 - 10, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawOven(ctx, sx, o, time) {
  const top = GROUND_Y - o.h;
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.roundRect(sx, top, o.w, o.h, 8);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.fillRect(sx + 10, top + 14, o.w - 20, 34);
  const fl = 0.7 + 0.3 * Math.sin(time * 9 + sx);
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + 80 * fl)}, 30, 0.95)`;
  ctx.beginPath();
  ctx.moveTo(sx + 16, top + 44);
  ctx.quadraticCurveTo(sx + o.w / 2, top + 6 + 10 * fl, sx + o.w - 16, top + 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#888';
  ctx.fillRect(sx + 12, top + 56, o.w - 24, 6);
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(sx + o.w - 16, top + 66, 5, 0, Math.PI * 2);
  ctx.fill();
  // Flame jets licking out of the top.
  for (let i = 0; i < 3; i++) {
    const fx = sx + 16 + i * 24;
    const fh = 14 + 8 * Math.sin(time * 11 + i * 2.1 + sx);
    ctx.fillStyle = i % 2 ? '#ff9d00' : '#ff5a00';
    ctx.beginPath();
    ctx.moveTo(fx - 7, top);
    ctx.quadraticCurveTo(fx, top - fh - 8, fx + 7, top);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCorn(ctx, sx, y, time) {
  const bob = Math.sin(time * 3 + sx * 0.05) * 2;
  ctx.save();
  ctx.translate(sx, y + bob);
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.ellipse(-12, 4, 9, 4, -0.6, 0, Math.PI * 2);
  ctx.ellipse(12, 4, 9, 4, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0a800';
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.arc(c * 5, r * 7, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawKnife(ctx, k, time) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.spin);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-8, -7);
  ctx.lineTo(-14, 0);
  ctx.lineTo(-8, 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a97a3';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-26, -5, 12, 10);
  ctx.restore();
  // Warning tick above an incoming knife.
  const pulse = 0.6 + 0.4 * Math.sin(time * 10);
  ctx.fillStyle = `rgba(231, 76, 60, ${pulse})`;
  ctx.font = 'bold 22px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('!', k.x, k.y - 26);
}

function drawTurkey(ctx, game) {
  const t = game.turkey;
  const x = TURKEY_X;
  const feetY = t.y;
  if (t.invuln > 0 && Math.floor(game.time * 12) % 2 === 0) return; // blink while hurt
  const duck = t.ducking;
  const air = !t.onGround;
  const phase = t.runPhase;
  ctx.save();
  ctx.translate(x, feetY);
  if (duck) ctx.scale(1.15, 0.62);
  const legSwing = air ? 0.5 : Math.sin(phase) * 0.55;
  // Legs.
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -14);
  ctx.lineTo(-6 + Math.sin(phase) * 10, 0);
  ctx.moveTo(6, -14);
  ctx.lineTo(6 - Math.sin(phase) * 10, 0);
  ctx.stroke();
  // Tail fan.
  ctx.fillStyle = '#5d3a1a';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.34 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-26, -26, 9, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.ellipse(-26, -40, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -28, 27, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(-4, -30, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing (flaps when airborne or running).
  const flap = air ? -0.9 + Math.sin(game.time * 16) * 0.35 : -0.25 + Math.sin(phase) * 0.12;
  ctx.save();
  ctx.translate(-4, -30);
  ctx.rotate(flap);
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-12, 0, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Head, beak, wattle, eye.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(22, -52, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e67e22';
  ctx.beginPath();
  ctx.moveTo(32, -55);
  ctx.lineTo(44, -51);
  ctx.lineTo(32, -47);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.ellipse(30, -42, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(25, -56, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(26, -56, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, game) {
  const gap = game.farmerGap;
  const x = TURKEY_X - gap;
  if (x < -100) return;
  const feetY = GROUND_Y;
  const phase = game.time * 11;
  const close = gap < 130;
  ctx.save();
  ctx.translate(x, feetY);
  // Legs pumping.
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -34);
  ctx.lineTo(-5 + Math.sin(phase) * 12, 0);
  ctx.moveTo(5, -34);
  ctx.lineTo(5 - Math.sin(phase) * 12, 0);
  ctx.stroke();
  // Overalls + shirt.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.roundRect(-16, -78, 32, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#2e5fa3';
  ctx.fillRect(-16, -52, 32, 20);
  ctx.fillStyle = '#2e5fa3';
  ctx.fillRect(-13, -78, 6, 28);
  ctx.fillRect(7, -78, 6, 28);
  // Arm + pitchfork.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(12, -66);
  ctx.lineTo(30, -44 + Math.sin(phase) * 5);
  ctx.stroke();
  ctx.strokeStyle = '#7a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -96);
  ctx.lineTo(30, -30);
  ctx.stroke();
  ctx.strokeStyle = '#b9c4cc';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 6, -96);
    ctx.lineTo(30 + i * 6, -108);
    ctx.stroke();
  }
  // Head + straw hat.
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(0, -88, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e3b93c';
  ctx.beginPath();
  ctx.ellipse(0, -96, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-10, -112, 20, 16);
  // Angry eyes when close.
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -92);
  ctx.lineTo(-2, -89);
  ctx.moveTo(8, -92);
  ctx.lineTo(2, -89);
  ctx.stroke();
  if (close) {
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 20px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -124);
  }
  ctx.restore();
}

function drawHeart(ctx, x, y, filled, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = filled ? '#e74c3c' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -4, -7, -12, 0, -5);
  ctx.bezierCurveTo(7, -12, 12, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

function drawHUD(ctx, game) {
  // Top bar.
  ctx.fillStyle = 'rgba(20, 24, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px ' + FONT;
  ctx.fillText(`SCORE ${game.score}`, 18, 40);
  ctx.font = '18px ' + FONT;
  ctx.fillStyle = '#ffd94a';
  const leg = LEGS[game.legIndex];
  ctx.fillText(`${leg.name.toUpperCase()}  •  ${Math.floor(game.distanceM)} / ${FINISH_M} m`, 18, 58);
  // Progress bar (center).
  const pw = 420;
  const px = (VIEW_W - pw) / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(px, 22, pw, 12);
  ctx.fillStyle = '#7ed957';
  ctx.fillRect(px, 22, pw * Math.min(1, game.distanceM / FINISH_M), 12);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('ESCAPE', px + pw / 2, 46);
  // Hearts (right).
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, VIEW_W - 150 + i * 34, 30, i < game.turkey.hearts);
  }
  // Danger meter: the farmer closing in.
  const danger = 1 - Math.min(1, game.farmerGap / 340);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(VIEW_W - 168, 48, 150, 8);
  ctx.fillStyle = danger > 0.66 ? '#e74c3c' : danger > 0.33 ? '#f39c12' : '#7ed957';
  ctx.fillRect(VIEW_W - 168, 48, 150 * danger, 8);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px ' + FONT;
  ctx.textAlign = 'right';
  ctx.fillText('FARMER', VIEW_W - 18, 46);
  // Knife warning.
  if (game.knives.length > 0) {
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 18px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('! KNIFE !', VIEW_W / 2, 88);
  }
}

function drawBanner(ctx, game) {
  if (game.legBanner && game.legBannerT > 0) {
    const a = Math.min(1, game.legBannerT);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 54px ' + FONT;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 12;
    ctx.fillText(game.legBanner, VIEW_W / 2, 220);
    ctx.restore();
  }
  if (game.message && game.messageT > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, game.messageT);
    ctx.fillStyle = '#ff5a4e';
    ctx.font = 'bold 34px ' + FONT;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 8;
    ctx.fillText(game.message, VIEW_W / 2, 150);
    ctx.restore();
  }
}

function drawWorldObjects(ctx, game) {
  const rel = game.distancePx;
  for (const o of game.world.obstacles) {
    const sx = o.x - rel + TURKEY_X;
    if (sx + o.w < -40 || sx > VIEW_W + 40) continue;
    if (o.type === 'fence') drawFence(ctx, sx, o);
    else if (o.type === 'hay') drawHay(ctx, sx, o);
    else if (o.type === 'log') drawLog(ctx, sx, o);
    else drawOven(ctx, sx, o, game.time);
  }
  for (const c of game.world.corns) {
    if (c.taken) continue;
    const sx = c.x - rel + TURKEY_X;
    if (sx < -30 || sx > VIEW_W + 30) continue;
    drawCorn(ctx, sx, c.y, game.time);
  }
  for (const k of game.knives) drawKnife(ctx, k, game.time);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(15, 18, 14, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTitle(ctx, game) {
  drawSky(ctx, game);
  drawScenery(ctx, game);
  // A hero turkey and the farmer behind him on the title lawn.
  const demo = { ...game, turkey: { ...game.turkey, y: GROUND_Y, runPhase: 0.6, onGround: true, ducking: false, invuln: 0 } };
  drawTurkey(ctx, demo);
  drawFarmer(ctx, { ...game, farmerGap: 210, time: game.time });
  panel(ctx, 300, 84, 680, 300);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 84px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE DASH', VIEW_W / 2, 178);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px ' + FONT;
  ctx.fillText('The Great Turkey Escape', VIEW_W / 2, 224);
  ctx.font = '20px ' + FONT;
  ctx.fillStyle = '#d8f3c0';
  ctx.fillText('Outrun the farmer. Dodge the oven. Duck the carving knives.', VIEW_W / 2, 262);
  ctx.fillText('Farmyard  →  Kitchen  →  Forest  •  3 hearts  •  1200 m to freedom', VIEW_W / 2, 294);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 26px ' + FONT;
  const blink = 0.65 + 0.35 * Math.sin(game.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillText('PRESS ENTER OR CLICK TO RUN', VIEW_W / 2, 348);
  ctx.globalAlpha = 1;
  // The hint lines sit on the open sky, not on the panel: dark text, or the
  // pale sky washes white text out completely.
  ctx.fillStyle = '#1e3d4f';
  ctx.font = '17px ' + FONT;
  ctx.fillText('SPACE / CLICK jump  •  DOWN duck  •  RIGHT sprint  •  LEFT slow  •  P pause  •  M mute', VIEW_W / 2, 440);
  ctx.fillStyle = 'rgba(30,61,79,0.8)';
  ctx.font = '15px ' + FONT;
  ctx.fillText('Corn +50  •  Close knife dodge +25  •  Escape +1000  •  Lose a heart when you stumble', VIEW_W / 2, 468);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10, 12, 10, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW_W / 2, 330);
  ctx.font = '20px ' + FONT;
  ctx.fillText('P or ESC to resume  •  R to restart', VIEW_W / 2, 380);
}

function drawEnd(ctx, game) {
  const r = game.result;
  const escaped = game.screen === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20, 50, 20, 0.62)' : 'rgba(60, 12, 8, 0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 310, 130, 660, 420);
  ctx.fillStyle = escaped ? '#ffd94a' : '#ff6b5e';
  ctx.font = 'bold 72px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 224);
  ctx.fillStyle = '#fff';
  ctx.font = '22px ' + FONT;
  ctx.fillText(
    escaped ? 'The turkey made it to the forest. Thanksgiving is cancelled!' : r.reason === 'hearts'
      ? 'Out of hearts — the farmer grabbed the turkey!'
      : 'The farmer caught up — the turkey is dinner!',
    VIEW_W / 2,
    264,
  );
  if (escaped) {
    ctx.font = '52px ' + FONT;
    let stars = '';
    for (let i = 0; i < 3; i++) stars += i < r.stars ? '★' : '☆';
    ctx.fillStyle = '#ffd94a';
    ctx.fillText(stars, VIEW_W / 2, 330);
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px ' + FONT;
  ctx.fillText(`SCORE ${r.score}   •   ${r.distanceM} m   •   Corn ${r.cornTaken}/${r.cornTotal}   •   Dodges ${r.dodges}`, VIEW_W / 2, 396);
  ctx.font = '20px ' + FONT;
  ctx.fillStyle = '#d8f3c0';
  ctx.fillText(`Time ${r.time}s   •   Knives thrown ${game.knifeCount}`, VIEW_W / 2, 428);
  const blink = 0.65 + 0.35 * Math.sin(game.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 24px ' + FONT;
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 496);
  ctx.globalAlpha = 1;
}

export function drawGame(ctx, game, particles) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (game.screen === 'title') {
    drawTitle(ctx, game);
    return;
  }
  drawSky(ctx, game);
  drawScenery(ctx, game);
  drawWorldObjects(ctx, game);
  drawFarmer(ctx, game);
  drawTurkey(ctx, game);
  if (particles) drawParticles(ctx, particles);
  drawHUD(ctx, game);
  drawBanner(ctx, game);
  if (game.screen === 'paused') drawPaused(ctx);
  if (game.screen === 'caught' || game.screen === 'escaped') drawEnd(ctx, game);
}
