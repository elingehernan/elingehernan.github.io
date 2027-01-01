/* Hojas de sprites del cóndor generadas con Blender (scripts/generar_condor.py y scripts/generar_sprites_nuevos.py).
   4×4 fotogramas de 256 px; ciclo de aleteo de 16 pasos: 0 = alas horizontales, 1–7 = alas arriba (pico en 4),
   9–15 = alas abajo (pico en 12). Hojas de aterrizaje y caminata en cuadrículas de 4×4.
   El centro del cuerpo está en el centro del fotograma, igual que el origen del dibujo vectorial.
   Si la hoja no ha cargado (o con ?sinsprites en la URL) no se dibuja nada y el llamador usa el dibujo vectorial. */
export const FOT = 256, COLS = 4, N = 16;
const A_MAX = 0.55;                                      // altura máxima de la punta (A) del dibujo vectorial = pico del ciclo de la hoja
export const PX_POR_U = 229 / (2 * 0.98 * 1.45);         // px del sprite por «unidad» del dibujo vectorial (envergadura neutra 229 px)

/** Fotograma del ciclo (0–15) cuya altura de punta equivale a A. */
export function indiceFotograma(A) {
  const s = Math.max(-1, Math.min(1, A / A_MAX));
  return (((Math.round(Math.asin(s) * N / (2 * Math.PI))) % N) + N) % N;
}

const SIN_SPRITES = typeof location !== 'undefined' && new URLSearchParams(location.search).has('sinsprites');

function cargar(tipo, sexo) {
  if (typeof Image === 'undefined' || SIN_SPRITES) return null;
  const h = { img: new Image(), listo: false };
  h.img.onload = () => { h.listo = true; };
  const prefijo = tipo ? `condor_${tipo}_${sexo}` : `condor_${sexo}`;
  h.img.src = `img/sprites/${prefijo}.png`;
  return h;
}

const hojas = {
  vuelo: { macho: cargar(null, 'macho'), hembra: cargar(null, 'hembra') },
  aterrizaje: { macho: cargar('aterrizaje', 'macho'), hembra: cargar('aterrizaje', 'hembra') },
  caminar: { macho: cargar('caminar', 'macho'), hembra: cargar('caminar', 'hembra') }
};

/** Dibuja el fotograma de aleteo centrado en el origen de g (ya trasladado y rotado). u = unidad ya escalada por sexo.
    Devuelve false si la hoja no está disponible. */
export function dibujarSprite(g, sexo, A, u) {
  const h = hojas.vuelo[sexo]; if (!h || !h.listo) return false;
  const f = indiceFotograma(A), w = FOT * (u / PX_POR_U);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(h.img, (f % COLS) * FOT, Math.floor(f / COLS) * FOT, FOT, FOT, -w / 2, -w / 2, w, w);
  return true;
}

/** Dibuja el fotograma de aterrizaje (pliegue de alas). progreso: 0.0 (abiertas) a 1.0 (plegadas).
    Los fotogramas 0–5 pliegan las alas suavemente; a partir de 0.5 se pasa al sprite posado limpio. */
export function dibujarSpriteAterrizaje(g, sexo, progreso, u) {
  if (progreso >= 0.5) return dibujarSpritePosado(g, sexo, u);
  const h = hojas.aterrizaje[sexo]; if (!h || !h.listo) return false;
  const f = Math.max(0, Math.min(5, Math.floor((progreso / 0.5) * 5 + 0.5)));
  const w = FOT * (u / PX_POR_U);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(h.img, (f % COLS) * FOT, Math.floor(f / COLS) * FOT, FOT, FOT, -w / 2, -w / 2, w, w);
  return true;
}

/** Dibuja el cóndor posado con alas cerradas (fotograma 0 de caminata, sin solapamiento). */
export function dibujarSpritePosado(g, sexo, u) {
  return dibujarSpriteCaminar(g, sexo, 0, u);
}

/** Dibuja el fotograma del ciclo de caminata. fase: tiempo o avance cíclico. */
export function dibujarSpriteCaminar(g, sexo, fase, u) {
  const h = hojas.caminar[sexo]; if (!h || !h.listo) return false;
  const f = (((Math.floor(fase * N)) % N) + N) % N;
  const w = FOT * (u / PX_POR_U);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(h.img, (f % COLS) * FOT, Math.floor(f / COLS) * FOT, FOT, FOT, -w / 2, -w / 2, w, w);
  return true;
}
