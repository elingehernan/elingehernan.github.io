// Proyección hacia el rumbo del cóndor sobre las mismas coordenadas del vuelo lateral.
const CamaraCondor = (() => {
  "use strict";

  let W = 960;
  const H = 540, SUELO = 468, ALCANCE = 1550;
  const encuadre = (ancho) => { W = ancho; };
  const limitar = (n, minimo = 0, maximo = 1) => Math.max(minimo, Math.min(maximo, n));

  function crear(j) {
    return { primera: false, mezcla: 0, x: j.x, y: j.y, dir: j.dir, giro: 1, inclinacion: 0, rapidez: 0 };
  }

  function seguir(camara, j, dt) {
    const reducido = ArteCondor.reducido();
    const suavizado = 1 - Math.exp(-10 * dt);
    const salto = Math.abs(j.x - camara.x) > 185 || Math.abs(j.y - camara.y) > 165;
    camara.x = salto ? j.x : camara.x + (j.x - camara.x) * suavizado;
    camara.y = salto ? j.y : camara.y + (j.y - camara.y) * suavizado;
    if (Math.abs(j.vx) > 65 || salto) camara.dir = j.dir;
    const orientacion = Number(camara.dir > 0);
    camara.giro += (orientacion - camara.giro) * (reducido ? 1 : suavizado);
    const inclinacion = reducido ? 0 : limitar(-j.vy * .18, -32, 32);
    camara.inclinacion += (inclinacion - camara.inclinacion) * suavizado;
    const rapidez = limitar(Math.hypot(j.vx, j.vy) / 390);
    camara.rapidez += (rapidez - camara.rapidez) * suavizado;
    const modo = Number(camara.primera);
    const paso = reducido ? 1 : dt / .36;
    camara.mezcla += limitar(modo - camara.mezcla, -paso, paso);
  }

  function horizonte(camara) {
    return 248 + camara.inclinacion;
  }

  function proyectar(camara, x, y, lateral = 0) {
    const fondo = (x - camara.x) * camara.dir;
    if (fondo < -95 || fondo > ALCANCE) return null;
    const escala = 355 / (212 + Math.max(0, fondo));
    const centro = W / 2 + camara.dir * (85 * limitar(fondo / 1000) - 42);
    return {
      x: centro + lateral * escala,
      y: horizonte(camara) + (y - camara.y) * escala,
      escala,
      alfa: limitar((fondo + 95) / 62) * limitar((ALCANCE - fondo) / 300),
    };
  }

  function objeto(ctx, camara, x, y, pintar, lateral = 0) {
    const p = proyectar(camara, x, y, lateral);
    if (!p || p.x < -195 || p.x > W + 195 || p.y < -300 || p.y > H + 320) return;
    ctx.save();
    ctx.globalAlpha *= p.alfa;
    ctx.translate(p.x, p.y - y * p.escala);
    ctx.scale(p.escala, p.escala);
    pintar();
    ctx.restore();
  }

  function paisaje(ctx, m, camara, tiempo) {
    const linea = horizonte(camara);
    ArteCondor.panorama(ctx, m, camara.x, camara.giro, linea, tiempo);
    const pie = linea + 35 + (SUELO - camara.y) * .18;
    const tierra = ctx.createLinearGradient(0, pie - 44, 0, H);
    tierra.addColorStop(0, m.cfg.terreno[0] + "00");
    tierra.addColorStop(.52, m.cfg.terreno[0] + "49");
    tierra.addColorStop(1, m.cfg.terreno[2] + "ad");
    ctx.fillStyle = tierra;
    ctx.fillRect(0, pie - 44, W, H - pie + 44);

    for (let i = 0; i < m.decor.length; i++) {
      const d = m.decor[camara.dir > 0 ? m.decor.length - 1 - i : i];
      const lateral = (i % 2 === 0 ? 1 : -1) * (62 + d.y * 415);
      objeto(ctx, camara, d.x, SUELO, () => {
        ArteCondor.detalleSuelo(ctx, m, 0, SUELO, d);
      }, lateral);
    }
  }

  function bordes(ctx, camara, etapa, tiempo, sexo = "macho") {
    const brillo = ctx.createRadialGradient(W / 2, H * .43, H * .42, W / 2, H / 2, W * .57);
    brillo.addColorStop(0, "#142b3600");
    brillo.addColorStop(1, "#15252264");
    ctx.fillStyle = brillo;
    ctx.fillRect(0, 0, W, H);

    const reposo = ArteCondor.reducido();
    for (const lado of [-1, 1]) {
      const pulso = reposo ? 0 : Math.sin(tiempo * 2.6 + lado) * 5 + camara.inclinacion * lado * .19;
      ctx.save();
      ctx.translate(lado < 0 ? 0 : W, H + pulso);
      ctx.scale(-lado, 1);
      if (SpritesCondor.alaPrimera(ctx, etapa, sexo)) { ctx.restore(); continue; }
      const plumas = ctx.createLinearGradient(0, -50, 105, 0);
      plumas.addColorStop(0, etapa === "volanton" || etapa === "juvenil" ? "#452c25b8" : "#24262db8");
      plumas.addColorStop(1, "#33313600");
      ctx.fillStyle = plumas;
      ctx.beginPath();
      ctx.moveTo(0, -49);
      ctx.quadraticCurveTo(36, -35, 117, -1);
      ctx.lineTo(72, -9); ctx.lineTo(92, 6); ctx.lineTo(53, -1);
      ctx.lineTo(66, 14); ctx.lineTo(0, 14);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    if (reposo || camara.rapidez < .28) return;
    const cantidad = ArteCondor.ligero() ? 7 : 15;
    ctx.lineCap = "round";
    for (let i = 0; i < cantidad; i++) {
      const radio = (tiempo * (.56 + camara.rapidez * 1.0) + i * .618) % 1;
      const angulo = i * 2.4;
      const dx = Math.cos(angulo) * 526, dy = Math.sin(angulo) * 327;
      const mayor = radio * radio;
      const menor = mayor - .034 - camara.rapidez * .072;
      ctx.strokeStyle = `rgba(255, 245, 217, ${mayor * camara.rapidez * .47})`;
      ctx.lineWidth = 1 + mayor;
      ctx.beginPath();
      ctx.moveTo(W / 2 + dx * menor, horizonte(camara) + dy * menor);
      ctx.lineTo(W / 2 + dx * mayor, horizonte(camara) + dy * mayor);
      ctx.stroke();
    }
  }

  return { crear, seguir, proyectar, objeto, paisaje, bordes, horizonte, encuadre };
})();
