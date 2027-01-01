// Ilustraciones, capas de cámara y partículas del páramo.
const ArteCondor = (() => {
  "use strict";

  let W = 960;
  const H = 540, SUELO = 468;
  const encuadre = (ancho) => { W = ancho; };
  const escenarios = {
    chimborazo: { suelo: "#786642", tierra: "#3a3528", hierba: "#c8b06d", luz: "#ffe5aa", nube: .74 },
    cotopaxi: { suelo: "#60564b", tierra: "#302c2e", hierba: "#b5a069", luz: "#ffdaba", nube: .66, roca: true },
    antisana: { suelo: "#4f584a", tierra: "#272e2d", hierba: "#9b9a72", luz: "#c1d9db", nube: .77, niebla: .56 },
    "cayambe-coca": { suelo: "#596044", tierra: "#2e3930", hierba: "#abb678", luz: "#e2e9c6", nube: .65, niebla: .24, roca: true },
    "el-angel": { suelo: "#756c42", tierra: "#38382a", hierba: "#d6b36a", luz: "#ffd992", nube: .59, laguna: true },
  };

  const imagenes = new Map();
  let version = 0;
  const reduccionSistema = matchMedia("(prefers-reduced-motion: reduce)");
  const equipoLigero = (navigator.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
  const reducido = () => reduccionSistema.matches || document.documentElement.dataset.movimiento === "reducido";
  const ligero = () => equipoLigero || reducido();
  const limitar = (n, min = 0, max = 1) => Math.max(min, Math.min(n, max));
  const fraccion = (n) => n - Math.floor(n);
  const curva = (n) => { const t = limitar(n); return t * t * (3 - 2 * t); };
  function cargar(id) {
    if (imagenes.has(id)) return imagenes.get(id);
    const imagen = new Image();
    imagen.decoding = "async";
    const recurso = { imagen, terminado: false };
    recurso.listo = new Promise((resolver) => {
      const terminar = () => {
        if (recurso.terminado) return;
        recurso.terminado = true;
        version++;
        resolver();
      };
      imagen.onload = terminar;
      imagen.onerror = terminar;
      imagen.src = "img/juego/" + id + ".webp";
      if (imagen.complete && imagen.naturalWidth) terminar();
    });
    imagenes.set(id, recurso);
    return recurso;
  }

  function imagen(id) {
    const sprite = imagenes.get(id)?.imagen;
    return sprite?.complete && sprite.naturalWidth ? sprite : null;
  }

  function preparar(cfg) {
    const sprites = SpritesCondor.preparar();
    const { id } = cfg;
    const archivos = [id];
    if (id !== "nido") {
      archivos.push("nube-0", "nube-1", "nube-2", "nube-3", "pajonal", "carrona-ocre", "carrona-gris");
      if (cfg.tormentas?.length) archivos.push("nube-4", "nube-5", "roca-escarpada");
      if (id === "el-angel") archivos.push("frailejones");
      if (escenarios[id].roca) archivos.push("roca-inclinada");
      if (cfg.rocas?.length) archivos.push("roca-inclinada", "roca-escarpada");
      if (cfg.supervivencia) archivos.push("cazador", "roca-escarpada");
    }
    const pendientes = archivos.map(cargar).filter((recurso) => !recurso.terminado);
    return pendientes.length || sprites ? Promise.all([...pendientes.map((recurso) => recurso.listo), sprites]) : null;
  }

  // Una textura repetible por bioma mantiene el detalle del suelo al mover la cámara.
  const superficies = new Map();
  function superficie(cfg, azar) {
    if (superficies.has(cfg.id)) return superficies.get(cfg.id);
    const p = escenarios[cfg.id];
    const mosaico = document.createElement("canvas");
    mosaico.width = 288;
    mosaico.height = H - SUELO + 8;
    const ctx = mosaico.getContext("2d");
    const tierra = ctx.createLinearGradient(0, 0, 0, mosaico.height);
    tierra.addColorStop(0, p.suelo);
    tierra.addColorStop(.42, p.tierra);
    tierra.addColorStop(1, "#222722");
    ctx.fillStyle = tierra;
    ctx.fillRect(0, 0, mosaico.width, mosaico.height);
    for (let i = 0; i < 540; i++) {
      const x = azar() * mosaico.width;
      const y = azar() ** 1.8 * mosaico.height;
      const largo = 2 + azar() * (y < 14 ? 9 : 19);
      ctx.globalAlpha = (.12 + azar() * .44) * (1 - y / mosaico.height * .72);
      ctx.fillStyle = i % 3 === 0 ? p.luz : i % 3 === 1 ? p.tierra : p.hierba;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + largo * .37, y - 1.4, x + largo, y + .5);
      ctx.lineTo(x + largo * .35, y + .8 + azar() * 2.2);
      ctx.fill();
    }
    superficies.set(cfg.id, mosaico);
    return mosaico;
  }

  function crear(cfg, azar) {
    const nubes = Array.from({ length: 8 }, (_, i) => ({
      x: i * 218 + azar() * 158, y: 3 + azar() * (i < 4 ? 82 : 116),
      ancho: (i < 4 ? 232 : 286) + azar() * 228, tipo: i % 4,
      velocidad: (i < 4 ? 5.5 : 12) + azar() * 3, perspectiva: i < 4 ? .105 : .24,
    }));
    return { superficie: superficie(cfg, azar), nubes };
  }

  function sprite(ctx, id, x, y, ancho, alto) {
    const recurso = imagen(id);
    if (!recurso) return false;
    ctx.drawImage(recurso, x, y, ancho, alto ?? ancho * recurso.naturalHeight / recurso.naturalWidth);
    return true;
  }

  function nube(ctx, tipo, x, y, ancho, opacidad) {
    if (opacidad < .015) return;
    ctx.save();
    ctx.globalAlpha = limitar(opacidad);
    sprite(ctx, "nube-" + tipo, x, y, ancho);
    ctx.restore();
  }

  function fondo(ctx, mundo, camara, tiempo) {
    const cfg = mundo.cfg, p = escenarios[cfg.id];
    const recursos = mundo.arte;
    const paisaje = imagen(cfg.id);
    if (paisaje) {
      const escala = Math.max((SUELO + 6) / paisaje.naturalHeight, W / paisaje.naturalWidth);
      const ancho = paisaje.naturalWidth * escala;
      const alto = paisaje.naturalHeight * escala, y = SUELO + 6 - alto;
      const franja = limitar(.33 + camara / mundo.largo * .42);
      const x = -(ancho - W) * franja;
      ctx.drawImage(paisaje, x, y, ancho, alto);
      if (p.laguna && !reducido()) reflejos(ctx, x, escala, tiempo, mundo.oscuridad, y);
    } else {
      const cielo = ctx.createLinearGradient(0, 0, 0, SUELO);
      cielo.addColorStop(0, cfg.cielo[2]);
      cielo.addColorStop(.73, cfg.cielo[1]);
      cielo.addColorStop(1, cfg.cielo[0]);
      ctx.fillStyle = cielo;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = cfg.terreno[0];
      ctx.beginPath(); ctx.moveTo(0, 440);
      for (let x = 0; x <= W; x += 32) {
        const relieve = (x + camara * .08) / 120;
        ctx.lineTo(x, 310 + Math.cos(relieve) * 52 + Math.sin(relieve * 2.1) * 24);
      }
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    }

    const anim = reducido() ? 0 : tiempo;
    const periodo = 1744;
    const pasadas = ligero() ? 6 : recursos.nubes.length;
    for (let i = 0; i < pasadas; i++) {
      const n = recursos.nubes[i];
      const izquierda = ((n.x - camara * n.perspectiva + anim * n.velocidad) % periodo + periodo) % periodo - 480;
      if (izquierda > W + 20 || izquierda + n.ancho < 0) continue;
      nube(ctx, n.tipo, izquierda, n.y, n.ancho, p.nube * (i < 4 ? .83 : .62));
    }

    const niebla = (p.niebla ?? .09) + mundo.oscuridad * .25;
    if (niebla > .12) {
      const desplazamiento = ((anim * 10 + camara * .12) % 710 + 710) % 710;
      nube(ctx, 2, 95 - desplazamiento, 220, 930, niebla * .65);
      nube(ctx, 2, 710 - desplazamiento, 315, 1000, niebla * .71);
      const bruma = ctx.createLinearGradient(0, 260, 0, 457);
      bruma.addColorStop(0, "#8298a500");
      bruma.addColorStop(.67, `rgba(163, 184, 185, ${niebla * .29})`);
      bruma.addColorStop(1, "#8298a500");
      ctx.fillStyle = bruma;
      ctx.fillRect(0, 260, W, 197);
    }

    if (mundo.oscuridad > .02) {
      const sombra = ctx.createLinearGradient(0, 0, 0, SUELO);
      sombra.addColorStop(0, `rgba(17, 30, 51, ${mundo.oscuridad * .59})`);
      sombra.addColorStop(.63, `rgba(26, 42, 57, ${mundo.oscuridad * .42})`);
      sombra.addColorStop(1, `rgba(32, 43, 45, ${mundo.oscuridad * .32})`);
      ctx.fillStyle = sombra;
      ctx.fillRect(0, 0, W, SUELO);
    }
  }

  function panorama(ctx, mundo, x, giro, horizonte, tiempo) {
    const { cfg } = mundo;
    const cielo = ctx.createLinearGradient(0, 0, 0, H);
    cielo.addColorStop(0, cfg.cielo[2]);
    cielo.addColorStop(.6, cfg.cielo[1]);
    cielo.addColorStop(1, cfg.terreno[0]);
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, W, H);
    const paisaje = imagen(cfg.id);
    if (paisaje) {
      const techo = -27 + (horizonte - 248) * .57;
      const ancho = W * 1.82;
      const avance = limitar(x / mundo.largo);
      const izquierda = -(ancho - W) * (.18 + (.62 * avance) * giro + (.62 * (1 - avance)) * (1 - giro));
      ctx.drawImage(paisaje, izquierda, techo, ancho, H + 86);
    }
    const paso = reducido() ? 0 : tiempo * 5;
    nube(ctx, 0, 100 + Math.sin(x * .001 + paso * .04) * 172, horizonte - 162, 390, .43);
    nube(ctx, 1, 570 - Math.sin(x * .0013 + paso * .05) * 95, horizonte - 124, 420, .34);
    const velo = ctx.createLinearGradient(0, horizonte - 154, 0, horizonte + 120);
    velo.addColorStop(0, "#b3cad200");
    velo.addColorStop(.55, `rgba(190, 212, 213, ${.13 + mundo.oscuridad * .23})`);
    velo.addColorStop(1, "#b3cad200");
    ctx.fillStyle = velo;
    ctx.fillRect(0, horizonte - 154, W, 274);
    if (mundo.oscuridad > .04) {
      ctx.fillStyle = `rgba(21, 36, 58, ${mundo.oscuridad * .43})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // El contorno sigue la orilla pintada en la ilustración de El Ángel.
  const ORILLA = [[722, 226], [818, 209], [904, 201], [1010, 207], [1109, 213],
    [1233, 211], [1394, 241], [1475, 259], [1433, 271], [1301, 282], [1164, 272],
    [1085, 258], [981, 247], [877, 241], [785, 237]];

  function reflejos(ctx, x, escala, tiempo, oscuridad, origenY = 0) {
    ctx.save();
    ctx.translate(x, origenY);
    ctx.scale(escala, escala);
    ctx.beginPath();
    for (let i = 0; i < ORILLA.length; i++) {
      if (i === 0) ctx.moveTo(...ORILLA[i]);
      else ctx.lineTo(...ORILLA[i]);
    }
    ctx.closePath();
    ctx.clip();
    ctx.lineCap = "round";
    for (let i = 0, max = ligero() ? 8 : 16; i < max; i++) {
      const semilla = fraccion(i * .6180339);
      const px = 759 + ((i * 47 + tiempo * (5 + 4 * semilla)) % 704);
      const y = 213 + fraccion(i * .4382) * 63;
      const largo = 8 + (y - 200) * .48;
      ctx.strokeStyle = `rgba(255, 233, 190, ${(.12 + Math.sin(tiempo * 1.4 + i) * .07) * (1 - oscuridad)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(px, y); ctx.quadraticCurveTo(px + largo * .45, y + 1, px + largo, y); ctx.stroke();
    }
    ctx.restore();
  }

  let sombraSuave;
  function sombra(ctx, x, y, w, h, opacidad = .5) {
    if (!sombraSuave) {
      sombraSuave = document.createElement("canvas");
      sombraSuave.width = 80;
      sombraSuave.height = 24;
      const s = sombraSuave.getContext("2d");
      s.translate(40, 12);
      s.scale(1, .30);
      const ovalo = s.createRadialGradient(0, 0, 1, 0, 0, 39);
      ovalo.addColorStop(0, "#141d19d9");
      ovalo.addColorStop(.48, "#141d197d");
      ovalo.addColorStop(1, "#141d1900");
      s.fillStyle = ovalo;
      s.fillRect(-40, -40, 80, 80);
    }
    if (opacidad < .025) return;
    ctx.save();
    ctx.globalAlpha *= opacidad;
    ctx.drawImage(sombraSuave, x - w / 2, y - h / 2, w, h);
    ctx.restore();
  }

  function suelo(ctx, mundo, camara, tiempo) {
    const p = escenarios[mundo.cfg.id];
    const baldosa = mundo.arte.superficie;
    const base = -(camara % baldosa.width);
    ctx.fillStyle = p.suelo;
    ctx.beginPath();
    ctx.moveTo(0, SUELO + 4);
    for (let x = 0; x <= W; x += 6) {
      const wx = camara + x;
      ctx.lineTo(x, SUELO - 7 + Math.sin(wx * .019) * 4 + Math.sin(wx * .053) * 2.5 + Math.sin(wx * .42) * 1.25);
    }
    ctx.lineTo(W, SUELO + 4); ctx.fill();
    for (let x = base; x < W; x += baldosa.width) ctx.drawImage(baldosa, x, SUELO);
    if (mundo.oscuridad > .02) {
      ctx.fillStyle = `rgba(21, 37, 50, ${mundo.oscuridad * .35})`;
      ctx.fillRect(0, SUELO - 2, W, H - SUELO + 2);
    }

    const viento = reducido() ? 0 : (1 + mundo.oscuridad * .70 + mundo.rafaga * 1.25);
    for (const d of mundo.decor) {
      const x = d.x - camara;
      if (x < -73 || x > W + 73) continue;
      const y = SUELO + d.y * 13 - 4;
      const inclinar = viento * (Math.sin(tiempo * 2.1 + d.x * .042) * .079 + Math.sin(tiempo * 3.3 + d.x * .09) * .03);
      detalleSuelo(ctx, mundo, x, y, d, inclinar);
    }
  }

  function detalleSuelo(ctx, mundo, x, y, d, inclinar = 0) {
    const p = escenarios[mundo.cfg.id];
    const especie = p.laguna && d.y < .65 ? "frailejones" : p.roca && d.t < .20 ? "roca-inclinada" : "pajonal";
    const ancho = especie === "frailejones" ? 28 + d.t * 46 : especie === "pajonal" ? 32 + d.t * 52 : 26 + d.y * 25;
    const planta = imagen(especie);
    if (planta) {
      const alto = ancho * planta.naturalHeight / planta.naturalWidth;
      ctx.save();
      ctx.globalAlpha *= 1 - mundo.oscuridad * .21;
      ctx.transform(1, 0, especie === "roca-inclinada" ? 0 : -inclinar, 1, x, y);
      if (Math.floor(d.x) % 2) ctx.scale(-1, 1);
      ctx.drawImage(planta, -ancho / 2, -alto, ancho, alto);
      ctx.restore();
    } else {
      ctx.strokeStyle = p.hierba;
      ctx.lineWidth = 1.15;
      for (let v = -2; v <= 2; v++) {
        const alto = (8 + d.t * 14) * (1 - Math.abs(v) * .17);
        ctx.beginPath(); ctx.moveTo(x + v * 1.7, y);
        ctx.quadraticCurveTo(x + v * 3, y - alto * .7, x + v * 5 + inclinar * alto, y - alto);
        ctx.stroke();
      }
    }
  }

  function termica(ctx, x, ancho, fase, tiempo) {
    const anim = reducido() ? 0 : tiempo;
    const brillo = ctx.createRadialGradient(x, SUELO - 9, 4, x, SUELO - 9, ancho * .57);
    brillo.addColorStop(0, "#ffd88933");
    brillo.addColorStop(1, "#ffc67500");
    ctx.fillStyle = brillo;
    ctx.fillRect(x - ancho * .6, SUELO - ancho * .58, ancho * 1.2, ancho * .6);
    const cantidad = ligero() ? 9 : 16;
    ctx.lineCap = "round";
    for (let i = 0; i < cantidad; i++) {
      const f = fraccion(anim * (.14 + (i % 5) * .009) + i * .618 + fase);
      const y = SUELO - 8 - f * (SUELO - 69);
      const px = x + Math.sin(f * 10 + i * 2.7 + fase) * (ancho * .40);
      const alfa = Math.sin(f * Math.PI) * (.29 + (i % 4) * .10);
      ctx.strokeStyle = `rgba(255, 233, 176, ${alfa})`;
      ctx.lineWidth = i % 3 === 0 ? 1.7 : 1;
      ctx.beginPath();
      ctx.moveTo(px - 3, y + 6);
      ctx.quadraticCurveTo(px + 3, y + 2, px + 5, y - 4 - (i % 5));
      ctx.stroke();
    }
  }

  function crearRayo(x, azar, altura) {
    const puntos = [{ x, y: altura }];
    for (let y = altura + 20; y < SUELO; y += 18 + azar() * 26) {
      puntos.push({ x: x + (azar() - .5) * 43 + Math.sin(y * .049) * 6, y });
    }
    puntos.push({ x: x + (azar() - .5) * 11, y: SUELO });
    const raices = [2, Math.min(7, puntos.length - 3), Math.min(9, puntos.length - 2)];
    const ramas = raices.map((indice, i) => {
      const p = puntos[indice], signo = i % 2 ? -1 : 1;
      const rama = [p];
      for (let j = 1; j <= 4 - (i % 2); j++) {
        rama.push({ x: p.x + signo * (j * (11 + i * 4) + azar() * 11), y: p.y + j * (15 + azar() * 9) });
      }
      return rama;
    });
    function ramificar(trazo, amplitud) {
      const detalle = [trazo[0]];
      for (let i = 1; i < trazo.length; i++) {
        const a = trazo[i - 1], b = trazo[i];
        const f = .33 + azar() * .34;
        detalle.push({ x: a.x + (b.x - a.x) * f + (azar() - .5) * amplitud, y: a.y + (b.y - a.y) * f }, b);
      }
      return detalle;
    }
    return { puntos: ramificar(puntos, 18), ramas: ramas.map((trazo) => ramificar(trazo, 14)) };
  }

  function curvaRayo(ctx, puntos, camara) {
    ctx.moveTo(puntos[0].x - camara, puntos[0].y);
    for (let i = 1; i < puntos.length; i++) ctx.lineTo(puntos[i].x - camara, puntos[i].y);
  }

  function tormentas(ctx, mundo, camara, tiempo) {
    const simple = ligero(), anim = reducido() ? 0 : tiempo;
    for (const t of mundo.tormentas) {
      const x = t.x - camara;
      if (x > W + 170 || x + t.ancho < -170) continue;
      const paso = curva(t.carga);
      const base = x - 93 + Math.sin(anim * .47 + t.fase) * 16;
      const ancho = t.ancho + 193;
      const alto = t.altura - 154 + Math.sin(anim * .6 + t.fase) * 5;
      nube(ctx, 3, base, alto + 22, ancho, .84 * (1 - paso));
      nube(ctx, t.forma, base - 13, alto, ancho + 25, .98 * paso);
      if (["activa", "llovizna"].includes(t.estado) && paso > .02) {
        const numero = Math.ceil((simple ? 28 : 66) * (t.intensidad ?? 1));
        const direccion = 8 + paso * 10 + mundo.rafaga * 11;
        ctx.lineWidth = 1.05;
        for (let i = 0; i < numero; i++) {
          const fx = fraccion(i * .754878 + t.fase);
          const fy = fraccion(anim * (1.12 + (i % 5) * .094) + i * .43853);
          const px = x + fx * t.ancho + (1 - fy) * direccion * 1.5;
          const py = t.altura + fy * (SUELO - t.altura);
          ctx.strokeStyle = `rgba(193, 218, 225, ${(i % 4 === 0 ? .58 : .29) * paso * Math.sin(Math.PI * fy)})`;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - direccion * .54, Math.min(SUELO, py + 11 + (i % 7) + paso * 7));
          ctx.stroke();
        }
      }
      if (t.estado === "aviso") {
        ctx.save();
        ctx.strokeStyle = "#ffe3a1db";
        ctx.setLineDash([5, 8]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(t.impacto - camara, t.altura);
        ctx.lineTo(t.impacto - camara, SUELO);
        ctx.stroke();
        ctx.restore();
      }
      if (!t.rayo || !t.descarga) continue;
      const { puntos, ramas } = t.descarga;
      const destello = reducido() ? .78 : limitar(t.rayo * 3.4 + Math.sin(t.rayo * 67) * .16, .12);
      ctx.save();
      ctx.globalAlpha = destello;
      if (!simple && t.rayo > .19) {
        const origen = puntos[0].x - camara;
        const resplandor = ctx.createRadialGradient(origen, 92, 3, origen, 92, 107);
        resplandor.addColorStop(0, "#e9ecff72");
        resplandor.addColorStop(.42, "#a6caff38");
        resplandor.addColorStop(1, "#a6caff00");
        ctx.fillStyle = resplandor;
        ctx.fillRect(origen - 107, 0, 214, 199);
      }
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      curvaRayo(ctx, puntos, camara);
      for (const rama of ramas) curvaRayo(ctx, rama, camara);
      ctx.lineWidth = simple ? 4.5 : 8.5;
      ctx.strokeStyle = "#83b4ff50";
      ctx.stroke();
      if (!simple) {
        ctx.shadowColor = "#b6ddff";
        ctx.shadowBlur = 15;
      }
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = "#cadeff";
      ctx.stroke();
      ctx.beginPath();
      curvaRayo(ctx, puntos, camara);
      ctx.lineWidth = 1.75;
      ctx.strokeStyle = "#fff9eb";
      ctx.stroke();
      ctx.restore();
    }
  }

  function viento(ctx, tiempo, camara, fuerza) {
    if (reducido()) return;
    const cantidad = ligero() ? 9 : 21;
    for (let i = 0; i < cantidad; i++) {
      const p = fraccion(i * .618034 + tiempo * (.078 + fuerza * .085) + camara * .00018);
      const y = 127 + fraccion(i * .754878) * 298 + Math.sin(tiempo * 1.4 + i) * 6;
      const x = W + 60 - p * (W + 130);
      const largo = 8 + (i % 6) * 4 + fuerza * 26;
      const alfa = Math.sin(p * Math.PI) * (.06 + fuerza * .16);
      ctx.strokeStyle = `rgba(247, 241, 214, ${alfa})`;
      ctx.lineWidth = i % 4 === 0 ? 1.45 : .86;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - largo * .44, y - 3, x - largo, y + 1);
      ctx.stroke();
    }
  }

  function roca(ctx, forma, x, y, ancho, alto) {
    sombra(ctx, x + ancho * .14, y, ancho * 1.42, 16, .64);
    if (sprite(ctx, forma, x - ancho / 2, y - alto, ancho, alto)) return;
    const luz = ctx.createLinearGradient(x - ancho / 2, y - alto, x + ancho / 2, y);
    luz.addColorStop(0, "#929783"); luz.addColorStop(1, "#3c4940");
    ctx.fillStyle = luz;
    ctx.beginPath();
    ctx.moveTo(x - ancho * .49, y);
    ctx.quadraticCurveTo(x - ancho * .54, y - alto * .6, x - ancho * .35, y - alto * .82);
    ctx.lineTo(x + ancho * .14, y - alto);
    ctx.quadraticCurveTo(x + ancho * .45, y - alto * .89, x + ancho * .49, y - alto * .26);
    ctx.lineTo(x + ancho * .5, y);
    ctx.closePath(); ctx.fill();
  }

  function cazador(ctx, c, x, tiempo) {
    const enMarcha = c.ritmo > .12 && !["observar", "detectar", "apuntar", "rafaga"].includes(c.estado);
    const corriendo = c.estado === "perseguir" && enMarcha;
    const t = c.paso / (corriendo ? 59 : 52);
    const ciclo = Math.floor(t * 4) % 4;
    const pose = c.estado === "detectar" ? 6 : ["apuntar", "rafaga"].includes(c.estado) ? 7 : corriendo ? 8 + ciclo
      : enMarcha ? ciclo : c.estado === "observar" || c.estado === "buscar" ? 5 : 4;
    const alto = 91, tam = 160;
    const balanceo = reducido() ? 0 : enMarcha ? Math.sin(t * Math.PI * 4) * (corriendo ? 1.65 : .84) : Math.sin(tiempo * 2.4) * .39;
    sombra(ctx, x + 4, SUELO + 1.5, corriendo ? 51 : 42, 13, corriendo && ciclo % 2 ? .44 : .74);
    ctx.save();
    ctx.translate(x, SUELO + 1 + balanceo);
    ctx.scale(c.dir, 1);
    ctx.rotate(enMarcha && !reducido() ? Math.sin(t * Math.PI * 2) * .016 : 0);
    const sheet = imagen("cazador");
    if (sheet) {
      ctx.drawImage(sheet, (pose % 4) * tam, Math.floor(pose / 4) * tam, tam, tam,
        -alto / 2, -alto * 153 / 160, alto, alto);
    } else {
      ctx.fillStyle = "#453f38";
      ctx.beginPath();
      ctx.moveTo(-12, -54); ctx.quadraticCurveTo(-12, -72, 0, -74);
      ctx.quadraticCurveTo(16, -74, 13, -54); ctx.lineTo(8, -37);
      ctx.lineTo(15, -3); ctx.lineTo(5, -3); ctx.lineTo(-3, -29);
      ctx.lineTo(-9, -3); ctx.lineTo(-18, -3); ctx.lineTo(-12, -25);
      ctx.closePath(); ctx.fill();
    }
    if (["apuntar", "rafaga"].includes(c.estado) && c.mira) {
      // Brazos articulados y herramienta de amenaza simulada; la silueta humana conserva su sprite.
      ctx.save(); ctx.translate(1, -62);
      const angulo = Math.atan2(c.mira.y - (SUELO - 62), Math.abs(c.mira.x - c.x));
      ctx.rotate(angulo);
      ctx.strokeStyle = "#5b6048"; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-6, 5); ctx.lineTo(12, 10); ctx.lineTo(25, 0); ctx.stroke();
      ctx.strokeStyle = "#3b302a"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(1, 1); ctx.lineTo(38, 0); ctx.stroke();
      ctx.strokeStyle = "#b8b6a0"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(21, -2); ctx.lineTo(44, -2); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    return alto;
  }

  function carrona(ctx, x, c) {
    const y = SUELO - 1;
    sombra(ctx, x + 3, y, 74, 12, .74);
    const figura = imagen(c.tipo === 1 ? "carrona-gris" : "carrona-ocre");
    if (figura) {
      const alto = 68 * figura.naturalHeight / figura.naturalWidth;
      ctx.drawImage(figura, x - 34, y - alto, 68, alto);
    } else {
      ctx.fillStyle = "#957352";
      ctx.beginPath(); ctx.moveTo(x - 33, y - 3);
      ctx.bezierCurveTo(x - 28, y - 29, x - 13, y - 24, x + 8, y - 14);
      ctx.quadraticCurveTo(x + 25, y - 21, x + 33, y - 10);
      ctx.quadraticCurveTo(x + 33, y, x + 12, y - 3); ctx.closePath(); ctx.fill();
    }
  }

  return { preparar, crear, fondo, panorama, suelo, detalleSuelo, termica, tormentas, crearRayo, viento, roca, sombra, cazador, carrona,
    ligero, reducido, encuadre, get version() { return version; } };
})();
