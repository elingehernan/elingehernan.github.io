/* Relieve y cámara del mapa semi 3D de Ecuador. Funciones puras (sin DOM): las dibuja render/mapa3d.js.
   No hay un modelo digital de elevación incluido: el terreno se genera con las dos cordilleras de los Andes,
   los volcanes reales y un poco de ruido, para que el mapa pese poco y funcione sin internet. Es una
   representación didáctica, no un mapa topográfico exacto. Coordenadas [lat, lon] en grados; alturas en metros. */

export const VISTA = { lon0: -81.6, lon1: -75.0, lat0: -5.3, lat1: 1.7 };   // ventana geográfica que se muestra
export const K = 80;                   // px de mapa por grado
export const PASO = 0.03;              // tamaño de celda del terreno (grados)
export const ALTURA_MAX_PX = 36;       // altura en pantalla de una cumbre de 6 300 m (relieve exagerado)
export const ZESC = ALTURA_MAX_PX / 6300;   // px por metro
export const GROSOR = 12;              // grosor del «bloque» de tierra (px)

/* Ejes de las cordilleras Occidental y Oriental: puntos [lat, lon]. */
const OCCIDENTAL = [[1.0, -78.0], [0.3, -78.4], [-0.2, -78.62], [-0.7, -78.75], [-1.47, -78.82], [-2.2, -79.0], [-2.8, -79.23], [-3.6, -79.4], [-4.2, -79.4], [-4.8, -79.6]];
const ORIENTAL = [[0.9, -77.75], [0.03, -77.97], [-0.5, -78.15], [-0.68, -78.4], [-1.4, -78.4], [-2.0, -78.35], [-2.8, -78.55], [-3.5, -78.7], [-4.1, -78.95], [-4.8, -79.0]];
/* Cumbres: [lat, lon, metros sobre la cordillera, radio en grados]. */
const CUMBRES = [
  [0.03, -77.99, 1400, 0.10],     // Cayambe
  [0.36, -78.35, 700, 0.09],      // Cotacachi
  [-0.17, -78.6, 600, 0.09],      // Pichincha
  [-0.48, -78.14, 1350, 0.11],    // Antisana
  [-0.66, -78.71, 1000, 0.08],    // Illiniza
  [-0.68, -78.44, 1500, 0.11],    // Cotopaxi
  [-1.47, -78.82, 1900, 0.14],    // Chimborazo
  [-1.42, -78.75, 700, 0.08],     // Carihuairazo
  [-1.47, -78.44, 800, 0.08],     // Tungurahua
  [-1.68, -78.41, 900, 0.09],     // Altar
  [-2.0, -78.34, 950, 0.09],      // Sangay
  [-2.78, -79.23, 450, 0.20],     // El Cajas
  [-4.1, -79.17, 650, 0.22],      // Podocarpus
  [-1.5, -80.5, 500, 0.35],       // cordillera costera (Colonche)
  [-2.1, -80.0, 280, 0.25]        // Chongón
];

const suave = t => t * t * (3 - 2 * t);
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function ruido(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = suave(x - ix), fy = suave(y - iy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const fbm = (x, y) => ruido(x, y) * 0.6 + ruido(x * 2.1 + 7.3, y * 2.1 - 3.1) * 0.28 + ruido(x * 4.3 - 11, y * 4.3 + 5) * 0.12;   // 0..1

/** Distancia (grados) de un punto a una polilínea de puntos [lat, lon]. */
export function distanciaALinea(lat, lon, linea) {
  let mejor = Infinity;
  for (let i = 0; i < linea.length - 1; i++) {
    const [la1, lo1] = linea[i], [la2, lo2] = linea[i + 1], dx = lo2 - lo1, dy = la2 - la1;
    const t = Math.max(0, Math.min(1, ((lon - lo1) * dx + (lat - la1) * dy) / (dx * dx + dy * dy || 1)));
    mejor = Math.min(mejor, Math.hypot(lon - (lo1 + dx * t), lat - (la1 + dy * t)));
  }
  return mejor;
}

/** Altura del terreno (m) en un punto: llanuras de la Costa y la Amazonía, valle interandino y dos cordilleras con sus volcanes. */
export function alturaTerreno(lon, lat) {
  const lonSerpenteo = lon + (fbm(lon * 3.1, lat * 3.1) - 0.5) * 0.24;               // las cordilleras no son rectas
  const dOcc = distanciaALinea(lat, lonSerpenteo, OCCIDENTAL), dOri = distanciaALinea(lat, lonSerpenteo, ORIENTAL), d = Math.min(dOcc, dOri);
  const sur = 1 - 0.25 * suave(Math.max(0, Math.min(1, (-3.6 - lat) / 1.2)));      // los Andes del sur son más bajos
  const llanura = 30 + 230 * suave(Math.max(0, Math.min(1, (lon + 79.5) / 3)));      // la Amazonía es más alta que la Costa
  const cresta = Math.exp(-((d / 0.17) ** 2)) * (0.55 + 0.9 * fbm(lat * 5, lon * 2));   // la cordillera más cercana, más alta en unos tramos que en otros
  let m = llanura + sur * (2500 * Math.exp(-((d / 0.55) ** 2)) + 1300 * cresta);
  for (const [la, lo, extra, r] of CUMBRES) m += extra * Math.exp(-(((lat - la) ** 2 + (lon - lo) ** 2) / (r * r)));
  const rugoso = Math.min(1, m / 1200);                                              // más rugoso en la montaña que en la llanura
  m *= 1 - rugoso * 0.14 + rugoso * 0.28 * fbm(lon * 9, lat * 9);
  return Math.max(0, m);
}

/** Variación suave de color (0,94–1,06) para que las llanuras no se vean lisas. */
export const variacion = (lon, lat) => 0.94 + 0.12 * fbm(lon * 16 + 3, lat * 16 - 9);

/** ¿Está el punto dentro del polígono [[lon, lat], …]? */
export function dentro(poli, lon, lat) {
  let en = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [xi, yi] = poli[i], [xj, yj] = poli[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) en = !en;
  }
  return en;
}

/** Cuadrícula del terreno: alturas en los vértices y, por celda, si pertenece a Ecuador (continente o islas de la costa). */
export function crearTerreno(poligonos, vista = VISTA, paso = PASO) {
  const nx = Math.round((vista.lon1 - vista.lon0) / paso), ny = Math.round((vista.lat1 - vista.lat0) / paso);
  const H = new Float32Array((nx + 1) * (ny + 1)), en = new Uint8Array(nx * ny);
  const lon = i => vista.lon0 + i * paso, lat = j => vista.lat1 - j * paso;          // la fila 0 es el norte
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = alturaTerreno(lon(i), lat(j));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) en[j * nx + i] = poligonos.some(p => dentro(p, lon(i + 0.5), lat(j + 0.5))) ? 1 : 0;
  return { nx, ny, paso, vista, H, en };
}

