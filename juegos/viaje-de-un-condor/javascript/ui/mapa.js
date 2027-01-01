/* Mapa de Ecuador semi 3D: cada nivel es un lugar real de los Andes; se desbloquean de norte a sur.
   El relieve se pinta una vez en un canvas (render/mapa3d.js); la ruta, los postes y los rótulos son SVG encima y los
   lugares son botones HTML, para que el texto sea legible y se pueda enfocar con teclado, toque o Arduino. */
import { $ } from '../util.js';
import { NIVELES } from '../datos/niveles.js';
import { CONTORNO, ISLAS_COSTA, ISLAS, VECINOS } from '../datos/geografia.js';
import { LIMITES_PROVINCIALES } from '../datos/provincias.js';
import { sumar } from '../juego/progreso.js';
import { alturaTerreno, crearTerreno, crearVista } from '../render/relieve.js';
import { pintarMapa3D } from '../render/mapa3d.js';

const CAM = crearVista(), ANCHO = CAM.ancho, ALTO = CAM.alto;
const RESOLUCION = 2;          // píxeles del canvas por unidad de la vista: nítido en pantallas de alta densidad
const ALZADO = 16;             // los marcadores flotan sobre la cumbre, con un poste hasta el suelo
const PELIGROS = { cables: 'Cables', venenos: 'Veneno', cazadores: 'Cazadores', tormentas: 'Tormentas' };
const LADO = ['der', 'der', 'izq', 'der', 'izq', 'der'];                // lado de la etiqueta para que no se solapen
const ROTULOS = [['Océano Pacífico', -80.95, -3.6], ['Colombia', -75.6, 1.35], ['Perú', -76.6, -4.95]];   // [texto, lon, lat]

const RADIO_CERCA = 3.2;       // en rem: al acercar el cursor a este radio de un lugar se muestra su número y su nombre

let run = null, seleccion = 0, cercano = -1, alElegir = () => {}, pintado = false;

const pos = ([x, y]) => `left:${(x / ANCHO * 100).toFixed(2)}%;top:${(y / ALTO * 100).toFixed(2)}%`;
const xy = ([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1);

/** Dónde se dibuja un nivel: su lugar real, sobre el relieve. */
const sitio = n => { const h = alturaTerreno(n.lon, n.lat); return { base: CAM.proyectar(n.lon, n.lat, h), punta: CAM.proyectar(n.lon, n.lat, h, ALZADO) }; };

/** Tramo de la ruta entre dos niveles, siguiendo el terreno. */
function tramo(a, b) {
  const pts = [];
  for (let k = 0; k <= 16; k++) { const t = k / 16, lo = a.lon + (b.lon - a.lon) * t, la = a.lat + (b.lat - a.lat) * t; pts.push(CAM.proyectar(lo, la, alturaTerreno(lo, la), 6)); }
  return 'M' + pts.map(xy).join('L');
}

function capaSvg(sitios) {
  const postes = sitios.map(({ base, punta }) => `<ellipse class="sombra-poste" cx="${base[0].toFixed(1)}" cy="${base[1].toFixed(1)}" rx="8" ry="3.5"/><line class="poste" x1="${base[0].toFixed(1)}" y1="${base[1].toFixed(1)}" x2="${punta[0].toFixed(1)}" y2="${punta[1].toFixed(1)}"/>`).join('');
  const tramos = NIVELES.slice(0, -1).map((n, i) => `<path class="tramo" d="${tramo(n, NIVELES[i + 1])}"/>`).join('');
  return `<svg class="mapa-capa" viewBox="0 0 ${ANCHO} ${ALTO}" aria-hidden="true">${postes}<g id="mapaRuta">${tramos}</g></svg>`;
}

/** Recuadro de Galápagos (no entra en la ventana del mapa): mismas unidades de grado que el continente. */
function galapagos() {
  const islas = ISLAS.map(p => 'M' + p.map(([lo, la]) => xy([(lo + 91.9) * 80 + 18, (0.3 - la) * 80 + 14])).join('L') + 'Z');
  return `<div class="mapa-gal"><svg viewBox="0 0 236 170" aria-hidden="true"><rect class="recuadro" x="2" y="2" width="232" height="166"/>${islas.map(d => `<path class="tierra" d="${d}"/>`).join('')}</svg><span class="mapa-rotulo">Islas Galápagos</span></div>`;
}

/** Pinta el relieve (una sola vez; tarda unas décimas de segundo, por eso no se hace al cargar la página). */
function pintar() {
  const canvas = document.querySelector('.mapa-relieve');
  if (pintado || !canvas) return;
  pintado = true;
  pintarMapa3D(canvas, CAM, crearTerreno([CONTORNO, ...ISLAS_COSTA]),
    { contorno: CONTORNO, islas: ISLAS_COSTA, vecinos: Object.values(VECINOS).flat(), limites: LIMITES_PROVINCIALES });
}

/** Construye el mapa una sola vez (la geografía no cambia). */
export function crearMapa(elegir) {
  alElegir = elegir;
  const lienzo = $('mapaLienzo'), sitios = NIVELES.map(sitio);
  lienzo.style.aspectRatio = `${ANCHO} / ${ALTO}`; lienzo.style.setProperty('--mapa-prop', ANCHO / ALTO);
  lienzo.innerHTML = `<canvas class="mapa-relieve" width="${ANCHO * RESOLUCION}" height="${ALTO * RESOLUCION}" aria-hidden="true"></canvas>${capaSvg(sitios)}${galapagos()}`
    + ROTULOS.map(([t, lo, la]) => `<span class="mapa-rotulo rotulo-mar" style="${pos(CAM.proyectar(lo, la))}">${t}</span>`).join('');
  const ol = document.createElement('div'); ol.className = 'mapa-nodos'; ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Niveles');
  NIVELES.forEach((n, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'nodo ' + LADO[i]; b.dataset.n = i; b.style.cssText = pos(sitios[i].punta);
    b.innerHTML = `<span class="pin"><b>${i + 1}</b></span><span class="nodo-nombre">${n.lugar}</span>`;
    b.addEventListener('click', () => { seleccionar(i); alElegir(i); });
    b.addEventListener('focus', () => seleccionar(i)); b.addEventListener('mouseenter', () => acercar(i));
    ol.append(b);
  });
  lienzo.append(ol);
  // Marcadores pequeños (casi juntos en el mapa): el número y el nombre aparecen en el más cercano al cursor, sin tener que acertarle.
  lienzo.addEventListener('pointermove', e => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    let mejor = -1, dmin = RADIO_CERCA * rem;
    document.querySelectorAll('.nodo').forEach((b, i) => {
      const r = b.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d < dmin) { dmin = d; mejor = i; }
    });
    acercar(mejor);
  });
  lienzo.addEventListener('pointerleave', () => acercar(-1));
  lienzo.addEventListener('click', e => { if (cercano >= 0 && !e.target.closest('.nodo')) { seleccionar(cercano); alElegir(cercano); } });
  (window.requestIdleCallback ?? (f => setTimeout(f, 300)))(pintar);
}

