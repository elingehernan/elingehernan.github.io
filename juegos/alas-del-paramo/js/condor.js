'use strict';
/* =========================================================
   CÓNDOR ANDINO (Vultur gryphus) — dibujo realista procedural
   - Alas modeladas en 3D (hombro, codo, muñeca y 8 primarias
     separadas como "dedos"), proyectadas en vista 3/4.
   - Mancha blanca de las secundarias en la cara superior del ala,
     collar blanco, cabeza desnuda, pico ganchudo marfil.
   - Macho: cresta (carúncula) y barbilla, ojos cafés, más grande.
   - Hembra: sin cresta, ojos rojos, algo más pequeña.
   ========================================================= */
const Condor = (() => {
  let cF, sF, cY, sY;
  function setCam(phi, psi) { cF = Math.cos(phi); sF = Math.sin(phi); cY = Math.cos(psi); sY = Math.sin(psi); }
  setCam(.56, .30);
  // proyección: x adelante, y arriba, z hacia el observador
  function P(x, y, z) { const x1 = x * cY + z * sY, z1 = -x * sY + z * cY; return [x1, -(y * cF - z1 * sF)]; }

  const COL = {
    black: '#101116', black2: '#1c1f27', sheen: 'rgba(120,140,175,.28)',
    under: '#2a2c32', underBand: '#55585e',
    white: '#f2f0ea', white2: '#c9c8c2',
    skinM: '#8e4a42', skinF: '#6b3f3b', skinDark: '#3a2321',
    comb: '#5d1a22', beak: '#ece2c8', beakBase: '#3c3a37',
    leg: '#8e8d88'
  };

  function poly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
  function smoothPoly(ctx, pts, closed = true) {
    ctx.beginPath();
    const n = pts.length;
    ctx.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
    for (let i = 1; i < (closed ? n + 1 : n - 1); i++) {
      const p = pts[i % n], q = pts[(i + 1) % n];
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    if (closed) ctx.closePath();
  }

  /* ---------------- ALA 3D ---------------- */
  // side: +1 ala cercana, -1 ala lejana. th: ángulo de aleteo (+ arriba).
  // f: plegado 0..1, curl: dedos curvados hacia arriba (planeo).
  // root: [x,y] del hombro en coords del cuerpo.
  function drawWing(ctx, side, th, f, curl, root = [2, 5]) {
    const ct = Math.cos(th), st = Math.sin(th);
    const rz = 8;
    const to3 = (u, s, lift = 0) => {
      const y = root[1] + s * st + lift * ct;
      const z = side * (rz + s * ct - lift * st);
      return P(root[0] + u, y, z);
    };
    const R0 = { u: 12, s: 0 }, R1 = { u: -38, s: 0 };
    const E = { u: lerp(8, -4, f), s: lerp(44, 30, f) };
    const Wr = { u: lerp(10, -24, f), s: lerp(98, 58, f) };
    const a = lerp(.02, 1.2, f);
    const Ht = { u: Wr.u - 26 * Math.sin(a), s: Wr.s + 26 * Math.cos(a) };
    const Tw = { u: Wr.u - lerp(42, 24, f), s: Wr.s - 8 };
    const lead = t => t < .45 ? { u: lerp(R0.u, E.u, t / .45), s: lerp(R0.s, E.s, t / .45) }
                              : { u: lerp(E.u, Wr.u, (t - .45) / .55), s: lerp(E.s, Wr.s, (t - .45) / .55) };
    const trail = t => ({ u: lerp(R1.u, Tw.u, t) - Math.sin(t * Math.PI) * 4, s: lerp(R1.s, Tw.s, t) });
    // ¿vemos la cara superior?
    const vis = sF * ct - side * st * cF * cY;
    const top = vis > 0;
    const dark = top ? COL.black : COL.under;

    // --- primarias ("dedos") ---
    const feathers = [];
    for (let i = 0; i < 8; i++) {
      const k = i / 7;
      const r = { u: lerp(Ht.u, Wr.u, i / 8.5) - 3 * k, s: lerp(Ht.s, Wr.s, i / 8.5) };
      const ang = lerp(-.12, .95, k) + a * .85;
      const L = lerp(76, 46, k) * lerp(1, .8, f);
      const wid = lerp(7.5, 10, k);
      const du = -Math.sin(ang), ds = Math.cos(ang), nu = Math.cos(ang), ns = Math.sin(ang);
      const left = [], right = [];
      for (let j = 0; j <= 6; j++) {
        const q = j / 6;
        const hw = wid * (q < .12 ? lerp(.55, 1, q / .12) : q < .5 ? 1 : lerp(1, .32, (q - .5) / .5)) * .5;
        const cu = r.u + du * L * q, cs = r.s + ds * L * q;
        const lift = curl * Math.pow(L * q, 2) * .0048 * (1 - k * .6);
        left.push(to3(cu + nu * hw, cs + ns * hw, lift));
        right.push(to3(cu - nu * hw, cs - ns * hw, lift));
      }
      feathers.push(left.concat(right.reverse()));
    }
    // dibujar de la más interna a la externa
    for (let i = 7; i >= 0; i--) {
      ctx.fillStyle = top ? '#0c0d11' : '#24262b';
      smoothPoly(ctx, feathers[i]); ctx.fill();
      ctx.strokeStyle = top ? 'rgba(150,160,180,.22)' : 'rgba(170,170,175,.18)';
      ctx.lineWidth = .8; ctx.stroke();
    }

    // --- brazo (cobertoras + secundarias) ---
    const N = 10, L1 = [], T1 = [], M1 = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, l = lead(t), tr = trail(t);
      L1.push(to3(l.u, l.s)); T1.push([tr.u, tr.s]);
      M1.push(to3(lerp(l.u, tr.u, .40), lerp(l.s, tr.s, .40)));
    }
    // borde posterior aserrado (puntas de las secundarias)
    const serr = [];
    const NS = 13;
    for (let i = 0; i <= NS * 2; i++) {
      const t = i / (NS * 2), tr = trail(t);
      const off = (i % 2 === 0) ? -5.5 : 0;
      serr.push(to3(tr.u + off, tr.s));
    }
    const hb = to3(Ht.u - 18, Ht.s - 3);
    const membrane = L1.concat([to3(Ht.u, Ht.s), hb], serr.slice().reverse());
    // sombra base
    const p0 = to3(0, 0), p1 = to3(Wr.u, Wr.s);
    const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
    g.addColorStop(0, top ? COL.black2 : '#34363c'); g.addColorStop(1, dark);
    ctx.fillStyle = g; poly(ctx, membrane); ctx.fill();
    // banda blanca/gris (secundarias + cobertoras mayores)
    const band = M1.concat(serr.slice().reverse());
    if (top) {
      const gb = ctx.createLinearGradient(M1[0][0], M1[0][1], serr[0][0], serr[0][1]);
      gb.addColorStop(0, '#d8d7d1'); gb.addColorStop(.5, COL.white); gb.addColorStop(1, '#b7b6b0');
      ctx.fillStyle = gb;
    } else ctx.fillStyle = COL.underBand;
    poly(ctx, band); ctx.fill();
    // raquis / separación de plumas
    ctx.strokeStyle = top ? 'rgba(90,92,98,.55)' : 'rgba(20,20,24,.5)'; ctx.lineWidth = .7;
    for (let i = 1; i < NS; i++) {
      const t = i / NS, l = lead(t), tr = trail(t);
      const A = to3(lerp(l.u, tr.u, .42), lerp(l.s, tr.s, .42)), B = to3(tr.u - 5, tr.s);
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
    }
    // escamas de cobertoras pequeñas + brillo del borde de ataque
    if (top) {
      ctx.strokeStyle = COL.sheen; ctx.lineWidth = 2.2;
      ctx.beginPath(); L1.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = .8;
      for (let i = 1; i < N; i += 1) {
        const t = i / N, l = lead(t), tr = trail(t);
        const A = to3(lerp(l.u, tr.u, .15), lerp(l.s, tr.s, .15) - 3), B = to3(lerp(l.u, tr.u, .33), lerp(l.s, tr.s, .33) + 2);
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo((A[0] + B[0]) / 2 + 2, (A[1] + B[1]) / 2 + 2, B[0], B[1]); ctx.stroke();
      }
    }
  }

  /* ---------------- CABEZA (perfil, mirando a la derecha) ---------------- */
  function drawHead(ctx, x, y, s, sex, rot = 0, mouth = 0, food = 0) {
    const male = sex === 'm';
    if (food) mouth = Math.max(mouth, 1.6);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    // nuca / cuello desnudo
    const g = ctx.createLinearGradient(0, -9, 0, 9);
    g.addColorStop(0, male ? COL.skinM : COL.skinF); g.addColorStop(.6, male ? '#6c3632' : '#4d302e'); g.addColorStop(1, COL.skinDark);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 7.8, -.12, 0, TAU); ctx.fill();
    // mejilla (piel arrugada)
    ctx.strokeStyle = 'rgba(30,10,10,.45)'; ctx.lineWidth = .7;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-1 - i * 2.2, 1 + i * .4, 4 + i, -.4, 1.3); ctx.stroke(); }
    // barbilla (macho)
    if (male) {
      const gw = ctx.createRadialGradient(4, 8, 1, 4, 8, 5);
      gw.addColorStop(0, '#7e2a2e'); gw.addColorStop(1, '#4a161b');
      ctx.fillStyle = gw; ctx.beginPath(); ctx.ellipse(3.5, 8.2, 3.4, 4.4, .25, 0, TAU); ctx.fill();
    }
    // pico: base oscura → punta marfil, ganchudo
    const gb = ctx.createLinearGradient(7, 0, 21, 0);
    gb.addColorStop(0, COL.beakBase); gb.addColorStop(.35, '#8f8778'); gb.addColorStop(.55, COL.beak); gb.addColorStop(1, '#fbf5e4');
    ctx.fillStyle = gb;
    ctx.beginPath();
    ctx.moveTo(6.5, -4.2);
    ctx.bezierCurveTo(12, -5.2, 18, -3.8, 20.6, .2);
    ctx.bezierCurveTo(21.6, 2.6, 20.4, 4.6, 18.6, 4.8);
    ctx.bezierCurveTo(19, 3.2, 18, 2.2, 16.2, 2.2);
    ctx.lineTo(8, 2.6 + mouth);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,50,40,.55)'; ctx.lineWidth = .5; ctx.stroke();
    // mandíbula inferior
    ctx.fillStyle = '#d9cfb6';
    ctx.beginPath(); ctx.moveTo(8, 2.8 + mouth); ctx.lineTo(16, 2.6 + mouth); ctx.quadraticCurveTo(13, 5 + mouth, 8.5, 4.8 + mouth); ctx.closePath(); ctx.fill();
    // narina
    ctx.fillStyle = '#1a1412'; ctx.beginPath(); ctx.ellipse(11.4, -1.2, 1.7, .8, -.15, 0, TAU); ctx.fill();
    // cresta (carúncula) del macho
    if (male) {
      const gc = ctx.createLinearGradient(0, -12, 0, -4);
      gc.addColorStop(0, '#83303a'); gc.addColorStop(1, COL.comb);
      ctx.fillStyle = gc;
      const bumps = [[-4.5, -7.2, 2.6], [-1.6, -8.9, 3.2], [1.8, -9.6, 3.6], [5.2, -8.8, 3.3], [8.2, -6.8, 2.8], [10.2, -4.8, 2.1]];
      ctx.beginPath();
      ctx.moveTo(-6, -5);
      bumps.forEach(b => ctx.arc(b[0], b[1], b[2], Math.PI, 0));
      ctx.lineTo(10.5, -3.5); ctx.lineTo(-6, -3.8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,180,180,.25)'; ctx.lineWidth = .6;
      bumps.forEach(b => { ctx.beginPath(); ctx.arc(b[0], b[1], b[2] * .7, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke(); });
    }
    // ojo
    const ex = 2.2, ey = -2.4;
    ctx.fillStyle = '#1b0f0e'; ctx.beginPath(); ctx.ellipse(ex, ey, 2.7, 2.3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = male ? '#7b4c24' : '#d1262c';
    ctx.beginPath(); ctx.arc(ex + .2, ey, 1.85, 0, TAU); ctx.fill();
    ctx.fillStyle = '#080404'; ctx.beginPath(); ctx.arc(ex + .4, ey, .85, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(ex + .9, ey - .8, .5, 0, TAU); ctx.fill();
    // ceja / pliegue
    ctx.strokeStyle = 'rgba(20,8,8,.6)'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.arc(ex, ey + .3, 3.2, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke();
    if (food) drawMeat(ctx, food);
    ctx.restore();
  }
  // trozo de carne con piel y un hueso, sujeto en el pico (se balancea)
  function drawMeat(ctx, t) {
    ctx.save(); ctx.translate(14, 4.5); ctx.rotate(.35 + Math.sin(t * 6) * .12);
    const g = ctx.createLinearGradient(0, -3, 0, 12); g.addColorStop(0, '#b8323a'); g.addColorStop(.6, '#8a1f28'); g.addColorStop(1, '#5c1219');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-3, -1); ctx.quadraticCurveTo(6, -4, 9, 2); ctx.quadraticCurveTo(10, 9, 4, 12); ctx.quadraticCurveTo(-3, 11, -4, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(240,200,190,.6)'; ctx.beginPath(); ctx.ellipse(3, 2, 3, 1.2, .3, 0, TAU); ctx.fill();   // grasa
    ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.ellipse(6, 9, 4, 2.2, .5, 0, TAU); ctx.fill();               // piel
    ctx.strokeStyle = '#efe6d0'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1, 6); ctx.lineTo(-6, 13); ctx.stroke();                                             // hueso
    ctx.fillStyle = '#efe6d0'; ctx.beginPath(); ctx.arc(-6.5, 13.5, 1.8, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawRuff(ctx, x, y, r) {
    // collar de plumón blanco
    const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .2, x, y, r * 1.2);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.7, COL.white); g.addColorStop(1, '#bdbbb4');
    ctx.fillStyle = g;
    ctx.beginPath();
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU, rr = r * (i % 2 ? 1.08 : .9);
      const px = x + Math.cos(a) * rr * 1.05, py = y + Math.sin(a) * rr;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,148,140,.5)'; ctx.lineWidth = .6;
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, r * .35, a, a + 1.4); ctx.stroke(); }
  }

  /* ---------------- CÓNDOR EN VUELO ----------------
     o = {sex, th, fold, curl, tail(0..1), legs(0..1), headRot, mouth} */
  function drawFlying(ctx, o) {
    const th = o.th, f = o.fold || 0, curl = o.curl || 0;
    // ala lejana
    drawWing(ctx, -1, th, f, curl);
    // cola en abanico
    const sp = lerp(.35, 1, o.tail == null ? 1 : o.tail);
    const tail = [P(-34, 3, -8), P(-80, 4, -15 * sp), P(-90, 4, -5 * sp), P(-91, 4, 4 * sp), P(-80, 4, 15 * sp), P(-34, 3, 8)];
    ctx.fillStyle = '#0d0e12'; smoothPoly(ctx, tail); ctx.fill();
    ctx.strokeStyle = 'rgba(140,150,170,.2)'; ctx.lineWidth = .7;
    for (let i = -2; i <= 2; i++) { const a = P(-38, 3, i * 3), b = P(-86, 4, i * 6 * sp); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // patas (aterrizaje)
    const legs = o.legs || 0;
    const drawLeg = (z) => {
      if (legs <= .02) return;
      const hip = P(-8, -6, z), foot = P(lerp(-14, 18, legs), lerp(-10, -34, legs), z * 1.2);
      ctx.strokeStyle = COL.leg; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(foot[0], foot[1]); ctx.stroke();
      ctx.lineWidth = 1.8;
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(foot[0], foot[1]); ctx.lineTo(foot[0] + 7 * legs, foot[1] + k * 3 + 2); ctx.stroke(); }
    };
    drawLeg(-5);
    // cuerpo
    const c = P(-6, 0, 0);
    const gb = ctx.createLinearGradient(c[0], c[1] - 18, c[0], c[1] + 16);
    gb.addColorStop(0, '#2e3442'); gb.addColorStop(.45, '#14161c'); gb.addColorStop(1, '#07080a');
    ctx.fillStyle = gb;
    ctx.beginPath(); ctx.ellipse(c[0], c[1], 44, 15.5, -.03, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(160,175,200,.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(c[0] + 4, c[1] - 4, 34, 8, -.05, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    drawLeg(5);
    // collar + cuello + cabeza
    const r = P(30, 2, 0);
    const hp = P(52, -1, 0);
    const neckSkin = o.sex === 'm' ? '#6e3b36' : '#553532';
    ctx.strokeStyle = neckSkin; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.quadraticCurveTo(r[0] + 12, r[1] - 3, hp[0], hp[1]); ctx.stroke();
    drawRuff(ctx, r[0], r[1], 10.5);
    drawHead(ctx, hp[0] + 2, hp[1], o.sex === 'm' ? 1 : .93, o.sex, o.headRot || .12, o.mouth || 0, o.food || 0);
    // ala cercana
    drawWing(ctx, 1, th, f, curl);
  }

  /* ---------------- CÓNDOR EN EL SUELO (perfil) ----------------
     o = {sex, mode:'stand'|'walk'|'run'|'eat'|'hop', ph (fase), eat (0..1), wing (0..1), th} */
  function drawStanding(ctx, o) {
    const ph = o.ph || 0, mode = o.mode || 'stand';
    const walking = mode === 'walk' || mode === 'run';
    const amp = mode === 'run' ? 13 : mode === 'walk' ? 9 : 0;
    const bob = walking ? Math.abs(Math.sin(ph)) * (mode === 'run' ? 4 : 2.5) : Math.sin(ph * .5) * .6;
    const lean = mode === 'run' ? .22 : mode === 'eat' ? .32 * (o.eat || 0) : 0;
    ctx.save();
    ctx.translate(0, -bob + 8);
    // patas
    const leg = (off, far) => {
      const dx = Math.sin(ph + off) * amp, lift = walking ? Math.max(0, Math.cos(ph + off)) * (mode === 'run' ? 8 : 5) : 0;
      const kx = -5 + dx * .45, ky = -18, fx = dx, fy = -lift + bob - 8;
      ctx.strokeStyle = far ? '#6f6e6a' : COL.leg; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = '#121318'; ctx.beginPath(); ctx.ellipse(-8, -30, 9, 7, 0, 0, TAU); ctx.fill();
      ctx.lineWidth = 2.6;
      [[11, 1], [8, 2.5], [-5, 1]].forEach(t => { ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + t[0], fy + t[1]); ctx.stroke(); });
    };
    leg(Math.PI, true);
    ctx.save(); ctx.translate(-8, -30); ctx.rotate(lean); ctx.translate(8, 30);
    // cola
    ctx.fillStyle = '#0c0d10';
    ctx.beginPath(); ctx.moveTo(-34, -36); ctx.lineTo(-68, -25); ctx.lineTo(-66, -18); ctx.lineTo(-32, -28); ctx.closePath(); ctx.fill();
    // cuerpo
    const gb = ctx.createLinearGradient(0, -66, 0, -22);
    gb.addColorStop(0, '#2d3341'); gb.addColorStop(.5, '#14161c'); gb.addColorStop(1, '#06070a');
    ctx.fillStyle = gb;
    ctx.beginPath(); ctx.ellipse(-8, -44, 35, 21, -.3, 0, TAU); ctx.fill();
    // ala plegada con la mancha blanca
    if (!o.wing || o.wing < .15) {
      ctx.fillStyle = '#0e0f13';
      ctx.beginPath();
      ctx.moveTo(14, -54); ctx.bezierCurveTo(-4, -70, -36, -64, -52, -40);
      ctx.lineTo(-74, -24); ctx.lineTo(-44, -28); ctx.bezierCurveTo(-24, -30, 0, -34, 14, -46); ctx.closePath(); ctx.fill();
      const gw = ctx.createLinearGradient(0, -60, -20, -34);
      gw.addColorStop(0, '#e4e3dd'); gw.addColorStop(1, '#a9a8a2');
      ctx.fillStyle = gw;
      ctx.beginPath();
      ctx.moveTo(8, -50); ctx.bezierCurveTo(-8, -58, -30, -54, -44, -38);
      ctx.lineTo(-38, -33); ctx.bezierCurveTo(-24, -40, -6, -42, 8, -44); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(70,70,76,.6)'; ctx.lineWidth = .8;
      for (let i = 0; i < 7; i++) { const x = 4 - i * 6.5; ctx.beginPath(); ctx.moveTo(x, -50 + i * 1.2); ctx.lineTo(x - 5, -42 + i * 1.6); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(150,160,180,.25)'; ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-40 - i * 2, -36 + i * 2); ctx.lineTo(-72 + i * 3, -24 + i); ctx.stroke(); }
    }
    ctx.restore();
    // alas abiertas (correr / despegar)
    if (o.wing && o.wing >= .15) {
      ctx.save(); ctx.translate(-8, -30); ctx.rotate(lean); ctx.translate(6, -16);
      const sc = .9;
      ctx.scale(sc, sc);
      drawWing(ctx, -1, o.th, 1 - o.wing, 0, [0, 0]);
      ctx.restore();
    }
    leg(0, false);
    // cuello y cabeza
    let hx, hy, hrot = .08;
    if (mode === 'eat') {
      const e = o.eat || 0, peck = Math.max(0, Math.sin(ph * 2.2)) * 6;
      hx = lerp(34, 50, e); hy = lerp(-78, -12 + peck, e); hrot = lerp(.08, 1.15, e);
    } else {
      hx = 33 + (walking ? Math.sin(ph * 2) * 3 : 0) + (mode === 'run' ? 8 : 0);
      hy = -78 + (mode === 'run' ? 10 : 0);
    }
    const neckSkin = o.sex === 'm' ? '#6e3b36' : '#553532';
    ctx.strokeStyle = neckSkin; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
    const nb = [16 + lean * 22, -58 + lean * 26];
    ctx.beginPath(); ctx.moveTo(nb[0], nb[1]); ctx.quadraticCurveTo(hx - 4, Math.min(nb[1], hy) - 8, hx - 4, hy + 2); ctx.stroke();
    drawRuff(ctx, nb[0] - 1, nb[1] + 1, 12.5);
    drawHead(ctx, hx, hy, o.sex === 'm' ? 1.05 : .97, o.sex, hrot, 0, o.food || 0);
    if (o.wing && o.wing >= .15) {
      ctx.save(); ctx.translate(-8, -30); ctx.rotate(lean); ctx.translate(6, -16); ctx.scale(.9, .9);
      drawWing(ctx, 1, o.th, 1 - o.wing, 0, [0, 0]);
      ctx.restore();
    }
    ctx.restore();
  }

  /* Pollito de cóndor (plumón gris) */
  function drawChick(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const bob = Math.sin(t * 5) * 1.5;
    const g = ctx.createRadialGradient(-4, -22, 4, 0, -16, 22);
    g.addColorStop(0, '#d9d6cf'); g.addColorStop(1, '#8f8b84');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -16, 17, 16, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -34 + bob, 9, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2b2522'; ctx.beginPath(); ctx.ellipse(15, -34 + bob, 5, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); ctx.moveTo(18, -36 + bob); ctx.quadraticCurveTo(25, -35 + bob, 22, -31 + bob); ctx.lineTo(18, -32 + bob); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(14, -36 + bob, 1.3, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* Retrato grande para la selección macho/hembra */
  function portrait(sex, w, h, bg = true) {
    const c = makeCanvas(w, h), ctx = c.getContext('2d');
    if (bg) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#8fc2e6'); g.addColorStop(.62, '#e8d9b8'); g.addColorStop(.63, '#7d8b4e'); g.addColorStop(1, '#4b5a2c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // cordillera lejana
      ctx.fillStyle = 'rgba(110,130,160,.6)';
      ctx.beginPath(); ctx.moveTo(0, h * .63);
      for (let x = 0; x <= w; x += 10) ctx.lineTo(x, h * .63 - (fbm1(x / 140, sex === 'm' ? 3 : 9) * h * .25));
      ctx.lineTo(w, h * .63); ctx.fill();
      // roca
      ctx.fillStyle = '#6a6358';
      ctx.beginPath(); ctx.ellipse(w * .5, h * .9, w * .36, h * .12, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(w * .5, h * .9, w * .3, h * .04, 0, 0, TAU); ctx.fill();
    }
    const s = Math.min(h / 175, w / 150) * (sex === 'm' ? 1 : .93);
    ctx.save(); ctx.translate(w * .56, h * .9); ctx.scale(s, s);
    drawStanding(ctx, { sex, mode: 'stand', ph: 0 });
    ctx.restore();
    // ampliación de la cabeza
    const r = Math.min(h * .2, w * .26), cx = w - r - 10, cy = r + 12;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.closePath();
    ctx.fillStyle = '#dfe9ef'; ctx.fill(); ctx.clip();
    drawRuff(ctx, cx - r * .85, cy + r * .75, r * .7);
    drawHead(ctx, cx - r * .45, cy + r * .05, r / 15, sex, .05);
    ctx.restore();
    ctx.lineWidth = Math.max(3, h * .012); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    return c;
  }

  /* Ícono de vida (cabeza pequeña) */
  function lifeIcon(sex, size) {
    const c = makeCanvas(size, size), ctx = c.getContext('2d');
    drawRuff(ctx, size * .32, size * .72, size * .26);
    drawHead(ctx, size * .42, size * .42, size / 30, sex, .05);
    return c;
  }
  return { drawFlying, drawStanding, drawWing, drawHead, drawRuff, drawChick, portrait, lifeIcon, setCam, P };
})();
