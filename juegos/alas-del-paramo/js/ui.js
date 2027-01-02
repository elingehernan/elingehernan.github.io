'use strict';
/* =========================================================
   INTERFAZ: pantallas, navegación con palanca, mapa del Ecuador,
   trivia, logros, cuento final y bucle principal.
   ========================================================= */
const UI = (() => {
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('lienzo');
  const ctx = canvas.getContext('2d');
  const ui = document.getElementById('ui');
  const toasts = document.getElementById('toasts');
  let screen = null, screenEl = null, focusEl = null, curTip = null, curTipTimer = null;
  let mode = 'menu';             // 'menu' | 'game' | 'map' | 'story'
  let nPlayers = 1, sexes = ['m', 'f'], curLevel = 0, mapFocus = 0;
  let lastT = performance.now(), idlePrompt = null, shownAt = 0;
  const NL = LEVELS.length;
  const progress = () => {
    const p = Store.get('progreso', { unlocked: 1, stars: [], best: [] });
    for (let i = 0; i < NL; i++) { p.stars[i] = p.stars[i] || 0; p.best[i] = p.best[i] || 0; }
    p.unlocked = clamp(p.unlocked || 1, 1, NL);
    return p;
  };

  /* ---------- escala del escenario 16:9 ---------- */
  function fit() {
    const abajo = window.__altoBotones || 0, alto = window.innerHeight - abajo;
    const s = Math.min(document.documentElement.clientWidth / W, alto / H);
    stage.style.top = alto / 2 + 'px';
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  }
  window.addEventListener('resize', fit); window.addEventListener('acomodar', fit); fit();

  /* ---------- imágenes ilustrativas (dibujadas con el mismo motor) ---------- */
  const imgCache = {};
  let picBaseC = null;
  function picBase() {   // paisaje andino de fondo para todas las ilustraciones
    if (picBaseC) return picBaseC;
    const w = 440, h = 300, c = makeCanvas(w, h), x = c.getContext('2d'), lv = LEVELS[0];
    const g = x.createLinearGradient(0, 0, 0, h * .75); g.addColorStop(0, '#5f97cf'); g.addColorStop(.6, '#b9d6ec'); g.addColorStop(1, '#efe3c6');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const far = Scenery.renderRange({ w: 880, h: 300, res: .5, top: X => 110 + (fbm1(X / 200, 3, 5) - .5) * 120, seed: 4, rock: lv.pal.far[0], rock2: lv.pal.far[1], low: lv.pal.far[2], snowLine: 120, haze: '#c7dbea', hazeAmt: .4, mist: .45, lowStart: 200 });
    x.drawImage(far, 0, 40, w, 150);
    const near = Scenery.renderRange({ w: 880, h: 200, res: .5, top: X => 40 + (fbm1(X / 300, 7, 5) - .5) * 30, seed: 9, rock: lv.pal.ground[0], rock2: lv.pal.ground[1], low: lv.pal.ground[2], haze: '#c7dbea', hazeAmt: .05, mist: .1, lowStart: 20, relief: .35 });
    x.drawImage(near, 0, h * .72, w, h * .5);
    return picBaseC = c;
  }

  /* ================= ESCENA DE PORTADA (viva) ================= */
  let TS = null, tT = 0;
  const heroImgs = { m: new Image(), f: new Image() };
  heroImgs.m.src = typeof CONDOR_IMG_M !== 'undefined' ? CONDOR_IMG_M : 'img/condor_macho.png';
  heroImgs.f.src = typeof CONDOR_IMG_F !== 'undefined' ? CONDOR_IMG_F : 'img/condor_hembra.png';
  // Cotopaxi pintado píxel a píxel: cono casi perfecto, nieve con alpenglow (rosado del amanecer)
  // en la ladera iluminada, sombra lavanda en la otra y quebradas radiales de roca.
  function paintCotopaxi() {
    const cw = 1100, chh = 560, c = makeCanvas(cw, chh), x = c.getContext('2d');
    const img = x.createImageData(cw, chh), d = img.data, cx = cw / 2, top = 18, half = cw / 2, crater = 56;
    const prof = X => { const t = clamp((Math.abs(X - cx) - crater) / (half - crater), 0, 1); return top + (chh - top) * Math.pow(t, .78) + (fbm1(X / 30, 9, 3) - .5) * 6; };
    const gully = a => fbm1(a * 4.2, 4, 4);
    const sm = (e0, e1, v) => { const t = clamp((v - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
    const P = Array.from({ length: cw }, (_, X) => prof(X));
    for (let Y = 0; Y < chh; Y++) for (let X = 0; X < cw; X++) {
      const ty = P[X]; if (Y < ty) continue;
      const i = (Y * cw + X) * 4, dx = X - cx, dn = dx / half;
      const a = Math.atan2(dx, Y - top + 40) + (fbm1(Y / 22 + X / 90, 7, 3) - .5) * .05;
      const gv = gully(a), slope = (gully(a + .012) - gully(a - .012)) * 16;
      const h = (Y - top) / (chh - top);                       // 0 cumbre, 1 base
      const snowLine = .36 + (gv - .5) * .42 + (fbm1(X / 14 + Y / 40, 2, 3) - .5) * .06;
      const snow = sm(snowLine + .03, snowLine - .03, h);       // 1 = nieve
      const lit = 1 - sm(-.06, .16, dn + slope * .15);          // 1 = ladera iluminada
      const rib = lerp(.5, clamp(.5 + slope * .9, 0, 1), sm(.02, .3, h));
      // colores
      const sL = [255, 222, 206], sS = [150, 148, 192], rL = [150, 104, 104], rS = [74, 60, 84];
      let col = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        const sn = lerp(sS[k], sL[k], lit) * (.86 + rib * .22) * (1.04 - h * .14);
        const rk = lerp(rS[k], rL[k], lit) * (.8 + rib * .35) * (.9 + (fbm1(X / 7 + Y / 11, 5, 2) - .5) * .25);
        col[k] = lerp(rk, sn, snow);
      }
      // bruma hacia la base
      const hz = sm(.3, .8, h) * .5, hzc = [206, 150, 150];
      for (let k = 0; k < 3; k++) col[k] = lerp(col[k], hzc[k], hz);
      // borde suave del perfil (antialias)
      const aa = clamp(Y - ty + .5, 0, 1);
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255 * aa;
    }
    x.putImageData(img, 0, 0);
    return c;
  }
  function buildTitleScene() {
    const lv = LEVELS[0], S = {};
    const sky = makeCanvas(W, H), x = sky.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H * .8);
    [['#14254d', 0], ['#3c5490', .32], ['#b3828a', .62], ['#f4b77e', .82], ['#ffe2ae', 1]].forEach(q => g.addColorStop(q[1], q[0]));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.7)';   // estrellas que se desvanecen en el amanecer
    const r = mulberry32(8); for (let i = 0; i < 90; i++) { const yy = r() * H * .3; x.globalAlpha = (1 - yy / (H * .3)) * .7; x.fillRect(r() * W, yy, 1.5, 1.5); }
    x.globalAlpha = 1; S.sky = sky;
    S.sun = [W * .3, H * .6];
    S.cone = paintCotopaxi();
    const warm = '#e9b493';
    const pk = Scenery.peakProfile('cotopaxi', W * .58 / 1, lv.seed);
    S.far = Scenery.renderRange({ w: W + 120, h: 700, res: .5, top: X => 560 + (fbm1(X / 260, 5, 5) - .5) * 170, seed: 11, rock: '#6b5c62', rock2: '#524650', low: '#6e6260', snowLine: 380, snow: '#fff3e6', haze: '#c99aa0', hazeAmt: .2, mist: .18, lowStart: 560, light: 1.5 });
    S.mid = Scenery.renderRange({ w: W + 200, h: 420, res: .5, top: X => 120 + (fbm1(X / 320, 7, 5) - .5) * 180, seed: 31, rock: '#5d5a48', rock2: '#4d4a3c', low: '#6a6a48', haze: warm, hazeAmt: .24, mist: .18, lowStart: 160, relief: .7 });
    S.near = Scenery.renderRange({ w: W + 300, h: 300, res: .5, top: X => 90 + (fbm1(X / 420, 9, 5) - .5) * 120, seed: 41, rock: '#4f5c36', rock2: '#434e2e', low: '#566236', haze: warm, hazeAmt: .1, mist: .06, lowStart: 40, relief: .5 });
    // peñasco del primer plano donde se posa el cóndor
    const crag = Scenery.renderRange({ w: 560, h: 420, res: 1, top: X => X < 120 ? 420 - X * .4 : 110 + Math.pow(Math.abs(X - 330) / 210, 1.6) * 210 + (fbm1(X / 40, 2, 4) - .5) * 30 + Math.max(0, X - 470) * 2.4, seed: 77, rock: '#4c4440', rock2: '#3b3533', low: '#2f2a28', haze: '#c99a80', hazeAmt: .04, mist: 0, lowStart: 300, relief: 1.1 });
    const cx = crag.getContext('2d'), rr = mulberry32(3);
    for (let i = 0; i < 18; i++) { const X = 210 + rr() * 240; Scenery.drawPaja(cx, X, 112 + Math.pow(Math.abs(X - 330) / 210, 1.6) * 210 + 6, .9 + rr() * .7, rr, '#c9a86a'); }
    cx.save(); cx.globalCompositeOperation = 'source-atop';
    const rim = cx.createLinearGradient(0, 0, 360, 0); rim.addColorStop(0, 'rgba(255,170,110,.38)'); rim.addColorStop(1, 'rgba(255,170,110,0)');
    cx.fillStyle = rim; cx.fillRect(0, 0, 560, 420);
    const dk = cx.createLinearGradient(0, 120, 0, 420); dk.addColorStop(0, 'rgba(20,10,10,0)'); dk.addColorStop(1, 'rgba(20,10,10,.55)');
    cx.fillStyle = dk; cx.fillRect(0, 0, 560, 420); cx.restore();
    S.crag = crag;
    // niebla baja entre capas (bandas suaves, no manchas)
    S.fog = makeCanvas(W, 160); { const f = S.fog.getContext('2d'), fg = f.createLinearGradient(0, 0, 0, 160);
      fg.addColorStop(0, 'rgba(255,214,190,0)'); fg.addColorStop(.55, 'rgba(255,214,190,.35)'); fg.addColorStop(1, 'rgba(255,214,190,0)'); f.fillStyle = fg; f.fillRect(0, 0, W, 160); }
    S.clouds = [0, 1, 2, 3, 4].map(i => ({ spr: Props.cloudSprite(360 + i * 40, 150, 50 + i * 7, 'white', '#ffe3cc'), x: i * 380 - 100, y: 120 + (i % 3) * 70, v: 6 + i * 2, a: .55 + (i % 2) * .2 }));
    S.birds = [0, 1, 2].map(i => ({ cx: 300 + i * 330, cy: 210 + i * 40, rad: 70 + i * 30, w: .25 + i * .07, a: i * 2, s: .16 + i * .03 }));
    S.motes = Array.from({ length: 60 }, () => ({ x: r() * W, y: r() * H, v: 6 + r() * 14, s: 1 + r() * 2.5, p: r() * 6 }));
    return S;
  }
  // --- portada v6: el cóndor llega volando y se posa; el paisaje responde a la palanca/ratón ---
  const LAND = 3.2;                 // segundos que dura el vuelo de llegada
  let introT = 0, introFreeze = false, introSfx = 0, shakeT = 0, puffs = [];
  const cam = { x: 0, y: 0 }, mouse = { x: 0, y: 0, t: -1e9 };
  window.addEventListener('pointermove', e => {
    const r = document.getElementById('lienzo').getBoundingClientRect();
    mouse.x = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); mouse.y = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); mouse.t = performance.now();
  });
  function resetIntro() { introT = 0; introSfx = 0; puffs = []; shakeT = 0; }
  function skipIntro() {
    if (introT < LAND + .5) introT = LAND + .5;
    introSfx = 3;
    const t = document.querySelector('.screen.title'); if (t) t.classList.add('tt-skip');
  }
  const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3; };
  function drawArrival(ox, oy) {
    const u = clamp(introT / LAND, 0, 1);
    if (u >= 1) return;
    const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;     // suave al salir y al llegar
    const ax = W - 620 + 330 + ox, ay = H - 380 + 116 + oy;
    const P0 = [-260, 170], P1 = [1250, -170], P2 = [1980, 430], P3 = [ax + 25, ay - 120];
    const x = bez(P0[0], P1[0], P2[0], P3[0], e), y = bez(P0[1], P1[1], P2[1], P3[1], e);
    const x2 = bez(P0[0], P1[0], P2[0], P3[0], Math.min(1, e + .01)), y2 = bez(P0[1], P1[1], P2[1], P3[1], Math.min(1, e + .01));
    const sc = lerp(.5, 1.9, Math.pow(u, 1.3));
    const ddx = x2 - x, ddy = y2 - y, len = Math.hypot(ddx, ddy) || 1, fx = ddx / len;
    const xs = (fx < 0 ? -1 : 1) * Math.max(.18, Math.abs(fx));        // al girar se "aplana" y cambia de lado, como un viraje
    const sgn = fx < 0 ? -1 : 1;
    let th, curl = 1, legs = 0, tail = 1, rot = Math.atan2(ddy, Math.abs(ddx)) * .45 * sgn;
    if (u < .5) th = Math.sin(introT * 7) * .55;                         // aleteos fuertes
    else if (u < .8) { th = .1 + Math.sin(introT * 2) * .04; }              // planeo
    else { const k = (u - .8) / .2; th = lerp(.1, 1.15, k); legs = k; rot = lerp(rot, -.42 * sgn, k); }   // frenado con alas arriba y patas adelante
    // sombra en el risco al acercarse
    if (u > .7) { ctx.fillStyle = `rgba(20,10,5,${(u - .7) * .9})`; ctx.beginPath(); ctx.ellipse(ax + 6, ay + 4, 120 * (u - .5), 14, 0, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc * xs, sc);
    Condor.drawFlying(ctx, { sex: 'm', th, curl, legs, tail });
    ctx.restore();
    if (u > .3 && introSfx < 1) { introSfx = 1; Sfx.swish(.4); }
  }
  function drawTitle(dt) {
    if (!TS) TS = buildTitleScene();
    if (!introFreeze) { tT += dt; introT += dt; }
    const S = TS, [sx, sy] = S.sun;
    // cámara con profundidad: sigue al ratón o a la palanca; si nadie toca, deriva sola
    const st = Input.state[0];
    let tx = Math.sin(tT * .13) * .35, ty = Math.sin(tT * .09) * .2;
    if (performance.now() - mouse.t < 4000) { tx = mouse.x; ty = mouse.y; }
    if (st && (st.x || st.y)) { tx = st.x; ty = st.y; }
    cam.x += (tx - cam.x) * Math.min(1, dt * 2.2); cam.y += (ty - cam.y) * Math.min(1, dt * 2.2);
    let shx = 0, shy = 0;
    if (shakeT > 0) { shakeT -= dt; const k = shakeT * 22; shx = (Math.random() - .5) * k; shy = (Math.random() - .5) * k; }
    const L = (d) => [-cam.x * d + shx * d / 80, -cam.y * d * .25 + shy * d / 80];
    ctx.drawImage(S.sky, 0, 0);
    const pulse = 1 + Math.sin(tT * .8) * .04;
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 520 * pulse);
    sg.addColorStop(0, 'rgba(255,248,225,1)'); sg.addColorStop(.06, 'rgba(255,236,190,.95)'); sg.addColorStop(.2, 'rgba(255,190,120,.4)'); sg.addColorStop(1, 'rgba(255,160,100,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    const [c0x, c0y] = L(6);
    for (const c of S.clouds) { c.x += c.v * dt; if (c.x > W + 50) c.x = -c.spr.width; ctx.globalAlpha = c.a; ctx.drawImage(c.spr, c.x + c0x, c.y + c0y); }
    ctx.globalAlpha = 1;
    const [k1x, k1y] = L(12); ctx.drawImage(S.cone, 400 + k1x, 236 + k1y);
    const [f1x, f1y] = L(18); ctx.drawImage(S.far, -60 + f1x, 60 + f1y, W + 120, 700);
    for (const b of S.birds) {
      b.a += b.w * dt; const bx = b.cx + Math.cos(b.a) * b.rad + f1x, by = b.cy + Math.sin(b.a) * b.rad * .3 + f1y;
      ctx.save(); ctx.globalAlpha = .75; ctx.translate(bx, by); ctx.scale((-Math.sin(b.a) >= 0 ? 1 : -1) * b.s, b.s);
      Condor.drawFlying(ctx, { sex: 'm', th: .14, curl: 1 }); ctx.restore();
    }
    const [m1x, m1y] = L(32);
    ctx.drawImage(S.fog, m1x * .5, 500 + Math.sin(tT * .3) * 6 + m1y);
    ctx.drawImage(S.mid, -100 + m1x, 470 + m1y, W + 200, 420);
    const [n1x, n1y] = L(52);
    ctx.drawImage(S.fog, n1x * .5, 640 + Math.sin(tT * .25 + 1) * 6 + n1y);
    ctx.drawImage(S.near, -150 + n1x, 640 + n1y, W + 300, 300);
    // rayos de luz
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const a = -2.6 + i * .3 + Math.sin(tT * .2 + i) * .03, l = 1400;
      ctx.fillStyle = `rgba(255,220,170,${.035 + Math.sin(tT * .7 + i * 2) * .015})`;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); ctx.lineTo(sx + Math.cos(a + .08) * l, sy + Math.sin(a + .08) * l); ctx.fill();
    }
    ctx.restore();
    // peñasco del primer plano
    const [r1x, r1y] = L(80);
    ctx.drawImage(S.crag, W - 620 + r1x, H - 380 + r1y);
    drawArrival(r1x, r1y);
    // al posarse: polvo, plumón y un pequeño temblor
    const ax = W - 620 + 330 + r1x, ay = H - 380 + 116 + r1y;
    if (introT >= LAND && introSfx < 2) {
      introSfx = 2; shakeT = .35; Sfx.land(.5);
      for (let i = 0; i < 26; i++) { const a = Math.PI + Math.random() * Math.PI; puffs.push({ x: ax + (Math.random() - .5) * 60, y: ay, vx: Math.cos(a) * (60 + Math.random() * 160), vy: Math.sin(a) * (30 + Math.random() * 70), r: 10 + Math.random() * 18, life: 1, k: 0 }); }
      for (let i = 0; i < 5; i++) puffs.push({ x: ax + (Math.random() - .5) * 80, y: ay - 60 - Math.random() * 80, vx: (Math.random() - .5) * 80, vy: -20 - Math.random() * 30, r: 5, life: 2.6, k: 1, rot: Math.random() * 6 });
    }
    // cóndor posado (alterna macho y hembra cada 8 s, empieza al aterrizar)
    const since = introT - LAND;
    if (since >= 0) {
      const cyc = since % 16, sex = cyc < 8 ? 'm' : 'f';
      const fade = since < 4 ? 1 : Math.min(1, Math.min(cyc % 8, 8 - cyc % 8) * 1.5);
      const im = heroImgs[sex];
      if (im.complete && im.naturalWidth) {
        const settle = since < .6 ? Math.sin(Math.max(0, since) / .6 * Math.PI) * 10 : 0;   // rebote al posarse
        const sc = 560 / im.width * (sex === 'f' ? .92 : 1), w2 = im.width * sc, h2 = im.height * sc;
        const foot = sex === 'm' ? [.2, .9] : [.31, .92];
        ctx.save(); ctx.globalAlpha = fade; ctx.translate(ax, ay + Math.sin(tT * 1.4) * 2);
        ctx.scale(sex === 'f' ? -1 : 1, 1);
        ctx.shadowColor = 'rgba(30,10,0,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18;
        const breathe = 1 + Math.sin(tT * 1.4) * .006;
        ctx.scale(breathe, breathe * (1 - settle * .004));
        ctx.drawImage(im, -w2 * foot[0], -h2 * foot[1], w2, h2);
        ctx.restore();
      }
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const q = puffs[i]; q.life -= dt * (q.k ? .45 : 1.1); if (q.life <= 0) { puffs.splice(i, 1); continue; }
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.k) { q.vy += 12 * dt; q.rot += dt * 3; q.vx = Math.sin(q.rot) * 40;
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.sin(q.rot) * .8); ctx.globalAlpha = Math.min(1, q.life);
        ctx.fillStyle = '#f2eee6'; ctx.beginPath(); ctx.ellipse(0, 0, 3, 9, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      else { q.vx *= .96; q.vy *= .96; q.r += dt * 30;
        ctx.fillStyle = `rgba(196,160,120,${q.life * .35})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); }
    }
    // polen y polvo flotando con la luz (los más cercanos se mueven más)
    const [p1x, p1y] = L(110);
    for (const m of S.motes) {
      m.y -= m.v * dt * .3; m.x += Math.sin(tT * .5 + m.p) * dt * 8; if (m.y < -5) m.y = H + 5;
      ctx.fillStyle = `rgba(255,236,200,${.25 + Math.sin(tT * 2 + m.p) * .2})`; ctx.beginPath(); ctx.arc(m.x + p1x * m.s / 3, m.y + p1y, m.s, 0, TAU); ctx.fill();
    }
    const vg = ctx.createRadialGradient(W * .5, H * .55, 300, W * .5, H * .55, 1050);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,5,20,.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    const lg = ctx.createLinearGradient(0, 0, W * .55, 0); lg.addColorStop(0, 'rgba(8,10,25,.55)'); lg.addColorStop(1, 'rgba(8,10,25,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    // apertura cinematográfica: franjas negras que se retiran
    if (introT < 1.2) { const k = 1 - clamp(introT / 1.2, 0, 1), bh = 110 * k * k; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
      ctx.fillStyle = `rgba(0,0,0,${k * .8})`; ctx.fillRect(0, 0, W, H); }
  }
  function pic(key, w = 220, h = 150) {
    const k = key + w + 'x' + h;
    if (imgCache[k]) return imgCache[k];
    const c = makeCanvas(w * 2, h * 2), x = c.getContext('2d');
    x.scale(2, 2);
    x.drawImage(picBase(), 0, 0, w, h);
    const gy = h * .78;
    switch (key) {
      case 'good': case 'bad': {
        const s = Props.carcassSprite(key === 'good' ? 'venado' : 'vaca', key === 'bad');
        x.drawImage(s.c, w / 2 - s.ax * .8 + 10, gy - s.ay * .8 + 8, s.w * .8, s.h * .8);
        if (key === 'bad') {
          for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(120,255,60,${.35 - i * .04})`; x.beginPath(); x.arc(w / 2 - 20 + i * 9, gy - 40 - i * 14, 10 + i * 3, 0, TAU); x.fill(); }

        } else {

        }
        break;
      }
      case 'thermal': {
        for (let i = 0; i < 70; i++) { const hh = i / 70, y = gy - hh * (h * .7), r = 8 + hh * 40, a = i * 2.4; x.fillStyle = `rgba(160,130,90,${.6 - hh * .4})`; x.beginPath(); x.arc(w * .35 + Math.cos(a) * r, y, 2.5, 0, TAU); x.fill(); }
        x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2; x.beginPath(); for (let k = 0; k <= 30; k++) { const hh = k / 30; x.lineTo(w * .35 + Math.cos(hh * 12) * (8 + hh * 40), gy - hh * h * .7); } x.stroke();
        x.save(); x.translate(w * .66, h * .32); x.scale(.42, .42); Condor.drawFlying(x, { sex: 'm', th: .14, fold: 0, curl: 1 }); x.restore();
        x.fillStyle = '#fff'; x.font = 'bold 34px sans-serif'; x.fillText('↑', w * .3, h * .22);
        break;
      }
      case 'lines': {
        const p = Props.pylonSprite(400);
        x.drawImage(p.c, 6, gy - p.ay * .3, p.w * .3, p.h * .3);
        x.drawImage(p.c, w - 64, gy - p.ay * .3, p.w * .3, p.h * .3);
        x.strokeStyle = '#2b2d31'; x.lineWidth = 2;
        [124, 96, 74].forEach(hh => { x.beginPath(); x.moveTo(34, gy - hh); x.quadraticCurveTo(w / 2, gy - hh + 26, w - 36, gy - hh); x.stroke(); });
        x.fillStyle = '#ff7a1a'; [70, 110, 150].forEach(px => { x.beginPath(); x.arc(px, gy - 112 + 10, 5, 0, TAU); x.fill(); });
        break;
      }
      case 'hunter': {
        Props.drawHunter(x, w * .25, gy + 4, -.7, 0, '');
        x.save(); x.translate(w * .72, h * .3); x.scale(.38, .38); Condor.drawFlying(x, { sex: 'f', th: .14, fold: 0, curl: 1 }); x.restore();
        Props.drawReticle(x, w * .72, h * .3, 26, '#ff2a2a', 0);
        break;
      }
      case 'storm': {
        const cl = Props.cloudSprite(260, 110, 3, 'storm'); x.drawImage(cl, -10, -20, w + 20, 100);
        x.fillStyle = 'rgba(255,220,0,.35)'; x.fillRect(w / 2 - 26, 60, 52, gy - 60);
        Props.drawBolt(x, Props.makeBolt(w / 2, 60, w / 2, gy, mulberry32(4)), 1);
        break;
      }
      case 'walk': case 'male': case 'female': {
        x.save(); x.translate(w * .48, gy + 6); x.scale(h / 160, h / 160);
        Condor.drawStanding(x, { sex: key === 'female' ? 'f' : 'm', mode: key === 'walk' ? 'walk' : 'stand', ph: 1 });
        x.restore();
        if (key === 'male') { x.strokeStyle = '#ffd400'; x.lineWidth = 4; x.beginPath(); x.arc(w * .48 + 34 * h / 160, gy + 6 - 84 * h / 160, 22, 0, TAU); x.stroke(); }
        break;
      }
      case 'check': {
        const s = Props.apachetaSprite(true); x.drawImage(s.c, w / 2 - 40, gy - 100, 80, 104);
        Props.drawFlag(x, w / 2 + 1, gy - 98, 0, true);
        break;
      }
      case 'dogs': {
        x.save(); x.translate(w * .32, gy + 4); x.scale(.95, .95); Fauna.draw(x, 'perro', { ph: 1, mode: 'run' }); x.restore();
        x.save(); x.translate(w * .72, gy - 50); x.scale(.32, .32); Condor.drawFlying(x, { sex: 'm', th: .9, fold: .2, curl: 0 }); x.restore();
        break;
      }
      case 'fire': {
        x.fillStyle = 'rgba(25,18,12,.7)'; x.fillRect(0, gy - 4, w, 12);
        Props.drawFlames(x, 20, w - 20, () => gy + 4, 1.3);
        x.fillStyle = 'rgba(110,100,92,.55)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(40 + i * 30, gy - 70 - i * 10, 22 + i * 4, 0, TAU); x.fill(); }
        break;
      }
      case 'road': {
        x.fillStyle = '#4a4a4c'; x.fillRect(0, gy - 4, w, 18); x.strokeStyle = '#ffd100'; x.lineWidth = 2; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(0, gy + 5); x.lineTo(w, gy + 5); x.stroke(); x.setLineDash([]);
        x.save(); x.translate(w * .5, gy + 6); x.scale(.55, .55); Props.drawBus(x, 0, 0, 0, true); x.restore();
        break;
      }
      case 'turbines': {
        Props.drawTurbine(x, w * .35, gy + 4, .4, 100, 46); Props.drawTurbine(x, w * .75, gy + 4, 1.4, 90, 40);
        break;
      }
      case 'hail': {
        const cl = Props.cloudSprite(260, 110, 7, 'storm'); x.drawImage(cl, -10, -30, w + 20, 90);
        x.fillStyle = '#eaf6ff'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 47) % w, 50 + (i * 31) % (gy - 50), 2.5, 0, TAU); x.fill(); }
        x.save(); x.translate(w * .55, h * .5); x.scale(.32, .32); Condor.drawFlying(x, { sex: 'f', th: .5, fold: .4, curl: 0 }); x.restore();
        break;
      }
      case 'rocks': {
        x.fillStyle = '#5a524a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * .4, 0); x.lineTo(w * .2, gy); x.lineTo(0, gy); x.fill();
        [[.45, .25, 12], [.55, .45, 9], [.62, .65, 14]].forEach(q => { x.fillStyle = '#6e645a'; x.beginPath(); x.arc(w * q[0], h * q[1], q[2], 0, TAU); x.fill(); });
        x.fillStyle = 'rgba(30,20,10,.4)'; x.beginPath(); x.ellipse(w * .62, gy, 26, 7, 0, 0, TAU); x.fill();
        break;
      }
      case 'nest': {   // cueva en el risco con el pichón
        x.fillStyle = '#7a7266'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(${60 + (i * 37) % 60},${55 + (i * 23) % 50},${50 + (i * 19) % 40},.5)`; x.fillRect((i * 53) % w, (i * 31) % h, 30, 8); }
        const cg = x.createRadialGradient(w * .5, gy, 10, w * .5, gy, w * .45); cg.addColorStop(0, '#0e0b09'); cg.addColorStop(.7, '#2a221d'); cg.addColorStop(1, 'rgba(42,34,29,0)');
        x.fillStyle = cg; x.beginPath(); x.ellipse(w * .5, gy, w * .42, h * .55, 0, Math.PI, TAU); x.fill();
        x.fillStyle = '#5d554b'; x.fillRect(0, gy, w, h - gy);
        Condor.drawChick(x, w * .42, gy + 2, 1.3, 0);
        x.fillStyle = 'rgba(240,236,226,.9)'; [[.62, 4], [.7, 3], [.3, 3]].forEach(q => { x.beginPath(); x.ellipse(w * q[0], gy - 2, q[1] + 2, 2, 0, 0, TAU); x.fill(); });
        break;
      }
      case 'lake': {
        x.fillStyle = '#2fb6a6'; x.fillRect(0, gy - 4, w, h);
        x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 8; i++) x.fillRect((i * 41) % w, gy + 6 + (i * 13) % 30, 24, 2);
        x.save(); x.translate(w * .5, gy - 34); x.scale(.42, .42); Condor.drawFlying(x, { sex: 'm', th: .14, curl: 1 }); x.restore();
        x.save(); x.globalAlpha = .4; x.translate(w * .5, gy + 26); x.scale(.42, -.42); Condor.drawFlying(x, { sex: 'm', th: .14, curl: 1 }); x.restore();
        break;
      }
      case 'snow': {
        x.fillStyle = '#e8eef4'; x.beginPath(); x.moveTo(0, gy); x.quadraticCurveTo(w * .5, h * .1, w, gy); x.fill();
        x.strokeStyle = '#ffd100'; x.lineWidth = 4; x.setLineDash([10, 7]); x.beginPath(); x.moveTo(w * .5, 6); x.lineTo(w * .5, h); x.stroke(); x.setLineDash([]);
        x.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc((i * 37) % w, (i * 23) % gy, 1.8, 0, TAU); x.fill(); }
        x.fillStyle = '#c1121f'; x.font = 'bold 20px sans-serif'; x.textAlign = 'center'; x.fillText('0°', w * .5 + 20, 26);
        break;
      }
      case 'equator': {
        x.strokeStyle = '#ffd100'; x.lineWidth = 6; x.setLineDash([12, 8]); x.beginPath(); x.moveTo(w * .5, 0); x.lineTo(w * .5, h); x.stroke(); x.setLineDash([]);
        const gg = x.createRadialGradient(w * .5 - 6, h * .35 - 6, 3, w * .5, h * .35, 30); gg.addColorStop(0, '#7fd0ff'); gg.addColorStop(1, '#1d5f9a');
        x.fillStyle = gg; x.beginPath(); x.arc(w * .5, h * .35, 28, 0, TAU); x.fill();
        x.fillStyle = '#fff'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('S ◀  ▶ N', w * .5, h * .8);
        break;
      }
      case 'volcano': {
        x.fillStyle = '#3c3430'; x.beginPath(); x.moveTo(w * .15, gy); x.lineTo(w * .45, h * .28); x.lineTo(w * .55, h * .28); x.lineTo(w * .85, gy); x.fill();
        for (let i = 0; i < 12; i++) { x.fillStyle = `rgba(80,70,66,${.7 - i * .05})`; x.beginPath(); x.arc(w * .5 + i * 6, h * .22 - i * 6, 10 + i * 3, 0, TAU); x.fill(); }
        const gl = x.createRadialGradient(w * .5, h * .28, 0, w * .5, h * .28, 30); gl.addColorStop(0, 'rgba(255,180,60,1)'); gl.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = gl; x.beginPath(); x.arc(w * .5, h * .28, 30, 0, TAU); x.fill();
        x.strokeStyle = '#ff3a1e'; x.lineWidth = 4; x.beginPath(); x.ellipse(w * .25, gy + 4, 24, 7, 0, 0, TAU); x.stroke();
        x.fillStyle = '#2a1d18'; x.beginPath(); x.arc(w * .32, h * .5, 8, 0, TAU); x.fill();
        break;
      }
      case 'gust': {
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineCap = 'round';
        for (let i = 0; i < 7; i++) { x.lineWidth = 2 + i % 3; const y = 20 + i * 16; x.beginPath(); x.moveTo(w * .9 - (i % 3) * 20, y); x.quadraticCurveTo(w * .5, y - 8, w * .1, y + 4); x.stroke(); }
        x.save(); x.translate(w * .55, h * .5); x.scale(-.4, .4); Condor.drawFlying(x, { sex: 'f', th: .9, fold: .3, curl: 0 }); x.restore();
        break;
      }
    }
    imgCache[k] = c.toDataURL();
    return imgCache[k];
  }

  /* ---------- gestión de pantallas ---------- */
  function show(name, html, opts = {}) {
    if (curTip && name !== 'loading') { curTip.remove(); curTip = null; }
    ui.innerHTML = `<div class="screen ${opts.cls || ''}" data-name="${name}">${html}</div>`;
    screen = name; screenEl = ui.firstElementChild; screenEl.onBack = opts.back || null; shownAt = opts.guard ? performance.now() : 0;
    screenEl.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => { Sfx.init(); act(b.dataset.act, b); }));
    screenEl.querySelectorAll('.btn').forEach(b => b.addEventListener('mouseenter', () => setFocus(b)));
    const first = screenEl.querySelector(opts.focus || '.btn.default') || screenEl.querySelector('.btn:not([disabled])');
    setFocus(first, true);
  }
  function hide() { ui.innerHTML = ''; screen = null; screenEl = null; focusEl = null; }
  function setFocus(el, silent) {
    if (!el || el === focusEl) return;
    if (focusEl) focusEl.classList.remove('focus');
    focusEl = el; el.classList.add('focus');
    if (!silent) Sfx.ui();
    if (el.dataset.lv != null) { mapFocus = +el.dataset.lv; updateMapCard(); } else hideMapCard();
  }
  function moveFocus(dir) {
    if (!screenEl || !focusEl) return;
    const all = Array.from(screenEl.querySelectorAll('.btn')).filter(b => !b.disabled && b.offsetParent !== null);
    const r0 = focusEl.getBoundingClientRect(), c0 = [r0.left + r0.width / 2, r0.top + r0.height / 2];
    let best = null, bestD = 1e9;
    for (const b of all) {
      if (b === focusEl) continue;
      const r = b.getBoundingClientRect(), c = [r.left + r.width / 2, r.top + r.height / 2];
      const dx = c[0] - c0[0], dy = c[1] - c0[1];
      let ok = false, main = 0, side = 0;
      if (dir === 'up') { ok = dy < -4; main = -dy; side = Math.abs(dx); }
      if (dir === 'down') { ok = dy > 4; main = dy; side = Math.abs(dx); }
      if (dir === 'left') { ok = dx < -4; main = -dx; side = Math.abs(dy); }
      if (dir === 'right') { ok = dx > 4; main = dx; side = Math.abs(dy); }
      if (!ok) continue;
      const d = main + side * 2.2;
      if (d < bestD) { bestD = d; best = b; }
    }
    if (best) setFocus(best);
  }

  /* ---------- acciones ---------- */
  function act(a, el) {
    switch (a) {
      case 'p1': nPlayers = 1; Sfx.select(); stepChoose(); break;
      case 'p2': nPlayers = 2; Sfx.select(); stepChoose(); break;
      case 'm': case 'f': sexes = a === 'm' ? ['m', 'f'] : ['f', 'm']; Sfx.hiss(); stepHowTo(); break;
      case 'howto-go': Sfx.select(); showMap(); break;
      case 'title': Sfx.back(); showTitle(); break;
      case 'choose': Sfx.back(); stepChoose(); break;
      case 'logros': Sfx.select(); showAchievements(); break;
      case 'album': Sfx.select(); showAlbum(); break;
      case 'ajustes': Sfx.select(); showSettings(); break;
      case 'cuento': Sfx.select(); startStory(false); break;
      case 'play': {
        const lvI = +el.dataset.lv;
        if (lvI + 1 > progress().unlocked) { Sfx.wrong(); return; }
        Sfx.select(); startLevel(lvI); break;
      }
      case 'resume': Sfx.select(); resume(); break;
      case 'retry': Sfx.select(); hide(); mode = 'game'; Game.retry(); break;
      case 'restart-check': Sfx.select(); hide(); mode = 'game'; Game.setPaused(false); Game.retry(); break;
      case 'map': Sfx.back(); Game.stop(); clearToasts(); showMap(); break;
      case 'next': {
        Sfx.select();
        if (curLevel >= NL - 1) { Game.stop(); startStory(true); }
        else { mapFocus = curLevel + 1; Game.stop(); showMap(); }
        break;
      }
      case 'snd': Sfx.setSound(!Sfx.soundOn); el.querySelector('b').textContent = Sfx.soundOn ? 'SÍ' : 'NO'; break;
      case 'mus': Sfx.setMusic(!Sfx.musicOn); el.querySelector('b').textContent = Sfx.musicOn ? 'SÍ' : 'NO'; break;
      case 'full': if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); else document.exitFullscreen(); break;
      case 'unlock-all': { const p = progress(); p.unlocked = NL; Store.set('progreso', p); Sfx.right(); el.querySelector('b').textContent = '✓'; break; }
      case 'reset': {
        Store.set('progreso', { unlocked: 1, stars: [], best: [] });
        Store.set('logros', []); Store.set('album', []); Store.set('eatenTotal', 0); Store.set('avoidedTotal', 0); Game.resetTips();
        Sfx.back(); el.querySelector('b').textContent = '✓'; break;
      }
      case 'answer': answer(+el.dataset.i); break;
      case 'quiz-next': showResult(); break;
      case 'story-next': storyNext(); break;
      case 'still-here': idlePrompt = null; resume(); break;
    }
  }

  /* ================= PORTADA ================= */
  function showTitle() {
    mode = 'menu'; Game.stop(); idlePrompt = null; Game.resetTips(); clearToasts();
    Sfx.music('menu'); resetIntro();
    const letters = (t, d0) => [...t].map((c, i) => c === ' ' ? ' ' : `<span class="ch" style="--d:${(d0 + i * .055).toFixed(2)}s">${c}</span>`).join('');
    const done = Store.get('logros', []).includes('guardian');
    show('title', `
      <div class="tt">
        <div class="tt-kicker"><span class="flag-strip"><i></i><i></i><i></i></span>ECUADOR · LOS ANDES</div>
        <h1 class="tt-h1">${letters('Alas del', .55)}<br><em>Páramo</em></h1>
        <p class="tt-sub">Vuela como un cóndor andino y cuida su hogar</p>
        <div class="tt-menu">
          <button class="btn tt-main default" data-act="p1"><span class="tt-ic">🦅</span><span>1 JUGADOR</span></button>
          <button class="btn tt-main" data-act="p2"><span class="tt-ic">👥</span><span>2 JUGADORES</span></button>
          <div class="tt-row">
            <button class="btn tt-sm" data-act="logros"><span class="tt-ic">🏆</span>Logros</button>
            <button class="btn tt-sm" data-act="album"><span class="tt-ic">📸</span>Álbum</button>
            <button class="btn tt-sm" data-act="ajustes"><span class="tt-ic">⚙️</span>Ajustes</button>
            ${done ? '<button class="btn tt-sm" data-act="cuento"><span class="tt-ic">📖</span>Cuento</button>' : ''}
          </div>
        </div>
      </div>
      <div class="tt-press"><span class="pad-a">A</span> Elegir &nbsp;·&nbsp; <span class="pad-b">B</span> Volver &nbsp;·&nbsp; 🕹️ Mover</div>
    `, { cls: 'title' });
    screenEl.addEventListener('pointerdown', () => { if (introT < LAND) skipIntro(); }, { capture: true });
    // la llegada del cóndor se ve completa la primera vez y con cada visitante nuevo; al volver de otro menú no se repite
    if (performance.now() - lastTitleAt < 60000 && lastTitleAt) { skipIntro(); introT = LAND + 5; }
    lastTitleAt = performance.now();
  }
  let lastTitleAt = 0;

  /* ================= PASO 1: ELEGIR CÓNDOR ================= */
  let chooseBgUrl = null;
  function chooseBg() {
    if (chooseBgUrl) return chooseBgUrl;
    const lv = LEVELS[0], c = makeCanvas(W, H), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H);
    ['#14305a', '#3b6fa8', '#a9cde6', '#f2dfb8'].forEach((cc, i) => g.addColorStop(i / 3, cc));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const sg = x.createRadialGradient(W * .5, H * .62, 0, W * .5, H * .62, 700);
    sg.addColorStop(0, 'rgba(255,240,200,.9)'); sg.addColorStop(.15, 'rgba(255,220,170,.35)'); sg.addColorStop(1, 'rgba(255,220,170,0)');
    x.fillStyle = sg; x.fillRect(0, 0, W, H);
    const pk = Scenery.peakProfile('cotopaxi', W * .5, lv.seed);
    const far = Scenery.renderRange({ w: W, h: 700, res: .5, top: X => Math.min(470 + (fbm1(X / 260, 5, 5) - .5) * 220, pk(X) + 110), seed: 9, rock: lv.pal.far[0], rock2: lv.pal.far[1], low: lv.pal.far[2], snowLine: 440, haze: '#c9d8e6', hazeAmt: .32, mist: .4, lowStart: 520 });
    x.drawImage(far, 0, 0, W, 700);
    const mid = Scenery.renderRange({ w: W, h: 380, res: .5, top: X => 120 + (fbm1(X / 300, 7, 5) - .5) * 160, seed: 31, rock: lv.pal.mid[0], rock2: lv.pal.mid[1], low: lv.pal.mid[2], haze: '#c9d8e6', hazeAmt: .2, mist: .3, lowStart: 160, relief: .7 });
    x.drawImage(mid, 0, 560, W, 380);
    const vg = x.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1000);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,10,20,.65)');
    x.fillStyle = vg; x.fillRect(0, 0, W, H);
    return chooseBgUrl = c.toDataURL('image/jpeg', .85);
  }
  const SEXDATA = {
    m: { name: 'MACHO', latin: 'Vultur gryphus ♂', img: () => CONDOR_IMG_M,
      facts: [['👑', 'Cresta roja'], ['🟤', 'Ojos cafés'], ['⚖️', '11 a 15 kg'], ['📏', 'Alas de 3,2 m']],
      stats: [['💪 Fuerza', 5], ['🌀 Agilidad', 3], ['🔋 Resistencia', 4]], special: '🌬️ Resiste mejor el viento' },
    f: { name: 'HEMBRA', latin: 'Vultur gryphus ♀', img: () => CONDOR_IMG_F,
      facts: [['✨', 'Sin cresta'], ['🔴', 'Ojos rojos'], ['⚖️', '8 a 11 kg'], ['📏', 'Alas de 3 m']],
      stats: [['💪 Fuerza', 3], ['🌀 Agilidad', 5], ['🔋 Resistencia', 5]], special: '🔋 Gasta menos energía' }
  };
  function stepChoose() {
    const card = (sx, tag) => {
      const d = SEXDATA[sx];
      return `<button class="btn ccard ${sx} ${sx === 'm' ? 'default' : ''}" data-act="${sx}">
        <div class="cimg"><img src="${d.img()}" alt="Cóndor ${d.name.toLowerCase()}"></div>
        <div class="cinfo">
          <h3>${d.name}</h3><div class="latin">${d.latin}</div>
          <div class="facts">${d.facts.map(f => `<span><i>${f[0]}</i>${f[1]}</span>`).join('')}</div>
          <div class="stats">${d.stats.map(st => `<div class="st"><b>${st[0]}</b><span class="bar">${'<i class="on"></i>'.repeat(st[1])}${'<i></i>'.repeat(5 - st[1])}</span></div>`).join('')}</div>
          <div class="special">${d.special}</div>
        </div>${tag}</button>`;
    };
    show('choose', `
      <div class="choose-bg" style="background-image:url(${chooseBg()})"></div>
      <div class="step-head light"><span class="step">PASO 1 de 2</span><h2>Elige tu cóndor</h2>${nPlayers === 2 ? '<p class="sub">El Cóndor 1 elige. El Cóndor 2 será el otro.</p>' : ''}</div>
      <div class="ccards">
        ${card('m', nPlayers === 2 ? '<em class="tag t1">CÓNDOR 1</em>' : '')}
        ${card('f', nPlayers === 2 ? '<em class="tag t2">CÓNDOR 2</em>' : '')}
      </div>
      <button class="btn small back" data-act="title">◀ Volver</button>
    `, { cls: 'choose', back: () => act('title') });
  }

  /* ================= PASO 2: CÓMO JUGAR (casi sin texto) ================= */
  function stepHowTo() {
    const card = (img, title, good) => `<div class="hs-card ${good ? 'ok' : 'no'}"><img src="${pic(img, 260, 170)}"><span class="hs-badge">${good ? '✔' : '✖'}</span><b>${title}</b></div>`;
    show('howto', `
      <div class="hs">
        <h2>¿Cómo se juega?</h2>
        <div class="hs-ctl">
          <div class="hs-k"><div class="hs-stick"><div class="ball"></div><div class="rod"></div></div><b>Mover</b></div>
          <div class="hs-k"><div class="hs-btn a">A</div><b>Aletear</b></div>
          <div class="hs-k"><div class="hs-btn b">B</div><b>Esquivar</b></div>
          <div class="hs-k goal"><img src="${pic('nest', 200, 130)}"><b>¡Llega al nido!</b></div>
        </div>
        <div class="hs-cards">
          ${card('good', 'Come', true)}${card('thermal', 'Sube', true)}${card('bad', 'Veneno', false)}${card('lines', 'Cables', false)}${card('hunter', 'Cazador', false)}
        </div>
        <div class="row center hs-go">
          <button class="btn small" data-act="choose">◀ Volver</button>
          <button class="btn big go default" data-act="howto-go">¡A VOLAR! ▶</button>
        </div>
      </div>
    `, { cls: 'howto', back: () => act('choose') });
  }

  /* ================= MAPA DEL ECUADOR ================= */
  const MAP = { x0: 160, y0: 60, s: 122, lon0: -81.3, lat0: 1.7 };
  const mp = (lon, lat) => [MAP.x0 + (lon - MAP.lon0) * MAP.s, MAP.y0 + (MAP.lat0 - lat) * MAP.s];
  // botones desplazados en dos columnas para que no se encimen, con línea guía a su lugar real
  // Ubicación de cada ruta sobre el mapa ilustrado (de norte a sur y respetando
  // cordillera occidental / oriental). lbl: lado de la etiqueta del nombre.
  const PIN_AT = {
    'El Ángel': [516, 90, 'l'], 'Cayambe': [748, 136, 'r'], 'Antisana': [781, 235, 'r'], 'Cotopaxi': [570, 274, 'l'],
    'Quilotoa': [410, 396, 'l'], 'Chimborazo': [645, 477, 'l'], 'El Altar': [841, 529, 'r'], 'Sangay': [862, 650, 'r'],
    'Cajas': [655, 710, 'l'], 'Podocarpus': [661, 846, 'l']
  };
  const pinPos = i => { const p = PIN_AT[LEVELS[i].name]; return [p[0], p[1]]; };
  let mapBg = null, mapT = 0;
  const mapImg = new Image(); mapImg.src = typeof MAPA_IMG !== 'undefined' ? MAPA_IMG : 'img/mapa.jpg';
  function ribbon(x, cx, cy, w, h, text, size, ang = 0) {
    x.save(); x.translate(cx, cy); x.rotate(ang);
    const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#f6e7c4'); g.addColorStop(1, '#d9bd8a');
    // colas
    x.fillStyle = '#b8955e';
    [-1, 1].forEach(sd => { x.beginPath(); x.moveTo(sd * (w / 2 - 6), -h / 2 + 8); x.lineTo(sd * (w / 2 + 22), -h / 2 + 8); x.lineTo(sd * (w / 2 + 10), h / 2 - 2 + 6); x.lineTo(sd * (w / 2 + 24), h / 2 + 6); x.lineTo(sd * (w / 2 - 6), h / 2 + 6); x.fill(); });
    x.fillStyle = g; x.strokeStyle = '#8a5a2b'; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(-w / 2, -h / 2); x.quadraticCurveTo(0, -h / 2 - 6, w / 2, -h / 2); x.lineTo(w / 2, h / 2); x.quadraticCurveTo(0, h / 2 - 6, -w / 2, h / 2); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#3a220c'; x.font = `italic bold ${size}px Georgia, "Times New Roman", serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 0, 1);
    x.restore();
  }
  function buildMapBg() {
    const c = makeCanvas(W, H), x = c.getContext('2d');
    if (mapImg.complete && mapImg.naturalWidth) x.drawImage(mapImg, 0, 0, W, H);
    else { x.fillStyle = '#1b5d8c'; x.fillRect(0, 0, W, H); }
    // viñeta suave en lugar del marco
    const v = x.createRadialGradient(W * .45, H * .5, H * .45, W * .45, H * .5, W * .75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,18,30,.45)');
    x.fillStyle = v; x.fillRect(0, 0, W, H);
    const lab = (t, cx, cy, size, ang) => {
      x.save(); x.translate(cx, cy); x.rotate(ang);
      x.font = `italic ${size}px Georgia, "Times New Roman", serif`; x.textAlign = 'center';
      x.lineWidth = 5; x.strokeStyle = 'rgba(10,30,50,.45)';
      t.split('\n').forEach((ln, k) => { x.strokeText(ln, 0, k * size * 1.05); x.fillStyle = 'rgba(255,248,228,.92)'; x.fillText(ln, 0, k * size * 1.05); });
      x.restore();
    };
    lab('Océano\nPacífico', 130, 610, 44, -.12);
    lab('Amazonía', 1290, 470, 50, -.05);
    return c;
  }
  const thumbs = {};
  function thumb(i) {
    if (thumbs[i]) return thumbs[i];
    const lv = LEVELS[i], w = 460, h = 250;
    const c = makeCanvas(w, h), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, h); lv.pal.sky.forEach((cc, k) => g.addColorStop(k / (lv.pal.sky.length - 1), cc));
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const sc = .36;
    const pk = Scenery.peakProfile(lv.peak, w * .55 / sc, lv.seed);
    const far = Scenery.renderRange({ w: w / sc, h: 600, res: sc, top: X => Math.min(330 + (fbm1(X / 260, lv.seed + 1, 5) - .5) * 160, lv.peak !== 'none' ? pk(X) : 9999), seed: lv.seed, rock: lv.pal.far[0], rock2: lv.pal.far[1], low: lv.pal.far[2], snowLine: lv.snowLine, haze: lv.pal.haze, hazeAmt: .35, mist: .3, lowStart: 380 });
    x.drawImage(far, 0, 0);
    const near = Scenery.renderRange({ w: w / sc, h: 300, res: sc, top: X => 120 + (fbm1(X / 300, lv.seed + 4, 5) - .5) * 160, seed: lv.seed + 4, rock: lv.pal.ground[0], rock2: lv.pal.ground[1], low: lv.pal.ground[2], haze: lv.pal.haze, hazeAmt: .06, mist: .1, lowStart: 60 });
    x.drawImage(near, 0, h - near.height + 10);
    x.save(); x.translate(w * .3, h * .3); x.scale(.5, .5); Condor.drawFlying(x, { sex: 'm', th: .14, curl: 1 }); x.restore();
    return thumbs[i] = c.toDataURL();
  }
  function showMap() {
    mode = 'map'; Game.stop(); Sfx.music('menu');
    if (!mapBg) { mapBg = buildMapBg(); if (!mapImg.complete) mapImg.onload = () => { mapBg = buildMapBg(); }; }
    const pr = progress();
    mapFocus = Math.min(mapFocus, pr.unlocked - 1);
    const pins = LEVELS.map((l, i) => {
      const [px, py] = pinPos(i);
      const locked = i + 1 > pr.unlocked;
      const st = pr.stars[i] || 0;
      const side = PIN_AT[l.name][2] === 'l' ? 'lbl-left' : '';
      return `<button class="btn pin ${locked ? 'locked' : ''} ${st ? 'done' : ''} ${side}" data-act="play" data-lv="${i}" style="left:${px}px;top:${py}px">
        <span class="num">${locked ? '' : i + 1}</span><span class="pname">${l.name}</span>${st ? `<span class="pstars">${'★'.repeat(st)}</span>` : ''}</button>`;
    }).join('');
    show('map', `
      ${pins}
      <div class="map-card" id="map-card"></div>
      <div class="map-title">Elige tu ruta</div>
      <button class="btn small back-tl" data-act="title">◀ Inicio</button>
    `, { cls: 'map', back: () => act('title'), focus: `.pin[data-lv="${mapFocus}"]` });
    screenEl.querySelectorAll('.pin').forEach(b => b.addEventListener('mouseleave', () => hideMapCard()));
    updateMapCard();
  }
  function hideMapCard() { const c = document.getElementById('map-card'); if (c) c.classList.remove('on'); }
  function updateMapCard() {
    const card = document.getElementById('map-card');
    if (!card) return;
    const [px, py] = pinPos(mapFocus);
    const cw = 360, ch = 372, right = px < 1100;
    card.style.left = (right ? px + 52 : px - 52 - cw) + 'px';
    card.style.top = Math.max(16, Math.min(H - ch - 16, py - ch / 2)) + 'px';
    card.classList.toggle('from-left', !right);
    card.classList.remove('on'); void card.offsetWidth; card.classList.add('on');
    const l = LEVELS[mapFocus], pr = progress(), locked = mapFocus + 1 > pr.unlocked;
    const icons = { bad: '☠️', lines: '⚡', hunter: '🎯', storm: '⛈️', bigstorm: '⛈️', volcano: '🌋', dogs: '🐕', fire: '🔥', road: '🚌', turbines: '🌬️', hail: '🧊', rocks: '🪨' };
    const has = Array.from(new Set(l.plan.filter(k => icons[k]).map(k => icons[k]))).map(k => `<span>${k}</span>`).join('');
    card.innerHTML = `<img src="${thumb(mapFocus)}"><h3>${mapFocus + 1}. ${l.name}</h3><p>${l.sub}</p><div class="haz">${has}</div>
      <div class="go-line">${locked ? '🔒 Completa la ruta anterior' : '<span class="pad-a">A</span> ¡VOLAR!'}</div>`;
  }
  function drawMap(dt) {
    mapT += dt;
    ctx.drawImage(mapBg, 0, 0);
    // cóndor volando sobre la ruta elegida
    const l = LEVELS[mapFocus], [px, py] = pinPos(mapFocus);
    const fx = px + Math.cos(mapT * .9) * 55, fy = Math.max(150, py - 70) + Math.sin(mapT * 1.8) * 10;
    ctx.save(); ctx.translate(fx, fy); ctx.scale(-Math.sign(Math.sin(mapT * .9)) * .34 || .34, .34);
    const ph = (mapT * 1.2) % 2;
    const th = ph < .5 ? lerp(.95, -.5, ph / .5) : ph < 1 ? lerp(-.5, .14, (ph - .5) / .5) : .14;
    Condor.drawFlying(ctx, { sex: sexes[0], th, fold: ph > .5 && ph < 1 ? .3 : 0, curl: ph > 1 ? 1 : .2 });
    ctx.restore();
  }

  /* ================= NIVEL ================= */
  function startLevel(i) {
    curLevel = i;
    show('loading', `<div class="loading"><div class="spin">🦅</div><h2>Preparando el vuelo…</h2><p>${LEVELS[i].name} · ${LEVELS[i].sub}</p></div>`, { cls: 'dim' });
    Sfx.music(null);
    setTimeout(() => {
      clearToasts();
      toasts.classList.toggle('food', !!LEVELS[i].carryFood);
      Game.load(i, nPlayers, sexes, ctx);
      hide(); mode = 'game';
      Sfx.music('game', LEVELS[i].music);
      if (LEVELS[i].carryFood) setTimeout(() => { if (mode === 'game') Game.tip('food'); }, 5000);
      setTimeout(() => { if (mode === 'game') toast(`<div class="pads"><span class="pad-s">🕹️</span><b>Mover</b><span class="pad-a">A</span><b>Aletear</b><span class="pad-b">B</span><b>Esquivar · Correr</b></div>`, 'tip ctl', 4200, true); }, 300);
    }, 60);
  }
  function pause() {
    Game.setPaused(true);
    show('pause', `<div class="panel">
      <h2>⏸ Pausa</h2>
      <button class="btn big default" data-act="resume">▶ Seguir volando</button>
      <button class="btn mid" data-act="restart-check">🪨 Volver al refugio</button>
      <button class="btn mid" data-act="map">🗺️ Mapa</button>
      <button class="btn mid" data-act="snd">🔊 Sonido: <b>${Sfx.soundOn ? 'SÍ' : 'NO'}</b></button>
    </div>`, { cls: 'dim', back: resume });
  }
  function resume() { hide(); mode = 'game'; Game.setPaused(false); Input.touch(); }

  Game.on('tip', key => {
    const t = TIPS[key]; if (!t) return;
    const urgent = ['bad', 'hunter', 'storm', 'volcano', 'gust', 'lines'].includes(key);
    toast(`<img src="${pic(t.img, 180, 120)}"><span>${t.text}</span>`, 'tip', urgent ? 3800 : 3200, urgent);
  });
  Game.on('achievement', id => {
    const a = ACHIEVEMENTS.find(x => x.id === id); if (!a) return;
    Sfx.achievement();
    toast(`<i class="aic">${a.icon}</i><span><small>¡LOGRO!</small>${a.name}</span>`, 'ach', 2800);
  });
  Game.on('species', id => {
    const f = FAUNA.find(q => q.id === id); if (!f) return;
    Sfx.species();
    toast(`<img src="${Fauna.card(id, 180, 120, false)}"><span><small class="new">📸 ¡NUEVA ESPECIE!</small>${f.name}<br><em>${f.fact}</em></span>`, 'tip species', 3600);
  });
  Game.on('gameover', () => {
    setTimeout(() => {
      show('over', `<div class="panel">
        <div class="big-emoji">🪶</div><h2>¡Casi lo logras!</h2>
        <p class="sub">Sigue desde el último refugio 🪨</p>
        <button class="btn big default" data-act="retry">▶ Seguir volando</button>
        <button class="btn mid" data-act="map">🗺️ Mapa</button></div>`, { cls: 'dim', guard: true });
    }, 900);
  });
  let lastResult = null, quizDone = false;
  Game.on('complete', res => {
    lastResult = res;
    const pr = progress();
    pr.stars[res.level] = Math.max(pr.stars[res.level] || 0, res.stars);
    pr.best[res.level] = Math.max(pr.best[res.level] || 0, res.score);
    pr.unlocked = Math.max(pr.unlocked, Math.min(NL, res.level + 2));
    Store.set('progreso', pr);
    if (pr.stars.every(s => s > 0)) Game.unlock('guardian');
    setTimeout(showQuiz, 900);
  });

  /* ================= TRIVIA ================= */
  let quizOrder = [];
  function showQuiz() {
    const q = LEVELS[curLevel].quiz;
    quizDone = false;
    quizOrder = [0, 1, 2].sort(() => Math.random() - .5);
    show('quiz', `<div class="panel quiz">
      <div class="qhead"><img src="${pic(q.img, 260, 170)}"><h2>${q.q}</h2></div>
      <div class="answers">${quizOrder.map((k, i) => `<button class="btn ans ${i === 0 ? 'default' : ''}" data-act="answer" data-i="${k}"><span class="letter">${'ABC'[i]}</span>${q.a[k]}</button>`).join('')}</div>
      <p class="why" id="why"></p>
      <button class="btn big hidden" id="qnext" data-act="quiz-next">Continuar ▶</button>
    </div>`, { cls: 'dim', guard: true });
  }
  function answer(k) {
    if (quizDone) return;
    quizDone = true;
    const q = LEVELS[curLevel].quiz;
    const ok = k === q.ok;
    screenEl.querySelectorAll('.ans').forEach(b => {
      const bk = +b.dataset.i;
      if (bk === q.ok) b.classList.add('right'); else if (bk === k) b.classList.add('wrong');
      b.disabled = true;
    });
    if (ok) { Sfx.right(); lastResult.score += 200; } else Sfx.wrong();
    document.getElementById('why').innerHTML = (ok ? '✔ ¡Muy bien! ' : '✖ ¡Casi! ') + q.why;
    const nx = document.getElementById('qnext'); nx.classList.remove('hidden'); setFocus(nx, true);
  }
  function showResult() {
    const r = lastResult, st = r.stats;
    show('result', `<div class="panel result">
      <h2>¡Llegaste al nido! 🪺</h2>
      <div class="stars">${[0, 1, 2].map(i => `<span class="${i < r.stars ? 'on' : ''}" style="animation-delay:${i * .25}s">★</span>`).join('')}</div>
      <div class="res-row">
        ${r.shot ? `<figure class="postal"><img src="${r.shot.url}"><figcaption>📷 ${r.shot.caption}</figcaption></figure>` : ''}
        <div class="res-col"><div class="score">★ ${r.score} puntos</div>
      <div class="statrow"><div><b>🍖 ${st.eaten}</b><small>Comida sana</small></div><div><b>☠️ ${st.avoided}</b><small>Veneno evitado</small></div>${LEVELS[r.level].carryFood ? `<div><b>🍼 ${st.crop || 0}</b><small>Comida al pichón</small></div>` : `<div><b>🌀 ${st.thermals || 0}</b><small>Térmicas</small></div>`}<div><b>❤️ ${st.livesLost}</b><small>Vidas perdidas</small></div></div></div></div>
      <button class="btn big default" data-act="next">${curLevel >= NL - 1 ? '📖 Ver el cuento' : 'Siguiente ruta ▶'}</button>
      <button class="btn mid" data-act="map">🗺️ Mapa</button>
    </div>`, { cls: 'dim', guard: true });
  }

  /* ================= LOGROS / AJUSTES ================= */
  function showAchievements() {
    const got = Store.get('logros', []);
    show('logros', `<div class="panel wide">
      <h2>🏆 Logros (${got.length}/${ACHIEVEMENTS.length})</h2>
      <div class="ach-grid">${ACHIEVEMENTS.map(a => `<div class="ach ${got.includes(a.id) ? 'on' : ''}"><i>${got.includes(a.id) ? a.icon : '🔒'}</i><div><b>${a.name}</b><small>${a.desc}</small></div></div>`).join('')}</div>
      <button class="btn mid default" data-act="title">◀ Volver</button></div>`, { cls: 'dim', back: () => act('title') });
  }
  const FAUNA_INFO = {
    vicuna: { sci: 'Vicugna vicugna', size: '1,5 m · 45 kg', where: 'Arenales del Chimborazo', status: ['LC', 'Preocupación menor'] },
    venado: { sci: 'Odocoileus virginianus', size: '1,6 m · 50 kg', where: 'Páramos de todo el país', status: ['LC', 'Preocupación menor'] },
    oso: { sci: 'Tremarctos ornatus', size: '1,8 m · 140 kg', where: 'Bosques nublados y páramo', status: ['VU', 'Vulnerable'] },
    lobo: { sci: 'Lycalopex culpaeus', size: '1 m · 9 kg', where: 'Pajonales y quebradas', status: ['LC', 'Preocupación menor'] },
    curiquingue: { sci: 'Phalcoboenus carunculatus', size: '55 cm', where: 'Páramo húmedo del norte', status: ['LC', 'Preocupación menor'] },
    colibri: { sci: 'Oreotrochilus chimborazo', size: '12 cm', where: 'Chuquiraguas sobre 3.500 m', status: ['LC', 'Preocupación menor'] }
  };
  function showAlbum() {
    const got = Store.get('album', []);
    show('album', `<div class="alb">
      <div class="alb-head"><h2>📸 Álbum de fauna andina</h2><div class="alb-count"><b>${got.length}</b> / ${FAUNA.length}</div></div>
      <p class="alb-sub">Vuela cerca de los animales para fotografiarlos</p>
      <div class="alb-grid">${FAUNA.map((f, i) => {
        const on = got.includes(f.id), inf = FAUNA_INFO[f.id];
        return `<div class="ph ${on ? 'on' : 'off'}" style="--r:${((i * 37) % 7 - 3) * .5}deg">
          <img src="${Fauna.card(f.id, 400, 250, !on)}">
          <div class="ph-cap">${on ? `<b>${f.name}</b><i>${inf.sci}</i>
            <div class="ph-tags"><span>📏 ${inf.size}</span><span>📍 ${inf.where}</span><span class="st ${inf.status[0]}">${inf.status[0]} · ${inf.status[1]}</span></div>
            <small>${f.fact}</small>` : `<b>¿ ? ?</b><small>Todavía no lo has visto. ¡Sigue volando!</small>`}</div>
        </div>`; }).join('')}</div>
      <button class="btn mid default" data-act="title">◀ Volver</button></div>`, { cls: 'albumbg', back: () => act('title') });
  }
  function showSettings() {
    show('ajustes', `<div class="panel">
      <h2>⚙️ Ajustes</h2>
      <button class="btn mid default" data-act="snd">🔊 Sonido: <b>${Sfx.soundOn ? 'SÍ' : 'NO'}</b></button>
      <button class="btn mid" data-act="mus">🎵 Música: <b>${Sfx.musicOn ? 'SÍ' : 'NO'}</b></button>
      <button class="btn mid" data-act="full">🖥️ Pantalla completa</button>
      <button class="btn mid" data-act="unlock-all">🔓 Abrir todas las rutas <b></b></button>
      <button class="btn mid" data-act="reset">♻️ Borrar progreso <b></b></button>
      <button class="btn small" data-act="title">◀ Volver</button></div>`, { cls: 'dim', back: () => act('title') });
  }

  /* ================= CUENTO FINAL ================= */
  let story = null;
  function startStory(fromGame) {
    mode = 'story';
    show('loading', `<div class="loading"><div class="spin">📖</div><h2>Abriendo el cuento…</h2></div>`, { cls: 'dim' });
    setTimeout(() => {
      story = { page: 0, t: 0, bgs: [], fromGame, pages: buildStory(), imgs: {} };
      story.pages.forEach(pg => { if (pg.postales) story.imgs.post = pg.postales.map(q => { const im = new Image(); im.src = q.url; return im; }); });
      story.imgs.hero = new Image(); story.imgs.hero.src = sexes[0] === 'f' ? CONDOR_IMG_F : CONDOR_IMG_M;
      const LV = { hero: 0, gliding: 0, journey: 3, thermal: 0, eating: 3, danger: 4, nest: 8, feeding: 8, flock: 8 };
      story.pages.forEach((s, i) => {
        const lvls = { length: 0 }; lvls[i] = LV[s.scene] || 0;
        const lv = LEVELS[lvls[i]], c = makeCanvas(W, H), x = c.getContext('2d');
        const g = x.createLinearGradient(0, 0, 0, H);
        const sky = s.scene === 'danger' ? ['#2c3442', '#4b5566', '#7d8796'] : s.scene === 'flock' ? ['#2b2f5e', '#a8607a', '#f0a070', '#ffd59a'] : lv.pal.sky;
        sky.forEach((cc, k) => g.addColorStop(k / (sky.length - 1), cc)); x.fillStyle = g; x.fillRect(0, 0, W, H);
        const sx = s.scene === 'flock' ? W * .7 : W * .2, sy = s.scene === 'flock' ? H * .45 : H * .15;
        const sg = x.createRadialGradient(sx, sy, 0, sx, sy, 400); sg.addColorStop(0, 'rgba(255,250,220,.95)'); sg.addColorStop(.1, 'rgba(255,240,200,.5)'); sg.addColorStop(1, 'rgba(255,240,200,0)');
        if (s.scene !== 'danger') { x.fillStyle = sg; x.fillRect(0, 0, W, H); }
        const pk = Scenery.peakProfile(i === 5 ? 'chimborazo' : lv.peak === 'none' ? 'cotopaxi' : lv.peak, W * .62, lv.seed);
        const far = Scenery.renderRange({ w: W, h: 700, res: .5, top: X => Math.min(430 + (fbm1(X / 260, lv.seed + 1, 5) - .5) * 200, pk(X)), seed: lv.seed + i, rock: lv.pal.far[0], rock2: lv.pal.far[1], low: lv.pal.far[2], snowLine: 330, haze: s.scene === 'flock' ? '#e7a98a' : lv.pal.haze, hazeAmt: .35, mist: .35, lowStart: 380 });
        x.drawImage(far, 0, 0, W, 700);
        const mid = Scenery.renderRange({ w: W, h: 400, res: .5, top: X => 120 + (fbm1(X / 300, lv.seed + 2, 5) - .5) * 160, seed: lv.seed + 21, rock: lv.pal.mid[0], rock2: lv.pal.mid[1], low: lv.pal.mid[2], haze: s.scene === 'flock' ? '#e7a98a' : lv.pal.haze, hazeAmt: .22, mist: .3, lowStart: 200, relief: .7 });
        x.drawImage(mid, 0, 380, W, 400);
        const near = Scenery.renderRange({ w: W, h: 320, res: .5, top: X => 130 + (fbm1(X / 400, lv.seed + 4, 5) - .5) * 60, seed: lv.seed + 9, rock: lv.pal.ground[0], rock2: lv.pal.ground[1], low: lv.pal.ground[2], haze: lv.pal.haze, hazeAmt: .05, mist: .1, lowStart: 60 });
        x.drawImage(near, 0, 560, W, 320);
        if (s.scene === 'journey') { x.fillStyle = 'rgba(20,14,8,.35)'; x.fillRect(0, 0, W, H); }
        if (s.scene === 'nest' || s.scene === 'feeding') { const cl = Scenery.cliffSprite(lv); x.drawImage(cl.c, 700, H - cl.h + 40); story.ledge = [700 + 300, H - cl.h + 40 + cl.ledgeY]; }
        if (s.scene === 'danger') { const p = Props.pylonSprite(400); [250, 900].forEach(px => x.drawImage(p.c, px - p.ax, 690 - p.ay, p.w, p.h)); x.strokeStyle = '#222'; x.lineWidth = 3; [414, 320, 248].forEach(hh => { x.beginPath(); x.moveTo(250, 690 - hh); x.quadraticCurveTo(575, 690 - hh + 60, 900, 690 - hh); x.stroke(); }); x.fillStyle = '#ff7a1a'; [380, 500, 620, 740].forEach(bx => { x.beginPath(); x.arc(bx, 690 - 414 + 30 + 6, 9, 0, TAU); x.fill(); }); }
        story.bgs.push(c);
      });
      hide(); Sfx.music('story'); Sfx.page();
      renderStoryText();
    }, 60);
  }
  /* El cuento se arma con lo que vivió el jugador: su cóndor, sus postales, la comida llevada y lo descubierto */
  function buildStory() {
    const sx = sexes[0], el = sx === 'f' ? 'la cóndor hembra' : 'el cóndor macho';
    const pc = Store.get('postales', {}), fed = Store.get('fed', {}), album = Store.get('album', []), logros = Store.get('logros', []);
    const routes = progress().stars.filter(x => x > 0).length;
    const food = Object.values(fed).reduce((a, b) => a + b, 0);
    const postales = Object.keys(pc).sort((a, b) => a - b).map(k => Object.assign({ name: LEVELS[k] ? LEVELS[k].name : '' }, pc[k])).slice(-6);
    const pages = [
      { scene: 'hero', text: `Esta es la historia de ${el} que voló por los Andes del Ecuador… ¡y fuiste tú!` },
      { scene: 'gliding', text: STORY[0].text },
      postales.length
        ? { scene: 'journey', postales, text: `Recorriste ${routes} ${routes === 1 ? 'ruta' : 'rutas'}, desde los volcanes nevados hasta la gran tormenta de El Altar.` }
        : { scene: 'thermal', text: STORY[1].text },
      { scene: 'eating', text: STORY[2].text },
      { scene: 'danger', text: STORY[3].text },
      food > 0
        ? { scene: 'feeding', food, text: `Llevaste ${food} ${food === 1 ? 'porción' : 'porciones'} de comida en tu buche. Así alimentan los cóndores a su único pichón.` }
        : { scene: 'nest', text: STORY[4].text },
      { scene: 'flock', text: `Descubriste ${album.length} animales del páramo y ganaste ${logros.length} logros. ¡Gracias, guardián de los Andes!` }
    ];
    return pages;
  }
  function renderStoryText() {
    const s = story.pages[story.page], NPG = story.pages.length;
    show('story', `<div class="story-text"><div class="pg">${story.page + 1}/${NPG}</div><p id="story-p"></p>
      <button class="btn mid default" data-act="story-next">${story.page < NPG - 1 ? 'Seguir ▶' : 'FIN ✔'}</button></div>`, { cls: 'story' });
    story.t = 0; story.typed = 0;
    const sc = s.scene;
    if (sc === 'gliding' || sc === 'flock') setTimeout(() => Sfx.hiss(0), 600);
    if (sc === 'danger') Sfx.thunder(.3, 0);
    if (sc === 'nest' || sc === 'feeding') setTimeout(() => Sfx.chick(.3), 800);
    if (sc === 'hero') setTimeout(() => Sfx.wingbeat(0, 1.3), 300);
    if (sc === 'eating') setTimeout(() => Sfx.peck(0), 900);
  }
  function storyNext() {
    const p = document.getElementById('story-p');
    const full = story.pages[story.page].text;
    if (story.typed < full.length) { story.typed = full.length; p.textContent = full; return; }
    if (story.page < story.pages.length - 1) { story.page++; Sfx.page(); renderStoryText(); }
    else { Sfx.fanfare(); story = null; showTitle(); }
  }
  function drawStory(dt) {
    story.t += dt;
    const s = story.pages[story.page], t = story.t, me = sexes[0], mate = me === 'm' ? 'f' : 'm';
    ctx.drawImage(story.bgs[story.page], 0, 0);
    // texto que se escribe solo
    const p = document.getElementById('story-p');
    if (story.bgs[story.page] == null) return;
    if (p && story.typed < s.text.length) { story.typed = Math.min(s.text.length, story.typed + dt * 32); p.textContent = s.text.slice(0, Math.floor(story.typed)); }
    const flap = (ph) => ph < .5 ? lerp(.95, -.5, ph / .5) : ph < 1 ? lerp(-.5, .14, (ph - .5) / .5) : .14;
    const bird = (x, y, sc, sex, phOff, flip = 1) => {
      const ph = ((t * .5 + phOff) % 3);
      ctx.save(); ctx.translate(x, y); ctx.scale(sc * flip, sc); ctx.rotate(Math.sin(t + phOff) * .05);
      Condor.drawFlying(ctx, { sex, th: flap(ph), fold: ph > .5 && ph < 1 ? .35 : 0, curl: ph > 1 ? 1 : .2 }); ctx.restore();
    };
    switch (s.scene) {
      case 'hero': {
        const im = story.imgs.hero; if (!im.complete) break;
        const k = Math.min(1, t / 1.2), sc = (680 / Math.max(im.width, im.height)) * (0.85 + easeOut(k) * .15);
        ctx.save(); ctx.translate(W / 2, 360 + Math.sin(t * 1.3) * 14 + (1 - easeOut(k)) * 120); ctx.rotate(Math.sin(t * .9) * .03);
        ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 30; ctx.globalAlpha = k;
        ctx.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); ctx.restore();
        break;
      }
      case 'journey': {
        const ims = story.imgs.post || [], n = ims.length;
        ims.forEach((im, i) => {
          const appear = clamp(t * 1.4 - i * .55, 0, 1); if (appear <= 0) return;
          const col = i % 3, row = Math.floor(i / 3);
          const cx = 330 + col * 470 + (row ? 60 : 0), cy = 200 + row * 300, rot = ((i * 37) % 9 - 4) * .025;
          ctx.save(); ctx.translate(cx, cy - (1 - easeOut(appear)) * 200); ctx.rotate(rot + (1 - appear) * .4); ctx.globalAlpha = appear;
          ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
          ctx.fillStyle = '#fbf7ee'; ctx.fillRect(-200, -128, 400, 270); ctx.shadowColor = 'transparent';
          if (im.complete) ctx.drawImage(im, -186, -114, 372, 209);
          ctx.fillStyle = '#3a220c'; ctx.font = 'italic bold 26px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(s.postales[i].name, 0, 126);
          ctx.restore();
        });
        bird(((t * 90) % (W + 300)) - 150, 120 + Math.sin(t) * 20, .7, me, 0);
        break;
      }
      case 'feeding': {
        const [lx, ly] = story.ledge;
        const beg = .5 + Math.sin(t * 2) * .5;
        ctx.save(); ctx.translate(lx + 70, ly); ctx.scale(1.5, 1.5); Condor.drawStanding(ctx, { sex: me, mode: 'eat', ph: t * 3, eat: .45 + beg * .2 }); ctx.restore();
        ctx.save(); ctx.translate(lx + 340, ly); ctx.scale(-1.42, 1.42); Condor.drawStanding(ctx, { sex: mate, mode: 'stand', ph: t + 1 }); ctx.restore();
        Condor.drawChick(ctx, lx + 205, ly, 1.7, t * 3);
        ctx.fillStyle = '#a9a49b';
        for (const sd of [-1, 1]) { ctx.save(); ctx.translate(lx + 205 + sd * 14, ly - 34); ctx.rotate(sd * (.6 + Math.sin(t * 24) * .5)); ctx.beginPath(); ctx.ellipse(sd * 14, 0, 20, 7, 0, 0, TAU); ctx.fill(); ctx.restore(); }
        ctx.font = '54px sans-serif'; ctx.textAlign = 'center';
        for (let i = 0; i < Math.min(s.food, 8); i++) { const a = clamp(t * 1.5 - i * .3, 0, 1); ctx.globalAlpha = a; ctx.fillText('🍖', 360 + (i % 4) * 80, 260 + Math.floor(i / 4) * 80 - (1 - a) * 40); }
        ctx.globalAlpha = 1;
        break;
      }
      case 'gliding': bird(lerp(200, 1100, (t * .04) % 1), 300 + Math.sin(t * .8) * 30, 2.1, me, 2); break;
      case 'thermal': {
        const cx = 800, gy = 690;
        for (let i = 0; i < 120; i++) { const h = ((i / 120 + t * .1) % 1), y = gy - h * 600, r = 20 + h * 140, a = t * 3 + i * 2.4; ctx.fillStyle = `rgba(170,140,100,${(1 - h) * .5})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, y, 3 + (1 - h) * 3, 0, TAU); ctx.fill(); }
        const a = t * .7;
        ctx.save(); ctx.translate(cx + Math.cos(a) * 180, 360 - (t * 12 % 120) + Math.sin(a) * 20); ctx.scale(Math.cos(a) > 0 ? -1.5 : 1.5, 1.5);
        Condor.drawFlying(ctx, { sex: 'f', th: .16, curl: 1 }); ctx.restore();
        break;
      }
      case 'eating': {
        const s1 = Props.carcassSprite('venado', false);
        ctx.drawImage(s1.c, 820 - s1.ax * 1.6, 696 - s1.ay * 1.6, s1.w * 1.6, s1.h * 1.6);
        ctx.save(); ctx.translate(590, 694); ctx.scale(2.1, 2.1); Condor.drawStanding(ctx, { sex: 'm', mode: 'eat', ph: t * 9, eat: 1 }); ctx.restore();
        ctx.save(); ctx.translate(1180, 694); ctx.scale(-1.9, 1.9); Condor.drawStanding(ctx, { sex: 'f', mode: 'stand', ph: t }); ctx.restore();
        break;
      }
      case 'danger': {
        bird(1200, 260 + Math.sin(t) * 20, 1.5, 'f', 1, -1);
        const s2 = Props.carcassSprite('vaca', true); ctx.drawImage(s2.c, 1250 - s2.ax * 1.5, 694 - s2.ay * 1.5, s2.w * 1.5, s2.h * 1.5); ctx.fillStyle = '#d7192f'; ctx.beginPath(); ctx.arc(1250, 470, 34, 0, TAU); ctx.fill(); Props.drawSkull(ctx, 1250, 468, 24, '#fff');
        for (let i = 0; i < 9; i++) { const h = (t * .35 + i / 9) % 1; ctx.fillStyle = `rgba(120,255,60,${(1 - h) * .35})`; ctx.beginPath(); ctx.arc(1230 + (i * 23) % 90, 660 - h * 160, 12 + h * 30, 0, TAU); ctx.fill(); }
        if ((t % 4) < .25) { Props.drawBolt(ctx, Props.makeBolt(1500, 0, 1450, 690, mulberry32(Math.floor(t))), 1 - (t % 4) * 4); }
        break;
      }
      case 'nest': {
        const [lx, ly] = story.ledge;
        ctx.save(); ctx.translate(lx + 40, ly); ctx.scale(1.5, 1.5); Condor.drawStanding(ctx, { sex: me, mode: 'stand', ph: t }); ctx.restore();
        ctx.save(); ctx.translate(lx + 330, ly); ctx.scale(-1.42, 1.42); Condor.drawStanding(ctx, { sex: mate, mode: 'stand', ph: t + 1 }); ctx.restore();
        Condor.drawChick(ctx, lx + 190, ly, 1.7, t);
        bird(300, 250, 1.1, 'm', 0);
        break;
      }
      case 'flock': {
        for (let i = 0; i < 7; i++) bird(((i * 260 + t * 60) % (W + 400)) - 200, 180 + (i % 3) * 110 + Math.sin(t + i) * 20, .9 + (i % 3) * .3, i % 2 ? 'f' : 'm', i * .7);
        break;
      }
    }
    // viñeta
    const vg = ctx.createRadialGradient(W / 2, H / 2, 400, W / 2, H / 2, 1000);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  /* ================= AVISOS (toasts) ================= */
  let curTipAt = 0;
  function toast(html, cls, ms, urgent) {
    if (cls === 'ach') {
      const n = toasts.querySelectorAll('.toast.ach:not(.out)').length;
      if (n >= 2) return;
      const el = document.createElement('div'); el.className = 'toast ach'; el.innerHTML = html; el.style.bottom = (24 + n * 84) + 'px';
      toasts.appendChild(el); setTimeout(() => el.classList.add('out'), ms + n * 600); setTimeout(() => el.remove(), ms + n * 600 + 600); return;
    }
    // un consejo nuevo reemplaza al anterior (así nunca llega tarde)
    // un aviso que no es urgente no interrumpe a otro que se está leyendo
    if (curTip && !urgent && performance.now() - curTipAt < 2600) return;
    if (curTip) { const old = curTip; old.classList.add('out'); setTimeout(() => old.remove(), 450); clearTimeout(curTipTimer); }
    const el = document.createElement('div'); el.className = 'toast ' + cls; el.innerHTML = html; toasts.appendChild(el);
    curTip = el; curTipAt = performance.now();
    curTipTimer = setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); if (curTip === el) curTip = null; }, ms);
  }
  function clearToasts() { toasts.innerHTML = ''; curTip = null; }

  /* ================= BUCLE PRINCIPAL ================= */
  function frame(now) {
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    Input.poll();
    let m = Input.menu();
    if (screen === 'title' && introT < LAND && (m.ok || m.move || m.back)) { skipIntro(); m = {}; }
    if (screenEl && performance.now() - shownAt < 700) { /* evita respuestas accidentales al seguir presionando A */ }
    else if (screenEl) {
      if (m.move) moveFocus(m.move);
      if (m.ok && focusEl && !focusEl.disabled) { focusEl.classList.add('press'); setTimeout(() => focusEl && focusEl.classList.remove('press'), 150); focusEl.click(); }
      else if ((m.back || m.pause) && screenEl.onBack) screenEl.onBack();
    } else if (mode === 'game') {
      if (m.pause) pause();
    }
    // inactividad (museo): volver a la portada
    const idle = Input.idleMs;
    if (mode === 'game' && !screenEl && idle > 60000 && Game.state() === 'play') {
      Game.setPaused(true);
      idlePrompt = performance.now();
      show('idle', `<div class="panel"><h2>¿Sigues ahí? 👀</h2><p class="sub">Presiona un botón para seguir volando</p><div class="countdown" id="idle-n">15</div>
        <button class="btn big default" data-act="still-here">▶ ¡Sigo aquí!</button></div>`, { cls: 'dim', back: resume });
    }
    if (idlePrompt) {
      const left = 15 - (performance.now() - idlePrompt) / 1000;
      const n = document.getElementById('idle-n'); if (n) n.textContent = Math.max(0, Math.ceil(left));
      if (left <= 0) { idlePrompt = null; nPlayers = 1; lastTitleAt = 0; showTitle(); }
    }
    if (mode !== 'game' && screen !== 'title' && screen !== 'loading' && idle > 150000) { Input.touch(); nPlayers = 1; lastTitleAt = 0; showTitle(); }

    if (mode === 'game') { Game.update(dt); Game.render(); }
    else if (mode === 'map') { drawMap(dt); }
    else if (mode === 'story' && story && story.bgs.length) { drawStory(dt); }
    else if (mode === 'menu') { drawTitle(dt); }
    requestAnimationFrame(frame);
  }

  // arranque
  showTitle();
  requestAnimationFrame(frame);
  return { showTitle, startLevel, showMap, pic, act, _intro(t, fr) { introT = t; tT = t; introFreeze = !!fr; if (t < LAND) { introSfx = 0; puffs = []; } }, skipIntro, get mode() { return mode; }, get screen() { return screen; } };
})();
