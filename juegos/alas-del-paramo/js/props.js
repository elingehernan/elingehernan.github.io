'use strict';
/* =========================================================
   OBJETOS DEL MUNDO: carroñas (sana / envenenada), huesos,
   torres de alta tensión, cazador, apacheta (refugio), plumas,
   nubes, rayos, calavera de aviso, risco con nido.
   ========================================================= */
const Props = (() => {
  const SS = 2; // supermuestreo de sprites

  /* ---------- CARROÑAS ---------- */
  // Animales muertos de forma realista pero sin sangre (apto para niños).
  function drawCarcass(ctx, kind, poison) {
    // Paletas naturales; la envenenada se ve enferma: verdosa y morada
    const P = {
      venado: { fur: '#8b6a49', dark: '#5e4630', belly: '#d8c6a6', hoof: '#2a2420' },
      llama: { fur: '#c9b28f', dark: '#8e7556', belly: '#efe3cc', hoof: '#3a3028' },
      vaca: { fur: '#6b4a34', dark: '#3f2a1d', belly: '#e9e1d4', hoof: '#221a16' }
    }[kind];
    const sick = c => poison ? mixHex(c, '#6f8f3b', .5) : c;
    const fur = sick(P.fur), dark = sick(P.dark), belly = sick(P.belly);
    ctx.save();
    // sombra
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 2, 66, 9, 0, 0, TAU); ctx.fill();
    if (poison) {  // charco tóxico
      const g = ctx.createRadialGradient(0, 2, 5, 0, 2, 80);
      g.addColorStop(0, 'rgba(140,255,60,.85)'); g.addColorStop(.55, 'rgba(120,60,170,.55)'); g.addColorStop(1, 'rgba(120,60,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 2, 82, 13, 0, 0, TAU); ctx.fill();
    }
    const big = kind === 'vaca' ? 1.18 : 1;
    ctx.scale(big, big);
    // patas (echado de lado, patas estiradas)
    const leg = (x, y, ang, len) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * .55, 2); ctx.lineTo(len, 0); ctx.stroke();
      ctx.fillStyle = P.hoof; ctx.beginPath(); ctx.ellipse(len + 3, 0, 5, 3.5, 0, 0, TAU); ctx.fill();
      ctx.restore();
    };
    leg(-30, -10, -.25, 34); leg(-22, -6, .05, 38);
    leg(24, -10, -.35, 30); leg(30, -6, .1, 34);
    // cuerpo
    const g = ctx.createLinearGradient(0, -48, 0, 0);
    g.addColorStop(0, fur); g.addColorStop(.7, fur); g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    if (kind === 'llama') {  // lana con borde irregular
      for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; const r = 1 + (i % 2) * .06; ctx.lineTo(Math.cos(a) * 48 * r, -16 + Math.sin(a) * 26 * r); }
      ctx.lineTo(48, -6); ctx.lineTo(-48, -6);
    } else ctx.ellipse(0, -18, 50, 22, 0, 0, TAU);
    ctx.fill();
    // vientre claro
    ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(2, -6, 38, 9, 0, 0, Math.PI); ctx.fill();
    ctx.beginPath(); ctx.ellipse(2, -8, 40, 8, 0, Math.PI, TAU); ctx.fill();
    // manchas de vaca
    if (kind === 'vaca') { ctx.fillStyle = sick('#efe9df'); [[-18, -28, 12, 8], [14, -22, 10, 7], [30, -32, 7, 5]].forEach(m => { ctx.beginPath(); ctx.ellipse(m[0], m[1], m[2], m[3], .3, 0, TAU); ctx.fill(); }); }
    // cuello y cabeza apoyada en el suelo (a la derecha)
    ctx.fillStyle = fur;
    const nl = kind === 'llama' ? 30 : 16;
    ctx.beginPath(); ctx.moveTo(38, -30); ctx.quadraticCurveTo(50 + nl * .6, -30, 52 + nl, -14); ctx.lineTo(48 + nl, -4); ctx.quadraticCurveTo(44, -10, 36, -10); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(56 + nl, -10); ctx.rotate(.15);
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(13, 2, 6, 5.5, 0, 0, TAU); ctx.fill();   // hocico
    ctx.strokeStyle = '#1b1512'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-1, -2, 3.2, .2, Math.PI - .2); ctx.stroke(); // ojo cerrado
    // oreja / cuernos
    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(-10, -8, 7, 3.5, -.7, 0, TAU); ctx.fill();
    if (kind === 'vaca') { ctx.strokeStyle = '#d9d0bc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(-4, -16, 2, -16); ctx.stroke(); }
    if (kind === 'venado') { ctx.strokeStyle = '#6d5a43'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-6, -7); ctx.lineTo(-12, -20); ctx.moveTo(-9, -14); ctx.lineTo(-3, -20); ctx.stroke(); }
    ctx.restore();
    // cola
    ctx.fillStyle = kind === 'venado' ? '#f2eee6' : dark;
    ctx.beginPath(); ctx.ellipse(-50, -20, 7, 4, .5, 0, TAU); ctx.fill();
    // textura de pelaje
    ctx.strokeStyle = poison ? 'rgba(40,60,20,.35)' : 'rgba(50,30,15,.25)'; ctx.lineWidth = 1;
    for (let i = 0; i < 26; i++) { const x = -44 + (i * 37) % 88, y = -34 + (i * 13) % 22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 3); ctx.stroke(); }
    ctx.restore();
    if (poison) {
      // bolsa de veneno abandonada junto al animal
      ctx.save(); ctx.translate(-70, -2);
      ctx.fillStyle = '#2f6fd6'; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-10, -26); ctx.lineTo(-4, -30); ctx.lineTo(4, -30); ctx.lineTo(10, -26); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd400'; ctx.fillRect(-9, -21, 18, 14);
      drawSkull(ctx, 0, -14, 5.5, '#111');
      ctx.restore();
    }
  }
  function drawBones(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(0, 1, 46, 6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(30, -6); ctx.stroke();
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-24 + i * 9, -6); ctx.quadraticCurveTo(-20 + i * 9, -26, -12 + i * 9, -20); ctx.stroke(); }
    ctx.fillStyle = '#ece5d2'; ctx.beginPath(); ctx.ellipse(42, -7, 10, 6.5, .2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5b544a'; ctx.beginPath(); ctx.arc(44, -8, 1.8, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawSkull(ctx, x, y, s, col = '#fff') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 10, s / 10);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(0, -2, 9, Math.PI * .85, Math.PI * 2.15); ctx.lineTo(5, 7); ctx.lineTo(-5, 7); ctx.closePath(); ctx.fill();
    ctx.fillRect(-4.5, 6, 9, 4);
    ctx.fillStyle = col === '#fff' ? '#b3122a' : '#ffd400';
    ctx.beginPath(); ctx.arc(-3.6, -1, 2.6, 0, TAU); ctx.arc(3.6, -1, 2.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 2.5); ctx.lineTo(-1.4, 5); ctx.lineTo(1.4, 5); ctx.fill();
    ctx.restore();
  }
  const carcassCache = {};
  function carcassSprite(kind, poison) {
    const key = kind + poison;
    if (carcassCache[key]) return carcassCache[key];
    const w = 230, h = 100, c = makeCanvas(w * SS, h * SS), ctx = c.getContext('2d');
    ctx.scale(SS, SS); ctx.translate(115, 86);
    drawCarcass(ctx, kind, poison);
    return carcassCache[key] = { c, w, h, ax: 115, ay: 86 };
  }
  let bonesSpr = null;
  function bonesSprite() {
    if (bonesSpr) return bonesSpr;
    const c = makeCanvas(140 * SS, 50 * SS), ctx = c.getContext('2d'); ctx.scale(SS, SS); ctx.translate(60, 40); drawBones(ctx);
    return bonesSpr = { c, w: 140, h: 50, ax: 60, ay: 40 };
  }

  /* ---------- TORRE DE ALTA TENSIÓN (celosía de acero) ---------- */
  function pylonSprite(hgt) {
    const w = 190, h = hgt + 20, c = makeCanvas(w * SS, h * SS), ctx = c.getContext('2d');
    ctx.scale(SS, SS);
    const cx = w / 2, base = h - 4;
    const half = y => lerp(44, 9, (base - y) / hgt);  // ancho según altura
    ctx.strokeStyle = '#6f767e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    // patas principales
    ctx.beginPath(); ctx.moveTo(cx - 44, base); ctx.lineTo(cx - 9, base - hgt); ctx.moveTo(cx + 44, base); ctx.lineTo(cx + 9, base - hgt); ctx.stroke();
    // celosía en X
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#8b939b';
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const y0 = base - hgt * i / steps, y1 = base - hgt * (i + 1) / steps;
      ctx.beginPath();
      ctx.moveTo(cx - half(y0), y0); ctx.lineTo(cx + half(y1), y1);
      ctx.moveTo(cx + half(y0), y0); ctx.lineTo(cx - half(y1), y1);
      ctx.moveTo(cx - half(y1), y1); ctx.lineTo(cx + half(y1), y1);
      ctx.stroke();
    }
    // brazos (crucetas) con aisladores
    const arms = [.62, .80].map(k => base - hgt * k);
    arms.forEach((y, i) => {
      const aw = i === 0 ? 86 : 74;
      ctx.strokeStyle = '#6f767e'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx - aw, y); ctx.lineTo(cx + aw, y); ctx.moveTo(cx - aw, y); ctx.lineTo(cx - half(y + 14), y + 14); ctx.moveTo(cx + aw, y); ctx.lineTo(cx + half(y + 14), y + 14); ctx.stroke();
      [-aw + 6, aw - 6].forEach(dx => {
        for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? '#9fb6c6' : '#c7d8e2'; ctx.beginPath(); ctx.ellipse(cx + dx, y + 4 + k * 4, 4.5, 2, 0, 0, TAU); ctx.fill(); }
      });
    });
    // punta (cable de guarda)
    ctx.strokeStyle = '#6f767e'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx - 9, base - hgt); ctx.lineTo(cx, base - hgt - 14); ctx.lineTo(cx + 9, base - hgt); ctx.stroke();
    // placa de peligro
    ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.moveTo(cx, base - 70); ctx.lineTo(cx + 12, base - 50); ctx.lineTo(cx - 12, base - 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#111'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚡', cx, base - 53);
    // bases de concreto
    ctx.fillStyle = '#9a958b'; ctx.fillRect(cx - 52, base - 6, 16, 8); ctx.fillRect(cx + 36, base - 6, 16, 8);
    return { c, w, h, ax: cx, ay: base, arms: [{ y: hgt * .62, dx: 80 }, { y: hgt * .80, dx: 68 }], top: hgt + 14 };
  }

  /* ---------- APACHETA (montículo de piedras andino) = REFUGIO ---------- */
  function apachetaSprite(active) {
    const w = 130, h = 170, c = makeCanvas(w * SS, h * SS), ctx = c.getContext('2d');
    ctx.scale(SS, SS); ctx.translate(65, 165);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 7, 0, 0, TAU); ctx.fill();
    const rnd = mulberry32(7);
    const rows = [[5, 44, 14], [4, 34, 12], [3, 24, 11], [2, 15, 10], [1, 8, 9]];
    let y = -6;
    rows.forEach(r => {
      for (let i = 0; i < r[0]; i++) {
        const x = -r[1] + (i + .5) * (2 * r[1] / r[0]);
        const g = ctx.createLinearGradient(x, y - r[2], x, y + r[2]);
        const base = ['#8a8378', '#9b9286', '#7a736a'][Math.floor(rnd() * 3)];
        g.addColorStop(0, mixHex(base, '#ffffff', .25)); g.addColorStop(1, mixHex(base, '#000000', .3));
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r[2] * 1.15, r[2] * .8, rnd() - .5, 0, TAU); ctx.fill();
      }
      y -= rows.indexOf(r) < 4 ? 15 : 10;
    });
    // palo y bandera
    ctx.strokeStyle = '#6b4b2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -160); ctx.stroke();
    return { c, w, h, ax: 65, ay: 165, active };
  }
  function drawFlag(ctx, x, y, t, active) {
    // bandera ondeando (Ecuador si el refugio está activado)
    const cols = active ? ['#ffd100', '#0033a0', '#ce1126'] : ['#d9d6cf', '#c4c1ba', '#b0ada6'];
    const hs = [16, 8, 8];
    let yy = y;
    for (let b = 0; b < 3; b++) {
      ctx.fillStyle = cols[b];
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) { const xx = x + i * 6.2, w = Math.sin(t * 6 - i * .6) * i * .45; ctx.lineTo(xx, yy + w); }
      for (let i = 10; i >= 0; i--) { const xx = x + i * 6.2, w = Math.sin(t * 6 - i * .6) * i * .45; ctx.lineTo(xx, yy + hs[b] + w); }
      ctx.closePath(); ctx.fill();
      yy += hs[b];
    }
  }

  /* ---------- PLUMA DORADA ---------- */
  let featherSpr = null;
  function featherSprite() {
    if (featherSpr) return featherSpr;
    const c = makeCanvas(60 * SS, 60 * SS), ctx = c.getContext('2d'); ctx.scale(SS, SS); ctx.translate(30, 30); ctx.rotate(-.6);
    const g = ctx.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#b8860b'); g.addColorStop(.5, '#ffe58a'); g.addColorStop(1, '#e0a91e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-4, -12, 22, -1); ctx.quadraticCurveTo(-2, 10, -22, 0); ctx.fill();
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-26, 1); ctx.lineTo(20, -1); ctx.stroke();
    ctx.strokeStyle = 'rgba(138,90,0,.5)'; ctx.lineWidth = .7;
    for (let i = -16; i < 18; i += 4) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 4, -6); ctx.moveTo(i, 0); ctx.lineTo(i + 4, 6); ctx.stroke(); }
    return featherSpr = { c, w: 60, h: 60 };
  }

  /* ---------- NUBES volumétricas (pre-renderizadas: no parpadean) ---------- */
  function cloudSprite(w, h, seed, kind = 'white', light = '#ffffff') {
    const c = makeCanvas(w, h), ctx = c.getContext('2d');
    const rnd = mulberry32(seed);
    const blobs = [];
    const n = Math.floor(18 + w / 18);
    for (let i = 0; i < n; i++) {
      const x = w * (.12 + rnd() * .76);
      const edge = 1 - Math.abs(x / w - .5) * 2;
      const r = h * (.16 + rnd() * .22) * (.55 + edge * .6);
      const y = h * .72 - r * (.3 + rnd() * .6) * edge - rnd() * h * .08;
      blobs.push([x, y, r]);
    }
    const dark = kind === 'storm';
    blobs.forEach(b => {
      const g = ctx.createRadialGradient(b[0] - b[2] * .3, b[1] - b[2] * .4, b[2] * .1, b[0], b[1], b[2]);
      if (dark) { g.addColorStop(0, '#6e7682'); g.addColorStop(.6, '#4a515c'); g.addColorStop(1, 'rgba(48,54,64,0)'); }
      else { g.addColorStop(0, light); g.addColorStop(.55, mixHex(light, '#e3e8ee', .5)); g.addColorStop(1, 'rgba(225,232,240,0)'); }
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, TAU); ctx.fill();
    });
    // base sombreada
    ctx.globalCompositeOperation = 'source-atop';
    const gb = ctx.createLinearGradient(0, h * .35, 0, h);
    gb.addColorStop(0, 'rgba(0,0,0,0)');
    gb.addColorStop(1, dark ? 'rgba(15,18,25,.75)' : 'rgba(90,105,130,.45)');
    ctx.fillStyle = gb; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    return c;
  }

  /* ---------- RAYO ramificado ---------- */
  function makeBolt(x0, y0, x1, y1, rnd) {
    const main = [[x0, y0]];
    const segs = 14;
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      main.push([lerp(x0, x1, t) + (i < segs ? (rnd() - .5) * 60 : 0), lerp(y0, y1, t)]);
    }
    const branches = [];
    for (let b = 0; b < 3; b++) {
      const k = 2 + Math.floor(rnd() * 8), p = main[k], br = [p.slice()];
      let x = p[0], y = p[1]; const dir = rnd() < .5 ? -1 : 1;
      for (let i = 0; i < 5; i++) { x += dir * (15 + rnd() * 25); y += 18 + rnd() * 20; br.push([x, y]); }
      branches.push(br);
    }
    return { main, branches };
  }
  function drawBolt(ctx, bolt, a) {
    const path = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(170,200,255,${.35 * a})`; ctx.lineWidth = 22; path(bolt.main); ctx.stroke();
    ctx.strokeStyle = `rgba(200,225,255,${.6 * a})`; ctx.lineWidth = 9; path(bolt.main); ctx.stroke();
    bolt.branches.forEach(b => { ctx.lineWidth = 4; path(b); ctx.stroke(); });
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 3.5; path(bolt.main); ctx.stroke();
    ctx.lineWidth = 1.6; bolt.branches.forEach(b => { path(b); ctx.stroke(); });
    ctx.restore();
  }
  function drawBoltIcon(ctx, x, y, s, col = '#ffd400') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 20, s / 20);
    ctx.fillStyle = col; ctx.strokeStyle = '#3a2a00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(-10, 3); ctx.lineTo(-1, 3); ctx.lineTo(-5, 20); ctx.lineTo(11, -4); ctx.lineTo(2, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  /* ---------- CAZADOR (sin violencia gráfica) ---------- */
  function drawHunter(ctx, x, y, aim, t, state) {
    ctx.save(); ctx.translate(x, y);
    // arbusto detrás
    const bush = (bx, by, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); };
    bush(-36, -24, 26, '#4d5e2c'); bush(-16, -34, 24, '#5b6d33');
    // piernas arrodilladas
    ctx.fillStyle = '#3f4a34';
    ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(14, -2); ctx.lineTo(16, -20); ctx.lineTo(-4, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2420'; ctx.fillRect(10, -6, 14, 7);
    // torso (chaqueta)
    ctx.fillStyle = '#5a4632';
    ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(10, -24); ctx.lineTo(8, -58); ctx.lineTo(-8, -56); ctx.closePath(); ctx.fill();
    // cabeza y gorra
    ctx.fillStyle = '#c9946b'; ctx.beginPath(); ctx.arc(2, -66, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2c3a2a'; ctx.beginPath(); ctx.arc(2, -69, 8.5, Math.PI, 0); ctx.fill(); ctx.fillRect(2, -70, 13, 3);
    // rifle apuntando
    ctx.save(); ctx.translate(4, -50); ctx.rotate(aim);
    ctx.fillStyle = '#4a2e1a'; ctx.fillRect(-14, -3, 20, 7);
    ctx.fillStyle = '#1a1a1c'; ctx.fillRect(4, -2, 46, 4);
    ctx.fillRect(18, -6, 10, 3);   // mira telescópica
    if (state === 'fire') { ctx.fillStyle = 'rgba(255,220,120,.95)'; ctx.beginPath(); ctx.arc(54, 0, 9, 0, TAU); ctx.fill(); }
    ctx.restore();
    // brazos
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const hx = 4 + Math.cos(aim) * 24, hy = -50 + Math.sin(aim) * 24;
    ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(hx, hy); ctx.stroke();
    // arbusto delante (lo esconde un poco)
    bush(-26, -6, 18, '#3f4f24'); bush(22, -4, 14, '#4a5a2a');
    ctx.restore();
  }
  /* ---------- BUS INTERPROVINCIAL (carretera) ---------- */
  function drawBus(ctx, x, gy, t, lights) {
    ctx.save(); ctx.translate(x, gy);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 2, 140, 10, 0, 0, TAU); ctx.fill();
    // carrocería (frente a la izquierda)
    const g = ctx.createLinearGradient(0, -118, 0, -14); g.addColorStop(0, '#f6f2e8'); g.addColorStop(.55, '#e8e2d2'); g.addColorStop(1, '#b9b2a2');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-128, -20); ctx.lineTo(-130, -92); ctx.quadraticCurveTo(-128, -116, -104, -118); ctx.lineTo(126, -118); ctx.lineTo(130, -20); ctx.closePath(); ctx.fill();
    // franjas de colores (típicas de los buses del Ecuador)
    [['#d7192f', -58, 8], ['#ffd100', -48, 6], ['#0033a0', -40, 5]].forEach(f => { ctx.fillStyle = f[0]; ctx.fillRect(-128, f[1], 258, f[2]); });
    // ventanas
    ctx.fillStyle = '#2b3d52';
    ctx.beginPath(); ctx.moveTo(-126, -66); ctx.lineTo(-124, -100); ctx.quadraticCurveTo(-120, -110, -104, -110); ctx.lineTo(-96, -110); ctx.lineTo(-96, -66); ctx.closePath(); ctx.fill();   // parabrisas
    for (let i = 0; i < 7; i++) { ctx.fillRect(-86 + i * 30, -106, 24, 34); }
    ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 7; i++) ctx.fillRect(-84 + i * 30, -104, 6, 30);
    ctx.fillStyle = '#ffd100'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('CUENCA – LOJA', 20, -24);
    // ruedas que giran
    [-86, 84].forEach(wx => {
      ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(wx, -14, 18, 0, TAU); ctx.fill();
      ctx.fillStyle = '#9a9a9a'; ctx.beginPath(); ctx.arc(wx, -14, 8, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#555'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = t * 14 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(wx, -14); ctx.lineTo(wx + Math.cos(a) * 8, -14 + Math.sin(a) * 8); ctx.stroke(); }
    });
    // faros
    ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.ellipse(-128, -32, 4, 6, 0, 0, TAU); ctx.fill();
    if (lights) { const lg = ctx.createRadialGradient(-130, -32, 2, -200, -26, 160); lg.addColorStop(0, 'rgba(255,245,190,.7)'); lg.addColorStop(1, 'rgba(255,245,190,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(-130, -36); ctx.lineTo(-330, -80); ctx.lineTo(-330, 10); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  /* ---------- AEROGENERADOR (parque eólico Villonaco, Loja) ---------- */
  function turbineBlades(x, hy, ang, L) {
    return [0, 1, 2].map(k => { const a = ang + k * TAU / 3; return [x, hy, x + Math.cos(a) * L, hy + Math.sin(a) * L]; });
  }
  function drawTurbine(ctx, x, gy, ang, hgt, L) {
    const hy = gy - hgt;
    const g = ctx.createLinearGradient(x - 12, 0, x + 12, 0); g.addColorStop(0, '#c9ced4'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#aeb4bb');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 14, gy); ctx.lineTo(x - 6, hy); ctx.lineTo(x + 6, hy); ctx.lineTo(x + 14, gy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e9edf0'; ctx.beginPath(); ctx.ellipse(x + 10, hy, 26, 11, 0, 0, TAU); ctx.fill();   // góndola
    for (const b of turbineBlades(x, hy, ang, L)) {
      const a = Math.atan2(b[3] - b[1], b[2] - b[0]);
      ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(a);
      const bg = ctx.createLinearGradient(0, -8, 0, 8); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#c4cad1');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(L * .3, -11, L, -2); ctx.lineTo(L, 2); ctx.quadraticCurveTo(L * .3, 6, 0, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d7192f'; ctx.fillRect(L - 26, -3, 26, 5);   // puntas rojas de señalización
      ctx.restore();
    }
    ctx.fillStyle = '#f4f6f8'; ctx.beginPath(); ctx.arc(x, hy, 9, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,40,40,' + (.4 + Math.sin(ang * 3) * .4) + ')'; ctx.beginPath(); ctx.arc(x + 20, hy - 12, 3, 0, TAU); ctx.fill();   // baliza
  }
  /* ---------- LLAMAS de un incendio de páramo ---------- */
  function drawFlames(ctx, x0, x1, ground, t) {
    for (let x = x0; x < x1; x += 22) {
      const gy = ground(x), k = Math.sin((x - x0) / (x1 - x0) * Math.PI);
      const h = (40 + 60 * k) * (.75 + Math.sin(t * 9 + x * .13) * .25);
      const g = ctx.createLinearGradient(0, gy - h, 0, gy);
      g.addColorStop(0, 'rgba(255,230,120,0)'); g.addColorStop(.3, 'rgba(255,170,40,.9)'); g.addColorStop(.75, 'rgba(230,70,10,.95)'); g.addColorStop(1, 'rgba(120,20,0,.9)');
      ctx.fillStyle = g;
      const sway = Math.sin(t * 6 + x) * 6;
      ctx.beginPath(); ctx.moveTo(x - 16, gy); ctx.quadraticCurveTo(x - 14 + sway, gy - h * .5, x + sway * 1.6, gy - h); ctx.quadraticCurveTo(x + 14 + sway, gy - h * .5, x + 16, gy); ctx.closePath(); ctx.fill();
    }
  }
  function drawWarnSign(ctx, x, y, kind) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#6b4b2a'; ctx.fillRect(-3, -70, 6, 70);
    ctx.fillStyle = '#ffd400'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -112); ctx.lineTo(30, -66); ctx.lineTo(-30, -66); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (kind === 'hunter') {   // ícono de mira
      ctx.strokeStyle = '#c1121f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -80, 8, 0, TAU); ctx.moveTo(-12, -80); ctx.lineTo(12, -80); ctx.moveTo(0, -92); ctx.lineTo(0, -68); ctx.stroke();
    } else if (kind && kind.length <= 4) { ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#111'; ctx.fillText(kind, 0, -79); ctx.textBaseline = 'alphabetic'; }
    else drawBoltIcon(ctx, 0, -80, 13);
    ctx.restore();
  }

  /* ---------- RETÍCULA DE LA MIRA ---------- */
  function drawReticle(ctx, x, y, r, col, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5);
    ctx.strokeStyle = col; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(r * .45, 0); ctx.lineTo(r * 1.35, 0); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill();
  }

  return {
    drawBus, drawTurbine, turbineBlades, drawFlames,
    carcassSprite, bonesSprite, pylonSprite, apachetaSprite, drawFlag, featherSprite,
    cloudSprite, makeBolt, drawBolt, drawBoltIcon, drawHunter, drawWarnSign, drawReticle, drawSkull, SS
  };
})();