/** Resalta (número y nombre visibles) el lugar al que se acerca el cursor; -1 si no hay ninguno. */
function acercar(i) {
  if (i === cercano) return;
  cercano = i;
  document.querySelectorAll('.nodo').forEach((b, k) => b.classList.toggle('cerca', k === i));
  if (i >= 0) seleccionar(i);
}

/** Muestra el estado del progreso en el mapa. */
export function actualizarMapa(r, elegido) {
  pintar();
  run = r; seleccion = elegido;
  document.querySelectorAll('.nodo').forEach((b, i) => {
    const libre = i < run.desbloqueado, hecho = run.completados[i];
    b.className = b.className.replace(/\b(libre|bloqueado|completo|siguiente)\b/g, '').trim() + ' ' + (hecho ? 'completo' : libre ? 'libre' : 'bloqueado') + (libre && !hecho && i === run.desbloqueado - 1 ? ' siguiente' : '');
    b.setAttribute('aria-label', `Nivel ${i + 1}: ${NIVELES[i].lugar}. ${hecho ? 'Completado' : libre ? 'Disponible' : 'Bloqueado'}`);
  });
  document.querySelectorAll('#mapaRuta .tramo').forEach((t, i) => t.classList.toggle('abierto', i + 1 < run.desbloqueado));
  seleccionar(elegido);
}

export const nodoSeleccionado = () => document.querySelector(`.nodo[data-n="${seleccion}"]`);

function seleccionar(i) {
  if (!run) return;
  seleccion = i; const n = NIVELES[i], libre = i < run.desbloqueado;
  document.querySelectorAll('.nodo').forEach((b, k) => b.classList.toggle('sel', k === i));
  $('mapaProvincia').textContent = n.provincia;
  $('mapaNombre').textContent = (i + 1) + '. ' + n.lugar;
  $('mapaTexto').textContent = libre ? n.descripcion : 'Bloqueado: completa antes «' + NIVELES[i - 1].lugar + '».';
  const pel = Object.entries(PELIGROS).filter(([k]) => n[k] > 0).map(([, t]) => `<li>${t}</li>`).join('');
  $('mapaPeligros').innerHTML = libre ? pel : '';
  $('mapaRecord').replaceChildren();
  if (libre) run.jug.forEach((j, k) => {
    const p = document.createElement('p'), est = j.estrellas[i];
    p.textContent = (run.nombres.length > 1 ? run.nombres[k] + ': ' : 'Récord: ') + (run.completados[i] ? j.puntos[i] + ' pts · ' + '★'.repeat(Math.min(3, est)) + '☆'.repeat(Math.max(0, 3 - est)) : 'sin completar');
    $('mapaRecord').append(p);
  });
  const total = run.jug.map(j => sumar(j.puntos));
  $('mapaTotal').textContent = run.nombres.length > 1 ? run.nombres.map((nm, k) => nm + ' ' + total[k]).join(' · ') : total[0] + ' puntos';
}