/* Colores por altura: costa verde → páramo → roca → nieve. */
const RAMPA = [[0, [63, 125, 80]], [600, [88, 150, 88]], [1500, [127, 163, 90]], [2500, [163, 168, 103]], [3300, [185, 173, 122]], [4000, [154, 139, 120]], [4600, [207, 200, 192]], [5100, [246, 249, 252]]];
export function colorAltura(m) {
  if (m <= RAMPA[0][0]) return RAMPA[0][1];
  for (let i = 1; i < RAMPA.length; i++) {
    if (m <= RAMPA[i][0]) { const [m0, c0] = RAMPA[i - 1], [m1, c1] = RAMPA[i], t = (m - m0) / (m1 - m0); return c0.map((v, k) => v + (c1[k] - v) * t); }
  }
  return RAMPA[RAMPA.length - 1][1];
}

/** Luz de relieve (1 = terreno plano) en la celda (i, j); la luz llega desde el noroeste. */
export function sombra(t, i, j) {
  const w = t.nx + 1, c = (ii, jj) => t.H[Math.max(0, Math.min(t.ny, jj)) * w + Math.max(0, Math.min(t.nx, ii))];
  const celda = t.paso * 111000, gx = (c(i + 1, j) + c(i + 1, j + 1) - c(i, j) - c(i, j + 1)) / (2 * celda) * 6, gy = (c(i, j + 1) + c(i + 1, j + 1) - c(i, j) - c(i + 1, j)) / (2 * celda) * 6;
  const n = Math.hypot(gx, gy, 1), luz = (-gx * -0.5 + -gy * -0.6 + 0.62) / n;      // (−0,5; −0,6; 0,62): oeste, norte y arriba
  return Math.max(0.5, Math.min(1.35, 0.45 + 0.9 * luz));
}

/** Cámara inclinada con un poco de perspectiva. proyectar(lon, lat, metros, alzado) → [x, y] en una vista de `ancho` × `alto`. */
export function crearVista({ vista = VISTA, inclinacion = 44, distancia = 1500, ancho = 1000 } = {}) {
  const cx = (vista.lon0 + vista.lon1) / 2 * K, cy = -(vista.lat0 + vista.lat1) / 2 * K;
  const th = inclinacion * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
  const crudo = (lon, lat, z) => {                     // z en px de mapa; +y apunta al sur (hacia quien mira)
    const X = lon * K - cx, Y = -lat * K - cy, f = distancia / (distancia - Y * s - z * c);
    return [X * f, (Y * c - z * s) * f];
  };
  const esq = [[vista.lon0, vista.lat0], [vista.lon1, vista.lat0], [vista.lon0, vista.lat1], [vista.lon1, vista.lat1]].map(([lo, la]) => crudo(lo, la, 0));
  const u0 = Math.min(...esq.map(p => p[0])), u1 = Math.max(...esq.map(p => p[0])), v0 = Math.min(...esq.map(p => p[1])), v1 = Math.max(...esq.map(p => p[1]));
  const esc = ancho / (u1 - u0);
  const proyectarZ = (lon, lat, z = 0) => { const [u, v] = crudo(lon, lat, z); return [(u - u0) * esc, (v - v0) * esc]; };
  return { ancho, alto: Math.round((v1 - v0) * esc), proyectarZ, proyectar: (lon, lat, metros = 0, alzado = 0) => proyectarZ(lon, lat, metros * ZESC + alzado) };
}
