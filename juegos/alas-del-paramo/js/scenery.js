'use strict';
/* =========================================================
   ESCENARIOS: paisajes realistas de cada ruta del Ecuador.
   Montañas con sombreado por pendiente, cárcavas de erosión,
   nieve con borde irregular y bruma atmosférica (perspectiva aérea).
   Todo se pre-renderiza una vez por nivel → sin parpadeos.
   ========================================================= */
const Scenery = (() => {

  /* Línea del suelo (mundo). La comparten juego y dibujo. */
  function makeGround(seed, len, flat = 0) {
    return x => {
      const hill = (fbm1(x / 900, seed, 3) - .5) * 70 + Math.sin(x / 520 + seed) * 12;
      let y = 808 + hill * (1 - flat);
      if (x < 700) y = lerp(812, y, smooth(clamp(x / 700, 0, 1)));
      return y;
    };
  }

  /* --------- Renderizado por píxel de una cordillera --------- */
  // o: {w,h,res, top(x)->y, seed, rock, rock2, low, snow, snowLine, haze, hazeAmt, mist, light}
  function renderRange(o) {
    const res = o.res || 1;
    const cw = Math.ceil(o.w * res), ch = Math.ceil(o.h * res);
    const c = makeCanvas(cw, ch), ctx = c.getContext('2d');
    const img = ctx.createImageData(cw, ch), d = img.data;
    const rock = hex(o.rock), rock2 = hex(o.rock2 || o.rock), low = hex(o.low), snow = hex(o.snow || '#f4f7fb'), haze = hex(o.haze);
    const snowShadow = mixRGB(snow, [118, 145, 196], .55);
    const relief = o.relief == null ? 1 : o.relief;
    const tops = new Float32Array(cw);
    for (let i = 0; i < cw; i++) tops[i] = o.top(i / res) * res;
    const rPrev = new Float32Array(ch);
    const ridged = (x, y, s) => { const v = fbm2(x, y, s, 3); return 1 - Math.abs(2 * v - 1); };
    for (let i = 0; i < cw; i++) {
      const x = i / res, top = tops[i];
      const sw = Math.max(2, Math.round(28 * res));
      const sl = (tops[Math.min(cw - 1, i + sw)] - tops[Math.max(0, i - sw)]) / (2 * sw);
      const startY = Math.max(0, Math.floor(top));
      for (let j = startY; j < ch; j++) {
        const y = j / res, depth = (j - top) / res;
        // relieve: cárcavas onduladas que bajan por la ladera (ruido "ridged" con deformación)
        const warp = (vnoise2(x * .004, y * .006, o.seed + 3) - .5) * 90;
        const r = ridged((x + warp) * .02, y * .0085, o.seed);
        const dr = (r - (j >= startY && rPrev[j] ? rPrev[j] : r)) * res;
        rPrev[j] = r;
        const fine = vnoise2(x * .3, y * .3, o.seed + 9);
        const faceFade = clamp(1 - depth / 900, .45, 1);
        let shade = .6 - sl * 1.0 * faceFade * (o.light || 1) - dr * 9 * relief + (r - .5) * .32 * relief + (fine - .5) * .07;
        shade = clamp(lerp(shade, .56, clamp(depth / (o.h * 1.1), 0, .5)), .12, 1.15);
        const snowEdge = o.snowLine != null ? o.snowLine + (fbm2(x * .008, y * .012, o.seed + 5, 3) - .5) * 150 + (r - .55) * 90 : -1e9;
        const lowT = clamp((y - (o.lowStart || o.h * .45)) / (o.h * .35), 0, 1);
        const base = mixRGB(mixRGB(rock, rock2, clamp(r * 1.2 - .1, 0, 1)), low, smooth(lowT));
        const m = shade * 1.22;
        let col = [base[0] * m, base[1] * m, base[2] * m];
        if (o.snowLine != null) {
          const ash = clamp(1 - (y - snowEdge) / 70, 0, 1) * .3;          // roca oscura bajo la nieve
          if (ash > 0) col = mixRGB(col, [70, 66, 66], ash);
          const sa = clamp((snowEdge - y) / 26 + .5, 0, 1);              // borde suave de la nieve
          if (sa > 0) {
            let sc = mixRGB(snowShadow, snow, clamp((shade - .28) / .62, 0, 1));
            if (shade > .9) sc = mixRGB(sc, [255, 255, 255], .5);
            col = mixRGB(col, sc, sa);
          }
        }
        const hz = clamp(o.hazeAmt + (o.mist || 0) * clamp(depth / (o.h * .5), 0, 1), 0, 1);
        col = mixRGB(col, haze, hz);
        const k = (j * cw + i) * 4;
        d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255 * clamp(j - top + 1, 0, 1);
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  /* --------- Perfiles de montaña --------- */
  function peakProfile(kind, cx, seed, scale = 1) {
    return x => {
      const dx = x - cx;
      const rough = (fbm1(x / 80, seed, 4) - .5) * 26 * scale;
      switch (kind) {
        case 'cotopaxi': {   // cono casi perfecto con cráter plano
          const ad = Math.abs(dx);
          let y = 150 + Math.max(0, ad - 55) * .66 + (ad < 55 ? (ad < 30 ? 4 : 0) : 0);
          return y + rough * .35 * clamp(ad / 300, 0, 1);
        }
        case 'chimborazo': { // macizo ancho con varias cumbres redondeadas
          const ad = Math.abs(dx);
          const dome = 150 + Math.pow(ad / 420, 2) * 260 - Math.exp(-Math.pow((dx + 120) / 90, 2)) * 18 - Math.exp(-Math.pow((dx - 140) / 110, 2)) * 10;
          return dome + rough * .5;
        }
        case 'antisana': {   // glaciar con varias puntas
          const ad = Math.abs(dx);
          return 185 + ad * .5 - Math.exp(-Math.pow((dx - 110) / 50, 2)) * 45 - Math.exp(-Math.pow((dx + 90) / 60, 2)) * 30 + rough * .8;
        }
        case 'quilotoa': {   // caldera con borde y depresión central (laguna)
          const ad = Math.abs(dx);
          return 250 + Math.max(0, ad - 170) * .4 + (ad < 170 ? 48 * Math.cos(ad / 170 * Math.PI / 2) : 0) + rough * .6;
        }
        case 'cayambe': {    // gran domo glaciar ancho
          const ad = Math.abs(dx);
          return 165 + Math.pow(ad / 380, 1.7) * 230 - Math.exp(-Math.pow((dx - 160) / 70, 2)) * 22 + rough * .4;
        }
        case 'sangay': {     // cono muy empinado, cráter activo
          const ad = Math.abs(dx);
          return 175 + Math.max(0, ad - 25) * .82 + rough * .3 * clamp(ad / 200, 0, 1);
        }
        case 'altar': {      // caldera rota con agujas filudas
          const ad = Math.abs(dx);
          let y = 210 + ad * .45;
          const spires = [[-150, 70, 30], [-90, 95, 22], [-30, 60, 18], [60, 80, 24], [130, 105, 20], [190, 60, 26]];
          for (const s of spires) y -= s[1] * Math.max(0, 1 - Math.abs(dx - s[0]) / s[2]);
          if (ad < 50) y += 60 * (1 - ad / 50);   // caldera abierta
          return y + rough * .5;
        }
        default: return 900;
      }
    };
  }

  /* --------- Construir escenario completo de un nivel --------- */
  function build(lv, len, ground) {
    const sc = { layers: [], chunks: [], chunkW: 800, clouds: [], fg: [] };
    const seed = lv.seed;
    const pal = lv.pal;
    // ---- CIELO ----
    const sky = makeCanvas(W, H), sctx = sky.getContext('2d');
    const g = sctx.createLinearGradient(0, 0, 0, H);
    pal.sky.forEach((c, i) => g.addColorStop(i / (pal.sky.length - 1), c));
    sctx.fillStyle = g; sctx.fillRect(0, 0, W, H);
    // sol + halo
    const sx = W * lv.sun[0], sy = H * lv.sun[1];
    const sg = sctx.createRadialGradient(sx, sy, 0, sx, sy, 520);
    sg.addColorStop(0, 'rgba(255,250,225,1)'); sg.addColorStop(.05, 'rgba(255,245,210,.95)'); sg.addColorStop(.12, 'rgba(255,230,180,.45)'); sg.addColorStop(1, 'rgba(255,220,160,0)');
    sctx.fillStyle = sg; sctx.fillRect(0, 0, W, H);
    // rayos de luz suaves
    sctx.save(); sctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const a = .35 + i * .22;
      sctx.fillStyle = 'rgba(255,240,200,.035)';
      sctx.beginPath(); sctx.moveTo(sx, sy); sctx.lineTo(sx + Math.cos(a) * 1800, sy + Math.sin(a) * 1800); sctx.lineTo(sx + Math.cos(a + .07) * 1800, sy + Math.sin(a + .07) * 1800); sctx.fill();
    }
    sctx.restore();
    // cirros altos
    const rnd = mulberry32(seed * 7 + 1);
    sctx.filter = 'blur(5px)';
    sctx.strokeStyle = 'rgba(255,255,255,.22)'; sctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const x = rnd() * W, y = 40 + rnd() * 200, l = 120 + rnd() * 260;
      sctx.lineWidth = 2 + rnd() * 6;
      sctx.beginPath(); sctx.moveTo(x, y); sctx.quadraticCurveTo(x + l / 2, y - 12, x + l, y + 4); sctx.stroke();
    }
    sctx.filter = 'none';
    sc.sky = sky;
    if (pal.dawn) {   // cielo del amanecer para el final de la gran tormenta
      const d2 = makeCanvas(W, H), dx = d2.getContext('2d');
      const gd = dx.createLinearGradient(0, 0, 0, H); pal.dawn.forEach((c, i) => gd.addColorStop(i / (pal.dawn.length - 1), c));
      dx.fillStyle = gd; dx.fillRect(0, 0, W, H);
      const sx2 = W * .22, sy2 = H * .5, sg2 = dx.createRadialGradient(sx2, sy2, 0, sx2, sy2, 600);
      sg2.addColorStop(0, 'rgba(255,250,220,1)'); sg2.addColorStop(.06, 'rgba(255,235,190,.9)'); sg2.addColorStop(.2, 'rgba(255,200,150,.35)'); sg2.addColorStop(1, 'rgba(255,190,140,0)');
      dx.fillStyle = sg2; dx.fillRect(0, 0, W, H);
      sc.skyDawn = d2;
    }

    // ---- CORDILLERA LEJANA con el volcán ----
    const farF = .05, farW = W + len * farF + 40;
    const peakX = W * .62 + len * farF * .45;
    sc.peakX = peakX; sc.farF = farF; sc.peakTop = peakProfile(lv.peak, peakX, seed, 1)(peakX);
    const pk = peakProfile(lv.peak, peakX, seed, 1);
    const farTop = x => {
      const range = 470 + (fbm1(x / 300, seed + 1, 5) - .5) * 320;
      return Math.min(range, lv.peak !== 'none' ? pk(x) : 9999);
    };
    sc.layers.push({
      c: renderRange({ w: farW, h: 700, res: .5, top: farTop, seed: seed + 11, rock: pal.far[0], rock2: pal.far[1], low: pal.far[2], snow: '#f5f8fc', snowLine: lv.peak !== 'none' ? lv.snowLine : null, haze: pal.haze, hazeAmt: .34, mist: .4, lowStart: 470 }),
      f: farF, y: 0, scale: 2
    });
    // ---- SERRANÍAS MEDIAS ----
    const m1F = .16, m1W = W + len * m1F + 40;
    sc.layers.push({
      c: renderRange({ w: m1W, h: 520, res: .5, top: x => 230 + (fbm1(x / 330, seed + 2, 5) - .5) * 220, seed: seed + 21, rock: pal.mid[0], rock2: pal.mid[1], low: pal.mid[2], snowLine: lv.midSnow || null, haze: pal.haze, hazeAmt: .26, mist: .3, lowStart: 300, relief: .8 }),
      f: m1F, y: 330, scale: 2
    });
    const m2F = .32, m2W = W + len * m2F + 40;
    const m2 = renderRange({ w: m2W, h: 420, res: .5, top: x => 150 + (fbm1(x / 420, seed + 3, 5) - .5) * 200, seed: seed + 31, rock: pal.near[0], rock2: pal.near[1], low: pal.near[2], haze: pal.haze, hazeAmt: .14, mist: .22, lowStart: 160, relief: .6 });
    decorateHills(m2, lv, seed + 3, .5, .55);
    sc.layers.push({ c: m2, f: m2F, y: 500, scale: 2 });
    // ---- COLINAS CERCANAS ----
    const nF = .58, nW = W + len * nF + 40;
    const nh = renderRange({ w: nW, h: 300, res: .5, top: x => 120 + (fbm1(x / 520, seed + 4, 5) - .5) * 160, seed: seed + 41, rock: pal.ground[0], rock2: pal.ground[1], low: pal.ground[2], haze: pal.haze, hazeAmt: .06, mist: .12, lowStart: 60, relief: .45 });
    decorateHills(nh, lv, seed + 4, .5, 1);
    sc.layers.push({ c: nh, f: nF, y: 620, scale: 2 });

    // ---- NUBES (cúmulos) ----
    const crnd = mulberry32(seed * 3 + 5);
    const variants = [];
    for (let i = 0; i < 5; i++) variants.push(Props.cloudSprite(320 + crnd() * 260, 150 + crnd() * 60, seed + i * 13, 'white', pal.cloud || '#ffffff'));
    const span = W + len * .3;
    for (let x = -200; x < span; x += 300 + crnd() * 400) {
      sc.clouds.push({ spr: variants[Math.floor(crnd() * 5)], x, y: 40 + crnd() * 260, f: .22 + crnd() * .15, drift: 4 + crnd() * 8, s: .7 + crnd() * .6, a: .75 + crnd() * .25 });
    }
    // ---- SUELO en trozos ----
    const nChunks = Math.ceil((len + W) / sc.chunkW) + 1;
    for (let i = 0; i < nChunks; i++) sc.chunks.push(renderGroundChunk(i * sc.chunkW, sc.chunkW, ground, lv, seed));
    // ---- primer plano (pasto alto desenfocado) ----
    const frnd = mulberry32(seed + 77);
    for (let x = 0; x < len * 1.3 + W; x += 260 + frnd() * 520) sc.fg.push({ x, h: 60 + frnd() * 70, w: 120 + frnd() * 120, seed: Math.floor(frnd() * 1000) });
    sc.fgSprite = fgSprite(lv);
    return sc;
  }

  /* Siluetas de vegetación sobre colinas medias */
  function decorateHills(c, lv, seed, res, size) {
    const ctx = c.getContext('2d'), rnd = mulberry32(seed);
    const w = c.width;
    ctx.save();
    // buscar la línea superior leyendo alfa por columnas (muestreo)
    const data = ctx.getImageData(0, 0, w, c.height).data;
    const topAt = x => { for (let y = 0; y < c.height; y++) if (data[(y * w + x) * 4 + 3] > 200) return y; return c.height; };
    const biome = lv.biome;
    for (let x = 4; x < w - 4; x += 3 + Math.floor(rnd() * 9)) {
      const t = topAt(x) + 1 + rnd() * 18 * size;
      if (biome === 'bosque' || (biome === 'cajas' && rnd() < .35)) {
        const r = (3 + rnd() * 5) * size;
        ctx.fillStyle = biome === 'bosque' ? `rgba(${30 + rnd() * 20},${70 + rnd() * 30},${40},${.7})` : 'rgba(80,70,50,.3)';
        ctx.beginPath(); ctx.arc(x, t - r * .6, r, 0, TAU); ctx.fill();
      } else if (biome === 'frailejones' && rnd() < .7) {
        const hh = (4 + rnd() * 6) * size;
        ctx.strokeStyle = 'rgba(70,60,45,.8)'; ctx.lineWidth = 1.2 * size; ctx.beginPath(); ctx.moveTo(x, t); ctx.lineTo(x, t - hh); ctx.stroke();
        ctx.fillStyle = 'rgba(190,200,170,.85)'; ctx.beginPath(); ctx.arc(x, t - hh, 2.2 * size, 0, TAU); ctx.fill();
      } else if (rnd() < .5) {
        ctx.fillStyle = `rgba(${150 + rnd() * 40},${140 + rnd() * 30},${80},.35)`;
        ctx.beginPath(); ctx.ellipse(x, t, 3 * size, 1.6 * size, 0, 0, TAU); ctx.fill();
      }
    }
    // lagunas (El Ángel, Cajas)
    if (lv.lakes) {
      for (let i = 0; i < 3; i++) {
        const lx = w * (.15 + i * .3 + rnd() * .1), ly = c.height * (.55 + rnd() * .2);
        const g = ctx.createLinearGradient(0, ly - 8, 0, ly + 8);
        g.addColorStop(0, 'rgba(170,205,230,.9)'); g.addColorStop(1, 'rgba(70,110,140,.9)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(lx, ly, 40 + rnd() * 40, 5 + rnd() * 3, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx - 20, ly - 1); ctx.lineTo(lx + 10, ly - 1); ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* --------- Trozo de suelo con textura + vegetación del páramo --------- */
  function renderGroundChunk(x0, cw, ground, lv, seed) {
    let minY = H;
    for (let x = x0 - 60; x < x0 + cw + 60; x += 10) minY = Math.min(minY, ground(x));
    const top = Math.floor(minY - 190);   // espacio para plantas altas
    const hh = H - top, pad = 60;
    const c = makeCanvas(cw + pad * 2, hh), ctx = c.getContext('2d');
    const img = ctx.createImageData(c.width, hh), d = img.data;
    const g1 = hex(lv.pal.ground[0]), g2 = hex(lv.pal.ground[1]), soil = hex(lv.pal.soil);
    for (let i = 0; i < c.width; i++) {
      const wx = x0 - pad + i, gy = ground(wx) - top;
      for (let j = Math.max(0, Math.floor(gy)); j < hh; j++) {
        const dep = j - gy;
        const n = fbm2(wx * .03, (j + top) * .05, seed + 3, 3), n2 = vnoise2(wx * .4, j * .4, seed);
        let col = mixRGB(g1, g2, n);
        col = mixRGB(col, soil, clamp((dep - 14) / 60, 0, .85) * (.6 + n * .5));
        const sh = .82 + n2 * .3 - clamp(dep / 160, 0, .35);
        const k = (j * c.width + i) * 4;
        const edge = clamp(j - gy + 1, 0, 1);
        d[k] = col[0] * sh; d[k + 1] = col[1] * sh; d[k + 2] = col[2] * sh; d[k + 3] = 255 * edge;
      }
    }
    ctx.putImageData(img, 0, 0);
    const rnd = mulberry32(seed * 1000 + x0);
    const at = x => ground(x0 - pad + x) - top;
    // rocas
    for (let i = 0; i < 4; i++) {
      const x = pad + rnd() * cw, y = at(x) + 4, r = 8 + rnd() * 18;
      const gr = ctx.createLinearGradient(x, y - r, x, y + r * .3);
      gr.addColorStop(0, '#a29b8e'); gr.addColorStop(1, '#4e4a43');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r * .75, rnd() * .4 - .2, Math.PI, TAU); ctx.fill();
    }
    // plantas según el bioma
    const b = lv.biome;
    for (let x = pad; x < pad + cw; x += 14 + rnd() * 22) {
      const y = at(x) + 3;
      const r = rnd();
      if (b === 'frailejones' && r < .16) drawFrailejon(ctx, x, y, .8 + rnd() * .7, rnd);
      else if (b === 'cajas' && r < .05) drawPolylepis(ctx, x, y, .8 + rnd() * .5, rnd);
      else if (b === 'bosque' && r < .1) drawShrub(ctx, x, y, 1 + rnd(), rnd);
      else if ((b === 'paramo' || b === 'arenal') && r < .03) drawPuya(ctx, x, y, .8 + rnd() * .5, rnd);
      else if (b !== 'arenal' || r < .4) drawPaja(ctx, x, y, .7 + rnd() * .7, rnd, lv.pal.paja);
    }
    // flores pequeñas del páramo
    for (let i = 0; i < 10; i++) {
      const x = rnd() * c.width, y = at(x) + 6 + rnd() * 20;
      ctx.fillStyle = ['#f2d24b', '#e8e2f5', '#c77dd6', '#ffffff'][Math.floor(rnd() * 4)];
      ctx.beginPath(); ctx.arc(x, y, 2 + rnd() * 1.5, 0, TAU); ctx.fill();
    }
    return { c, x: x0 - pad, y: top };
  }
  function drawPaja(ctx, x, y, s, rnd, col) {
    const n = 7 + Math.floor(rnd() * 6);
    const base = hex(col || '#b9a35c');
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (rnd() - .5) * 1.4, l = (18 + rnd() * 22) * s;
      const c = mixRGB(base, rnd() < .5 ? [90, 100, 40] : [230, 210, 140], rnd() * .45);
      ctx.strokeStyle = rgbStr(c, .9); ctx.lineWidth = 1.1 + rnd();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .6, x + Math.cos(a) * l + (rnd() - .3) * 8, y + Math.sin(a) * l * .9); ctx.stroke();
    }
  }
  function drawFrailejon(ctx, x, y, s, rnd) {
    const h = (40 + rnd() * 50) * s;
    // tronco con hojas secas
    ctx.fillStyle = '#6b5a45'; ctx.fillRect(x - 5 * s, y - h, 10 * s, h);
    ctx.strokeStyle = 'rgba(160,140,110,.8)'; ctx.lineWidth = 1;
    for (let i = 0; i < h; i += 4) { ctx.beginPath(); ctx.moveTo(x - 6 * s, y - i); ctx.lineTo(x + 6 * s, y - i - 2); ctx.stroke(); }
    // roseta plateada
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      ctx.fillStyle = i % 2 ? '#c9d3b8' : '#a9b694';
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 9 * s, y - h + Math.sin(a) * 4 * s - 3, 11 * s, 3.4 * s, a, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#e6c940'; ctx.beginPath(); ctx.arc(x + 4 * s, y - h - 10 * s, 3 * s, 0, TAU); ctx.fill();
  }
  function drawPolylepis(ctx, x, y, s, rnd) {
    ctx.strokeStyle = '#a0522d'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 10 * s, y - 30 * s, x + 12 * s, y - 50 * s, x, y - 80 * s); ctx.stroke();
    ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x - 2 * s, y - 40 * s); ctx.quadraticCurveTo(x - 24 * s, y - 56 * s, x - 30 * s, y - 70 * s); ctx.stroke();
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#4f6b34' : '#3f5a2a'; ctx.beginPath(); ctx.arc(x + (rnd() - .5) * 60 * s, y - (70 + rnd() * 30) * s, (12 + rnd() * 10) * s, 0, TAU); ctx.fill(); }
  }
  function drawShrub(ctx, x, y, s, rnd) {
    for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgb(${30 + rnd() * 30},${80 + rnd() * 40},${35 + rnd() * 20})`; ctx.beginPath(); ctx.arc(x + (rnd() - .5) * 30 * s, y - (8 + rnd() * 22) * s, (8 + rnd() * 10) * s, 0, TAU); ctx.fill(); }
    if (rnd() < .5) { ctx.fillStyle = '#d63b6b'; ctx.beginPath(); ctx.arc(x, y - 30 * s, 3, 0, TAU); ctx.fill(); }
  }
  function drawPuya(ctx, x, y, s, rnd) {
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + (i / 13 - .5) * 2.6;
      ctx.strokeStyle = i % 2 ? '#7b8f5a' : '#93a86c'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 26 * s, y + Math.sin(a) * 22 * s); ctx.stroke();
    }
    if (rnd() < .6) { ctx.strokeStyle = '#6b7a3e'; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y - 90 * s); ctx.stroke(); ctx.fillStyle = '#9ab36a'; ctx.beginPath(); ctx.ellipse(x, y - 80 * s, 7 * s, 24 * s, 0, 0, TAU); ctx.fill(); }
  }
  function fgSprite(lv) {
    const c = makeCanvas(260, 160), ctx = c.getContext('2d'), rnd = mulberry32(lv.seed + 5);
    for (let i = 0; i < 14; i++) drawPaja(ctx, 20 + rnd() * 220, 160, 2.6 + rnd() * 1.6, rnd, mixHex(lv.pal.paja, '#20200c', .55));
    return c;
  }

  /* --------- Risco final con el nido --------- */
  function cliffSprite(lv) {
    // Risco de anidación realista: los cóndores NO hacen nido de ramas;
    // ponen un solo huevo en el piso de una cueva o repisa protegida.
    const w = 820, h = 800, c = makeCanvas(w, h), ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h), d = img.data;
    const rock = hex(lv.pal.cliff || '#7c7468');
    const ledgeY = 300;
    const topLine = i => 36 + (fbm1(i / 60, 9, 4) - .5) * 80 + Math.max(0, 230 - i) * .3;
    const left = y => {
      let l = 150 + (fbm1(y / 70, 3, 4) - .5) * 110;
      if (y < ledgeY) l += (ledgeY - y) * .32;                       // pared inclinada arriba
      else if (y < ledgeY + 34) l = 118 + (fbm1(y / 9, 5, 2) - .5) * 10;   // repisa que sobresale
      else if (y < ledgeY + 110) l += 70 * (1 - (y - ledgeY - 34) / 76); // sombra bajo la repisa
      return l;
    };
    // boca de la cueva (arco irregular sobre la repisa)
    const caveL = 250, caveR = 600, caveTop = ledgeY - 175;
    const caveEdge = i => {   // altura del techo de la cueva en x=i
      const t = (i - caveL) / (caveR - caveL);
      if (t <= 0 || t >= 1) return 1e9;
      return ledgeY - Math.sin(t * Math.PI) * (ledgeY - caveTop) * (0.85 + (fbm1(i / 30, 21, 3) - .5) * .35);
    };
    for (let j = 0; j < h; j++) {
      const lx = left(j);
      for (let i = 0; i < w; i++) {
        if (i < lx || j < topLine(i)) continue;
        const n = fbm2(i * .018, j * .045, 41, 4), n2 = vnoise2(i * .2, j * .2, 3);
        const strata = Math.sin(j * .085 + n * 6) * .5 + .5;
        const cols = Math.abs(Math.sin(i * .045 + fbm2(i * .01, j * .01, 7, 2) * 5));   // disyunción columnar
        let sh = .5 + n * .5 + strata * .1 + (n2 - .5) * .12 - (cols < .06 ? .22 : 0);
        if (i - lx < 16) sh *= 1.28;
        if (j - topLine(i) < 12) sh *= 1.2;
        if (j > ledgeY && j < ledgeY + 6 && i < caveR + 40) sh *= 1.35;       // borde de la repisa iluminado
        if (j > ledgeY + 34 && j < ledgeY + 90) sh *= .7 + (j - ledgeY - 34) / 180;   // sombra bajo la repisa
        let r = rock[0] * sh, g = rock[1] * sh, b = rock[2] * sh;
        // líquenes naranjas y verdes
        const lich = vnoise2(i * .14, j * .14, 77);
        if (lich > .88) { r = lerp(r, 200, .22); g = lerp(g, 140, .22); b = lerp(b, 50, .22); }
        else if (lich < .06) { r = lerp(r, 120, .18); g = lerp(g, 140, .18); b = lerp(b, 80, .18); }
        // interior de la cueva
        const ce = caveEdge(i);
        if (j > ce && j <= ledgeY) {
          const depth = clamp((j - ce) / 60, 0, 1), side = Math.min(i - caveL, caveR - i) / 60;
          const dk = clamp(depth * .8 + clamp(side, 0, 1) * .4, 0, 1);
          const f = lerp(.55, .08, dk);
          r = lerp(r, 18, dk * .9) * f / .55; g = lerp(g, 14, dk * .9) * f / .55; b = lerp(b, 12, dk * .9) * f / .55;
          if (j > ledgeY - 26) { const fl = (j - (ledgeY - 26)) / 26; r = lerp(r, rock[0] * .55, fl * .8); g = lerp(g, rock[1] * .5, fl * .8); b = lerp(b, rock[2] * .45, fl * .8); }   // piso de la cueva
        }
        const k = (j * w + i) * 4;
        d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255 * clamp(i - lx + 1, 0, 1) * clamp(j - topLine(i) + 1, 0, 1);
      }
    }
    ctx.putImageData(img, 0, 0);
    // labio superior de la cueva con rocas salientes y sombra
    ctx.strokeStyle = 'rgba(255,240,210,.25)'; ctx.lineWidth = 4;
    ctx.beginPath(); for (let i = caveL + 2; i <= caveR - 2; i += 6) { const y = caveEdge(i) - 2; i === caveL + 2 ? ctx.moveTo(i, y) : ctx.lineTo(i, y); } ctx.stroke();
    // plumón blanco y plumas sueltas en el piso
    const rnd = mulberry32(5);
    for (let i = 0; i < 14; i++) { const x = caveL + 40 + rnd() * (caveR - caveL - 80), y = ledgeY - 4 - rnd() * 8; ctx.fillStyle = 'rgba(240,236,226,.85)'; ctx.beginPath(); ctx.ellipse(x, y, 3 + rnd() * 3, 2, rnd() * 3, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 4; i++) { const x = caveL + 60 + rnd() * 260, y = ledgeY - 3; ctx.save(); ctx.translate(x, y); ctx.rotate(rnd() - .5); ctx.fillStyle = '#16171c'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#d9d8d2'; ctx.beginPath(); ctx.ellipse(-4, 0, 6, 2, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    // piedritas del piso
    for (let i = 0; i < 30; i++) { const x = 140 + rnd() * 500, y = ledgeY - 1 - rnd() * 4; ctx.fillStyle = `rgba(${90 + rnd() * 60},${80 + rnd() * 50},${70 + rnd() * 40},.9)`; ctx.beginPath(); ctx.ellipse(x, y, 2 + rnd() * 3, 1.5 + rnd(), 0, 0, TAU); ctx.fill(); }
    // plantas almohadilla y paja en el borde de la repisa y en la cima
    for (let i = 0; i < 9; i++) { const x = 130 + rnd() * 120; drawPaja(ctx, x, ledgeY + 3, .8 + rnd() * .5, rnd, lv.pal.paja); }
    for (let i = 0; i < 26; i++) { const x = 200 + i * 24 + rnd() * 10; drawPaja(ctx, x, topLine(x) + 4, .9 + rnd() * .6, rnd, lv.pal.paja); }
    // chorreaduras de guano bajo la repisa (señal real de nido de cóndor)
    for (let i = 0; i < 9; i++) {
      const x = 190 + rnd() * 400, l = 30 + rnd() * 90, w2 = 8 + rnd() * 14, y0 = ledgeY + 30 + rnd() * 8;
      const g = ctx.createLinearGradient(0, y0, 0, y0 + l);
      g.addColorStop(0, 'rgba(226,224,214,.28)'); g.addColorStop(1, 'rgba(226,224,214,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w2, y0); ctx.bezierCurveTo(x - w2 * .5, y0 + l * .4, x + (rnd() - .5) * 20, y0 + l * .7, x, y0 + l); ctx.bezierCurveTo(x + w2 * .3, y0 + l * .6, x + w2 * .6, y0 + l * .3, x + w2, y0); ctx.fill();
    }
    return { c, w, h, ledgeY, ledgeX: 300, caveL, caveR };
  }

  return { makeGround, build, cliffSprite, renderRange, peakProfile, drawPaja, drawFrailejon };
})();
