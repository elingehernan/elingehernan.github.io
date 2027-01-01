'use strict';
/* =========================================================
   CONTROLES — pensados para el museo: palanca (joystick) + botones
   - Mando/joystick USB (Gamepad API): palanca o cruceta = mover,
     Botón A (0 ó 2) = aletear / aceptar, Botón B (1 ó 3) = esquivar / correr / volver,
     Start/Select = pausa.
   - Teclado: Jugador 1 = flechas + Espacio/K (A) + Shift/L (B)
              Jugador 2 = W A S D + F (A) + G (B)
   ========================================================= */
const Input = (() => {
  const keys = new Set();
  const pressedOnce = new Set();
  const KEYMAP = [
    { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], a: ['Space', 'KeyK', 'Enter', 'NumpadEnter'], b: ['ShiftLeft', 'ShiftRight', 'KeyL', 'ControlRight'] },
    { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], a: ['KeyF', 'KeyQ'], b: ['KeyG', 'KeyE'] }
  ];
  const DEAD = .35;
  let lastActivity = performance.now();
  let prevPad = [{}, {}];
  let menuRepeat = { dir: null, until: 0 };
  let anyEdge = false;

  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code)) pressedOnce.add(e.code);
    keys.add(e.code); lastActivity = performance.now(); anyEdge = true;
    if (window.Sfx) Sfx.init();
  });
  window.addEventListener('keyup', e => { keys.delete(e.code); });
  window.addEventListener('blur', () => keys.clear());
  ['pointerdown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { lastActivity = performance.now(); if (window.Sfx) Sfx.init(); }, { passive: true }));

  function pads() {
    const list = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
    return list.sort((a, b) => a.index - b.index);
  }
  const btn = (p, i) => p && p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5);

  // Estado por jugador (se recalcula en cada fotograma)
  const state = [mk(), mk()];
  function mk() { return { x: 0, y: 0, a: false, b: false, aHit: false, bHit: false, pauseHit: false, upHit: false }; }

  function poll() {
    const ps = pads();
    anyEdge = anyEdge || false;
    for (let i = 0; i < 2; i++) {
      const st = state[i], km = KEYMAP[i], prev = prevPad[i];
      const has = arr => arr.some(k => keys.has(k));
      const hit = arr => arr.some(k => pressedOnce.has(k));
      let x = (has(km.right) ? 1 : 0) - (has(km.left) ? 1 : 0);
      let y = (has(km.down) ? 1 : 0) - (has(km.up) ? 1 : 0);
      let a = has(km.a), b = has(km.b);
      let aHit = hit(km.a), bHit = hit(km.b), upHit = hit(km.up);
      let pauseHit = i === 0 && (pressedOnce.has('KeyP') || pressedOnce.has('Escape'));
      // toques muy rápidos de dirección (para los menús)
      let dirHit = hit(km.up) ? 'up' : hit(km.down) ? 'down' : hit(km.left) ? 'left' : hit(km.right) ? 'right' : null;
      const p = ps[i];
      const cur = {};
      if (p) {
        let ax = p.axes[0] || 0, ay = p.axes[1] || 0;
        if (Math.abs(ax) < DEAD) ax = 0; if (Math.abs(ay) < DEAD) ay = 0;
        if (btn(p, 14)) ax = -1; if (btn(p, 15)) ax = 1; if (btn(p, 12)) ay = -1; if (btn(p, 13)) ay = 1;
        cur.a = btn(p, 0) || btn(p, 2) || btn(p, 4) || btn(p, 6);
        cur.b = btn(p, 1) || btn(p, 3) || btn(p, 5) || btn(p, 7);
        cur.start = btn(p, 9) || btn(p, 8);
        cur.up = ay < -.5;
        if (ax || ay || cur.a || cur.b || cur.start) lastActivity = performance.now();
        if ((cur.a && !prev.a) || (cur.start && !prev.start)) { if (window.Sfx) Sfx.init(); }
        if (cur.a && !prev.a) { aHit = true; anyEdge = true; }
        if (cur.b && !prev.b) { bHit = true; anyEdge = true; }
        if (cur.start && !prev.start) { pauseHit = true; anyEdge = true; }
        if (cur.up && !prev.up) upHit = true;
        if (Math.abs(ax) > Math.abs(x)) x = ax;
        if (Math.abs(ay) > Math.abs(y)) y = ay;
        a = a || cur.a; b = b || cur.b;
      }
      prevPad[i] = cur;
      Object.assign(st, { x: clamp(x, -1, 1), y: clamp(y, -1, 1), a, b, aHit, bHit, pauseHit, upHit, dirHit });
    }
    // Teclas extra para varios jugadores conectados por "encoder" que emulan teclado
    pressedOnce.clear();
  }

  /* Navegación de menús: cualquier jugador puede mover el foco */
  function menu() {
    const t = performance.now();
    let dir = null;
    for (const st of state) {
      if (st.y < -.5) dir = 'up'; else if (st.y > .5) dir = 'down';
      else if (st.x < -.5) dir = 'left'; else if (st.x > .5) dir = 'right';
      if (dir) break;
    }
    let move = null;
    const tap = state.find(s => s.dirHit);
    if (tap) { move = tap.dirHit; menuRepeat = { dir: tap.dirHit, until: t + 380 }; }
    else if (dir) {
      if (menuRepeat.dir !== dir) { move = dir; menuRepeat = { dir, until: t + 380 }; }
      else if (t > menuRepeat.until) { move = dir; menuRepeat.until = t + 170; }
    } else menuRepeat.dir = null;
    const ok = state.some(s => s.aHit);
    const back = state.some(s => s.bHit) || keys.has('Escape') && false;
    const pause = state.some(s => s.pauseHit);
    return { move, ok, back, pause };
  }
  return {
    poll, menu, state,
    get idleMs() { return performance.now() - lastActivity; },
    touch() { lastActivity = performance.now(); },
    padCount() { return pads().length; },
    consumeAny() { const v = anyEdge; anyEdge = false; return v; }
  };
})();
