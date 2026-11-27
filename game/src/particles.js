// Gobble Dash — cosmetic particles: feathers, corn sparkles, dust puffs.
// Visual only: never read by the rules, never affects the score.
export function createParticles() {
  return [];
}

export function burstFeathers(particles, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 160;
    particles.push({
      kind: 'feather', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.7 + Math.random() * 0.5, age: 0,
      rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 9,
      size: 5 + Math.random() * 7,
    });
  }
}

export function burstCorn(particles, x, y) {
  for (let i = 0; i < 8; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 110;
    particles.push({
      kind: 'spark', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.4 + Math.random() * 0.3, age: 0,
      rot: 0, vr: 0, size: 3 + Math.random() * 3,
    });
  }
}

export function burstDust(particles, x, y) {
  for (let i = 0; i < 5; i++) {
    particles.push({
      kind: 'dust', x: x + (Math.random() - 0.5) * 30, y,
      vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 30,
      life: 0.4 + Math.random() * 0.3, age: 0,
      rot: 0, vr: 0, size: 4 + Math.random() * 5,
    });
  }
}

export function updateParticles(particles, dt) {
  for (const p of particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
    p.vx *= 1 - 1.6 * dt;
    p.rot += p.vr * dt;
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    if (particles[i].age >= particles[i].life) particles.splice(i, 1);
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const a = Math.max(0, 1 - p.age / p.life);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === 'feather') {
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98f4e';
      ctx.beginPath();
      ctx.ellipse(-p.size * 0.2, 0, p.size * 0.55, p.size * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#c9b18a';
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
