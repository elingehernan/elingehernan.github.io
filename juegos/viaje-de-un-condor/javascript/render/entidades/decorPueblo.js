/* Elementos con huella humana y ganado: casa, persona, oveja, vaca y muro de piedra.
   Misma firma que las clases de decor.js: (c, o, q) con q = punto proyectado del pie { x, y, s }. */
import { proy, elipse, poligono } from '../base.js';

export const CLASES_PUEBLO = {
  casa(c, o, q) {                                                // de adobe, ladrillo o bloque, con techo de teja o zinc
    const { g } = c, u = q.s * o.s, v = o.v, P = (x, y) => [q.x + x * u, q.y - y * u];
    const [pared, sombra, techo] = v < 0.34 ? ['#efe4cc', '#c9bc9f', '#a8452b'] : v < 0.67 ? ['#cfa874', '#a8855a', '#9c3f2a'] : ['#b8654a', '#94513b', '#7f8b93'];
    elipse(g, q.x, q.y, 2.1 * u, 0.35 * u, 'rgba(0,0,0,.25)');
    poligono(g, pared, [P(-1.6, 0), P(1.6, 0), P(1.6, 1.7), P(-1.6, 1.7)]);
    poligono(g, sombra, [P(0.8, 0), P(1.6, 0), P(1.6, 1.7), P(0.8, 1.7)]);
    if (v > 0.5) poligono(g, '#6b5a4c', [P(0.9, 2.4), P(1.25, 2.4), P(1.25, 3.4), P(0.9, 3.4)]);        // chimenea
    poligono(g, techo, [P(-2.0, 1.55), P(2.0, 1.55), P(1.35, 3.0), P(-1.35, 3.0)]);
    poligono(g, 'rgba(255,255,255,.14)', [P(-1.35, 3.0), P(1.35, 3.0), P(1.2, 2.75), P(-1.2, 2.75)]);
    poligono(g, 'rgba(0,0,0,.2)', [P(-1.6, 1.55), P(1.6, 1.55), P(1.6, 1.35), P(-1.6, 1.35)]);        // sombra del alero
    poligono(g, '#3b2a1c', [P(-0.95, 0), P(-0.3, 0), P(-0.3, 1.15), P(-0.95, 1.15)]);
    poligono(g, '#2f4256', [P(0.05, 0.75), P(0.6, 0.75), P(0.6, 1.25), P(0.05, 1.25)]);
    poligono(g, '#9ec3d6', [P(0.1, 0.8), P(0.55, 0.8), P(0.55, 1.2), P(0.1, 1.2)]);
  },
  persona(c, o, q) {                                             // campesino con poncho y sombrero, o campesina con anaco y rebozo
    const { g } = c, u = q.s * o.s, v = o.v, i = Math.floor(v * 6), mujer = i > 2, k = i % 3, P = (x, y) => [q.x + x * u, q.y - y * u];
    const color = ['#b83a2e', '#2f5d8a', '#4a7a3a'][k];
    elipse(g, q.x, q.y, 0.5 * u, 0.12 * u, 'rgba(0,0,0,.25)');
    if (mujer) {
      poligono(g, '#26364f', [P(-0.28, 0.75), P(0.28, 0.75), P(0.5, 0.1), P(-0.5, 0.1)]);              // anaco
      poligono(g, '#c2417a', [P(-0.5, 0.1), P(0.5, 0.1), P(0.52, 0), P(-0.52, 0)]);
      poligono(g, '#f3efe6', [P(-0.24, 1.2), P(0.24, 1.2), P(0.28, 0.75), P(-0.28, 0.75)]);            // blusa
      poligono(g, color, [P(-0.34, 1.2), P(0.34, 1.2), P(0.3, 0.92), P(-0.3, 0.92)]);                  // rebozo
      if (k === 0) poligono(g, '#d9c28a', [P(-0.3, 1.3), P(0.3, 1.3), P(0.34, 1.0), P(-0.34, 1.0)]);   // lleva un fardo a la espalda
    } else {
      poligono(g, '#3a3a4a', [P(-0.2, 0.7), P(-0.03, 0.7), P(-0.03, 0), P(-0.2, 0)]);
      poligono(g, '#3a3a4a', [P(0.03, 0.7), P(0.2, 0.7), P(0.2, 0), P(0.03, 0)]);
      poligono(g, color, [P(-0.26, 1.2), P(0.26, 1.2), P(0.44, 0.55), P(-0.44, 0.55)]);                // poncho
      poligono(g, 'rgba(255,255,255,.35)', [P(-0.4, 0.66), P(0.4, 0.66), P(0.44, 0.55), P(-0.44, 0.55)]);
    }
    elipse(g, q.x, q.y - 1.36 * u, 0.15 * u, 0.17 * u, '#c98b5e');
    const sombrero = mujer ? '#efe6cf' : '#3b332c';
    elipse(g, q.x, q.y - 1.48 * u, 0.36 * u, 0.07 * u, sombrero);
    poligono(g, sombrero, [P(-0.17, 1.48), P(0.17, 1.48), P(0.13, 1.72), P(-0.13, 1.72)]);
  },
  oveja(c, o, q) {
    const { g } = c, u = q.s * o.s * 0.9, d = o.dir;
    elipse(g, q.x, q.y, 0.9 * u, 0.16 * u, 'rgba(0,0,0,.22)');
    g.strokeStyle = '#3d332b'; g.lineWidth = Math.max(1, 0.1 * u); g.lineCap = 'round';
    for (const dx of [-0.4, -0.2, 0.25, 0.45]) { g.beginPath(); g.moveTo(q.x + dx * u, q.y - 0.5 * u); g.lineTo(q.x + dx * u, q.y); g.stroke(); }
    for (const [dx, dy, r] of [[-0.35, 0.8, 0.42], [0.35, 0.8, 0.42], [0, 0.95, 0.45], [0, 0.7, 0.45]]) elipse(g, q.x + dx * u, q.y - dy * u, r * u, r * 0.8 * u, '#ece6d6');
    elipse(g, q.x, q.y - 0.62 * u, 0.7 * u, 0.2 * u, 'rgba(0,0,0,.08)');
    elipse(g, q.x + d * 0.65 * u, q.y - 0.82 * u, 0.2 * u, 0.17 * u, '#3d332b');
  },
  vaca(c, o, q) {
    const { g } = c, u = q.s * o.s * 0.95, d = o.dir, blanca = o.v < 0.5, cuerpo = blanca ? '#f1ede4' : '#3a3532', mancha = blanca ? '#2b2724' : '#e9e3d6';
    elipse(g, q.x, q.y, 1.2 * u, 0.2 * u, 'rgba(0,0,0,.22)');
    g.strokeStyle = '#2b2724'; g.lineWidth = Math.max(1, 0.14 * u); g.lineCap = 'round';
    for (const dx of [-0.65, -0.4, 0.45, 0.7]) { g.beginPath(); g.moveTo(q.x + dx * u, q.y - 0.7 * u); g.lineTo(q.x + dx * u, q.y); g.stroke(); }
    g.lineWidth = Math.max(1, 0.06 * u); g.beginPath(); g.moveTo(q.x - d * 0.95 * u, q.y - 1.15 * u); g.lineTo(q.x - d * 1.05 * u, q.y - 0.5 * u); g.stroke();   // cola
    elipse(g, q.x, q.y - 1.05 * u, 1.0 * u, 0.52 * u, cuerpo);
    elipse(g, q.x - 0.3 * u, q.y - 1.15 * u, 0.32 * u, 0.22 * u, mancha); elipse(g, q.x + 0.35 * u, q.y - 0.9 * u, 0.26 * u, 0.2 * u, mancha);
    elipse(g, q.x + d * 1.05 * u, q.y - 1.25 * u, 0.3 * u, 0.24 * u, cuerpo); elipse(g, q.x + d * 1.25 * u, q.y - 1.15 * u, 0.14 * u, 0.1 * u, '#d9a0a0');
  },
  muro(c, o) {                                                   // tramo de muro de piedra a lo largo del vuelo
    const { g } = c, d = 3.2, cerca = o.z - d, lejos = o.z + d; if (cerca - c.cam.z < 2) return;
    const pt = (h, z) => { const p = proy(c, o.x, h, z); return [p.x, p.y]; };
    poligono(g, '#857f73', [pt(0, cerca), pt(0, lejos), pt(0.9, lejos), pt(0.9, cerca)]);
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = Math.max(1, 0.05 * proy(c, o.x, 0, o.z).s);
    for (const h of [0.3, 0.6]) { const [ax, ay] = pt(h, cerca), [bx, by] = pt(h, lejos); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
    poligono(g, '#a39d90', [pt(0.9, cerca), pt(0.9, lejos), pt(1.0, lejos), pt(1.0, cerca)]);
  }
};
