// Atlas originales: 8 poses × 4 etapas para cada sexo. Las cartas de selección se conservan.
const SpritesCondor = (() => {
  "use strict";
  const FILAS = { volanton: 0, juvenil: 1, subadulto: 2, adulto: 3 };
  const POSES = { planeo: 0, arriba: 1, abajo: 2, frenar: 3, reposo: 4, paso1: 5, paso2: 6, comer: 7 };
  // Cortes medidos sobre las columnas transparentes de los PNG originales (1774 × 887).
  const CORTES_Y = [0, 222, 444, 665, 887];
  const CORTES_X = {
    macho: [[0, 248, 444, 665, 887, 1109, 1330, 1552, 1774], [0, 247, 444, 666, 887, 1109, 1330, 1552, 1774],
      [0, 246, 444, 667, 887, 1109, 1330, 1552, 1774], [0, 247, 444, 666, 887, 1109, 1330, 1552, 1774]],
    hembra: Array.from({ length: 4 }, () => [0, 257, 444, 670, 887, 1109, 1330, 1552, 1774]),
  };
  const atlas = new Map(), estados = new Map();
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  function preparar() {
    for (const sexo of ["macho", "hembra"]) {
      if (atlas.has(sexo)) continue;
      const imagen = new Image(), recurso = { imagen, terminado: false };
      recurso.listo = new Promise((resolve) => {
        const listo = () => { if (recurso.terminado) return; recurso.terminado = true; resolve(); };
        imagen.onload = imagen.onerror = listo;
        imagen.src = `img/juego/condor-atlas-${sexo}.png`;
        if (imagen.complete && imagen.naturalWidth) listo();
      });
      atlas.set(sexo, recurso);
    }
    const pendientes = [...atlas.values()].filter((r) => !r.terminado);
    return pendientes.length ? Promise.all(pendientes.map((r) => r.listo)) : null;
  }
  function pose(j) {
    if (j.comiendo > 0) return POSES.comer;
    if (j.frenando || !j.enSuelo && j.y > 390 && j.vy > 80) return POSES.frenar;
    if (j.enSuelo || j.alas > .6) return Math.abs(j.vx ?? 0) > 28
      ? (Math.sin(j.paso ?? 0) > 0 ? POSES.paso1 : POSES.paso2) : POSES.reposo;
    if (j.aleteo > 0) {
      const ciclo = (.3 - j.aleteo) / .3;
      return ciclo < .28 ? POSES.arriba : ciclo < .78 ? POSES.abajo : POSES.planeo;
    }
    return POSES.planeo;
  }
  function dibujar(ctx, j, etapa, acercamiento = 1, reducido = false) {
    const imagen = atlas.get(j.sexo)?.imagen;
    if (!imagen?.complete || !imagen.naturalWidth || FILAS[etapa] === undefined) return false;
    const fila = FILAS[etapa], columna = pose(j), anim = j.anim ?? 0;
    const clave = `${j.sexo}:${j.i ?? "escena"}:${etapa}`;
    let s = estados.get(clave);
    if (!s || anim < s.ultimo) { s = { actual: columna, anterior: columna, mezcla: 1, ultimo: anim, inclinacion: 0 }; estados.set(clave, s); }
    const dt = limitar(anim - s.ultimo, 0, .09); s.ultimo = anim;
    if (s.actual !== columna) { s.anterior = s.actual; s.actual = columna; s.mezcla = 0; }
    s.mezcla = reducido ? 1 : Math.min(1, s.mezcla + dt / .065);
    const suelo = limitar(j.alas ?? Number(j.enSuelo), 0, 1);
    const tamEtapa = [.83, .94, 1.02, 1.10][fila] * (j.sexo === "hembra" ? .94 : 1);
    const tam = (196 - suelo * 74) * tamEtapa * acercamiento;
    const anchorY = .55 * (1 - suelo) + (.95 - 22 / (122 * tamEtapa * acercamiento)) * suelo;
    const x = -tam * .5, y = -tam * anchorY;
    const objetivo = limitar((j.vy ?? 0) / 1100, -.19, .26) * (1 - suelo) + (j.comiendo > 0 ? Math.sin(anim * 19) * .025 : 0);
    s.inclinacion += (objetivo - s.inclinacion) * (reducido ? 1 : 1 - Math.exp(-12 * dt));
    const caminar = suelo && Math.abs(j.vx ?? 0) > 28;
    const balanceo = reducido ? 0 : caminar ? Math.abs(Math.sin(j.paso ?? 0)) * (j.carrera > 0 ? 2.5 : 1.3) : Math.sin(anim * 2.2) * .65;
    const amenaza = !reducido && j.invuln > 0 ? Math.sin(anim * 19) * .014 : 0;
    ctx.save(); ctx.translate(j.x, j.y - balanceo * acercamiento); ctx.scale(j.dir ?? 1, 1); ctx.rotate(s.inclinacion + amenaza);
    const pintar = (col, alpha) => {
      if (alpha < .001) return;
      ctx.save(); ctx.globalAlpha *= alpha;
      const cortes = CORTES_X[j.sexo][fila];
      const sx = cortes[col] / 1774 * imagen.naturalWidth, sy = CORTES_Y[fila] / 887 * imagen.naturalHeight;
      const sw = (cortes[col + 1] - cortes[col]) / 1774 * imagen.naturalWidth;
      const sh = (CORTES_Y[fila + 1] - CORTES_Y[fila]) / 887 * imagen.naturalHeight;
      const ancho = tam * sw / sh;
      const copiar = () => ctx.drawImage(imagen, sx, sy, sw, sh, -ancho / 2, y, ancho, tam);
      const mirada = col === POSES.reposo ? limitar(j.mirada ?? 0, -.12, .12) : 0;
      if (Math.abs(mirada) < .005) copiar();
      else {
        const hx = x + tam * .54, hy = y + tam * .09, hw = tam * .40, hh = tam * .35;
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, tam, tam); ctx.rect(hx, hy, hw, hh); ctx.clip("evenodd"); copiar(); ctx.restore();
        const px = hx + tam * .08, py = hy + hh;
        ctx.save(); ctx.translate(px, py); ctx.rotate(mirada); ctx.translate(-px, -py);
        ctx.beginPath(); ctx.rect(hx, hy, hw, hh + 2); ctx.clip(); copiar(); ctx.restore();
      }
      ctx.restore();
    };
    if (j.frenando && suelo > 0) { pintar(POSES.frenar, 1 - suelo); pintar(POSES.reposo, suelo); }
    else { if (s.mezcla < 1) pintar(s.anterior, 1 - s.mezcla); pintar(s.actual, s.mezcla); }
    ctx.restore(); return true;
  }
  function alaPrimera(ctx, etapa, sexo) {
    const imagen = atlas.get(sexo)?.imagen, fila = FILAS[etapa];
    if (!imagen?.complete || !imagen.naturalWidth || fila === undefined) return false;
    const c = CORTES_X[sexo][fila];
    const sx = c[1] / 1774 * imagen.naturalWidth, sy = CORTES_Y[fila] / 887 * imagen.naturalHeight;
    const sw = (c[2] - c[1]) / 1774 * imagen.naturalWidth * .58;
    const sh = (CORTES_Y[fila + 1] - CORTES_Y[fila]) / 887 * imagen.naturalHeight * .66;
    ctx.save(); ctx.globalAlpha *= .82; ctx.translate(5, 0); ctx.rotate(-.25);
    ctx.drawImage(imagen, sx, sy, sw, sh, 0, -97, 110, 100); ctx.restore(); return true;
  }
  return { preparar, dibujar, alaPrimera, pose, POSES, FILAS, CORTES_X, CORTES_Y };
})();
