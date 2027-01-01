/* Dibuja el mapa de Ecuador semi 3D en un canvas: un bloque de tierra con las dos cordilleras en relieve, nieve en
   las cumbres, límites provinciales y los países vecinos como un plano difuminado. Se pinta una sola vez (el terreno no
   cambia): los niveles, la ruta y los rótulos son HTML/SVG encima (ui/mapa.js). Usa la cámara y el terreno de relieve.js. */
import { GROSOR, alturaTerreno, colorAltura, sombra, variacion } from './relieve.js';

const rgb = (c, f = 1) => `rgb(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0})`;

/** Pinta el mapa en `canvas` (cualquier tamaño: se escala a la vista de la cámara). `geo` = { contorno, islas, vecinos, limites }. */
export function pintarMapa3D(canvas, cam, terreno, geo) {
  const { ancho, alto, proyectar, proyectarZ } = cam, esc = canvas.width / ancho;
  const g = canvas.getContext('2d');
  g.setTransform(esc, 0, 0, esc, 0, 0); g.clearRect(0, 0, ancho, alto);
  g.lineJoin = 'round'; g.lineCap = 'round';

  const mar = g.createLinearGradient(0, 0, 0, alto); mar.addColorStop(0, '#133f66'); mar.addColorStop(1, '#0a2744');
  g.fillStyle = mar; g.fillRect(0, 0, ancho, alto);

  const trazo = (poli, alzado = 0, cierra = true) => {
    g.beginPath();
    poli.forEach(([lo, la], k) => { const [x, y] = proyectar(lo, la, alturaTerreno(lo, la), alzado); k ? g.lineTo(x, y) : g.moveTo(x, y); });
    if (cierra) g.closePath();
  };

  // Países vecinos: plano plano y apagado que se desvanece hacia los bordes.
  const vec = document.createElement('canvas'); vec.width = canvas.width; vec.height = canvas.height;
  const gv = vec.getContext('2d'); gv.setTransform(esc, 0, 0, esc, 0, 0); gv.lineJoin = 'round';
  for (const poli of geo.vecinos) {
    gv.beginPath(); poli.forEach(([lo, la], k) => { const [x, y] = proyectarZ(lo, la, 0); k ? gv.lineTo(x, y) : gv.moveTo(x, y); }); gv.closePath();
    gv.fillStyle = '#2a4357'; gv.fill(); gv.strokeStyle = '#3d5a70'; gv.lineWidth = 2; gv.stroke();
  }
  gv.globalCompositeOperation = 'destination-in';
  const velo = gv.createRadialGradient(ancho * 0.5, alto * 0.55, ancho * 0.18, ancho * 0.5, alto * 0.55, ancho * 0.62);
  velo.addColorStop(0, 'rgba(0,0,0,1)'); velo.addColorStop(1, 'rgba(0,0,0,0)');
  gv.fillStyle = velo; gv.fillRect(0, 0, ancho, alto);
  g.drawImage(vec, 0, 0, ancho, alto);

  // Aguas someras alrededor de la costa y sombra del bloque sobre el mar.
  const bloque = [geo.contorno, ...geo.islas];
  g.save();
  g.shadowColor = 'rgba(80,170,220,.5)'; g.shadowBlur = 22 * esc; g.fillStyle = '#133f66';
  for (const p of bloque) { trazo(p); g.fill(); }
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10 * esc; g.shadowOffsetX = 5 * esc; g.shadowOffsetY = 9 * esc; g.fillStyle = '#0a1a2c';
  for (const p of bloque) {
    g.beginPath(); p.forEach(([lo, la], k) => { const [x, y] = proyectarZ(lo, la, -GROSOR); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill();
  }
  g.restore();

  // Terreno de norte a sur (el sur está más cerca de quien mira). Se pintan primero las paredes del borde y encima la superficie.
  const { nx, ny, paso, vista, H, en } = terreno, w = nx + 1;
  const lon = i => vista.lon0 + i * paso, lat = j => vista.lat1 - j * paso;
  const vx = new Float32Array(w * (ny + 1)), vy = new Float32Array(w * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [x, y] = proyectar(lon(i), lat(j), H[j * w + i]); vx[j * w + i] = x; vy[j * w + i] = y; }
  g.lineWidth = 0.6;
  const poligono = (puntos, color) => {
    g.beginPath(); puntos.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
    g.fillStyle = color; g.strokeStyle = color; g.fill(); g.stroke();
  };
  // Paredes del bloque, siguiendo el contorno real (no los bordes de las celdas); de norte a sur para que se tapen bien.
  const paredes = [];
  for (const p of bloque) {
    let area = 0; for (let k = 0; k < p.length; k++) { const [x0, y0] = p[k], [x1, y1] = p[(k + 1) % p.length]; area += x0 * y1 - x1 * y0; }
    const horario = area < 0;                                                   // con el norte arriba; decide hacia dónde queda «afuera»
    for (let k = 0; k < p.length; k++) {
      const [lo0, la0] = p[k], [lo1, la1] = p[(k + 1) % p.length], sur = (horario ? lo1 - lo0 : lo0 - lo1) < 0;   // cara que mira al sur (hacia quien mira)
      paredes.push({ lo0, la0, lo1, la1, lat: (la0 + la1) / 2, sur });
    }
  }
  paredes.sort((a, b) => b.lat - a.lat);
  for (const { lo0, la0, lo1, la1, sur } of paredes) {
    const a = proyectar(lo0, la0, alturaTerreno(lo0, la0)), b = proyectar(lo1, la1, alturaTerreno(lo1, la1));
    poligono([a, b, proyectarZ(lo1, la1, -GROSOR), proyectarZ(lo0, la0, -GROSOR)], sur ? '#3d5047' : '#2b3933');
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (!en[j * nx + i]) continue;
    const a = j * w + i, m = (H[a] + H[a + 1] + H[a + w] + H[a + w + 1]) / 4;
    poligono([[vx[a], vy[a]], [vx[a + 1], vy[a + 1]], [vx[a + w + 1], vy[a + w + 1]], [vx[a + w], vy[a + w]]],
      rgb(colorAltura(m), sombra(terreno, i, j) * variacion(lon(i + 0.5), lat(j + 0.5))));
  }

  // Límites provinciales y contorno del país (trazo grueso como el resto del juego).
  g.strokeStyle = 'rgba(11,18,24,.42)'; g.lineWidth = 1.1;
  for (const l of geo.limites) { trazo(l, 0.6, false); g.stroke(); }
  g.strokeStyle = '#0b1218'; g.lineWidth = 3;
  for (const p of bloque) { trazo(p); g.stroke(); }
}
