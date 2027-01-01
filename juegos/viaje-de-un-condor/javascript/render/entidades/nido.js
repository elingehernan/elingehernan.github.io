import { proy, elipse, poligono } from '../base.js';
import { NIDO_ALTO } from '../../config.js';
import { dibujarCondor } from './condor.js';

const ANCHO_RISCO = 36, ALTO_RISCO = 38;
const GRIETAS = [-23, -15, -6, 8, 17, 27], PIEDRAS = [-31, -24, -19, 17, 22, 29, 34], MATAS = [-28, -20, 14, 25, 32];

/** Altura del risco en x: ancho abajo, estrecho arriba, con picos y muescas (determinista). */
const perfil = x => Math.max(0.5, ALTO_RISCO * (1 - (Math.abs(x) / ANCHO_RISCO) ** 1.5) + 3 * Math.sin(x * 1.7) + 2 * Math.sin(x * 0.55 + 1));

function risco(c, z) {
  const { g } = c, P = (x, y) => proy(c, x, y, z), pt = (x, y) => { const p = P(x, y); return [p.x, p.y]; };
  const xs = Array.from({ length: 49 }, (_, i) => -ANCHO_RISCO + i * 1.5);
  const silueta = [pt(-ANCHO_RISCO, 0), ...xs.map(x => pt(x, perfil(x))), pt(ANCHO_RISCO, 0)];
  const izq = P(-ANCHO_RISCO, 0), der = P(ANCHO_RISCO, 0), luz = g.createLinearGradient(izq.x, 0, der.x, 0);
  luz.addColorStop(0, '#7d6d5e'); luz.addColorStop(0.5, '#6a5b50'); luz.addColorStop(1, '#4b3f37');
  g.save(); g.beginPath(); silueta.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fillStyle = luz; g.fill(); g.clip();
  [5, 11, 17, 24, 31].forEach((h, i) => poligono(g, i % 2 ? 'rgba(255,235,210,.08)' : 'rgba(0,0,0,.15)', [pt(-ANCHO_RISCO, h), pt(ANCHO_RISCO, h + 2.5), pt(ANCHO_RISCO, h + 4.5), pt(-ANCHO_RISCO, h + 2)]));   // estratos
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = Math.max(1, 0.12 * P(0, 0).s);
  GRIETAS.forEach((x, i) => { const a = P(x, 4 + i * 2), b = P(x + 1.1, 15 + i * 3); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); });
  g.restore();
  for (const x of PIEDRAS) { const p = P(x, 0.3); elipse(g, p.x, p.y, 1.3 * p.s, 0.6 * p.s, '#6f655c'); }     // derrubio al pie
  for (const x of MATAS) { const p = P(x, 0.6); elipse(g, p.x, p.y, 1.8 * p.s, 0.9 * p.s, '#55703f'); elipse(g, p.x - 0.4 * p.s, p.y - 0.4 * p.s, 1.1 * p.s, 0.6 * p.s, '#7a9a58'); }
}

function repisa(c, z) {
  const { g } = c, P = (x, y) => proy(c, x, y, z), pt = (x, y) => { const p = P(x, y); return [p.x, p.y]; }, y = NIDO_ALTO - 1;
  poligono(g, '#5a4a3c', [pt(-9, y), pt(9, y), pt(7, y - 2.4), pt(-7, y - 2.4)]);                    // cara de la repisa
  poligono(g, '#a08a6c', [pt(-9.6, y + 0.1), pt(9.6, y + 0.1), pt(9, y - 0.35), pt(-9, y - 0.35)]);   // borde iluminado
  g.strokeStyle = '#8a9a4a'; g.lineWidth = Math.max(1, 0.1 * P(0, 0).s); g.lineCap = 'round';
  for (const x of [-9, -8.2, 8.3, 9.1]) for (const d of [-0.3, 0, 0.3]) { const a = P(x, y + 0.1), b = P(x + d, y + 1.0); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
}

export function dibNido(c, o) {
  if (o.z - c.cam.z < 1.5) return;
  const { g } = c;
  risco(c, o.z); repisa(c, o.z);
  const n = proy(c, 0, NIDO_ALTO + 0.4, o.z);
  elipse(g, n.x, n.y - 0.6 * n.s, 4.5 * n.s, 2.2 * n.s, 'rgba(0,0,0,.22)');                                           // sombra del hueco tras el nido
  elipse(g, n.x, n.y, 2.2 * n.s, 0.7 * n.s, '#a58b5a'); elipse(g, n.x, n.y + 0.1 * n.s, 1.7 * n.s, 0.45 * n.s, '#8a7248');       // nido de palos
  elipse(g, n.x - 0.5 * n.s, n.y - 0.2 * n.s, 0.25 * n.s, 0.35 * n.s, '#f5f1e6'); elipse(g, n.x - 0.57 * n.s, n.y - 0.3 * n.s, 0.07 * n.s, 0.1 * n.s, 'rgba(255,255,255,.7)');   // huevo
  const h = proy(c, 1.2, NIDO_ALTO + 1.5, o.z);
  dibujarCondor(g, h.x, h.y, h.s * 0.9, { sexo: 'hembra', plegado: true });                                         // la hembra espera en el nido
}
