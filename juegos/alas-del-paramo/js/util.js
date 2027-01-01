'use strict';
/* =========================================================
   Utilidades generales: azar con semilla, ruido, colores
   ========================================================= */
const W = 1600, H = 900;           // resolución interna del juego (16:9)

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - (1 - t) * (1 - t);
const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const TAU = Math.PI * 2;

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}

/* ---------- Ruido de valor (rápido, determinista) ---------- */
function hash2(x, y, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise2(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm2(x, y, s, oct = 4) {
  let sum = 0, amp = .5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { sum += amp * vnoise2(x * f, y * f, s + i * 17); norm += amp; amp *= .5; f *= 2.03; }
  return sum / norm;
}
function vnoise1(x, s) {
  const xi = Math.floor(x), xf = x - xi, u = xf * xf * (3 - 2 * xf);
  return lerp(hash2(xi, 0, s), hash2(xi + 1, 0, s), u);
}
function fbm1(x, s, oct = 5) {
  let sum = 0, amp = .5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { sum += amp * vnoise1(x * f, s + i * 31); norm += amp; amp *= .5; f *= 2.1; }
  return sum / norm;
}

/* ---------- Colores ---------- */
function hex(c) {
  if (Array.isArray(c)) return c;
  c = c.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}
function mixRGB(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgbStr(c, a = 1) { return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; }
function mixHex(a, b, t, alpha = 1) { return rgbStr(mixRGB(hex(a), hex(b), t), alpha); }

/* ---------- Almacenamiento seguro ---------- */
const Store = {
  get(k, def) { try { const v = localStorage.getItem('alas_paramo_' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem('alas_paramo_' + k, JSON.stringify(v)); } catch (e) { } }
};
