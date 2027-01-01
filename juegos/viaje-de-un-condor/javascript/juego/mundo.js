/* Creación del mundo de un nivel. Un "mundo" es la sesión completa de un jugador:
   su cóndor, las entidades del nivel, su cámara, puntos y entrada. Sin dependencias del DOM. */
import { NIVELES } from '../datos/niveles.js';
import { VIDAS, TRAMO_ATERRIZAJE } from '../config.js';
import { PAISAJES } from '../datos/paisajes.js';
import { rnd } from '../util.js';

/** Elige una clase según su peso: [[clase, peso], …]. */
function ponderado(tabla) {
  let r = Math.random() * tabla.reduce((a, [, w]) => a + w, 0);
  for (const [clase, w] of tabla) { if ((r -= w) < 0) return clase; }
  return tabla[0][0];
}

/* Escala (min, max) de cada clase de decorado; las demás usan ESCALA_BASE. */
const ESCALA_BASE = [0.8, 1.35], ESCALA = { persona: [1.25, 1.5], oveja: [0.85, 1.1], vaca: [0.95, 1.1], casa: [1, 1.3] };
const DENSIDAD = 1.25;                                 // elementos de decorado por unidad de recorrido
const FRANJA_CERCANA = 0.55;                           // parte del decorado que va junto al carril (x de 6 a 26); el resto llena los bordes de pantalla
const GRUPOS = { oveja: [3, 5], vaca: [2, 3] };        // animales que van juntos: [mín, máx]
const CADENAS = { muro: [3, 5] };                      // tramos seguidos de 6,4 unidades

export const crearEntrada = () => ({ izq: false, der: false, aleteo: false, pica: false, tx: null });

