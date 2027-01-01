'use strict';
/* =========================================================
   FAUNA ANDINA — dibujo procedural con proporciones y colores reales
   (perfil mirando a la derecha, pies en (0,0)).
   Modos: 'graze' | 'walk' | 'run' (+ 'stand' oso, 'fly' curiquingue)
   ========================================================= */
const Fauna = (() => {
  const rnd = mulberry32(99);
  const FUR = Array.from({ length: 60 }, () => [rnd(), rnd(), rnd()]);

  // pata articulada (muslo → corvejón → caña → pezuña), ang = fase de la marcha
  function leg(ctx, x, y, L, ang, w, col, hoof, back) {
    const k = back ? 1 : -1;
    const kx = x + Math.sin(ang) * L * .3, ky = y + L * .42;
    const hx = kx + Math.sin(ang * .8) * L * .1 + k * L * .06, hy = y + L * .66;
    const fx = x + Math.sin(ang) * L * .46, fy = y + L - Math.max(0, -Math.cos(ang)) * L * .08;
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // muslo/antebrazo musculoso que se funde con el cuerpo, luego caña delgada
    ctx.lineWidth = w * 3.2; ctx.beginPath(); ctx.moveTo(x, y - w * 2.5); ctx.lineTo(lerp(x, kx, .55), lerp(y, ky, .55)); ctx.stroke();
    ctx.lineWidth = w * 1.9; ctx.beginPath(); ctx.moveTo(x, y - w); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.lineWidth = w * 1.15; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.lineWidth = w * .85; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx, hy, w * .62, 0, TAU); ctx.fill();   // articulación
    if (hoof) { ctx.fillStyle = hoof; ctx.beginPath(); ctx.moveTo(fx - w * .6, fy - w * .9); ctx.lineTo(fx + w * 1.1, fy); ctx.lineTo(fx - w * .7, fy + .5); ctx.closePath(); ctx.fill(); }
  }
  const gait = (mode, ph, k) => mode === 'run' ? Math.sin(ph + k) * .85 : mode === 'walk' ? Math.sin(ph + k) * .42 : 0;
  function body(ctx, cx, cy, rx, ry, top, mid, bot, tilt = 0) {
    const g = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
    g.addColorStop(0, top); g.addColorStop(.55, mid); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, tilt, 0, TAU); ctx.fill();
  }
  function fur(ctx, cx, cy, rx, ry, col, n = 30, len = 5) {
    ctx.strokeStyle = col; ctx.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      const f = FUR[i % FUR.length], a = f[0] * TAU, r = Math.sqrt(f[1]) * .9;
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * (.6 + f[2] * .6), y + len * .4); ctx.stroke();
    }
  }
  function eye(ctx, x, y, r, ring) {
    if (ring) { ctx.fillStyle = ring; ctx.beginPath(); ctx.ellipse(x, y, r * 2, r * 1.6, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#120c08'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.2, r, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(x + r * .4, y - r * .35, r * .35, 0, TAU); ctx.fill();
  }

  /* ---------- VICUÑA (Vicugna vicugna) — Chimborazo ---------- */
  function vicuna(ctx, o) {
    const ph = o.ph, m = o.mode, graze = m === 'graze';
    const tan = '#c88a48', tanD = '#a86a32', white = '#f6f1e7';
    const bob = m === 'run' ? Math.abs(Math.sin(ph)) * 6 : m === 'walk' ? Math.abs(Math.sin(ph)) * 1.5 : 0;
    ctx.save(); ctx.translate(0, -bob);
    leg(ctx, -22, -50, 50, gait(m, ph, Math.PI), 4.2, '#e9dcc8', '#2b221b', true);
    leg(ctx, 20, -50, 50, gait(m, ph, Math.PI * .5), 4.2, '#e9dcc8', '#2b221b');
    // cuerpo esbelto: lomo canela, vientre e interior de patas blancos
    body(ctx, 0, -60, 34, 15, '#d79a58', tan, white);
    ctx.fillStyle = white; ctx.beginPath(); ctx.ellipse(2, -50, 26, 6, 0, 0, Math.PI); ctx.fill();
    fur(ctx, 0, -64, 30, 9, 'rgba(120,70,30,.3)', 26, 4);
    ctx.fillStyle = tanD; ctx.beginPath(); ctx.ellipse(-34, -64, 7, 4, -.7, 0, TAU); ctx.fill();   // cola corta
    leg(ctx, -16, -50, 50, gait(m, ph, 0), 4.6, tan, '#2b221b', true);
    leg(ctx, 26, -50, 50, gait(m, ph, Math.PI * 1.5), 4.6, tan, '#2b221b');
    // cuello largo y erguido
    const hx = graze ? 54 : 48, hy = graze ? -14 + Math.sin(ph * 2) * 2 : -100;
    const ng = ctx.createLinearGradient(30, -70, hx, hy);
    ng.addColorStop(0, tan); ng.addColorStop(1, '#d59a5c');
    ctx.strokeStyle = ng; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(26, -64); ctx.quadraticCurveTo(graze ? 46 : 38, graze ? -52 : -84, hx - 3, hy + 6); ctx.stroke();
    // babero de pelo largo blanco en el pecho (rasgo típico)
    ctx.fillStyle = white; ctx.beginPath(); ctx.moveTo(26, -70); ctx.quadraticCurveTo(42, -56, 33, -36); ctx.quadraticCurveTo(30, -30, 27, -38); ctx.quadraticCurveTo(24, -50, 22, -60); ctx.fill();
    ctx.strokeStyle = 'rgba(200,190,170,.7)'; ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(28 + i, -60 + i * 3); ctx.lineTo(31 + i * .8, -40 + i * 1.2); ctx.stroke(); }
    // cabeza pequeña con orejas largas en punta
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(graze ? 1.15 : -.05);
    ctx.fillStyle = '#d4995c'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, .1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#efd9bd'; ctx.beginPath(); ctx.ellipse(9, 2.5, 5.5, 4.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a2a1e'; ctx.beginPath(); ctx.arc(13.5, 1.5, 1.2, 0, TAU); ctx.fill();
    ctx.fillStyle = tanD;
    ctx.beginPath(); ctx.moveTo(-5, -4); ctx.quadraticCurveTo(-9, -14, -6, -19); ctx.lineTo(-1, -6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1, -6); ctx.quadraticCurveTo(-1, -16, 2, -20); ctx.lineTo(3, -6); ctx.fill();
    eye(ctx, 3, -2, 1.7);
    ctx.restore(); ctx.restore();
  }

  /* ---------- VENADO DE COLA BLANCA (Odocoileus virginianus ustus) ---------- */
  function venado(ctx, o) {
    const ph = o.ph, m = o.mode, graze = m === 'graze';
    const fur1 = '#8a7a66', furD = '#5f5244', belly = '#efe8dc';
    const bob = m === 'run' ? Math.abs(Math.sin(ph)) * 10 : m === 'walk' ? Math.abs(Math.sin(ph)) * 1.5 : 0;
    ctx.save(); ctx.translate(0, -bob);
    leg(ctx, -26, -46, 46, gait(m, ph, Math.PI), 4.4, '#4e4338', '#1b1612', true);
    leg(ctx, 22, -46, 46, gait(m, ph, Math.PI * .5), 4.4, '#4e4338', '#1b1612');
    // cola: al huir se levanta y muestra el blanco (la "bandera")
    if (m === 'run') { ctx.fillStyle = '#fdfcf8'; ctx.beginPath(); ctx.ellipse(-40, -74, 7, 14, -.5, 0, TAU); ctx.fill(); ctx.fillStyle = furD; ctx.beginPath(); ctx.ellipse(-37, -78, 3, 9, -.5, 0, TAU); ctx.fill(); }
    else { ctx.fillStyle = furD; ctx.beginPath(); ctx.ellipse(-38, -58, 5, 9, .5, 0, TAU); ctx.fill(); }
    body(ctx, 0, -56, 37, 16, '#9a8a74', fur1, belly);
    fur(ctx, 0, -60, 32, 10, 'rgba(50,40,30,.3)', 30, 5);
    ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(-30, -54, 7, 9, 0, 0, TAU); ctx.fill();   // parche blanco de la grupa
    leg(ctx, -20, -46, 46, gait(m, ph, 0), 4.8, fur1, '#1b1612', true);
    leg(ctx, 28, -46, 46, gait(m, ph, Math.PI * 1.5), 4.8, fur1, '#1b1612');
    const hx = graze ? 56 : 50, hy = graze ? -12 : -90;
    ctx.strokeStyle = fur1; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(28, -62); ctx.quadraticCurveTo(graze ? 46 : 42, graze ? -50 : -74, hx - 4, hy + 6); ctx.stroke();
    ctx.strokeStyle = belly; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(graze ? 44 : 40, graze ? -38 : -80); ctx.lineTo(graze ? 48 : 44, graze ? -30 : -88); ctx.stroke();   // mancha blanca de la garganta
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(graze ? 1.15 : .08);
    ctx.fillStyle = fur1; ctx.beginPath(); ctx.moveTo(-9, -6); ctx.quadraticCurveTo(6, -9, 16, -2); ctx.quadraticCurveTo(18, 4, 12, 6); ctx.quadraticCurveTo(0, 8, -9, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(10, 3.5, 4.5, 2, .2, 0, TAU); ctx.fill();   // banda clara del hocico
    ctx.fillStyle = '#1a1310'; ctx.beginPath(); ctx.ellipse(16.5, 0, 2.6, 2.2, 0, 0, TAU); ctx.fill();   // trufa negra
    ctx.fillStyle = '#7a6a58'; ctx.beginPath(); ctx.ellipse(-8, -9, 9, 4, -.9, 0, TAU); ctx.fill();   // oreja grande
    ctx.fillStyle = '#d8cdb9'; ctx.beginPath(); ctx.ellipse(-8, -9, 5.5, 2, -.9, 0, TAU); ctx.fill();
    eye(ctx, 3, -2.5, 1.9, '#e9e0d0');
    // astas (macho): rama principal hacia adelante con puntas verticales
    ctx.strokeStyle = '#d7c7a5'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -7); ctx.bezierCurveTo(-8, -22, 2, -32, 14, -30);
    ctx.moveTo(-3, -18); ctx.lineTo(1, -27); ctx.moveTo(3, -27); ctx.lineTo(5, -36); ctx.moveTo(9, -30); ctx.lineTo(12, -38); ctx.stroke();
    ctx.restore(); ctx.restore();
  }

  /* ---------- OSO DE ANTEOJOS (Tremarctos ornatus) ---------- */
  function oso(ctx, o) {
    const ph = o.ph, m = o.mode, k = o.k == null ? 0 : o.k;
    const black = '#1c1a1b', cream = '#ecd9a8';
    ctx.save();
    if (m === 'stand') { ctx.translate(-34, 0); ctx.rotate(-1.05 * k); ctx.translate(34, 0); }
    const sw = m === 'run' ? .75 : m === 'walk' ? .38 : 0;
    const pawLeg = (x, kk, col, back) => {
      ctx.save(); ctx.translate(x, -34); ctx.rotate(Math.sin(ph + kk) * sw);
      const g = ctx.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, col); g.addColorStop(1, '#000');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(9, 30); ctx.quadraticCurveTo(12, 36, 4, 36); ctx.lineTo(-9, 36); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d9d2c2'; ctx.lineWidth = 1.2; for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.moveTo(3 + c * 3, 35); ctx.lineTo(6 + c * 3, 38); ctx.stroke(); }
      ctx.restore();
    };
    pawLeg(-30, Math.PI, '#2a2627', true); pawLeg(26, 0, '#2a2627');
    // cuerpo robusto con pelo largo
    body(ctx, 0, -48, 50, 28, '#3a3436', black, '#121011');
    fur(ctx, 0, -50, 46, 24, 'rgba(110,95,85,.35)', 50, 7);
    ctx.fillStyle = black; ctx.beginPath(); ctx.ellipse(-46, -56, 6, 5, 0, 0, TAU); ctx.fill();   // colita
    pawLeg(-20, 0, '#252122'); pawLeg(34, Math.PI, '#252122');
    // cabeza redonda, hocico corto y "anteojos" crema que bajan al pecho
    ctx.fillStyle = cream; ctx.beginPath(); ctx.moveTo(38, -64); ctx.quadraticCurveTo(48, -40, 38, -26); ctx.quadraticCurveTo(30, -36, 30, -52); ctx.fill();
    ctx.save(); ctx.translate(52, -58);
    ctx.fillStyle = black; ctx.beginPath(); ctx.ellipse(0, 0, 19, 17, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-9, -15, 6.5, 0, TAU); ctx.arc(7, -16, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3d3537'; ctx.beginPath(); ctx.arc(-9, -15, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.moveTo(8, -4); ctx.quadraticCurveTo(26, -2, 26, 6); ctx.quadraticCurveTo(20, 13, 8, 10); ctx.closePath(); ctx.fill();   // hocico claro
    ctx.strokeStyle = cream; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(7, -5, 7, 3.6, 6.2); ctx.stroke();                  // anteojo alrededor del ojo
    ctx.beginPath(); ctx.moveTo(14, -6); ctx.quadraticCurveTo(10, 4, 4, 12); ctx.stroke();
    ctx.fillStyle = '#0b0909'; ctx.beginPath(); ctx.ellipse(25, 3, 3.2, 2.6, 0, 0, TAU); ctx.fill();
    eye(ctx, 7, -5, 1.9);
    ctx.restore(); ctx.restore();
  }

  /* ---------- LOBO DE PÁRAMO (zorro culpeo, Lycalopex culpaeus) ----------
     Patas largas y finas, pecho hondo y cintura recogida, hocico largo y fino,
     orejas grandes con dorso oscuro, cabeza y patas canela-rojizas,
     lomo gris canoso, garganta blanca y cola muy tupida con punta negra. */
  function lobo(ctx, o) {
    const ph = o.ph, m = o.mode, graze = m === 'graze';
    const grey = '#8c857a', rufous = '#b9662c', rufD = '#8e4a1f', light = '#f1e9dc';
    const run = m === 'run', bob = run ? Math.abs(Math.sin(ph)) * 7 : m === 'walk' ? Math.abs(Math.sin(ph * 2)) * 1.2 : 0;
    const stretch = run ? Math.sin(ph) * 4 : 0;
    ctx.save(); ctx.translate(0, -bob);
    // patas lejanas (más oscuras)
    leg(ctx, -20 - stretch, -34, 34, gait(m, ph, Math.PI), 2.1, rufD, '#2a1c14', true);
    leg(ctx, 18 + stretch, -34, 34, gait(m, ph, Math.PI * .5), 2.1, rufD, '#2a1c14');
    // cola larga y tupida, baja (como lleva el culpeo), punta negra
    const tl = run ? -14 : 4;
    const tg = ctx.createLinearGradient(-26, -40, -74, -10 + tl);
    tg.addColorStop(0, '#9a9286'); tg.addColorStop(.55, '#7b7368'); tg.addColorStop(.82, '#5a534b'); tg.addColorStop(1, '#141110');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(-24, -44); ctx.bezierCurveTo(-42, -46 + tl * .3, -56, -34 + tl, -64, -14 + tl);
    ctx.bezierCurveTo(-62, -6 + tl, -52, -10 + tl, -46, -18 + tl * .6); ctx.bezierCurveTo(-44, -26, -34, -32, -24, -34); ctx.closePath(); ctx.fill();
    // cuerpo: pecho hondo adelante, cintura recogida atrás
    const bg = ctx.createLinearGradient(0, -54, 0, -26);
    bg.addColorStop(0, '#a39b8f'); bg.addColorStop(.45, grey); bg.addColorStop(.75, '#a36a3c'); bg.addColorStop(1, light);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-28, -46); ctx.bezierCurveTo(-18, -54, 10, -55, 24, -50);      // lomo
    ctx.bezierCurveTo(34, -46, 36, -36, 30, -28);                               // pecho
    ctx.bezierCurveTo(22, -24, 6, -27, -6, -31);                                // vientre
    ctx.bezierCurveTo(-16, -33, -26, -34, -30, -38); ctx.closePath(); ctx.fill();
    // silla canosa y raya dorsal oscura
    ctx.strokeStyle = 'rgba(40,35,32,.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-24, -48); ctx.quadraticCurveTo(0, -55, 22, -50); ctx.stroke();
    fur(ctx, -2, -44, 24, 6, 'rgba(250,245,235,.35)', 26, 3);
    fur(ctx, -2, -42, 24, 7, 'rgba(30,25,20,.3)', 24, 3);
    // garganta y pecho blancos
    ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(26, -46); ctx.quadraticCurveTo(36, -40, 31, -30); ctx.quadraticCurveTo(26, -30, 24, -38); ctx.fill();
    // patas cercanas (canela)
    leg(ctx, -16 - stretch, -34, 34, gait(m, ph, 0), 2.3, rufous, '#2a1c14', true);
    leg(ctx, 24 + stretch, -34, 34, gait(m, ph, Math.PI * 1.5), 2.3, rufous, '#2a1c14');
    // cuello y cabeza
    const hx = graze ? 40 : run ? 44 : 38, hy = graze ? -22 : run ? -50 : -58;
    ctx.fillStyle = rufous; ctx.beginPath(); ctx.moveTo(20, -50); ctx.quadraticCurveTo(hx - 6, hy - 6, hx, hy - 2); ctx.lineTo(hx + 2, hy + 8); ctx.quadraticCurveTo(28, -34, 22, -38); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(graze ? .65 : run ? .12 : 0);
    const hg = ctx.createLinearGradient(-8, -8, 18, 6); hg.addColorStop(0, '#c4743a'); hg.addColorStop(1, '#a95a26');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.moveTo(-7, -7); ctx.quadraticCurveTo(4, -10, 12, -4); ctx.lineTo(23, 0); ctx.quadraticCurveTo(22, 3, 18, 3.5); ctx.quadraticCurveTo(6, 7, -6, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(4, 4); ctx.quadraticCurveTo(14, 3.5, 20, 3.4); ctx.quadraticCurveTo(12, 8, 0, 8); ctx.fill();   // labio y mejilla blancos
    ctx.fillStyle = '#0d0a09'; ctx.beginPath(); ctx.ellipse(22.5, .6, 2.1, 1.8, 0, 0, TAU); ctx.fill();   // trufa
    ctx.strokeStyle = '#3a2416'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(8, 3.5); ctx.lineTo(19, 2.6); ctx.stroke();   // comisura
    // orejas grandes en punta: frente canela, dorso negruzco
    ctx.fillStyle = '#2a1d16'; ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(-9, -22); ctx.lineTo(0, -7); ctx.fill();
    ctx.fillStyle = '#c7814a'; ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-3, -21); ctx.lineTo(4, -7); ctx.fill();
    ctx.fillStyle = '#f0e2cc'; ctx.beginPath(); ctx.moveTo(-1.5, -8); ctx.lineTo(-2.5, -17); ctx.lineTo(2.5, -8); ctx.fill();
    // ojo ámbar
    ctx.fillStyle = '#1b120c'; ctx.beginPath(); ctx.ellipse(6, -3, 2.2, 1.6, -.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d99a2b'; ctx.beginPath(); ctx.arc(6.3, -3, 1.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#000'; ctx.fillRect(6, -3.9, .7, 1.8);
    ctx.restore(); ctx.restore();
  }

  /* ---------- PERRO FERAL (amenaza real para los cóndores en el páramo) ---------- */
  function perro(ctx, o) {
    const ph = o.ph, m = o.mode, run = m === 'run';
    const coat = o.coat || '#6b4a2e', dark = '#2c1f16', light = '#c9a77c';
    const bob = run ? Math.abs(Math.sin(ph)) * 6 : 0;
    ctx.save(); ctx.translate(0, -bob);
    leg(ctx, -18, -30, 30, gait(m, ph, Math.PI), 2.6, dark, '#1a1410', true);
    leg(ctx, 16, -30, 30, gait(m, ph, Math.PI * .5), 2.6, dark, '#1a1410');
    ctx.strokeStyle = coat; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, -40); ctx.quadraticCurveTo(-38, run ? -50 : -52, -40, run ? -44 : -58); ctx.stroke();   // cola
    body(ctx, 0, -38, 28, 12, coat, coat, light);
    fur(ctx, 0, -40, 24, 7, 'rgba(0,0,0,.25)', 20, 4);
    leg(ctx, -12, -30, 30, gait(m, ph, 0), 2.9, coat, '#1a1410', true);
    leg(ctx, 22, -30, 30, gait(m, ph, Math.PI * 1.5), 2.9, coat, '#1a1410');
    ctx.save(); ctx.translate(30, m === 'graze' ? -26 : -46); ctx.rotate(m === 'graze' ? .6 : 0);
    ctx.fillStyle = coat; ctx.beginPath(); ctx.ellipse(0, 0, 10, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(17, 0); ctx.quadraticCurveTo(16, 6, 6, 6); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(17, 0, 2, 0, TAU); ctx.fill();
    if (run) { ctx.fillStyle = '#e8eae6'; ctx.fillRect(9, 3, 6, 2); ctx.fillStyle = '#c23a4a'; ctx.beginPath(); ctx.ellipse(12, 7, 3, 2, .3, 0, TAU); ctx.fill(); }   // dientes y lengua
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-12, 2, -9, 10); ctx.lineTo(-3, 0); ctx.fill();   // oreja caída
    eye(ctx, 4, -3, 1.4);
    ctx.restore(); ctx.restore();
  }

  /* ---------- CURIQUINGUE (caracara carunculado, Phalcoboenus carunculatus) ---------- */
  function curiquingue(ctx, o) {
    const ph = o.ph, m = o.mode;
    if (m === 'fly') {
      const f = Math.sin(ph * 2.2);
      const wing = (sd) => { ctx.fillStyle = '#121214'; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-12, -22 * f * sd - 6, -34, -30 * f * sd); ctx.lineTo(-22, -24 * f * sd); ctx.lineTo(-8, 4); ctx.fill();
        ctx.fillStyle = 'rgba(240,240,235,.8)'; ctx.beginPath(); ctx.ellipse(-26, -26 * f * sd, 5, 2, 0, 0, TAU); ctx.fill(); };   // parche alar blanco
      wing(1);
      ctx.fillStyle = '#121214'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f2efe8'; ctx.beginPath(); ctx.ellipse(2, 3, 11, 3.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#121214'; ctx.fillRect(-26, -2, 10, 4);
      ctx.fillStyle = '#e3552a'; ctx.beginPath(); ctx.arc(17, -2, 4.5, 0, TAU); ctx.fill();
      wing(.8);
      return;
    }
    const peck = m === 'graze' ? Math.max(0, Math.sin(ph * 2)) : 0;
    const st = m === 'walk' ? Math.sin(ph) * 6 : 0;
    ctx.strokeStyle = '#e9a92a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';   // patas amarillo-naranja
    ctx.beginPath(); ctx.moveTo(-3, -20); ctx.lineTo(-5 + st, 0); ctx.lineTo(1 + st, 0); ctx.moveTo(3, -20); ctx.lineTo(4 - st, 0); ctx.lineTo(10 - st, 0); ctx.stroke();
    ctx.save(); ctx.translate(0, -30); ctx.rotate(peck * .75);
    // pecho blanco con rayas negras
    ctx.fillStyle = '#f2eee6'; ctx.beginPath(); ctx.ellipse(3, 3, 12, 14, -.1, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1a1a1c'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-2 + i * 2.6, -6 + (i % 2) * 2); ctx.quadraticCurveTo(i * 2.6, 4, -1 + i * 2.4, 14); ctx.stroke(); }
    // dorso y ala negros con borde claro
    const g = ctx.createLinearGradient(0, -14, 0, 12); g.addColorStop(0, '#26262a'); g.addColorStop(1, '#0d0d0f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-7, -1, 14, 10, -.35, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-15, 2); ctx.lineTo(-32, 12); ctx.lineTo(-29, 15); ctx.lineTo(-12, 9); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-31, 12, 4, 2);   // punta de la cola blanca
    ctx.strokeStyle = 'rgba(200,200,200,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-14 + i * 4, -5 + i * 2); ctx.lineTo(-4 + i * 4, -2 + i * 2); ctx.stroke(); }
    // cabeza negra con cresta, cara desnuda rojo-anaranjada y carúnculas
    ctx.fillStyle = '#141416'; ctx.beginPath(); ctx.arc(9, -15, 7.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, -21); ctx.lineTo(-3, -24); ctx.lineTo(3, -18); ctx.fill();   // cresta
    ctx.fillStyle = '#e0502a'; ctx.beginPath(); ctx.ellipse(13, -13, 5, 4.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f2a03a'; [[11, -8], [14, -8.5], [16, -10]].forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], 1.6, 0, TAU); ctx.fill(); });
    ctx.fillStyle = '#c9d3d8'; ctx.beginPath(); ctx.moveTo(16, -15.5); ctx.quadraticCurveTo(23, -14.5, 21, -9.5); ctx.lineTo(17, -11.5); ctx.fill();   // pico gris azulado
    eye(ctx, 11, -15, 1.3);
    ctx.restore();
  }

  /* ---------- ESTRELLA DE CHIMBORAZO (Oreotrochilus chimborazo) en chuquiragua ---------- */
  function colibri(ctx, o) {
    // chuquiragua: arbusto de hojas pequeñas y flores naranjas en las puntas
    ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const tx = i * 9, ty = -38 + Math.abs(i) * 5;
      ctx.strokeStyle = '#6a6a3a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(i * 3, 0); ctx.quadraticCurveTo(i * 7, -18, tx, ty); ctx.stroke();
      ctx.strokeStyle = '#7d8a4a'; ctx.lineWidth = 1.2;
      for (let j = 0; j < 6; j++) { const yy = -6 - j * 5 + Math.abs(i) * j * .8, xx = i * 3 + (tx - i * 3) * (j / 6); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 3, yy - 3); ctx.moveTo(xx, yy); ctx.lineTo(xx + 3, yy - 3); ctx.stroke(); }
      const fg = ctx.createLinearGradient(tx, ty - 10, tx, ty + 4); fg.addColorStop(0, '#ffb43a'); fg.addColorStop(1, '#e0621a');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(tx, ty - 3, 4.5, 7, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(tx + k * 2, ty - 9); ctx.lineTo(tx + k * 3, ty - 13); ctx.stroke(); }
    }
    if (o.mode === 'run') return;   // ya se fue volando
    const t = o.t;
    const bx = 22 + Math.sin(t * 1.7) * 10, by = -54 + Math.sin(t * 2.3) * 6;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-.25);
    ctx.fillStyle = 'rgba(210,225,255,.5)'; ctx.beginPath(); ctx.ellipse(-2, -6, 4, 11, -.4 + Math.sin(t * 70) * .5, 0, TAU); ctx.fill();   // alas en movimiento
    ctx.fillStyle = '#2f3a2a'; ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(-15, 4); ctx.lineTo(-13, 0); ctx.lineTo(-15, -2); ctx.closePath(); ctx.fill();   // cola bifurcada
    ctx.fillStyle = '#5b6b3a'; ctx.beginPath(); ctx.ellipse(-1, 0, 7.5, 3.8, 0, 0, TAU); ctx.fill();   // dorso verde oliva
    ctx.fillStyle = '#f5f3ec'; ctx.beginPath(); ctx.ellipse(0, 2.2, 5, 2.2, 0, 0, TAU); ctx.fill();    // pecho blanco
    ctx.fillStyle = '#5a2b8c'; ctx.beginPath(); ctx.arc(6, -2.5, 3.8, 0, TAU); ctx.fill();               // capucha violeta
    ctx.fillStyle = '#2fd0b0'; ctx.beginPath(); ctx.ellipse(7, 0.8, 2.4, 1.4, .3, 0, TAU); ctx.fill();   // gorguera turquesa
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(9.5, -2.5); ctx.lineTo(18, -4.5); ctx.stroke();
    ctx.restore();
  }

  const DRAW = { vicuna, venado, oso, lobo, curiquingue, colibri, perro };
  const SIZE = { vicuna: 1.15, venado: 1.15, oso: 1.1, lobo: 1.15, curiquingue: 1.1, colibri: 1.3, perro: 1.15 };
  // textura: pelaje largo (oso), pelaje corto, lana fina (vicuña), plumas
  const FURAMP = { perro: .12, vicuna: .07, venado: .08, oso: .22, lobo: .13, curiquingue: .07, colibri: .05 };

  /* ===== Iluminación volumétrica =====
     A partir de la silueta se calcula un "relieve" (silueta difuminada a varias escalas),
     se obtienen las normales y se ilumina desde arriba a la izquierda, con oclusión
     ambiental en los bordes, luz de contorno del cielo y textura de pelo orientada. */
  function boxBlur(src, w, h, r) {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h), d = 2 * r + 1;
    for (let y = 0; y < h; y++) {
      let acc = 0; const o = y * w;
      for (let x = -r; x <= r; x++) acc += src[o + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) { tmp[o + x] = acc / d; acc += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += tmp[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) { out[y * w + x] = acc / d; acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; }
    }
    return out;
  }
  const blur2 = (a, w, h, r) => boxBlur(boxBlur(a, w, h, r), w, h, r);
  function lightUp(c, kind, scale) {
    const w = c.width, h = c.height, ctx = c.getContext('2d');
    const img = ctx.getImageData(0, 0, w, h), d = img.data;
    const A = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) A[i] = d[i * 4 + 3] / 255;
    const r1 = Math.max(1, Math.round(2 * scale)), r2 = Math.max(2, Math.round(6 * scale)), r3 = Math.max(3, Math.round(14 * scale));
    const b1 = blur2(A, w, h, r1), b2 = blur2(A, w, h, r2), b3 = blur2(A, w, h, r3);
    const H = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) H[i] = Math.sqrt(b1[i] * .35 + b2[i] * .4 + b3[i] * .25) * A[i];
    const L = [-.5, -.75, .45], ln = Math.hypot(...L); L[0] /= ln; L[1] /= ln; L[2] /= ln;
    const k = 7 * scale, fa = FURAMP[kind] || .1, seed = kind.length * 13;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (A[i] < .02) continue;
      let nx = -(H[i + 1] - H[i - 1]) * k, ny = -(H[i + w] - H[i - w]) * k, nz = 1;
      const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      const ao = .62 + .38 * Math.min(1, b2[i] * 1.25);
      const rim = Math.max(0, -ny) * (1 - b1[i]) * .55;                       // luz de cielo en el borde superior
      const fur = (vnoise2(x * .9 / scale, y * .18 / scale, seed) - .5) * 2 * fa + (vnoise2(x * .3 / scale, y * .3 / scale, seed + 7) - .5) * fa * .6;
      const sh = (.42 + diff * .78) * ao * (1 + fur);
      const j = i * 4;
      d[j] = Math.min(255, d[j] * sh + rim * 120); d[j + 1] = Math.min(255, d[j + 1] * sh + rim * 135); d[j + 2] = Math.min(255, d[j + 2] * sh + rim * 160);
      // especular suave (ojos, trufa y plumas brillan)
      const spec = Math.pow(Math.max(0, nz * .9 + ny * -.3 + nx * -.2), 18) * .25;
      d[j] += spec * 255; d[j + 1] += spec * 255; d[j + 2] += spec * 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  /* ===== Fotogramas pre-renderizados ===== */
  const BOX = { x0: -140, y0: -180, w: 290, h: 215 };
  const SS = 1.6;
  const cache = new Map();
  const FRAMES = { walk: 8, run: 6, graze: 4, stand: 4, fly: 6 };
  function frameKey(kind, o) {
    let m = o.mode;
    if (kind === 'oso' && m === 'stand') { const k = Math.round(clamp(o.k || 0, 0, 1) * 3); return { key: kind + 'stand' + k, mode: 'stand', ph: 0, k: k / 3 }; }
    if (kind === 'colibri') return { key: 'colibri' + (m === 'run' ? 'gone' : 'bush'), mode: m === 'run' ? 'run' : 'bushonly', ph: 0 };
    const n = FRAMES[m] || 1, per = m === 'graze' ? Math.PI : TAU;
    const f = Math.floor((((o.ph % per) + per) % per) / per * n) % n;
    return { key: kind + m + f, mode: m, ph: (f + .5) / n * per };
  }
  function render(kind, mode, ph, k, scale = SS) {
    const c = makeCanvas(BOX.w * scale, BOX.h * scale), x = c.getContext('2d');
    x.scale(scale, scale); x.translate(-BOX.x0, -BOX.y0); x.scale(SIZE[kind], SIZE[kind]);
    DRAW[kind](x, { ph, mode: mode === 'bushonly' ? 'run' : mode, t: 0, k });
    lightUp(c, kind, scale);
    return c;
  }
  function sprite(kind, o) {
    const f = frameKey(kind, o);
    let c = cache.get(f.key);
    if (!c) { c = render(kind, f.mode, f.ph, f.k); cache.set(f.key, c); }
    return c;
  }
  function prepare(kinds) {   // se llama al cargar un nivel: evita tirones durante el juego
    for (const kind of kinds) {
      const modes = kind === 'colibri' ? ['graze', 'run'] : kind === 'oso' ? ['walk', 'run', 'graze', 'stand'] : kind === 'curiquingue' ? ['walk', 'run', 'graze', 'fly'] : ['walk', 'run', 'graze'];
      for (const m of modes) {
        if (kind === 'oso' && m === 'stand') { for (let k = 0; k <= 3; k++) sprite(kind, { mode: 'stand', k: k / 3 }); continue; }
        const n = FRAMES[m] || 1, per = m === 'graze' ? Math.PI : TAU;
        for (let i = 0; i < n; i++) sprite(kind, { mode: m, ph: (i + .5) / n * per });
      }
    }
  }
  function draw(ctx, kind, o) {
    ctx.save(); ctx.scale(SIZE[kind], SIZE[kind]);
    if (o.mode !== 'fly') { const g = ctx.createRadialGradient(4, 1, 2, 4, 1, 44); g.addColorStop(0, 'rgba(0,0,0,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(4, 1, kind === 'colibri' ? 26 : kind === 'curiquingue' ? 16 : 44, 6, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    const c = sprite(kind, o);
    ctx.drawImage(c, BOX.x0, BOX.y0, BOX.w, BOX.h);
    if (kind === 'colibri' && o.mode !== 'run') { ctx.save(); ctx.scale(SIZE[kind], SIZE[kind]); hummer(ctx, o.t || 0); ctx.restore(); }
  }
  function hummer(ctx, t) {
    const bx = 22 + Math.sin(t * 1.7) * 10, by = -54 + Math.sin(t * 2.3) * 6;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-.25);
    ctx.fillStyle = 'rgba(210,225,255,.5)'; ctx.beginPath(); ctx.ellipse(-2, -6, 4, 11, -.4 + Math.sin(t * 70) * .5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2f3a2a'; ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(-15, 4); ctx.lineTo(-13, 0); ctx.lineTo(-15, -2); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, '#6f8248'); g.addColorStop(1, '#3d4a28');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-1, 0, 7.5, 3.8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f5f3ec'; ctx.beginPath(); ctx.ellipse(0, 2.2, 5, 2.2, 0, 0, TAU); ctx.fill();
    const hg = ctx.createRadialGradient(5, -4, .5, 6, -2.5, 4); hg.addColorStop(0, '#9a6ad0'); hg.addColorStop(1, '#4a2478');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(6, -2.5, 3.8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2fd0b0'; ctx.beginPath(); ctx.ellipse(7, .8, 2.4, 1.4, .3, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(9.5, -2.5); ctx.lineTo(18, -4.5); ctx.stroke();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(7.5, -3.3, .8, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ===== Tarjeta del álbum: foto en su hábitat ===== */
  const HABITAT = { vicuna: 2, venado: 0, oso: 4, lobo: 3, curiquingue: 1, colibri: 2 };
  const cardCache = {};
  function card(kind, w, h, locked) {
    const key = kind + w + 'x' + h + (locked ? 'L' : '');
    if (cardCache[key]) return cardCache[key];
    const S2 = 2, c = makeCanvas(w * S2, h * S2), x = c.getContext('2d');
    const lv = (typeof LEVELS !== 'undefined' && LEVELS[HABITAT[kind]]) || null;
    x.scale(S2, S2);
    const sky = lv ? lv.pal.sky : ['#6fa3d6', '#bcd8ee', '#efe6cf'];
    const g = x.createLinearGradient(0, 0, 0, h * .7); sky.forEach((cc, i) => g.addColorStop(i / (sky.length - 1), cc));
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    if (lv && typeof Scenery !== 'undefined') {
      const sc = w / 700;
      const far = Scenery.renderRange({ w: 700, h: 300, res: .5, top: X => 120 + (fbm1(X / 220, lv.seed + 1, 5) - .5) * 150, seed: lv.seed, rock: lv.pal.far[0], rock2: lv.pal.far[1], low: lv.pal.far[2], snowLine: lv.snowLine ? 140 : null, haze: lv.pal.haze, hazeAmt: .38, mist: .4, lowStart: 200 });
      x.drawImage(far, 0, h * .12, w, 300 * sc);
      const near = Scenery.renderRange({ w: 700, h: 200, res: .5, top: X => 60 + (fbm1(X / 300, lv.seed + 4, 5) - .5) * 50, seed: lv.seed + 4, rock: lv.pal.ground[0], rock2: lv.pal.ground[1], low: lv.pal.ground[2], haze: lv.pal.haze, hazeAmt: .08, mist: .1, lowStart: 40, relief: .4 });
      x.drawImage(near, 0, h * .5, w, 200 * sc * 1.4);
    }
    // el animal, grande y bien iluminado
    const big = kind === 'colibri' ? 1.9 : kind === 'curiquingue' ? 2.0 : kind === 'lobo' ? 1.35 : kind === 'oso' ? 1.05 : 1.08;
    const sp = render(kind, kind === 'oso' || kind === 'vicuna' ? 'graze' : kind === 'colibri' ? 'bushonly' : 'walk', 1.2, 0, SS * big * 1.3);
    x.save(); x.translate(w * .47, h * .9); x.scale(big, big);
    const gs = x.createRadialGradient(0, 0, 2, 0, 0, 50); gs.addColorStop(0, 'rgba(0,0,0,.35)'); gs.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gs; x.beginPath(); x.ellipse(4, 1, 48, 7, 0, 0, TAU); x.fill();
    x.drawImage(sp, BOX.x0, BOX.y0, BOX.w, BOX.h);
    if (kind === 'colibri') { x.scale(SIZE.colibri, SIZE.colibri); hummer(x, 1); }
    x.restore();
    // aspecto fotográfico: viñeta, grano y luz cálida
    const vg = x.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, w * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
    x.fillStyle = vg; x.fillRect(0, 0, w, h);
    const lg = x.createLinearGradient(0, 0, w, h); lg.addColorStop(0, 'rgba(255,220,160,.16)'); lg.addColorStop(.5, 'rgba(255,220,160,0)'); x.fillStyle = lg; x.fillRect(0, 0, w, h);
    x.setTransform(1, 0, 0, 1, 0, 0);
    const im = x.getImageData(0, 0, c.width, c.height), dd = im.data, r = mulberry32(5);
    for (let i = 0; i < dd.length; i += 4) { const n = (r() - .5) * 14; dd[i] += n; dd[i + 1] += n; dd[i + 2] += n; }
    if (locked) {   // silueta oscura: aún no descubierto
      for (let i = 0; i < dd.length; i += 4) { const l = (dd[i] + dd[i + 1] + dd[i + 2]) / 3 * .28; dd[i] = l * .8; dd[i + 1] = l * .9; dd[i + 2] = l * 1.15; }
    }
    x.putImageData(im, 0, 0);
    if (locked) { x.fillStyle = 'rgba(255,255,255,.9)'; x.font = `bold ${56 * S2}px Georgia, serif`; x.textAlign = 'center'; x.fillText('?', w, h * 1.18); }
    return cardCache[key] = c.toDataURL('image/jpeg', .9);
  }
  return { draw, card, prepare, kinds: Object.keys(DRAW) };
})();
