// Gobble Dash — keyboard + mouse input. One job: turn keys and clicks into
// the input object the rules read. Edge-triggered presses are consumed per frame.
export function createInput() {
  const held = {
    jump: false, duck: false, sprint: false, slow: false,
  };
  const pressed = { jump: false, start: false, pause: false, restart: false, mute: false };
  const keys = new Set();

  function keyToAction(code) {
    switch (code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW': return 'jump';
      case 'ArrowDown':
      case 'KeyS': return 'duck';
      case 'ArrowRight':
      case 'KeyD': return 'sprint';
      case 'ArrowLeft':
      case 'KeyA': return 'slow';
      default: return null;
    }
  }

  function onKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys.add(e.code);
    const action = keyToAction(e.code);
    if (action) {
      held[action] = true;
      if (action === 'jump') pressed.jump = true;
    }
    if (e.code === 'Enter') pressed.start = true;
    if (e.code === 'KeyP' || e.code === 'Escape') pressed.pause = true;
    if (e.code === 'KeyR') pressed.restart = true;
    if (e.code === 'KeyM') pressed.mute = true;
  }

  function onKeyUp(e) {
    keys.delete(e.code);
    const action = keyToAction(e.code);
    if (action) held[action] = false;
  }

  function attach(canvas, onClick) {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      pressed.jump = true;
      held.jump = true;
      if (onClick) onClick(e);
    });
    canvas.addEventListener('pointerup', () => {
      held.jump = false;
    });
    window.addEventListener('blur', () => {
      keys.clear();
      held.jump = false;
      held.duck = false;
      held.sprint = false;
      held.slow = false;
    });
  }

  function clearPressed() {
    pressed.jump = false;
    pressed.start = false;
    pressed.pause = false;
    pressed.restart = false;
    pressed.mute = false;
  }

  return { held, pressed, attach, clearPressed };
}