/** `herencia`: lo que pasa de un nivel al siguiente (vidas, puntos, datos descubiertos, entrada...). */
export function crearMundo(nivel, { vidas = VIDAS, descubiertos = new Set(), nombre = '', entrada = crearEntrada(), puntos = 0, estrellas = 0, comidas = 0, limpio = 0, sexo = 'macho', compa = false } = {}) {
  const cfg = NIVELES[nivel];
  const p = { tipo: 'jugador', sexo, x: 0, y: 12, z: 0, vx: 0, vy: 0, energia: 100, vidas, invul: 0, cd: 0, aleteo: 0, suelo: false, enTermica: false };
  const ents = [], termicas = [];
  const reparto = (n, fn, hasta = cfg.largo - 40) => { const paso = (hasta - 50) / n; for (let i = 0; i < n; i++) fn(50 + paso * (i + rnd(0.1, 0.9)), paso); };

  const AYUDA = 30;                                       // largo de la térmica que ayuda a subir al risco
  reparto(cfg.termicas, z => { const t = { tipo: 'termica', x: rnd(-9, 9), z, r: 3.4, len: 14 }; termicas.push(t); ents.push(t); }, cfg.largo - TRAMO_ATERRIZAJE - AYUDA - 14);
  const fin = { tipo: 'termica', x: 0, z: cfg.largo - TRAMO_ATERRIZAJE - AYUDA, r: 4, len: AYUDA };   // termina donde empieza el tramo de aterrizaje
  termicas.push(fin); ents.push(fin);
  reparto(cfg.carronas, z => ents.push({ tipo: 'carrona', x: rnd(-9, 9), z, veneno: false, v: Math.random() }));
  reparto(cfg.venenos, z => ents.push({ tipo: 'carrona', x: rnd(-9, 9), z: z + 11, veneno: true, v: Math.random() }));
  const tormentas = [];
  reparto(cfg.tormentas || 0, z => {
    const r = rnd(9, 12), o = { tipo: 'tormenta', x: rnd(-6, 6), y: rnd(17, 21), z: z + rnd(0, 10), r, estado: 'espera', t: 0, mx: 0, rx: 0, semilla: 0,
      puffs: Array.from({ length: 7 }, (_, k) => ({ dx: (k - 3) * r * 0.3 + rnd(-1, 1), dy: rnd(-0.2, 0.2) * r, r: r * rnd(0.32, 0.5) })) };
    tormentas.push(o); ents.push(o);
  });
  const cazadores = [];
  reparto(cfg.cazadores || 0, z => {
    const lado = Math.random() < 0.5 ? -1 : 1, o = { tipo: 'cazador', x: lado * rnd(8, 15), z: z + rnd(0, 12), estado: 'espera', t: 0, mx: 0, my: 0, mvy: 0 };
    cazadores.push(o); ents.push(o);
  });
  reparto(cfg.cables, z => ents.push({ tipo: 'cable', x: 0, z: z + 5, y: rnd(5, 12) }));
  // Paisaje: elementos a los lados del carril, lugares especiales y nubes
  const pais = PAISAJES[cfg.id], lado = () => (Math.random() < 0.5 ? -1 : 1), largo = cfg.largo + 40;
  const decor = (clase, extra = {}) => ents.push({ tipo: 'decor', clase, s: rnd(...(ESCALA[clase] ?? ESCALA_BASE)), v: Math.random(), dir: lado(), ...extra });
  const entre = ([min, max]) => Math.floor(rnd(min, max + 1));
  for (let i = 0; i < Math.round(largo * DENSIDAD); i++) {
    const cerca = Math.random() < FRANJA_CERCANA;
    decor(ponderado(pais.decor), { x: lado() * (cerca ? rnd(6, 26) : rnd(26, 62)), z: rnd(0, largo) });
  }
  for (const [clase, n] of pais.lugares) for (let i = 0; i < Math.round(n * cfg.largo / 500); i++) {
    const extra = { z: rnd(20, largo), x: lado() * rnd(clase === 'ave' ? 0 : 9, clase === 'laguna' ? 34 : 40) };
    if (clase === 'laguna') { extra.r = rnd(5, 10); extra.x = lado() * rnd(extra.r + 6, 40); }
    if (clase === 'ave') extra.y = rnd(7, 22);
    if (GRUPOS[clase]) for (let k = entre(GRUPOS[clase]); k > 0; k--) decor(clase, { z: extra.z + rnd(-3, 3), x: extra.x + rnd(-2.5, 2.5) });
    else if (CADENAS[clase]) for (let k = entre(CADENAS[clase]) - 1; k >= 0; k--) decor(clase, { z: extra.z + k * 6.4, x: extra.x });
    else decor(clase, extra);
    if (clase === 'casa') {                          // un rincón con vida: árboles y, a veces, alguien frente a la casa
      for (let k = entre([1, 2]); k > 0; k--) decor('eucalipto', { z: extra.z + rnd(-3, 3), x: extra.x + Math.sign(extra.x) * rnd(2.8, 4.5) });
      if (Math.random() < 0.6) decor('persona', { z: extra.z - rnd(2, 3.5), x: extra.x + rnd(-2, 2) });
    }
  }
  for (let i = 0; i < Math.round(pais.nubes * cfg.largo / 400); i++) {      // nubes en el cielo, a distintas alturas
    const r = rnd(7, 15);
    ents.push({ tipo: 'nube', x: rnd(-75, 75), y: rnd(26, 46), z: rnd(40, largo), r, v: Math.random(),
      puffs: Array.from({ length: 6 }, (_, k) => ({ dx: (k - 2.5) * r * 0.32 + rnd(-1, 1), dy: rnd(-0.18, 0.2) * r, r: r * rnd(0.3, 0.5) })) });
  }
  ents.push({ tipo: 'nido', x: 0, z: cfg.largo });
  ents.sort((a, b) => a.z - b.z);   // orden por z: permite buscar y dibujar por ventana

  // Compañera (cóndor hembra) que guía hacia las térmicas; solo en modo un jugador
  const acompanante = compa ? { tipo: 'compa', x: 3, y: 14, z: 18, vx: 0 } : null;
  return { nivel, cfg, p, ents, tormentas, cazadores, balas: [], flash: 0, compa: acompanante, termicas, cam: { x: 0, y: 4, z: 0 }, tiempo: 0,
    puntos, estrellas, comidas, limpio, descubiertos, entrada, nombre, terminado: false, fin: null };
}

/** Datos que se conservan al pasar al nivel siguiente. */
export const herencia = m => ({ vidas: m.p.vidas, descubiertos: m.descubiertos, nombre: m.nombre, entrada: m.entrada,
  puntos: m.puntos, estrellas: m.estrellas, comidas: m.comidas, limpio: m.limpio });
