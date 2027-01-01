/* =========================================================================
   Kuntur · Alas del Ande — DIBUJO
   Funciones que pintan en el <canvas>: paisaje, cóndor, amenazas y efectos.
   Todo se dibuja con código (sin imágenes externas).
   ========================================================================= */

// ---------- Constantes compartidas ----------
const ANCHO = 960;
const ALTO = 540;
const SUELO_BASE = ALTO - 62;
const NIDO_Y = 205;          // altura (px) de la repisa del nido
const METROS_POR_PIXEL = 5;  // para convertir la altura en pantalla a metros

/** Altura del suelo (en píxeles) para una posición x del mundo: colinas suaves. */
function alturaSuelo(wx) {
  return SUELO_BASE + Math.sin(wx * 0.0035) * 9 + Math.sin(wx * 0.0113 + 1.3) * 5;
}

/** Número pseudoaleatorio estable a partir de un entero (para decorados fijos). */
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const Dibujo = {
  // ======================= PAISAJE =======================
  cielo(ctx, nivel, t, camara) {
    const g = ctx.createLinearGradient(0, 0, 0, ALTO);
    const c = nivel.cielo;
    g.addColorStop(0, c[3]); g.addColorStop(0.45, c[2]); g.addColorStop(0.8, c[1]); g.addColorStop(1, c[0]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ANCHO, ALTO);

    // Sol según la hora del día del nivel
    const sol = { cotopaxi: [180, 330, 46, "#ffd9a0"], antisana: [760, 80, 38, "#fff6d8"], chimborazo: [820, 250, 40, "#f1c9a8"] }[nivel.volcan];
    const brillo = ctx.createRadialGradient(sol[0], sol[1], 0, sol[0], sol[1], sol[2] * 4);
    brillo.addColorStop(0, "rgba(255,240,200,0.55)"); brillo.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = brillo;
    ctx.fillRect(sol[0] - sol[2] * 4, sol[1] - sol[2] * 4, sol[2] * 8, sol[2] * 8);
    ctx.fillStyle = sol[3];
    ctx.beginPath(); ctx.arc(sol[0], sol[1], sol[2], 0, Math.PI * 2); ctx.fill();

    // Nubes lejanas
    for (let i = 0; i < 6; i++) {
      const x = ((hash(i) * 1400 - camara * 0.08 - t * (2.5 + hash(i + 5) * 5)) % 1400 + 1400) % 1400 - 200;
      const y = 50 + hash(i + 9) * 140 + Math.sin(t * 0.25 + i * 1.7) * 3;
      this.nube(ctx, x, y, 0.6 + hash(i + 3) * 0.6, nivel.volcan === "chimborazo" ? "rgba(200,200,215,0.35)" : "rgba(255,255,255,0.4)");
    }
  },

  /** Nube volumétrica: cúmulos con degradado suave, base plana más oscura y una lenta "respiración". */
  nube(ctx, x, y, s, color) {
    const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(color);
    if (!m) return;
    const r = +m[1], g = +m[2], b = +m[3], a = m[4] === undefined ? 1 : +m[4];
    const luz = (v) => Math.min(255, Math.round(v * 1.1 + 8));
    const sombra = (v, k) => Math.round(v * k);
    const tt = performance.now() / 1000;
    const P = [[-52, 3, 15], [-34, 6, 22], [-30, -6, 18], [-16, -8, 26], [0, 2, 30], [2, -18, 20], [16, -12, 28], [34, 5, 24], [48, 0, 16]];
    ctx.save();
    // base plana, más oscura (la parte baja de un cúmulo recibe menos luz)
    const base = ctx.createRadialGradient(x, y + 12 * s, 0, x, y + 12 * s, 62 * s);
    base.addColorStop(0, `rgba(${sombra(r, 0.78)},${sombra(g, 0.8)},${sombra(b, 0.88)},${a * 0.55})`);
    base.addColorStop(1, `rgba(${sombra(r, 0.78)},${sombra(g, 0.8)},${sombra(b, 0.88)},0)`);
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.ellipse(x, y + 12 * s, 62 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
    // cúmulos: luz desde arriba-izquierda, bordes que se desvanecen
    P.forEach(([dx, dy, rad], i) => {
      const px = x + dx * s + Math.sin(tt * 0.22 + i * 1.9) * 1.6 * s;
      const py = y + dy * s + Math.sin(tt * 0.3 + i * 1.3) * 1.2 * s;
      const pr = rad * s * (1 + Math.sin(tt * 0.25 + i * 2.3) * 0.045);
      const gr = ctx.createRadialGradient(px - pr * 0.28, py - pr * 0.38, pr * 0.08, px, py, pr);
      gr.addColorStop(0, `rgba(${luz(r)},${luz(g)},${luz(b)},${a})`);
      gr.addColorStop(0.55, `rgba(${r},${g},${b},${a * 0.88})`);
      gr.addColorStop(1, `rgba(${sombra(r, 0.8)},${sombra(g, 0.82)},${sombra(b, 0.9)},0)`);
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  },

  montanas(ctx, nivel, camara) {
    // Cordillera lejana (parallax lento)
    ctx.fillStyle = "rgba(70,90,115,0.55)";
    ctx.beginPath(); ctx.moveTo(0, ALTO);
    for (let x = 0; x <= ANCHO + 40; x += 40) {
      const wx = x + camara * 0.08;
      const i = Math.floor(wx / 40);
      const f = (wx % 40) / 40;
      const h1 = 170 + hash(i) * 90, h2 = 170 + hash(i + 1) * 90;
      ctx.lineTo(x, ALTO - 140 - (h1 + (h2 - h1) * f));
    }
    ctx.lineTo(ANCHO, ALTO); ctx.fill();

    // Volcán protagonista: cruza la pantalla muy despacio
    const vx = 760 - camara * 0.05;
    this.volcan(ctx, nivel.volcan, vx, ALTO - 120);

    // Colinas del páramo (dos capas)
    this.colina(ctx, camara * 0.3, ALTO - 150, 28, 0.006, nivel.colinas[0]);
    this.colina(ctx, camara * 0.55, ALTO - 105, 22, 0.009, nivel.colinas[1]);
  },

  volcan(ctx, tipo, x, base) {
    ctx.save();
    ctx.translate(x, base);
    const roca = "#56677a";
    const nieve = "#eef3f6";
    ctx.fillStyle = roca;
    ctx.beginPath();
    if (tipo === "cotopaxi") {
      ctx.moveTo(-330, 0); ctx.lineTo(-62, -250); ctx.lineTo(62, -250); ctx.lineTo(330, 0);
    } else if (tipo === "antisana") {
      ctx.moveTo(-360, 0); ctx.lineTo(-150, -170); ctx.lineTo(-80, -230); ctx.lineTo(-20, -205);
      ctx.lineTo(40, -245); ctx.lineTo(110, -190); ctx.lineTo(360, 0);
    } else {
      ctx.moveTo(-380, 0); ctx.quadraticCurveTo(-200, -170, -90, -255);
      ctx.quadraticCurveTo(0, -300, 90, -262); ctx.quadraticCurveTo(220, -170, 380, 0);
    }
    ctx.closePath(); ctx.fill();

    // Casquete de nieve
    ctx.fillStyle = nieve;
    ctx.beginPath();
    if (tipo === "cotopaxi") {
      ctx.moveTo(-62, -250); ctx.lineTo(62, -250); ctx.lineTo(118, -197);
      ctx.lineTo(80, -180); ctx.lineTo(40, -200); ctx.lineTo(0, -172); ctx.lineTo(-38, -200); ctx.lineTo(-80, -178); ctx.lineTo(-118, -197);
    } else if (tipo === "antisana") {
      ctx.moveTo(-150, -170); ctx.lineTo(-80, -230); ctx.lineTo(-20, -205); ctx.lineTo(40, -245); ctx.lineTo(110, -190);
      ctx.lineTo(150, -158); ctx.lineTo(90, -150); ctx.lineTo(40, -170); ctx.lineTo(-10, -145); ctx.lineTo(-70, -165); ctx.lineTo(-120, -142);
    } else {
      ctx.moveTo(-150, -205); ctx.quadraticCurveTo(-90, -255, -90, -255);
      ctx.quadraticCurveTo(0, -300, 90, -262); ctx.lineTo(160, -200);
      ctx.lineTo(110, -185); ctx.lineTo(60, -205); ctx.lineTo(10, -178); ctx.lineTo(-40, -205); ctx.lineTo(-100, -180);
    }
    ctx.closePath(); ctx.fill();
    // sombra lateral para dar volumen
    ctx.fillStyle = "rgba(20,30,45,0.18)";
    ctx.beginPath(); ctx.moveTo(0, -250); ctx.lineTo(70, -250); ctx.lineTo(360, 0); ctx.lineTo(60, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  },

  colina(ctx, desplaz, base, amp, frec, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, ALTO);
    for (let x = 0; x <= ANCHO; x += 16) {
      const wx = x + desplaz;
      ctx.lineTo(x, base - Math.sin(wx * frec) * amp - Math.sin(wx * frec * 2.3 + 2) * amp * 0.4);
    }
    ctx.lineTo(ANCHO, ALTO); ctx.fill();
  },

  suelo(ctx, nivel, camara, limpieza) {
    ctx.fillStyle = nivel.suelo;
    ctx.beginPath(); ctx.moveTo(0, ALTO);
    for (let x = 0; x <= ANCHO; x += 8) ctx.lineTo(x, alturaSuelo(x + camara));
    ctx.lineTo(ANCHO, ALTO); ctx.fill();
    // franja oscura inferior
    ctx.fillStyle = "rgba(40,30,15,0.25)";
    ctx.fillRect(0, ALTO - 26, ANCHO, 26);

    // Pajonal y almohadillas (decorado fijo según la posición en el mundo)
    const inicio = Math.floor(camara / 34);
    for (let i = inicio; i < inicio + ANCHO / 34 + 2; i++) {
      const wx = i * 34 + hash(i) * 20;
      const x = wx - camara;
      const y = alturaSuelo(wx) + 2;
      const r = hash(i + 50);
      if (r < 0.62) this.paja(ctx, x, y, 10 + hash(i + 7) * 12, r < 0.3 ? "#c9b36a" : "#b39c55");
      else if (r < 0.75) {
        ctx.fillStyle = "#6f7d45";
        ctx.beginPath(); ctx.ellipse(x, y, 12, 5, 0, Math.PI, 0); ctx.fill();
      } else if (r < 0.82) {
        ctx.fillStyle = "#7d7768";
        ctx.beginPath(); ctx.ellipse(x, y + 1, 9, 6, 0, Math.PI, 0); ctx.fill();
      } else if (r > 0.97 && limpieza > 0.5) {
        // flores del páramo cuando está limpio
        ctx.fillStyle = "#e7c64a";
        ctx.beginPath(); ctx.arc(x, y - 4, 2.5, 0, Math.PI * 2); ctx.arc(x + 6, y - 6, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
  },

  paja(ctx, x, y, h, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = -3; k <= 3; k++) {
      ctx.moveTo(x + k, y);
      ctx.quadraticCurveTo(x + k * 1.5, y - h * 0.6, x + k * 3.2, y - h + Math.abs(k));
    }
    ctx.stroke();
  },

  // ======================= ELEMENTOS =======================
  termica(ctx, t, x, ancho, tope, suelo, fase) {
    const g = ctx.createLinearGradient(0, tope, 0, suelo);
    g.addColorStop(0, "rgba(255,214,140,0)");
    g.addColorStop(0.25, "rgba(255,206,120,0.16)");
    g.addColorStop(1, "rgba(255,180,90,0.26)");
    ctx.fillStyle = g;
    ctx.beginPath();
    const pasos = 12;
    for (let i = 0; i <= pasos; i++) {
      const y = tope + (suelo - tope) * (i / pasos);
      const ond = Math.sin(t * 2 + i * 0.8 + fase) * 6;
      ctx.lineTo(x - ancho / 2 + ond, y);
    }
    for (let i = pasos; i >= 0; i--) {
      const y = tope + (suelo - tope) * (i / pasos);
      const ond = Math.sin(t * 2 + i * 0.8 + fase + 1.5) * 6;
      ctx.lineTo(x + ancho / 2 + ond, y);
    }
    ctx.closePath(); ctx.fill();

    // partículas que suben (polvo y semillas calientes)
    ctx.fillStyle = "rgba(255,240,200,0.75)";
    const alto = suelo - tope;
    for (let i = 0; i < 10; i++) {
      const py = suelo - ((t * 70 + i * 47 + fase * 100) % alto);
      const px = x + Math.sin(t * 3 + i * 2.1 + fase) * ancho * 0.35;
      ctx.beginPath(); ctx.arc(px, py, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    // flechas suaves
    ctx.strokeStyle = "rgba(255,230,180,0.35)"; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const py = suelo - 40 - ((t * 50 + i * (alto / 3)) % (alto - 40));
      ctx.beginPath(); ctx.moveTo(x - 7, py + 6); ctx.lineTo(x, py); ctx.lineTo(x + 7, py + 6); ctx.stroke();
    }
    // cúmulo en la cima: en la vida real, las nubes marcan dónde hay térmicas
    this.nube(ctx, x, tope - 4, 0.55, "rgba(255,255,255,0.85)");
  },

  carrona(ctx, x, y, c, vista, t) {
    ctx.save();
    ctx.translate(x, y);
    const veneno = c.tipo === "veneno";
    const colores = {
      llama: ["#e7d7b8", "#b48a5a"], venado: ["#a87a4f", "#7a5434"],
      oveja: ["#efeae0", "#8a8073"], vaca: ["#3b3330", "#efe9e0"],
    }[c.animal];
    // sombra y, en la carroña fresca, un charco de sangre
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, 1, 27, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (!veneno) { ctx.fillStyle = "rgba(125,18,24,0.6)"; ctx.beginPath(); ctx.ellipse(-4, 1.5, 17, 3, 0, 0, Math.PI * 2); ctx.fill(); }
    // patas rígidas con pezuñas
    ctx.strokeStyle = colores[1]; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, -6); ctx.lineTo(-14, -16); ctx.moveTo(-2, -6); ctx.lineTo(-4, -18);
    ctx.moveTo(8, -6); ctx.lineTo(12, -17); ctx.moveTo(13, -6); ctx.lineTo(19, -14);
    ctx.stroke();
    ctx.fillStyle = "#2b2420";
    [[-14, -16], [-4, -18], [12, -17], [19, -14]].forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, 1.7, 0, Math.PI * 2); ctx.fill(); });
    // cuerpo tumbado con sombra de vientre y pelaje
    ctx.fillStyle = colores[0];
    ctx.beginPath(); ctx.ellipse(0, -5, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(0, -1, 19, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (c.animal === "vaca") { ctx.fillStyle = colores[1]; ctx.beginPath(); ctx.ellipse(-5, -7, 6, 4, 0.3, 0, Math.PI * 2); ctx.fill(); }
    if (c.animal === "oveja") {
      ctx.fillStyle = "#fff";
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 6, -10, 4, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.strokeStyle = colores[1]; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
    ctx.beginPath(); for (let i = -9; i <= 9; i++) { ctx.moveTo(i * 2.1, -12 + (i % 2) * 2); ctx.lineTo(i * 2.1 - 1.5, -8 + (i % 2) * 2); } ctx.stroke();
    ctx.globalAlpha = 1;
    // cabeza caída con ojo en cruz
    ctx.fillStyle = colores[c.animal === "vaca" ? 0 : 1];
    ctx.beginPath(); ctx.ellipse(-22, -3, 7, 4.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#1c1512"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-25, -5); ctx.lineTo(-23, -3); ctx.moveTo(-23, -5); ctx.lineTo(-25, -3); ctx.stroke();
    if (c.animal === "venado") {
      ctx.strokeStyle = "#5a3d24"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-22, -7); ctx.lineTo(-26, -15); ctx.moveTo(-24, -11); ctx.lineTo(-29, -12); ctx.stroke();
    }
    if (!veneno) {
      // FRESCA: herida abierta con carne roja, costillas visibles y moscas
      ctx.fillStyle = "#a8282f"; ctx.beginPath(); ctx.ellipse(6, -8, 9, 4, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#d9575a"; ctx.beginPath(); ctx.ellipse(5, -8.6, 6, 2.2, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f1e7d2"; ctx.lineWidth = 1.6;
      ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(i * 4 - 1, -11); ctx.quadraticCurveTo(i * 4 + 1, -7, i * 4 - 1, -5); } ctx.stroke();
      ctx.fillStyle = "#111";
      for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2 + c.fase; ctx.fillRect(Math.cos(a) * 14 + i * 4 - 6, -17 + Math.sin(a * 1.3) * 6, 1.7, 1.7); }
    } else {
      // ENVENENADA: piel con tono verdoso apagado y granos azules (como el carbofurán), sin moscas
      ctx.globalAlpha = 0.24; ctx.fillStyle = "#5d7a4a";
      ctx.beginPath(); ctx.ellipse(0, -5, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-22, -3, 7, 4.5, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 3 ? "#3fa9ff" : "#9fe3ff";
        ctx.beginPath(); ctx.arc(-17 + i * 3.8 + ((i * 7) % 4), -11 + ((i * 5) % 11), 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    // …que la Vista de cóndor revela claramente
    if (vista) {
      const pulso = 1 + Math.sin(t * 6) * 0.08;
      const veneno = c.tipo === "veneno";
      ctx.strokeStyle = veneno ? "#c77dff" : "#8bf07a";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y - 6, 30 * pulso, 0, Math.PI * 2); ctx.stroke();
      ctx.font = "bold 22px Nunito, sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = veneno ? "#c77dff" : "#8bf07a";
      ctx.fillText(veneno ? "☠" : "✓", x, y - 42);
    }
  },

  gallinazo(ctx, x, y, t, fase) {
    const a = Math.sin(t * 8 + fase) * 4;
    ctx.strokeStyle = "#1a1a1d"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 3 + a); ctx.quadraticCurveTo(x - 5, y - 6 - a, x, y);
    ctx.quadraticCurveTo(x + 5, y - 6 - a, x + 11, y - 3 + a);
    ctx.stroke();
    ctx.fillStyle = "#9aa0a6";
    ctx.beginPath(); ctx.arc(x - 11, y - 3 + a, 1.6, 0, Math.PI * 2); ctx.arc(x + 11, y - 3 + a, 1.6, 0, Math.PI * 2); ctx.fill();
  },

  torre(ctx, x, suelo, alto) {
    const arriba = suelo - alto;
    ctx.strokeStyle = "#5d6670"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 12, suelo); ctx.lineTo(x - 4, arriba); ctx.lineTo(x + 4, arriba); ctx.lineTo(x + 12, suelo);
    const pasos = Math.floor(alto / 22);
    for (let i = 0; i < pasos; i++) {
      const y1 = suelo - (i / pasos) * alto, y2 = suelo - ((i + 1) / pasos) * alto;
      const w1 = 12 - (i / pasos) * 8, w2 = 12 - ((i + 1) / pasos) * 8;
      ctx.moveTo(x - w1, y1); ctx.lineTo(x + w2, y2);
      ctx.moveTo(x + w1, y1); ctx.lineTo(x - w2, y2);
    }
    ctx.stroke();
    // crucetas
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 20, arriba + 2); ctx.lineTo(x + 20, arriba + 2);
    ctx.moveTo(x - 16, arriba + 20); ctx.lineTo(x + 16, arriba + 20);
    ctx.stroke();
    // aisladores
    ctx.fillStyle = "#b9c3cc";
    [-18, 18].forEach((dx) => { ctx.fillRect(x + dx - 2, arriba + 2, 4, 6); });
    [-14, 14].forEach((dx) => { ctx.fillRect(x + dx - 2, arriba + 20, 4, 6); });
  },

  cable(ctx, x1, y1, x2, y2, comba, alerta) {
    ctx.strokeStyle = alerta ? "rgba(255,100,100,0.9)" : "#2a2d31";
    ctx.lineWidth = alerta ? 2.4 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + comba * 2, x2, y2);
    ctx.stroke();
  },

  tormenta(ctx, x1, x2, t, intensidad) {
    // lluvia
    ctx.strokeStyle = "rgba(190,210,230,0.35)"; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 70 * intensidad; i++) {
      const rx = x1 + hash(i) * (x2 - x1);
      const ry = ((hash(i + 99) * ALTO + t * 520) % ALTO);
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 14);
    }
    ctx.stroke();
    // nubarrones
    for (let x = x1 - 40; x < x2 + 40; x += 70) {
      const k = Math.floor(x);
      this.nube(ctx, x, 40 + hash(k) * 30, 1.1 + hash(k + 4) * 0.5, "rgba(55,60,75,0.92)");
    }
    for (let x = x1; x < x2; x += 90) {
      this.nube(ctx, x + 30, 85 + hash(Math.floor(x) + 2) * 20, 0.9, "rgba(75,80,98,0.85)");
    }
  },

  rayoAviso(ctx, x, suelo, progreso) {
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = `rgba(255,230,120,${0.25 + progreso * 0.6})`;
    ctx.lineWidth = 2 + progreso * 3;
    ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x, suelo); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = `rgba(255,230,120,${0.2 + progreso * 0.4})`;
    ctx.beginPath(); ctx.ellipse(x, suelo, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  },

  rayo(ctx, x, suelo, semilla) {
    ctx.strokeStyle = "#fffbe0"; ctx.lineWidth = 4;
    ctx.shadowColor = "#ffe98a"; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.moveTo(x, 90);
    let y = 90, px = x;
    let i = 0;
    while (y < suelo) {
      y += 24; px = x + (hash(semilla + i++) - 0.5) * 34;
      ctx.lineTo(px, Math.min(y, suelo));
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  },

  cazador(ctx, x, suelo, angulo, apuntando, vista, radio, t) {
    // zona de peligro
    ctx.fillStyle = `rgba(229,72,77,${vista ? 0.16 : 0.06 + apuntando * 0.1})`;
    ctx.strokeStyle = `rgba(229,72,77,${vista ? 0.6 : 0.2})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(x, suelo, radio, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);

    ctx.save(); ctx.translate(x, suelo);
    // piernas
    ctx.strokeStyle = "#3b2f2a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(-5, 0); ctx.moveTo(3, -12); ctx.lineTo(5, 0); ctx.stroke();
    // poncho
    ctx.fillStyle = "#8f2f2a";
    ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(0, -30); ctx.lineTo(10, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8b04a"; ctx.fillRect(-8, -17, 16, 2);
    // cabeza y sombrero
    ctx.fillStyle = "#c79a74"; ctx.beginPath(); ctx.arc(0, -34, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2f2723"; ctx.fillRect(-9, -39, 18, 2.5); ctx.fillRect(-5, -45, 10, 6);
    // rifle
    ctx.translate(0, -26); ctx.rotate(angulo);
    ctx.strokeStyle = "#1f1b19"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.restore();

    if (apuntando > 0.05) {
      // destello de alerta sobre la cabeza
      ctx.fillStyle = `rgba(255,90,90,${0.5 + Math.sin(t * 20) * 0.5})`;
      ctx.font = "bold 20px Nunito, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("!", x, suelo - 52);
    }
  },

  mira(ctx, x1, y1, x2, y2, progreso) {
    ctx.strokeStyle = `rgba(255,60,60,${0.2 + progreso * 0.7})`;
    ctx.lineWidth = 1 + progreso * 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(x2, y2, 18 - progreso * 8, 0, Math.PI * 2); ctx.stroke();
  },

  risco(ctx, x, nidoY, cria, t, alimentado) {
    // pared de roca
    ctx.fillStyle = "#4b4f57";
    ctx.beginPath();
    ctx.moveTo(x, ALTO);
    ctx.lineTo(x + 10, nidoY + 160); ctx.lineTo(x - 6, nidoY + 90); ctx.lineTo(x + 8, nidoY + 30);
    ctx.lineTo(x, nidoY + 8);           // repisa del nido
    ctx.lineTo(x + 150, nidoY + 8);
    ctx.lineTo(x + 165, nidoY - 60); ctx.lineTo(x + 190, nidoY - 150); ctx.lineTo(x + 240, nidoY - 210);
    ctx.lineTo(x + 300, nidoY - 300); ctx.lineTo(x + 420, nidoY - 330); ctx.lineTo(x + 420, ALTO);
    ctx.closePath(); ctx.fill();
    // vetas y luces
    ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = nidoY + 30 + i * 28;
      ctx.beginPath(); ctx.moveTo(x + 10 + hash(i) * 20, y); ctx.lineTo(x + 80 + hash(i + 3) * 120, y + 8); ctx.stroke();
    }
    ctx.fillStyle = "#62666e";
    ctx.fillRect(x - 4, nidoY + 4, 158, 8);
    // nido de ramitas
    const nx = x + 70, ny = nidoY + 4;
    ctx.fillStyle = "#7a5a3a";
    ctx.beginPath(); ctx.ellipse(nx, ny, 34, 9, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "#a07c52"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(nx - 32 + i * 8, ny - 2); ctx.lineTo(nx - 24 + i * 7, ny - 9); ctx.stroke(); }

    if (cria === "huevo" || cria === "pichon" || cria === "juvenil" || cria === "independiente") {
      // la pareja espera en el nido
      Dibujo.condor(ctx, nx + 46, ny - 18, { sexo: "hembra", alas: 0.1, inclinacion: 0, escala: 0.7, enSuelo: true, plegado: true, mirarIzq: true });
    }
    if (cria === "huevo") {
      ctx.fillStyle = "#f4f0e6"; ctx.beginPath(); ctx.ellipse(nx - 4, ny - 8, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
    } else if (cria === "pichon") {
      // pichón gris y peludo que pide comida
      const salto = alimentado ? 0 : Math.abs(Math.sin(t * 6)) * 3;
      ctx.fillStyle = "#9b9590";
      ctx.beginPath(); ctx.ellipse(nx - 6, ny - 12 - salto, 10, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(nx - 12, ny - 22 - salto, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3c3633"; ctx.beginPath(); ctx.arc(nx - 14, ny - 23 - salto, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#d8cbb5"; ctx.beginPath(); ctx.moveTo(nx - 18, ny - 22 - salto); ctx.lineTo(nx - 23, ny - 20 - salto); ctx.lineTo(nx - 18, ny - 19 - salto); ctx.fill();
    } else if (cria === "juvenil" || cria === "independiente") {
      // juvenil marrón practicando en el risco
      const salto = alimentado ? 0 : Math.abs(Math.sin(t * 4)) * 2;
      Dibujo.condor(ctx, nx - 14, ny - 14 - salto, {
        juvenil: true, sexo: "hembra", alas: 0.25 + Math.sin(t * 5) * 0.15,
        inclinacion: -0.05, escala: 0.56, enSuelo: true, plegado: false,
      });
    }
    // bandera de meta
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(nx, ny - 14, 44 + Math.sin(t * 3) * 3, 0, Math.PI * 2); ctx.stroke();
  },

  // ======================= CÓNDOR =======================
  /**
   * Dibuja un cóndor mirando a la derecha.
   * o: { sexo, alas (ángulo), inclinacion, escala, enSuelo, plegado, picada, etiqueta, colorEtiqueta, mirarIzq }
   */
  condor(ctx, x, y, o) {
    const s = (o.escala || 1) * (o.sexo === "macho" ? 1.07 : 1);
    const macho = o.sexo === "macho";
    ctx.save();
    ctx.translate(x, y);
    if (o.mirarIzq) ctx.scale(-1, 1);
    ctx.scale(s, s);
    ctx.rotate(o.inclinacion || 0);

    const negro = o.juvenil ? "#5c4332" : "#16171b";
    const alaLejanaColor = o.juvenil ? "#422f22" : "#0b0b0d";
    const angulo = o.alas || 0;
    const largoAla = o.plegado ? 0.45 : o.picada ? 0.62 : 1;

    // ala lejana
    this.ala(ctx, 9, -7, angulo + 0.22, largoAla * 0.86, alaLejanaColor, false);

    // cola
    ctx.fillStyle = o.juvenil ? "#473325" : "#101114";
    ctx.beginPath(); ctx.moveTo(-18, -3); ctx.lineTo(-38, -7); ctx.lineTo(-40, 1); ctx.lineTo(-18, 5); ctx.closePath(); ctx.fill();

    // patas (en el suelo): se alternan al caminar o correr
    if (o.enSuelo) {
      ctx.strokeStyle = "#8d8a86"; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
      const amp = o.corriendo ? 7 : 4.5;
      for (const k of [0, 1]) {
        const ph = o.caminando ? (o.pasos || 0) + k * Math.PI : 0;
        const dx = Math.sin(ph) * amp, alza = o.caminando ? Math.max(0, Math.cos(ph)) * 3.5 : 0;
        const hx = k ? -5 : 2;
        ctx.beginPath(); ctx.moveTo(hx, 6); ctx.lineTo(hx + dx * 0.5, 11 - alza * 0.5);
        ctx.lineTo(hx + dx, 15 - alza); ctx.lineTo(hx + dx + 5, 15 - alza); ctx.stroke();
      }
    }

    // cuerpo
    ctx.fillStyle = negro;
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 9.5, 0, 0, Math.PI * 2); ctx.fill();

    const acic = !!o.acicalando;
    const piel = o.juvenil ? "#3b2a22" : (macho ? "#5e3b38" : "#b07a6e");

    if (!acic) {
      // cuello desnudo normal
      ctx.fillStyle = piel;
      ctx.beginPath(); ctx.moveTo(18, -6); ctx.quadraticCurveTo(24, -12, 28, -10); ctx.lineTo(26, -4); ctx.closePath(); ctx.fill();
    } else {
      // cuello doblado hacia atrás para acicalarse entre las alas
      ctx.fillStyle = piel;
      ctx.beginPath(); ctx.moveTo(15, -6); ctx.quadraticCurveTo(18, -15, 7, -12); ctx.lineTo(9, -6); ctx.closePath(); ctx.fill();
    }

    // collar blanco (solo adultos)
    if (!o.juvenil) {
      ctx.fillStyle = "#f3efe6";
      [[15, -6, 5], [19, -2.5, 4.6], [14, -0.5, 4.4], [19.5, -7.5, 4], [11, -4, 4]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
    }

    // cabeza — MACHO: grande, piel oscura arrugada, gran cresta y barbilla, ojo café
    //          HEMBRA: más pequeña y lisa, sin cresta, piel rosada y ojo rojo
    ctx.save();
    if (acic) {
      const picoteo = Math.sin((o.t || 0) * 11) * 0.22;
      ctx.translate(6, -10);
      ctx.rotate(-2.15 + picoteo);
    } else {
      ctx.translate(28.5, -10);
    }
    const hs = o.juvenil ? 0.92 : (macho ? 1.18 : 0.95); ctx.scale(hs, hs);
    ctx.fillStyle = piel;
    ctx.beginPath(); ctx.ellipse(0, 0, 6.6, 5.4, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = macho ? "rgba(15,6,6,0.4)" : "rgba(90,40,35,0.25)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(-3, -1); ctx.quadraticCurveTo(0, -3, 3, -1.5); ctx.moveTo(-4, 2); ctx.quadraticCurveTo(0, 0.5, 3, 2.2); ctx.moveTo(-1, 4); ctx.quadraticCurveTo(1, 3, 3, 4); ctx.stroke();
    // pico ganchudo con cera
    ctx.fillStyle = "#efe6cf";
    ctx.beginPath(); ctx.moveTo(3.5, -2.2); ctx.quadraticCurveTo(11, -2.8, 11.6, 2.6); ctx.lineTo(9.2, 3);
    ctx.quadraticCurveTo(7.8, 0.4, 3.8, 1.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c9ba98"; ctx.beginPath(); ctx.moveTo(9, 1.2); ctx.quadraticCurveTo(11.4, 1.2, 11.6, 2.6); ctx.lineTo(9.2, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3a3633"; ctx.beginPath(); ctx.arc(6.8, -0.8, 0.7, 0, Math.PI * 2); ctx.fill();
    if (macho && !o.juvenil) {
      ctx.fillStyle = "#34201f";                       // cresta (carúncula)
      ctx.beginPath(); ctx.moveTo(-4.5, -4.2); ctx.quadraticCurveTo(-1, -14, 5.5, -9.6);
      ctx.quadraticCurveTo(8.2, -7, 5.6, -3.4); ctx.quadraticCurveTo(1, -6, -4.5, -4.2); ctx.fill();
      ctx.strokeStyle = "#6b4040"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-2, -5.6); ctx.quadraticCurveTo(0.5, -10.5, 4.6, -8.6); ctx.stroke();
      ctx.fillStyle = "#7a2f2f";                       // barbilla colgante
      ctx.beginPath(); ctx.ellipse(-0.5, 6.4, 2.6, 4.4, 0.1, 0, Math.PI * 2); ctx.fill();
    } else if (!o.juvenil) {
      ctx.fillStyle = "#a9695d"; ctx.beginPath(); ctx.ellipse(-0.5, 5, 3, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    // ojo
    if (!macho && !o.juvenil) { ctx.strokeStyle = "#f3c9c0"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(1.2, -1.4, 2.6, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = o.juvenil ? "#3b2314" : (macho ? "#4a2a14" : "#d4252b");
    ctx.beginPath(); ctx.arc(1.2, -1.4, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(1.3, -1.4, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(1.8, -2, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // ala cercana (se entreabre un poco si se está acicalando)
    const angAlaCercana = acic ? angulo + 0.14 + Math.sin((o.t || 0) * 11) * 0.06 : angulo;
    this.ala(ctx, 4, -4, angAlaCercana, largoAla, negro, !o.juvenil);
    ctx.restore();

    if (o.etiqueta) {
      ctx.font = "bold 15px Nunito, sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = o.colorEtiqueta || "#fff";
      ctx.fillText(o.etiqueta, x, y - 38 * s);
    }
  },

  /** Ala: polígono que apunta hacia atrás (-x); ángulo positivo = punta hacia arriba. */
  ala(ctx, hx, hy, angulo, largo, color, conBanda) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angulo);
    ctx.scale(largo, 1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(6, -2);
    ctx.lineTo(-12, -7); ctx.lineTo(-36, -9); ctx.lineTo(-54, -8);
    // plumas primarias abiertas como "dedos"
    ctx.lineTo(-74, -11); ctx.lineTo(-60, -5);
    ctx.lineTo(-77, -5); ctx.lineTo(-61, -1);
    ctx.lineTo(-76, 1.5); ctx.lineTo(-60, 3);
    ctx.lineTo(-72, 7); ctx.lineTo(-55, 6);
    ctx.lineTo(-44, 8); ctx.lineTo(-28, 9.5); ctx.lineTo(-12, 8.5); ctx.lineTo(4, 4);
    ctx.closePath(); ctx.fill();
    if (conBanda) {
      // manchas blancas de las plumas secundarias
      ctx.fillStyle = "#e9e5dc";
      ctx.beginPath();
      ctx.moveTo(-8, 1.5); ctx.lineTo(-46, 2.5); ctx.lineTo(-47, 6.5); ctx.lineTo(-28, 8); ctx.lineTo(-10, 7);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 6; i++) { ctx.moveTo(-8 - i * 7, 2); ctx.lineTo(-10 - i * 7, 7.5); }
      ctx.stroke();
    }
    ctx.restore();
  },

  proyectil(ctx, x, y, vx, vy) {
    const n = Math.hypot(vx, vy) || 1;
    const g = ctx.createLinearGradient(x, y, x - (vx / n) * 34, y - (vy / n) * 34);
    g.addColorStop(0, "rgba(255,190,70,0.9)"); g.addColorStop(1, "rgba(255,120,40,0)");
    ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (vx / n) * 34, y - (vy / n) * 34); ctx.stroke();
    ctx.fillStyle = "rgba(255,200,90,0.35)"; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ff7a2f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.stroke();
  },

  bandera(ctx, x, suelo, alcanzada, t) {
    ctx.strokeStyle = "#e9e5dc"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, suelo); ctx.lineTo(x, suelo - 64); ctx.stroke();
    ctx.fillStyle = alcanzada ? "#4fd16a" : "#9aa3ad";
    const o = Math.sin(t * 4) * 3;
    ctx.beginPath(); ctx.moveTo(x, suelo - 64); ctx.lineTo(x + 34, suelo - 56 + o); ctx.lineTo(x, suelo - 42); ctx.closePath(); ctx.fill();
  },

  // ======================= EFECTOS =======================
  particulas(ctx, lista, camara) {
    for (const p of lista) {
      const x = p.x - camara;
      const a = Math.max(0, Math.min(1, p.vida / p.vidaMax));
      if (p.tipo === "texto") {
        ctx.globalAlpha = a;
        ctx.font = `800 ${p.tam || 18}px Nunito, sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,0.55)";
        ctx.strokeText(p.texto, x, p.y);
        ctx.fillStyle = p.color; ctx.fillText(p.texto, x, p.y);
      } else if (p.tipo === "pluma") {
        ctx.globalAlpha = a;
        ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.giro);
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(x, p.y, p.r || 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  },

  vineta(ctx, color, fuerza) {
    const g = ctx.createRadialGradient(ANCHO / 2, ALTO / 2, ALTO * 0.35, ANCHO / 2, ALTO / 2, ALTO * 0.85);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, color.replace("A", fuerza));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ANCHO, ALTO);
  },

  indicador(ctx, y, distancia, veneno) {
    const x = ANCHO - 26;
    ctx.fillStyle = veneno ? "rgba(199,125,255,0.95)" : "rgba(139,240,122,0.9)";
    ctx.beginPath(); ctx.moveTo(x + 14, y); ctx.lineTo(x - 2, y - 10); ctx.lineTo(x - 2, y + 10); ctx.closePath(); ctx.fill();
    ctx.font = "800 14px Nunito, sans-serif"; ctx.textAlign = "right";
    ctx.fillText(`${veneno ? "☠" : "🍖"} ${distancia} m`, x - 6, y - 14);
  },

  /** Dibuja un perro feral/asilvestrado caminando hacia la izquierda. */
  perro(ctx, x, suelo, fase, indice) {
    const tonos = [
      ["#574235", "#3b2c23"], // marrón oscuro
      ["#323136", "#1e1d21"], // negro grisáceo
      ["#755238", "#4d3423"], // canela oscuro
    ][indice % 3];
    ctx.save();
    ctx.translate(x, suelo);
    // sombra
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath(); ctx.ellipse(0, 1, 18, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    // patas traseras y delanteras en trote
    ctx.strokeStyle = tonos[1];
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (const [hx, desfase] of [[8, 0], [11, Math.PI], [-8, Math.PI * 0.7], [-5, Math.PI * 1.7]]) {
      const paso = Math.sin(fase + desfase) * 5;
      const alza = Math.max(0, Math.cos(fase + desfase)) * 2.5;
      ctx.beginPath();
      ctx.moveTo(hx, -10);
      ctx.lineTo(hx + paso, -alza);
      ctx.stroke();
    }
    // cola curvada hacia arriba
    ctx.strokeStyle = tonos[0];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(13, -14);
    ctx.quadraticCurveTo(21, -22 + Math.sin(fase * 0.7) * 2, 18, -26);
    ctx.stroke();
    // cuerpo
    ctx.fillStyle = tonos[0];
    ctx.beginPath();
    ctx.ellipse(0, -13, 14, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // cabeza mirando a la izquierda
    ctx.beginPath();
    ctx.ellipse(-14, -18, 6.5, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // hocico
    ctx.fillStyle = tonos[1];
    ctx.beginPath();
    ctx.ellipse(-20, -17, 4, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    // orejas puntiagudas
    ctx.fillStyle = tonos[1];
    ctx.beginPath();
    ctx.moveTo(-12, -22); ctx.lineTo(-9, -29); ctx.lineTo(-6, -21);
    ctx.moveTo(-16, -22); ctx.lineTo(-14, -28); ctx.lineTo(-11, -21);
    ctx.fill();
    // ojo alerta
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(-16, -19, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  /** Escena final: juvenil volando junto a los adultos sobre el paisaje andino + créditos con referencias. */
  escenaFinal(ctx, t, tiempoEscena) {
    const cam = (tiempoEscena+2) * 48;
    const nivelPaisaje = {
      cielo: ["#f6c38a", "#e99a6b", "#7aa3c4", "#2f4e6d"],
      colinas: ["#6f8a55", "#526b41"],
      suelo: "#8c7f4b",
      volcan: "chimborazo",
    };
    this.cielo(ctx, nivelPaisaje, t, cam);
    this.montanas(ctx, nivelPaisaje, cam);
    this.suelo(ctx, nivelPaisaje, cam, 1);

    // Tres cóndores en formación sobrevolando los Andes (2 adultos + 1 juvenil)
    const baseY = 175 + Math.sin(t * 0.7) * 14;
    const aleteoA = (t % 5) < 0.7 ? 0.35 + Math.sin(t * 16) * 0.7 : 0.28 + Math.sin(t * 1.4) * 0.06;
    const aleteoB = ((t + 1.8) % 5.5) < 0.7 ? 0.32 + Math.sin(t * 15) * 0.7 : 0.26 + Math.sin(t * 1.3 + 1) * 0.06;
    const aleteoJ = ((t + 0.8) % 4) < 0.8 ? 0.35 + Math.sin(t * 18) * 0.75 : 0.3 + Math.sin(t * 1.7 + 2) * 0.07;

    // Adulto macho (izquierda-arriba)
    this.condor(ctx, 260 + Math.sin(t * 0.5) * 20, baseY - 26, {
      sexo: "macho", alas: aleteoA, inclinacion: Math.cos(t * 0.7) * 0.06, escala: 1.15,
    });
    // Adulto hembra (centro-atrás)
    this.condor(ctx, 165 + Math.cos(t * 0.45) * 16, baseY + 18, {
      sexo: "hembra", alas: aleteoB, inclinacion: Math.sin(t * 0.65) * 0.06, escala: 1.0,
    });
    // Cóndor juvenil marrón (derecha, aprendiendo junto a los adultos)
    this.condor(ctx, 365 + Math.sin(t * 0.6 + 1) * 22, baseY + 6 + Math.cos(t * 0.9) * 10, {
      juvenil: true, sexo: "hembra", alas: aleteoJ, inclinacion: Math.cos(t * 0.8) * 0.08, escala: 0.88,
    });

    // Créditos con scroll suave después de los primeros 2.5 s para admirar el vuelo
    if (tiempoEscena > 2.0) {
      const panelX = 480;
      const panelW = 445;
      const alphaFondo = Math.min(0.84, (tiempoEscena - 2.0) * 0.6);
      ctx.fillStyle = `rgba(16, 26, 36, ${alphaFondo})`;
      ctx.beginPath();
      ctx.roundRect(panelX, 24, panelW, ALTO - 48, 16);
      ctx.fill();
      ctx.strokeStyle = `rgba(240, 179, 92, ${alphaFondo * 0.7})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.rect(panelX + 12, 34, panelW - 24, ALTO - 68);
      ctx.clip();

      const lineas = [
        { txt: "¡¡¡GRACIAS POR JUGAR", tipo: "titulo" },
        { txt: "KUNTUR · ALAS DEL ANDE!!!", tipo: "titulo" },
        { txt: "", tipo: "espacio" },
        { txt: "El cóndor juvenil ya vuela junto a los adultos", tipo: "sub" },
        { txt: "listo para aprender a buscar carroña", tipo: "sub" },
        { txt: "y aprovechar las corrientes térmicas.", tipo: "sub" },
        { txt: "", tipo: "espacio" },
        { txt: "CRÉDITOS Y REFERENCIAS CIENTÍFICAS", tipo: "seccion" },
        { txt: "Información biológica y amenazas del cóndor:", tipo: "texto" },
        { txt: "", tipo: "espacio" },
        { txt: "• Williams, H. J. et al. (2020).", tipo: "cita" },
        { txt: "  Physical limits of flight performance in the", tipo: "cita2" },
        { txt: "  heaviest soaring bird. PNAS, 117(30).", tipo: "cita2" },
        { txt: "", tipo: "espacio" },
        { txt: "• Restrepo-Cardona, J. S. et al. (2022).", tipo: "cita" },
        { txt: "  Anthropogenic threats to the Vulnerable Andean", tipo: "cita2" },
        { txt: "  Condor in northern South America. PLOS ONE.", tipo: "cita2" },
        { txt: "", tipo: "espacio" },
        { txt: "• Freile, J. F. et al. (2019).", tipo: "cita" },
        { txt: "  Lista roja de las aves del Ecuador.", tipo: "cita2" },
        { txt: "  Ministerio del Ambiente / Aves y Conservación.", tipo: "cita2" },
        { txt: "", tipo: "espacio" },
        { txt: "• Primicias (2019).", tipo: "cita" },
        { txt: "  Ecuador celebra el Día del Cóndor Andino.", tipo: "cita2" },
        { txt: "", tipo: "espacio" },
        { txt: "• Wikipedia (2024).", tipo: "cita" },
        { txt: "  Andean condor (Vultur gryphus).", tipo: "cita2" },
        { txt: "", tipo: "espacio" },
        { txt: "SONIDO", tipo: "seccion" },
        { txt: "Pistas disponibles en", tipo: "texto" },
        { txt: "Pixabay.com", tipo: "texto" },
        {txt: "", tipo: "espacio"},
        { txt: "Traditional Ancient Andean Ceremonial Music 01", tipo: "texto" },
        { txt: " by vjgalaxy - Alejandro Piñero Amerio", tipo: "texto" },
        { txt: "Sikuri del Titicaca", tipo: "texto" },
        { txt: " by LunarBoomMusic", tipo: "texto" },
        { txt: "", tipo: "espacio" },
        { txt: "Cada cóndor cuenta · Protege los páramos.", tipo: "final" },
      ];

      const altoLinea = 24;
      const altoPanel = ALTO - 68;
      const ciclo = altoPanel + lineas.length * altoLinea + 30;
      const scrollY = ((tiempoEscena - 2.0) * 32) % ciclo;
      const yInicio = (ALTO - 45) - scrollY;
      ctx.textAlign = "left";

      lineas.forEach((l, idx) => {
        const y = yInicio + idx * altoLinea;
        if (l.tipo === "titulo") {
          ctx.fillStyle = "#f0b35c";
          ctx.font = "800 20px Nunito, sans-serif";
          ctx.fillText(l.txt, panelX + 24, y);
        } else if (l.tipo === "sub") {
          ctx.fillStyle = "#e6eef5";
          ctx.font = "italic 14px Nunito, sans-serif";
          ctx.fillText(l.txt, panelX + 24, y);
        } else if (l.tipo === "seccion") {
          ctx.fillStyle = "#9be27a";
          ctx.font = "800 15px Nunito, sans-serif";
          ctx.fillText(l.txt, panelX + 24, y);
        } else if (l.tipo === "cita") {
          ctx.fillStyle = "#ffd27a";
          ctx.font = "700 13px Nunito, sans-serif";
          ctx.fillText(l.txt, panelX + 24, y);
        } else if (l.tipo === "cita2") {
          ctx.fillStyle = "#d0dbe5";
          ctx.font = "400 12.5px Nunito, sans-serif";
          ctx.fillText(l.txt, panelX + 24, y);
        } else if (l.tipo === "final") {
          ctx.fillStyle = "#9be27a";
          ctx.font = "800 18px Nunito, sans-serif";
          ctx.fillText(l.txt, panelX + 24, y);
        } else if (l.txt) {
          ctx.fillStyle = "#eef3f6";
          ctx.font = "400 13.5px Nunito, sans-serif";
          ctx.fillText(l.txt, panelX + 24, y);
        }
      });
      ctx.restore();
    }
  },
};
