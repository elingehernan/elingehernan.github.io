/* Laderas a ambos lados del valle: cierran el horizonte y rompen la planicie.
   Usan la paleta del paisaje (colinas y suelo) y se mueven más con la cámara que las colinas lejanas. */

/** Contorno de la ladera izquierda: sube desde fuera de la pantalla y baja hasta el horizonte. */
function contorno(g, margen, base, alto, ancho) {
  g.beginPath(); g.moveTo(-margen, base); g.lineTo(-margen, base - alto);
  g.bezierCurveTo(ancho * 0.35, base - alto * 1.05, ancho * 0.7, base - alto * 0.3, ancho, base); g.closePath();
}

/** Parches de cultivo: franjas inclinadas que siguen la pendiente. */
function parches(g, colores, margen, base, alto, ancho) {
  const grosor = alto * 0.17;
  for (let j = -1; j < 8; j++) {
    const y = base - alto * 1.05 + j * grosor * 1.25, caida = alto * 0.8;
    g.fillStyle = colores[(j + 8) % colores.length];
    g.beginPath(); g.moveTo(-margen, y); g.lineTo(ancho, y + caida); g.lineTo(ancho, y + caida + grosor); g.lineTo(-margen, y + grosor); g.fill();
  }
}

export function dibLaderas(c) {
  const { g, W, H, HOR, cam, pais } = c, base = HOR + 2, margen = 220;
  const [lejana, cercana] = pais.colinas, [suelo, claro, oscuro] = pais.suelo;
  for (const lado of [-1, 1]) {
    g.save();
    if (lado > 0) { g.translate(W, 0); g.scale(-1, 1); }                      // la derecha es el espejo de la izquierda
    g.translate(-cam.x * 9 * lado, 0);
    g.fillStyle = lejana; contorno(g, margen, base, H * 0.19, W * 0.36); g.fill();
    contorno(g, margen, base, H * 0.14, W * 0.27); g.fillStyle = cercana; g.fill();
    g.save(); g.clip(); g.globalAlpha = 0.6; parches(g, [claro, suelo, oscuro, cercana], margen, base, H * 0.14, W * 0.27); g.restore();
    g.restore();
  }
}
