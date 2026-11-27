// Gobble Dash — the loop: screens, input, sound, particles, and the ?shot=
// staging hook the screenshots use. Loads as an ES module from index.html.
import { VIEW_H, VIEW_W } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import {
  burstCorn, burstDust, burstFeathers, createParticles, updateParticles,
} from './particles.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { createGame, restartRun, startRun, step } from './turkey.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 1) || 1;

const audio = createAudio();
const input = createInput();
const particles = createParticles();

let game;
if (shotName) {
  // Deterministic staged scene: render it frozen, no loop updates.
  game = stageShot(shotName, seed);
  drawGame(ctx, game, particles);
  window.__game = game;
  window.__shotReady = true;
} else {
  game = createGame(seed);
  input.attach(canvas, () => {
    audio.unlock();
    if (game.screen === 'title') game = startRun(game);
    else if (game.screen === 'caught' || game.screen === 'escaped') game = restartRun(game);
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(1 / 30, Math.max(0.001, (now - last) / 1000));
    last = now;
    if (input.pressed.mute) {
      audio.setMuted(!audio.isMuted());
      game.muted = audio.isMuted();
    }
    if (input.pressed.pause && (game.screen === 'playing' || game.screen === 'paused')) {
      game.screen = game.screen === 'playing' ? 'paused' : 'playing';
      audio.click();
    }
    if (input.pressed.start && game.screen === 'title') {
      audio.unlock();
      game = startRun(game);
      audio.gobble();
    }
    if (input.pressed.restart && (game.screen === 'caught' || game.screen === 'escaped')) {
      game = restartRun(game);
      audio.gobble();
    }
    if (game.screen === 'playing') {
      const held = {
        jump: input.pressed.jump || input.held.jump,
        duck: input.held.duck,
        sprint: input.held.sprint,
        slow: input.held.slow,
      };
      const wasAir = !game.turkey.onGround;
      const events = step(game, held, dt);
      for (const e of events) {
        if (e === 'jump') { audio.jump(); burstDust(particles, 300, 620); }
        else if (e === 'corn') { audio.corn(); burstCorn(particles, 300, game.turkey.y - 40); }
        else if (e === 'dodge') audio.dodge();
        else if (e === 'throw') audio.throwKnife();
        else if (e === 'hit') { audio.hit(); burstFeathers(particles, 300, game.turkey.y - 30, 10); }
        else if (e === 'caught') audio.caught();
        else if (e === 'escaped') audio.escaped();
        else if (e === 'leg') audio.leg();
      }
      if (wasAir && game.turkey.onGround) burstDust(particles, 300, 620);
    }
    updateParticles(particles, dt);
    drawGame(ctx, game, particles);
    input.clearPressed();
    window.__game = game;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
