'use strict';
/* =========================================================
   NÚCLEO DEL JUEGO
   - El mundo SOLO avanza en estado 'play' / 'landing'
     (nunca mientras hay un menú abierto).
   - Refugios (checkpoints): al perder todas las vidas se sigue
     desde el último refugio de ESTE nivel.
   - Cables: solo chocan los cables de arriba (no la base de la torre).
   - Meta: al llegar al risco el cóndor aterriza solo, sin golpes.
   ========================================================= */
const Game = (() => {
  const G = {};
  let ctx, lv, len, ground, scen, cliff, cliffX, pylon, apOff, apOn;
  let players = [], carr = [], thermals = [], lines = [], hunters = [], storms = [], checks = [], feathers = [], bullets = [];
  let particles = [], floaters = [];
  let cam = { x: 0, shake: 0 }, time = 0, flash = 0, flashCol = '255,255,255', storminess = 0, fogT = 0;
  let state = 'off', countdown = 0, levelT = 0, landT = 0;
  let checkpoint = { x: 260, idx: -1 }, score = 0, scoreAtCheck = 0, combo = 0, comboT = 0;
  let stats = null, sessionTips = new Set(), tipsSeen = sessionTips, nPlayers = 1, sexes = ['m', 'f'];
  let rnd = Math.random;
  let lakes = [], volcanos = [], gusts = [], animals = [], wilds = [], equatorX = null, equatorDone = false, calmX = null;
  let dogs = [], fires = [], roads = [], turbines = [], hails = [], smokiness = 0, hailMsgT = 0;
  let finaleDark = 0, ashiness = 0, gustK = 0, gustDir = -1, sheetT = 3, gBase = null;
  let shot = null, pendingShot = null, lastShotT = -9, plume = [], plumeT = 0, eruptT = 6, reflBuf = null;
  const ev = { tip() { }, achievement() { }, complete() { }, gameover() { }, species() { } };
  G.on = (k, f) => { ev[k] = f; };

  const SCALE = { m: .64, f: .6 };
  // macho: más fuerte contra el viento; hembra: gasta menos energía y esquiva más seguido
  const TRAIT = { m: { cost: 1, wind: .6, dashCd: .85 }, f: { cost: .7, wind: 1, dashCd: .6 } };
  let hitStop = 0, vignette = 0;
  const GSCALE = { m: .95, f: .9 };

  /* ================= CARGA DEL NIVEL ================= */
  G.load = function (levelIndex, np, sx, canvasCtx) {
    ctx = canvasCtx; lv = LEVELS[levelIndex]; nPlayers = np; sexes = sx;
    rnd = mulberry32(lv.seed * 99);
    gBase = Scenery.makeGround(lv.seed, 0); ground = gBase;
    layout();
    ground = lakeGround();
    scen = Scenery.build(lv, len, ground);
    lakes.forEach(L => { L.wx0 = null; for (let x = L.x0 - 170; x < L.x1 + 170; x += 3) if (ground(x) > L.y) { if (L.wx0 == null) L.wx0 = x; L.wx1 = x; } });
    placeFauna();
    Fauna.prepare(Array.from(new Set(animals.map(q => q.kind).concat(dogs.length ? ['perro'] : []))));
    shot = null; pendingShot = null; lastShotT = -9; plume = []; equatorDone = false; finaleDark = lv.finale ? 1 : 0; ashiness = 0; gustK = 0;
    cliff = Scenery.cliffSprite(lv);
    pylon = Props.pylonSprite(400);
    apOff = Props.apachetaSprite(false); apOn = Props.apachetaSprite(true);
    stats = { eaten: 0, poisoned: 0, livesLost: 0, avoided: 0, feathers: 0, dodged: 0, stormHits: 0 };
    score = 0; scoreAtCheck = 0;
    checkpoint = { x: 260, idx: -1 };
    tipsSeen = sessionTips;
    spawnPlayers(true);
    state = 'countdown'; countdown = 3.2; levelT = 0;
    cam.x = 0;
  };
  G.info = () => ({ lv, len, score, stats, players, nPlayers, checkpointIdx: checkpoint.idx, checks: checks.length });
  G.state = () => state;
  G._dbg = () => ({ dogs, fires, roads, turbines, hails, hurt, carr, thermals, lines, hunters, storms, checks, cliffX, cam, players, lakes, volcanos, gusts, animals, equatorX, calmX });

  function layout() {
    carr = []; thermals = []; lines = []; hunters = []; storms = []; checks = []; feathers = []; bullets = []; particles = []; floaters = [];
    lakes = []; volcanos = []; gusts = []; equatorX = null; calmX = null;
    dogs = []; fires = []; roads = []; turbines = []; hails = [];
    let x = 1250;
    const SP = 1.3;   // separación generosa entre elementos (menos amontonado)
    const pickGood = () => rnd() < .5 ? 'venado' : 'llama';
    const pickBad = () => ['vaca', 'venado', 'llama'][Math.floor(rnd() * 3)];
    for (const it of lv.plan) {
      switch (it) {
        case 'thermal': thermals.push({ x: x + 80, w: 170, top: 110, gain: 0, phase: rnd() * 10 }); x += 640 * SP; break;
        case 'good': carr.push({ x, kind: pickGood(), poison: false, eaten: false, touched: false }); x += 560 * SP; break;
        case 'bad': carr.push({ x, kind: pickBad(), poison: true, eaten: false, touched: false }); x += 560 * SP; break;
        case 'feathers': {
          const y0 = 330 + rnd() * 200;
          for (let i = 0; i < 5; i++) feathers.push({ x: x + i * 100, y: y0 - Math.sin(i / 4 * Math.PI) * 120, got: false, ph: rnd() * 6 });
          x += 720 * SP; break;
        }
        case 'lines': {
          const t = [x + 120, x + 760, x + 1400];
          const cab = [];
          for (let s = 0; s < 2; s++) {
            const a = t[s], b = t[s + 1];
            const ga = ground(a), gb = ground(b);
            // cable de guarda (arriba), y 2 niveles de conductores
            cab.push({ x0: a, x1: b, y0: ga - 414, y1: gb - 414, sag: 46, guard: true });
            cab.push({ x0: a + 68, x1: b - 68, y0: ga - 320, y1: gb - 320, sag: 60 });
            cab.push({ x0: a + 80, x1: b - 80, y0: ga - 248, y1: gb - 248, sag: 64 });
          }
          lines.push({ towers: t, cables: cab, hitFx: 0 });
          x += 1600 * SP; break;
        }
        case 'hunter': hunters.push({ x: x + 620, zone0: x - 250, zone1: x + 760, st: 'idle', t: 0, rx: 0, ry: 0, aim: -2.6, beepT: 0, sign: x - 120 }); x += 1100 * SP; break;
        case 'storm': storms.push({ x0: x, x1: x + 1050, t: 1.2, warn: null, bolt: null, boltT: 0, hitAny: false, done: false, clouds: [], id: storms.length }); x += 1250 * SP; break;
        case 'CHECK': checks.push({ x: x, on: false }); x += 420 * SP; break;
        case 'lake': lakes.push({ x0: x + 60, x1: x + 820 }); x += 1060 * SP; break;
        case 'EQUATOR': equatorX = x + 250; x += 700 * SP; break;
        case 'volcano': volcanos.push({ x0: x, x1: x + 1150, t: 1.2, bombs: [] }); x += 1300 * SP; break;
        case 'bigstorm': storms.push({ x0: x, x1: x + 3300, t: 1.0, warn: null, bolt: null, boltT: 0, hitAny: false, done: false, clouds: [], id: storms.length, big: true }); x += 250 * SP; break;
        case 'gust': gusts.push({ x0: x - 150, x1: x + 1300, st: 'calm', t: 1.6, dir: -1 }); x += 300 * SP; break;
        case 'CALM': calmX = x - 900; x += 300 * SP; break;
        case 'dogs':   // carroña vigilada por perros ferales
          carr.push({ x, kind: pickGood(), poison: false, eaten: false, touched: false });
          for (let k = 0; k < 2; k++) dogs.push({ x: x + 330 + k * 90, home: x + 330 + k * 90, mode: 'graze', dir: -1, ph: rnd() * 6, t: 1 + rnd() * 2, cool: 0, barkT: 0 });
          x += 800 * SP; break;
        case 'fire': fires.push({ x0: x, x1: x + 520, puffs: [], t: 0 }); x += 950 * SP; break;
        case 'road':
          roads.push({ x0: x - 150, x1: x + 950, t: 2.5, bus: null, warn: 0 });
          carr.push({ x: x + 420, kind: 'venado', poison: false, eaten: false, touched: false, road: true });
          x += 1150 * SP; break;
        case 'turbines': for (let k = 0; k < 3; k++) turbines.push({ x: x + 100 + k * 560, ang: rnd() * 6, w: .9 + rnd() * .3 }); x += 1500 * SP; break;
        case 'hail': hails.push({ x0: x - 100, x1: x + 1300 }); x += 350 * SP; break;
        case 'rocks': volcanos.push({ x0: x, x1: x + 1000, t: 1.2, bombs: [], rock: true, sign: x - 140 }); x += 1150 * SP; break;
      }
    }
    // recolectables en el aire (como antes): grupos de plumas entre los elementos
    for (let fx = 1400; fx < x; fx += 1500 + rnd() * 900) {
      if (feathers.some(f => Math.abs(f.x - fx) < 700) || thermals.some(t => Math.abs(t.x - fx) < 400)) continue;
      const y0 = 260 + rnd() * 280;
      for (let i = 0; i < 4; i++) feathers.push({ x: fx + i * 90, y: y0 - Math.sin(i / 3 * Math.PI) * 60, got: false, ph: rnd() * 6 });
    }
    cliffX = x + 380;
    len = cliffX + 700;
    // nubes de tormenta
    storms.forEach((s, i) => {
      const r = mulberry32(lv.seed + i * 7);
      const nc = Math.max(4, Math.ceil((s.x1 - s.x0 + 300) / 380));
      for (let k = 0; k < nc; k++) s.clouds.push({ spr: Props.cloudSprite(420 + r() * 160, 200, lv.seed + (k % 5) * 5 + i, 'storm'), x: s.x0 - 150 + k * (s.x1 - s.x0 + 100) / nc, y: 30 + r() * 50 });
    });
  }

  /* ---- lagunas: el suelo baja suave y aparece el agua ---- */
  function lakeGround() {
    lakes.forEach(L => { L.y = Math.max(gBase(L.x0), gBase(L.x1)) + 6; });
    return x => {
      for (const L of lakes) {
        if (x > L.x0 - 170 && x < L.x1 + 170) {
          const s = x < L.x0 ? smooth((x - (L.x0 - 170)) / 170) : x > L.x1 ? smooth((L.x1 + 170 - x) / 170) : 1;
          return lerp(gBase(x), L.y + 160, s);
        }
      }
      return gBase(x);
    };
  }
  function water(x) { for (const L of lakes) if (x > L.x0 - 170 && x < L.x1 + 170 && ground(x) > L.y) return L; return null; }
  function surf(x) { const L = water(x); return L ? L.y : ground(x); }

  /* ---- fauna andina ---- */
  function placeFauna() {
    animals = [];
    const r = mulberry32(lv.seed * 7 + 3);
    let n = 0;
    for (let x = 900; x < cliffX - 700; x += 1500 + r() * 1100) {
      const kind = lv.fauna[n % lv.fauna.length];
      const herd = kind === 'vicuna' ? 2 : 1;
      const span = herd * 120 + 160;
      let ok = true;
      for (let k = -160; k < span; k += 20) if (water(x + k)) ok = false;
      if (fires.some(f => x > f.x0 - 300 && x < f.x1 + 300) || roads.some(r => x > r.x0 - 100 && x < r.x1 + 100) || dogs.some(d => Math.abs(d.x - x) < 500) ||
          carr.some(c => Math.abs(c.x - x - span / 2) < span / 2 + 300) || thermals.some(t => Math.abs(t.x - x) < 350) || lines.some(l => x > l.towers[0] - 200 && x < l.towers[2] + 200) || feathers.some(f => Math.abs(f.x - x) < 200) || hunters.some(h => Math.abs(h.x - x) < 320) || checks.some(c => Math.abs(c.x - x) < 180) || (equatorX && Math.abs(equatorX - x) < 220)) ok = false;
      if (!ok) continue;
      n++;
      for (let k = 0; k < herd; k++) animals.push({ kind, x: x + k * 120, home: x + k * 120, mode: k % 2 ? 'walk' : 'graze', ph: r() * 6, t: 1 + r() * 3, dir: r() < .5 ? -1 : 1, k: 0, y: 0, vx: 0, vy: 0, gone: false, seen: false });
    }
    // cóndores silvestres a lo lejos (parallax)
    wilds = [];
    const span = W + len * .55;
    for (let x = 500; x < span; x += 1300 + r() * 900) wilds.push({ cx: x, cy: 170 + r() * 170, rad: 110 + r() * 90, w: .22 + r() * .15, a: r() * TAU, s: .26 + r() * .1, sex: r() < .5 ? 'm' : 'f' });
  }
  function discover(kind) {
    const album = Store.get('album', []);
    if (album.includes(kind)) return;
    album.push(kind); Store.set('album', album);
    ev.species(kind);
    const f = FAUNA.find(q => q.id === kind);
    requestShot('Descubriste: ' + (f ? f.name : kind), 5);
    if (album.length >= 6) unlock('naturalista');
  }
  function updateFauna(dt, alive) {
    for (const a of animals) {
      if (a.gone) continue;
      const gy = ground(a.x);
      if (!a.seen && alive.some(p => Math.abs(p.x - a.x) < 430 && p.y > gy - 560)) { a.seen = true; discover(a.kind); }
      const near = alive.find(p => Math.abs(p.x - a.x) < 290 && p.y > gy - 330);
      if (a.kind === 'oso') {
        a.k += ((near ? 1 : 0) - a.k) * Math.min(1, dt * 3);
        if (a.k > .4) { a.mode = 'stand'; continue; }
        if (a.mode === 'stand') { a.mode = 'graze'; a.t = 2; }
      } else if (near && a.mode !== 'run' && a.mode !== 'fly') {
        if (a.kind === 'curiquingue') { a.mode = 'fly'; a.vx = 230 * (a.x >= near.x ? 1 : -1); a.vy = -190; a.dir = Math.sign(a.vx); Sfx.wingbeat(pan(a.x), .4); }
        else { a.mode = 'run'; a.dir = a.x >= near.x ? 1 : -1; a.t = a.kind === 'colibri' ? 99 : 2.6; }
      }
      a.t -= dt;
      switch (a.mode) {
        case 'run':
          if (a.kind !== 'colibri') { a.x += a.dir * 290 * dt; a.ph += dt * 15; if (water(a.x + a.dir * 60)) { a.dir *= -1; } }
          if (a.t < 0) { a.mode = 'graze'; a.t = 3; a.home = a.x; }
          break;
        case 'walk':
          a.x += a.dir * 38 * dt; a.ph += dt * 5;
          if (water(a.x + a.dir * 60)) a.dir *= -1;
          if (a.t < 0) { a.mode = 'graze'; a.t = 2 + rnd() * 3; }
          break;
        case 'graze':
          a.ph += dt * 3;
          if (a.t < 0) { a.mode = 'walk'; a.dir = Math.abs(a.x - a.home) > 140 ? Math.sign(a.home - a.x) : (rnd() < .5 ? -1 : 1); a.t = 1.5 + rnd() * 2.5; }
          break;
        case 'fly':
          a.x += a.vx * dt; a.y += a.vy * dt; a.vy -= 30 * dt; a.ph += dt * 9;
          if (a.y < -900) a.gone = true;
          break;
      }
      a.x = clamp(a.x, 60, cliffX - 200);
    }
  }

  /* ---- postal del vuelo (foto automática del mejor momento) ---- */
  function requestShot(caption, pri) {
    if (time - lastShotT < 1.2 && pri <= (shot ? shot.pri : 0)) return;
    if (!shot || pri >= shot.pri) pendingShot = { caption, pri };
  }

  function spawnPlayers(fresh) {
    if (fresh) players = [];
    for (let i = 0; i < nPlayers; i++) {
      const old = players[i];
      const p = {
        i, sex: sexes[i], x: checkpoint.x + 40 + i * 110, y: 360 + i * 90, vx: 120, vy: 0, facing: 1, turnT: 0, mode: 'air',
        energy: 100, lives: 3, inv: fresh ? 0 : 2, flapCd: 0, flapPh: 1, th: .12, fold: 0, curl: 1, pitch: 0, tail: 1, legs: 0,
        dashT: 0, dashCd: 0, dashDir: 1, eatT: 0, eatTarget: null, walkPh: 0, stepAcc: 0, hurtT: 0, hurtKind: '', sickT: 0, spin: 0,
        thermalStartY: null, flapsInThermal: 0, out: false, auto: null, trail: [], lastDash: -9, wingOpen: 0, color: i ? '#38c4ff' : '#ffb020',
        crop: 0, lowBeep: 0, flash: 0
      };
      players[i] = p;
    }
  }

  /* ================= ENTRADA ================= */
  function inputFor(p) {
    const s = Input.state;
    if (nPlayers === 1) {   // en 1 jugador, cualquier palanca controla al cóndor
      const a = s[0], b = s[1];
      return {
        x: Math.abs(a.x) >= Math.abs(b.x) ? a.x : b.x, y: Math.abs(a.y) >= Math.abs(b.y) ? a.y : b.y,
        a: a.a || b.a, b: a.b || b.b, aHit: a.aHit || b.aHit, bHit: a.bHit || b.bHit, upHit: a.upHit || b.upHit
      };
    }
    return s[p.i];
  }

  /* ================= ACTUALIZACIÓN ================= */
  G.update = function (dt) {
    if (state === 'off' || state === 'paused' || state === 'over' || state === 'done') { time += dt; updateParticles(dt); return; }
    time += dt;
    if (state === 'countdown') {
      const prev = Math.ceil(countdown);
      countdown -= dt;
      if (Math.ceil(countdown) !== prev && prev <= 3 && prev > 0) Sfx.countdown(false);
      if (countdown <= 0) { state = 'play'; Sfx.countdown(true); }
      players.forEach(p => { p.th = .12 + Math.sin(time * 2 + p.i) * .04; p.curl = 1; });
      updateCamera(dt, true);
      return;
    }
    if (hitStop > 0) { hitStop -= dt; return; }   // congelado breve del impacto
    vignette = Math.max(0, vignette - dt * 1.4);
    levelT += dt;
    comboT -= dt; if (comboT <= 0) combo = 0;
    flash = Math.max(0, flash - dt * 2.2);
    cam.shake = Math.max(0, cam.shake - dt * 30);
    for (const p of players) updatePlayer(p, dt);
    updateHazards(dt);
    updateObjects(dt);
    updateParticles(dt);
    updateCamera(dt, false);
    checkTips();
    // sonido ambiente
    const lead = players.find(p => !p.out) || players[0];
    const spd = clamp(Math.hypot(lead.vx, lead.vy) / 600, 0, 1);
    Sfx.setAmbient(clamp(1 - lead.y / 800, 0, 1), spd, storminess);
    // meta
    if (state === 'play' && players.some(p => !p.out && p.x > cliffX - 260)) startLanding();
    if (state === 'landing') {
      landT += dt;
      if (landT > (players.some(p => p.auto && p.auto.feed) ? 5.6 : 4.2) && state !== 'done') finishLevel();
    }
  };

  function pan(x) { return clamp((x - cam.x) / W * 2 - 1, -1, 1); }

  function updatePlayer(p, dt) {
    if (p.out) return;
    const inp = inputFor(p);
    p.inv = Math.max(0, p.inv - dt); p.dashCd -= dt; p.flapCd -= dt; p.sickT = Math.max(0, p.sickT - dt);
    if (p.turnT > 0) p.turnT = Math.max(0, p.turnT - dt);
    p.trail.unshift([p.x, p.y]); if (p.trail.length > 6) p.trail.pop();

    if (p.auto) { updateAuto(p, dt); return; }

    if (p.mode === 'exhausted') {   // sin energía: cae en picada con las alas plegadas
      p.vy = Math.min(p.vy + 900 * dt, 900); p.vx *= .985;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.pitch += (1.15 - p.pitch) * Math.min(1, dt * 4); p.th = .35; p.fold = .85; p.curl = 0; p.tail = .15;
      p.spin = Math.sin(time * 14) * .08;
      if (Math.random() < .5) particles.push({ x: p.x, y: p.y - 10, vx: -p.vx * .1, vy: -p.vy * .15, t: 0, life: .35, type: 'streak', rot: 0, vr: 0, size: 1 });
      clampToView(p);
      const gy = surf(p.x);
      if (p.y + 20 >= gy) {
        const wl = water(p.x);
        p.y = wl ? wl.y - 32 : gy; p.vy = 0; p.vx = 0; p.pitch = 0; p.spin = 0;
        cam.shake = 16; Sfx.boom(pan(p.x), .45); Sfx.hurt(pan(p.x));
        burst(p.x, gy, wl ? 'splash' : 'dust', 24); burst(p.x, gy - 20, 'feather', 10);
        p.lives--; stats.livesLost++; vignette = 1;
        floater('−1 ❤', p.x, gy - 120, '#ff5a5a', 46);
        p.energy = 50; p.inv = 2.5;
        if (p.lives <= 0) { knockOut(p); return; }
        if (wl) { p.mode = 'air'; p.vy = -420; } else { p.mode = 'ground'; p.walkPh = 0; }
      }
      return;
    }
    if (p.mode === 'hurt') {
      p.hurtT -= dt; p.spin += dt * 9; p.vy += 520 * dt; p.vx *= .98;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const gy = surf(p.x) - 30;
      if (p.y > gy) { p.y = gy; p.vy = -Math.abs(p.vy) * .3; }
      if (p.hurtT <= 0) {
        if (p.lives <= 0) { knockOut(p); return; }
        p.mode = 'air'; p.spin = 0; p.y = clamp(p.y, 200, ground(p.x) - 220); p.vy = -60; p.vx = 120 * p.facing;
      }
      clampToView(p); return;
    }

    if (p.mode === 'eat') {
      p.eatT -= dt; p.walkPh += dt * 6; p.vx = 0;
      if (p.eatT <= 0) {
        const c = p.eatTarget; c.eaten = true;
        p.energy = Math.min(100, p.energy + 45);
        addScore(100, p.x, p.y - 120, '#9cff6b');
        stats.eaten++;
        p.carry = true;    // se lleva un trozo en el pico para el pichón
        requestShot('Comiendo carroña sana', 3);
        if (lv.carryFood && p.crop < 3) {
          p.crop++; stats.crop = (stats.crop || 0) + 1;
          floater('+1 🍖 para el pichón', p.x, p.y - 170, '#ffd9a0', 38);
        }
        if (stats.eaten + (Store.get('eatenTotal', 0)) >= 5) unlock('limpia');
        p.mode = 'ground';
      }
      return;
    }

    if (p.mode === 'ground') {
      const run = inp.b && Math.abs(inp.x) > .2;
      const target = inp.x * (run ? 270 : 125);
      p.vx += (target - p.vx) * Math.min(1, dt * 8);
      if (inp.x > .3 && p.facing < 0) turn(p, 1); else if (inp.x < -.3 && p.facing > 0) turn(p, -1);
      p.x += p.vx * dt;
      if (water(p.x + Math.sign(p.vx) * 30)) { p.x -= p.vx * dt; p.vx = 0; }
      p.walkPh += Math.abs(p.vx) * dt * .085;
      p.stepAcc += Math.abs(p.vx) * dt;
      if (p.stepAcc > (run ? 55 : 40)) { p.stepAcc = 0; Sfx.step(pan(p.x)); }
      p.wingOpen += ((run ? .65 : 0) - p.wingOpen) * Math.min(1, dt * 6);
      p.th = .45 + Math.sin(p.walkPh * 2) * .35;
      p.y = ground(p.x);
      p.energy = Math.min(100, p.energy + dt * 3);   // descansa un poquito
      // despegar
      if (inp.aHit || inp.upHit || (inp.a && p.flapCd <= -.3)) {
        const running = Math.abs(p.vx) > 190;
        p.mode = 'air'; p.y -= 34;
        p.vy = running ? -380 : -300; p.vx = (running ? 300 : 160) * p.facing;
        p.energy = Math.max(0, p.energy - (running ? 2 : 6));
        p.flapPh = 0; p.flapCd = .4; p.wingOpen = 0;
        Sfx.wingbeat(pan(p.x), 1.3);
        if (running) { unlock('corredor'); burst(p.x, ground(p.x), 'dust', 14); }
      }
      clampToView(p);
      checkCarrion(p);
      return;
    }

    /* ---- EN EL AIRE ---- */
    const dive = inp.y > .5;
    let target = Math.abs(inp.x) > .2 ? inp.x * 380 : p.facing * 175;
    if (dive) target *= 1.2;
    p.vx += (target - p.vx) * Math.min(1, dt * 2.4);
    if (inp.x > .3 && p.facing < 0) turn(p, 1); else if (inp.x < -.3 && p.facing > 0) turn(p, -1);
    // aleteo
    const wantFlap = inp.a || inp.y < -.5;
    const tr = TRAIT[p.sex];
    if ((wantFlap && p.flapCd <= 0) || (inp.aHit && p.flapCd < .2)) {
      const weak = p.energy < 20;
      p.vy = Math.max(-380, Math.min(p.vy, 40) - (weak ? 200 : 290));
      p.energy = Math.max(0, p.energy - 1.8 * tr.cost);
      p.flapCd = weak ? .6 : .44; p.flapPh = 0;
      p.flapsInThermal++;
      Sfx.wingbeat(pan(p.x), weak ? .6 : 1);
      // remolinos de aire bajo las alas
      for (let k = -1; k <= 1; k += 2) particles.push({ x: p.x - p.facing * 10, y: p.y + 24, vx: k * 60, vy: 120, t: 0, life: .45, type: 'puff', rot: 0, vr: 0, size: 6 });
      if (p.energy < 25) showTip('tired');
    }
    // esquiva rápida (botón B)
    if (inp.bHit && p.dashCd <= 0) {
      p.dashDir = Math.abs(inp.x) > .3 ? Math.sign(inp.x) : p.facing;
      p.dashT = .26; p.dashCd = tr.dashCd; p.inv = Math.max(p.inv, .45); p.lastDash = time;
      p.energy = Math.max(0, p.energy - 3 * tr.cost);
      if (p.dashDir !== p.facing) turn(p, p.dashDir);
      Sfx.whoosh(pan(p.x));
    }
    if (p.dashT > 0) { p.dashT -= dt; p.vx = p.dashDir * 780; p.vy *= .85; }
    // gravidez / planeo / picada
    let inTh = null;
    for (const t of thermals) if (Math.abs(p.x - t.x) < t.w * .55 && p.y > t.top) { inTh = t; break; }
    if (inTh) {
      p.vy += (-290 - p.vy) * Math.min(1, dt * 2.6);
      p.energy = Math.min(100, p.energy + dt * 16);
      if (p.thermalStartY == null) { p.thermalStartY = p.y; p.flapsInThermal = 0; }
      if (p.thermalStartY - p.y > 300 && p.flapsInThermal === 0) { unlock('termica'); requestShot('Subiendo en la térmica sin aletear', 4); }
    } else {
      if (p.thermalStartY == null) {} else stats.thermals = (stats.thermals || 0) + 1;
      p.thermalStartY = null;
      if (dive) p.vy += (440 - p.vy) * Math.min(1, dt * 2.2);
      else p.vy += (55 - p.vy) * Math.min(1, dt * 1.5);
      p.energy = Math.max(0, p.energy - dt * .3 * tr.cost);   // volar siempre cansa un poco
    }
    // energía agotada → picada
    if (p.energy <= 0 && p.dashT <= 0) {
      p.mode = 'exhausted'; p.vy = Math.max(p.vy, 120); Sfx.whistle(pan(p.x)); showTip('exhausted');
      floater('¡Sin energía!', p.x, p.y - 80, '#ff8a3a', 44);
      return;
    }
    if (p.energy < 25) { p.lowBeep -= dt; if (p.lowBeep <= 0) { p.lowBeep = .9; Sfx.beep(pan(p.x)); } }
    // turbulencia en tormenta
    for (const s of storms) if (p.x > s.x0 && p.x < s.x1) p.vy += Math.sin(time * 3.1 + p.x * .01) * 120 * dt;
    // ráfagas de viento: empujan hacia atrás y hacia abajo
    for (const g of gusts) if (g.st === 'blow' && p.x > g.x0 && p.x < g.x1 && p.dashT <= 0) { p.vx += g.dir * 950 * tr.wind * dt; p.vy += 230 * tr.wind * dt; p.energy = Math.max(0, p.energy - dt * .8 * tr.cost); }
    // techo (aire frío)
    if (p.y < 175) { p.vy += (175 - p.y) * 14 * dt;  }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.y < 130) { p.y = 130; p.vy = Math.max(p.vy, 0); }
    // animación de alas
    animateWings(p, dt, dive, !!inTh);
    clampToView(p);
    // agua: rebote con chapuzón (los cóndores no nadan)
    const wl = water(p.x);
    if (wl) {
      if (p.y > wl.y - 120) { p.skim = (p.skim || 0) + dt; if (p.skim > 1.1) { unlock('reflejo'); requestShot('Vuelo rasante sobre la laguna', 5); } } else p.skim = 0;
      if (p.y + 30 >= wl.y) {
        p.y = wl.y - 32; p.vy = -300; p.energy = Math.max(0, p.energy - 8); p.flapPh = 0;
        Sfx.splash(pan(p.x)); burst(p.x, wl.y, 'splash', 26); showTip('splash');
        floater('¡Splash!', p.x, wl.y - 90, '#bfe9ff', 44);
      }
      checkCarrion(p);
      return;
    }
    // aterrizar
    const gy = ground(p.x);
    if (p.y + 30 >= gy && p.vy >= 0) {
      p.mode = 'ground'; p.y = gy; p.vy = 0; p.vx *= .4; p.walkPh = 0;
      Sfx.land(pan(p.x)); burst(p.x, gy, 'dust', 8);
      showTip('ground');
    }
    checkCarrion(p);
  }

  function animateWings(p, dt, dive, inTh) {
    p.flapPh = Math.min(1, p.flapPh + dt / .5);
    const glideTh = (inTh ? .18 : .12) + Math.sin(time * 1.6 + p.i) * .03;
    let th = glideTh, fold = 0, curl = 1;
    if (p.flapPh < 1) {
      const ph = p.flapPh;
      let cth, cf;
      if (ph < .5) { cth = lerp(.95, -.55, easeInOut(ph / .5)); cf = 0; }
      else { cth = lerp(-.55, glideTh, easeInOut((ph - .5) / .5)); cf = Math.sin((ph - .5) / .5 * Math.PI) * .45; }
      const blend = Math.min(1, ph * 8);
      th = lerp(glideTh, cth, blend); fold = cf; curl = .15;
    } else if (dive) { th = .3; fold = .62; curl = 0; }
    if (p.dashT > 0) { th = .35; fold = .7; curl = 0; }
    const k = Math.min(1, dt * 12);
    p.th += (th - p.th) * k; p.fold += (fold - p.fold) * k; p.curl += (curl - p.curl) * k;
    p.tail += ((dive ? .2 : 1) - p.tail) * k;
    const pitchT = clamp(p.vy / 900, -.28, .38) + (dive ? .18 : 0);
    p.pitch += (pitchT - p.pitch) * Math.min(1, dt * 5);
  }

  function turn(p, dir) { if (p.facing === dir) return; p.facing = dir; p.turnT = .28; }

  function clampToView(p) {
    const lo = Math.max(40, cam.x + 50), hi = Math.min(len - 40, cam.x + W - 50);
    if (p.x < lo) { p.x = lo; if (p.vx < 0) p.vx = 0; }
    if (p.x > hi) { p.x = hi; if (p.vx > 0) p.vx = 0; }
  }

  function checkCarrion(p) {
    if (p.inv > 1.2 && p.mode === 'air') return;
    for (const c of carr) {
      if (c.eaten) continue;
      const gy = ground(c.x);
      const near = Math.abs(p.x - (c.x + 12)) < 92 && p.y > gy - 80;
      if (!near) continue;
      if (c.poison) {
        c.hitBy = c.hitBy || [];
        if (!c.hitBy.includes(p.i) && p.inv <= 0) { c.hitBy.push(p.i); c.touched = true; stats.poisoned++; hurt(p, 'poison'); showTip('bad', true); }
      } else if (!c.eaten && p.mode !== 'eat') {
        // aterrizar junto a la carroña y comer
        p.mode = 'eat'; p.eatT = 1.15; p.eatTarget = c; p.vx = 0; p.vy = 0;
        p.facing = p.x < c.x ? 1 : -1; p.turnT = 0;
        p.x = c.x + (p.facing > 0 ? -112 : 140); p.y = ground(p.x);
        c.eaten = 'eating';
        Sfx.eatGood(pan(p.x));
      }
    }
  }

  function hurt(p, kind) {
    if (p.inv > 0 || p.out || p.auto || state !== 'play') return;
    if (p.carry) { p.carry = false; floater('¡Se le cayó la comida!', p.x, p.y - 120, '#ffb0a0', 34); }
    p.lives--; stats.livesLost++;
    p.mode = 'hurt'; p.hurtT = 1.0; p.hurtKind = kind; p.inv = 3; p.vy = -180; p.spin = 0;
    cam.shake = 14;
    const pp = pan(p.x);
    if (kind === 'zap') { Sfx.zap(pp); flash = .5; flashCol = '200,230,255'; burst(p.x, p.y, 'spark', 26); }
    else if (kind === 'poison') { Sfx.sick(pp); p.sickT = 3; burst(p.x, p.y - 40, 'bubble', 20); }
    else if (kind === 'shot') { Sfx.hurt(pp); hitStop = .14; vignette = 1; p.flash = 1; burst(p.x, p.y, 'feather', 14); burst(p.x, p.y, 'puff', 8); }
    if (kind !== 'shot') vignette = Math.max(vignette, .7);
    if (kind === 'bite') { Sfx.hurt(pp); Sfx.bark(pp); burst(p.x, p.y - 30, 'feather', 10); }
    if (kind === 'truck') { Sfx.boom(pp, .6); cam.shake = 22; p.vx = -500; burst(p.x, p.y, 'dust', 20); }
    if (kind === 'blade') { Sfx.whoosh(pp); Sfx.hurt(pp); burst(p.x, p.y, 'feather', 16); }
    if (kind === 'rock') { Sfx.boom(pp, .4); burst(p.x, p.y, 'dust', 14); }
    if (kind === 'fire') { Sfx.hurt(pp); burst(p.x, p.y, 'fire', 20); burst(p.x, p.y, 'smoke', 6); }
    burst(p.x, p.y, 'feather', 12);
    floater('−1 ❤', p.x, p.y - 80, '#ff5a5a', 46);
  }

  function knockOut(p) {
    p.out = true; p.mode = 'air'; p.spin = 0;
    const alive = players.filter(q => !q.out);
    if (alive.length === 0) gameOver();
  }

  function gameOver() {
    state = 'over';
    Sfx.gameover();
    ev.gameover({ checkpoint: checkpoint.idx });
  }
  G.retry = function () {     // continuar desde el último refugio
    score = scoreAtCheck;
    spawnPlayers(true);
    players.forEach(p => { p.x = checkpoint.x + 40 + p.i * 110; p.inv = 2.5; });
    hunters.forEach(h => { h.st = 'idle'; h.t = 0; });
    storms.forEach(s => { s.warn = null; s.bolt = null; s.t = 1.5; s.hitAny = false; s.done = false; });
    carr.forEach(c => { if (c.x > checkpoint.x && c.poison) { c.touched = false; c.hitBy = []; } if (c.x > checkpoint.x && c.eaten === 'eating') c.eaten = false; });
    bullets = []; particles = [];
    volcanos.forEach(v => { v.bombs = []; v.t = 1.5; });
    dogs.forEach(d => { d.x = d.home; d.cool = 2; d.mode = 'graze'; });
    roads.forEach(r => { r.bus = null; r.t = 3; r.warned = false; });
    gusts.forEach(g => { g.st = 'calm'; g.t = 2; });
    cam.x = clamp(checkpoint.x - W * .3, 0, len - W);
    state = 'countdown'; countdown = 3.2;
  };

  function startLanding() {
    state = 'landing'; landT = 0;
    const ledgeY = H - cliff.h + cliff.ledgeY;
    players.forEach((p, i) => {
      if (p.out) { p.out = false; p.lives = 1; p.x = cam.x + 60; p.y = 200; p.mode = 'air'; }
      const tx = cliffX + (i === 0 ? 345 : 235), ty = ledgeY;
      p.auto = { t: 0, dur: 2.6 + i * .3, x0: p.x, y0: p.mode === 'ground' ? p.y - 40 : p.y, cx: (p.x + tx) / 2, cy: Math.min(p.y, ty) - 160, tx, ty, landed: false };
      p.mode = 'air'; p.inv = 99; p.facing = 1; p.turnT = 0;
    });
    Sfx.hiss(.6);
    setTimeout(() => ev.tip('nest'), 1200);
  }
  function updateAuto(p, dt) {
    const a = p.auto;
    if (a.landed) {
      p.walkPh += dt * 1.2; a.after = (a.after || 0) + dt;
      if (a.feed) { p.feeding = clamp(Math.min((a.after - .9) * 3, (3.6 - a.after) * 3), 0, 1); if (p.feeding > .6 && p.facing > 0) { p.facing = 1; } }
      return;
    }
    a.t += dt;
    const u = clamp(a.t / a.dur, 0, 1), e = easeInOut(u);
    const nx = (1 - e) * (1 - e) * a.x0 + 2 * (1 - e) * e * a.cx + e * e * a.tx;
    const ny = (1 - e) * (1 - e) * a.y0 + 2 * (1 - e) * e * a.cy + e * e * (a.ty - 34);
    p.vx = (nx - p.x) / dt; p.vy = (ny - p.y) / dt;
    p.x = nx; p.y = ny;
    // pose: planeo y al final frenado con alas arriba y patas al frente
    if (u > .72) {
      const k = (u - .72) / .28;
      p.th = .7 + Math.sin(time * 9) * .25 * k; p.fold = .1; p.curl = .2; p.legs = k; p.pitch = -.3 * k; p.tail = 1;
      if (!a.braked) { a.braked = true; Sfx.wingbeat(pan(p.x), 1.2); }
    } else { p.th = .12 + Math.sin(time * 1.6) * .03; p.fold = 0; p.curl = 1; p.pitch = clamp(p.vy / 900, -.25, .3); p.legs = 0; }
    if (u >= 1) {
      a.landed = true; p.mode = 'ground'; p.y = a.ty; p.legs = 0; p.vx = 0; p.wingOpen = 0;
      Sfx.land(pan(p.x)); Sfx.grunt(pan(p.x), 3);
      burst(p.x, p.y, 'dust', 10);
      requestShot('Llegando al nido en la cueva del risco', 2);
      setTimeout(() => { Sfx.chick(.7); Sfx.hiss(.8); }, 500);
      if (p.carry || (lv.carryFood && p.crop > 0)) {
        a.feed = Math.max(1, p.crop || 0); score += 200;
        setTimeout(() => {
          p.carry = false;
          floater('¡Alimentaste a tu pichón! +200', cliffX + 440, H - cliff.h + cliff.ledgeY - 170, '#ffe066', 46);
          Sfx.chick(.7); Sfx.achievement(); requestShot('Alimentando al pichón en el nido', 9);
        }, 1300);
      }
    }
  }

  function finishLevel() {
    state = 'done';
    const lost = stats.livesLost;
    const bonus = players.reduce((s, p) => s + Math.max(0, p.lives) * 150, 0);
    score += 500 + bonus;
    const stars = 1 + (lost === 0 ? 1 : 0) + (stats.eaten >= 3 && stats.poisoned === 0 ? 1 : 0);
    Store.set('eatenTotal', Store.get('eatenTotal', 0) + stats.eaten);
    unlock('vuelo');
    if (lost === 0) unlock('perfecto');
    if (nPlayers === 2) unlock('pareja');
    if (lv.eruption) unlock('volcan');
    if (lv.finale) unlock('leyenda');
    if (lv.carryFood) {
      const fed = Store.get('fed', {}); fed[lv.id] = Math.max(fed[lv.id] || 0, stats.crop || 0); Store.set('fed', fed);
      if (Object.values(fed).reduce((a, b) => a + b, 0) >= 6) unlock('padre');
    }
    // postal de cada ruta para el cuento final
    if (shot) { try { const pc = Store.get('postales', {}); const c = makeCanvas(400, 225), im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 400, 225); pc[lv.id] = { url: c.toDataURL('image/jpeg', .7), caption: shot.caption }; Store.set('postales', pc); }; im.src = shot.url; } catch (e) { } }
    Sfx.fanfare();
    ev.complete({ level: lv.id, score, stars, stats: Object.assign({}, stats), shot });
  }

  function addScore(v, x, y, col) {
    score += v;
    floater('+' + v, x, y, col || '#ffe066', 44);
  }
  function floater(text, x, y, col, size = 40) { floaters.push({ text, x, y, col, size, t: 0 }); }

  /* ================= PELIGROS ================= */
  function updateHazards(dt) {
    const alive = players.filter(p => !p.out && !p.auto);
    // --- cables eléctricos ---
    for (const L of lines) {
      L.hitFx = Math.max(0, L.hitFx - dt);
      for (const p of alive) {
        if (p.mode !== 'air' || p.inv > 0) continue;
        for (const c of L.cables) {
          if (p.x < c.x0 || p.x > c.x1) continue;
          const cy = cableY(c, p.x);
          if (Math.abs(p.y - cy) < 22) { hurt(p, 'zap'); L.hitFx = .6; sparksAt(p.x, cy); break; }
        }
      }
    }
    // --- cazadores ---
    for (const h of hunters) {
      const targets = alive.filter(p => p.x > h.zone0 && p.x < h.zone1 && p.mode !== 'ground' && p.mode !== 'eat');
      const tgt = targets.sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
      const hy = ground(h.x);
      h.aim += (Math.atan2(h.ry - (hy - 50), h.rx - h.x) - h.aim) * Math.min(1, dt * 6);
      switch (h.st) {
        case 'idle':
          if (tgt) { h.st = 'track'; h.t = 0; h.rx = tgt.x + 200; h.ry = tgt.y + 120; h.target = tgt; showTip('hunter'); }
          break;
        case 'track': {
          h.t += dt; h.beepT -= dt;
          const tg = h.target;
          if (!tg || tg.out || tg.x < h.zone0 - 100 || tg.x > h.zone1 + 100) { h.st = 'idle'; break; }
          const k = Math.min(1, dt * 3.4);
          h.rx += (tg.x + tg.vx * .15 - h.rx) * k; h.ry += (tg.y - h.ry) * k;
          if (h.beepT <= 0) { h.beepT = .38; Sfx.beep(pan(h.rx)); }
          if (h.t > lv.hunterLock) { h.st = 'lock'; h.t = 0; }
          break;
        }
        case 'lock': {
          h.t += dt; h.beepT -= dt;
          const tg = h.target;
          if (tg && !tg.out) { const k = Math.min(1, dt * 1.6); h.rx += (tg.x + tg.vx * .25 - h.rx) * k; h.ry += (tg.y - h.ry) * k; }
          if (h.beepT <= 0) { h.beepT = .09; Sfx.beep(pan(h.rx), true); }
          if (h.t > .6) {
            h.st = 'fire'; h.t = 0;
            const mx = h.x + Math.cos(h.aim) * 56, my = hy - 50 + Math.sin(h.aim) * 56;
            const d = Math.hypot(h.rx - mx, h.ry - my);
            bullets.push({ x: mx, y: my, tx: h.rx, ty: h.ry, sx: mx, sy: my, t: 0, dur: d / 2400, h });
            Sfx.gunshot(pan(h.x)); cam.shake = 8; h.recoil = 1; h.flashT = .12;
            // fogonazo, humo de pólvora y casquillo expulsado
            for (let k = 0; k < 10; k++) particles.push({ x: mx, y: my, vx: Math.cos(h.aim) * (60 + rnd() * 120) + (rnd() - .5) * 60, vy: Math.sin(h.aim) * (60 + rnd() * 120) - 20 - rnd() * 40, t: 0, life: 1.2 + rnd(), type: 'gunsmoke', rot: 0, vr: 0, size: 8 + rnd() * 10 });
            particles.push({ x: h.x + 8, y: hy - 52, vx: -80 - rnd() * 60, vy: -200 - rnd() * 80, t: 0, life: .9, type: 'shell', rot: 0, vr: 18, size: 1 });
            // las aves y animales cercanos se asustan con el estampido
            animals.forEach(a => { if (!a.gone && Math.abs(a.x - h.x) < 900 && a.kind !== 'oso') { if (a.kind === 'curiquingue') { a.mode = 'fly'; a.vx = 230 * (a.x >= h.x ? 1 : -1); a.vy = -190; a.dir = Math.sign(a.vx); } else { a.mode = 'run'; a.dir = a.x >= h.x ? 1 : -1; a.t = 2.4; } } });
          }
          break;
        }
        case 'fire': h.t += dt; if (h.t > .25) { h.st = 'reload'; h.t = 0; } break;
        case 'reload': h.t += dt; if (h.t > 2.0) { h.st = 'idle'; h.t = 0; } break;
      }
    }
    for (const b of bullets) {
      b.t += dt;
      const u = clamp(b.t / b.dur, 0, 1);
      b.x = lerp(b.sx, b.tx, u); b.y = lerp(b.sy, b.ty, u);
      if (u >= 1 && !b.done) {
        b.done = true;
        let hit = false;
        for (const p of alive) {
          if (Math.hypot(p.x - b.tx, p.y - b.ty) < 36 && p.inv <= 0) { hurt(p, 'shot'); hit = true; }
        }
        burst(b.tx, b.ty, hit ? 'puff' : 'glint', hit ? 6 : 6);
        if (!hit) {
          particles.push({ x: b.tx, y: b.ty, vx: 0, vy: 0, t: 0, life: .35, type: 'ring', rot: 0, vr: 0, size: 1 });
          Sfx.ricochet(pan(b.tx));
          for (const p of alive) {
            if (time - p.lastDash < .9 || Math.hypot(p.x - b.tx, p.y - b.ty) < 110) {
              floater('¡Esquivado!', p.x, p.y - 90, '#7ee8ff', 42); stats.dodged++; unlock('esquiva'); requestShot('¡Esquivaste al cazador!', 6); break;
            }
          }
        }
      }
    }
    bullets = bullets.filter(b => b.t < b.dur + .15);
    // --- tormentas ---
    let stormNear = 0;
    const cx = cam.x + W / 2;
    for (const s of storms) {
      stormNear = Math.max(stormNear, smooth(clamp(1 - Math.max(s.x0 - cx, cx - s.x1, 0) / 700, 0, 1)));
      const inside = alive.filter(p => p.x > s.x0 - 250 && p.x < s.x1 + 50);
      if (s.bolt) { s.boltT -= dt; if (s.boltT <= 0) s.bolt = null; }
      if (s.warn) {
        s.warn.t += dt;
        if (s.warn.t >= s.warn.dur) {
          // ¡cae el rayo!
          const x = s.warn.x, gy = ground(x);
          s.bolt = Props.makeBolt(x + (rnd() - .5) * 30, 150, x, gy, rnd); s.boltT = .32;
          flash = .55; flashCol = '235,240,255'; cam.shake = 10;
          Sfx.thunder(0, pan(x));
          burst(x, gy, 'spark', 18); burst(x, gy, 'dust', 10);
          for (const p of alive) if (Math.abs(p.x - x) < 58 && p.y > 140) { hurt(p, 'zap'); s.hitAny = true; }
          else if (Math.abs(p.x - x) < 230 && p.inv <= 0) requestShot('¡A un paso del rayo!', 6);
          s.warn = null;
        }
      } else if (inside.length) {
        s.t -= dt;
        if (s.t <= 0) {
          const p = inside[Math.floor(rnd() * inside.length)];
          const x = clamp(p.x + p.vx * .55 + (rnd() - .4) * 180, s.x0 + 40, s.x1 - 40);
          s.warn = { x, t: 0, dur: 1.3 };
          s.t = lv.stormEvery;
          Sfx.charge(pan(x));
          showTip('storm');
        }
      }
      if (!s.done && alive.length && alive.every(p => p.x > s.x1)) {
        s.done = true;
        if (!s.hitAny) unlock('tormenta');
      }
      // distante: truenos de ambiente
      if (inside.length && rnd() < dt * .15) Sfx.thunder(.8, (rnd() - .5));
    }
    if (lv.finale) {
      finaleDark = calmX ? clamp(1 - (cx - calmX) / 1500, 0, 1) : 1;
      stormNear = Math.max(stormNear, finaleDark);
      if (finaleDark > .5) {   // relámpagos lejanos que iluminan todo
        sheetT -= dt;
        if (sheetT <= 0) { sheetT = 1.8 + rnd() * 2.8; flash = Math.max(flash, .32); flashCol = '205,215,255'; Sfx.thunder(.75, rnd() - .5); }
      }
      if (state === 'play') Sfx.music(finaleDark > .25 ? 'epic' : 'menu');
    }
    storminess += (stormNear - storminess) * Math.min(1, dt * 1.5);
    updateVolcanos(dt, alive, cx);
    updateGusts(dt, alive, cx);
    updateNewHazards(dt, alive, cx);
  }

  /* ===== Peligros nuevos: perros, incendio, carretera, aerogeneradores, granizo ===== */
  function updateNewHazards(dt, alive, cx) {
    // --- perros ferales: persiguen al cóndor cuando está en el suelo o volando muy bajo ---
    for (const d of dogs) {
      d.cool -= dt; d.ph += dt * (d.mode === 'run' ? 16 : 5);
      const tgt = alive.filter(p => !p.auto && Math.abs(p.x - d.x) < 650 && p.y > ground(p.x) - 150).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0];
      if (tgt && d.cool <= 0) {
        if (d.mode !== 'run') { showTip('dogs'); Sfx.bark(pan(d.x)); }
        d.mode = 'run'; d.dir = Math.sign(tgt.x - d.x) || 1;
        d.x += d.dir * 340 * dt;
        d.barkT -= dt; if (d.barkT <= 0) { d.barkT = .55 + rnd() * .3; Sfx.bark(pan(d.x)); }
        if (Math.abs(tgt.x - d.x) < 55 && tgt.inv <= 0 && tgt.y > ground(tgt.x) - 110) { hurt(tgt, 'bite'); dogs.forEach(o => { o.cool = 3; }); }
      } else {
        const back = d.home - d.x;
        if (Math.abs(back) > 20) { d.mode = 'walk'; d.dir = Math.sign(back); d.x += d.dir * 90 * dt; }
        else { d.mode = 'graze'; d.dir = -1; }
      }
      if (water(d.x)) d.x -= d.dir * 340 * dt;
    }
    // --- incendio de páramo ---
    let smokeK = 0;
    for (const f of fires) {
      f.t += dt;
      const near = f.x1 > cam.x - 400 && f.x0 < cam.x + W + 400;
      if (near && f.puffs.length < 70 && rnd() < dt * 22) {
        const x = lerp(f.x0, f.x1, rnd());
        f.puffs.push({ x, y: ground(x) - 30, vx: 20 + rnd() * 30, vy: -(50 + rnd() * 50), r: 20 + rnd() * 20, t: 0, life: 7 + rnd() * 3 });
      }
      for (const q of f.puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += 9 * dt; }
      f.puffs = f.puffs.filter(q => q.t < q.life);
      if (near && rnd() < dt * 3) Sfx.crackle(pan((f.x0 + f.x1) / 2));
      for (const p of alive) {
        if (p.auto || p.x < f.x0 - 40 || p.x > f.x1 + 40) continue;
        const gy = ground(p.x);
        if (p.y > gy - 120) { if (p.inv <= 0) hurt(p, 'fire'); }
        else if (p.mode === 'air') {
          p.vy -= 170 * dt;                                   // el calor del fuego también sube
          if (p.y > 140) { p.energy = Math.max(0, p.energy - 3 * dt); smokeK = Math.max(smokeK, .8); }
        }
      }
      if (alive.some(p => Math.abs(p.x - (f.x0 + f.x1) / 2) < 900)) showTip('fire');
    }
    smokiness += (smokeK - smokiness) * Math.min(1, dt * 2);
    // --- carretera con buses ---
    for (const r of roads) {
      const inZone = alive.some(p => p.x > r.x0 - 500 && p.x < r.x1 + 200);
      if (r.bus) {
        r.bus.x -= 680 * dt; r.bus.t += dt;
        for (const p of alive) {
          if (p.auto || p.inv > 0) continue;
          if (Math.abs(p.x - r.bus.x) < 130 && p.y > ground(p.x) - 150) hurt(p, 'truck');
        }
        if (r.bus.x < r.x0 - 900) r.bus = null;
      } else if (inZone) {
        r.t -= dt;
        if (r.t <= 1.6 && !r.warned) { r.warned = true; Sfx.horn(.8); showTip('road'); }
        r.warn = r.t < 1.6 ? 1 : 0;
        if (r.t <= 0) { r.bus = { x: Math.max(r.x1 + 400, cam.x + W + 300), t: 0 }; r.t = 5 + rnd() * 2.5; r.warned = false; r.warn = 0; }
      }
    }
    // --- aerogeneradores ---
    for (const tb of turbines) {
      tb.ang += tb.w * dt;
      const gy = ground(tb.x);
      if (Math.abs(cam.x + W / 2 - tb.x) < 1100) showTip('turbines');
      for (const p of alive) {
        if (p.auto || p.inv > 0 || Math.abs(p.x - tb.x) > 260) continue;
        for (const b of Props.turbineBlades(tb.x, gy - 560, tb.ang, 210)) {
          const dx = b[2] - b[0], dy = b[3] - b[1], u = clamp(((p.x - b[0]) * dx + (p.y - b[1]) * dy) / (dx * dx + dy * dy), 0, 1);
          if (Math.hypot(p.x - b[0] - dx * u, p.y - b[1] - dy * u) < 24) { hurt(p, 'blade'); break; }
        }
      }
      if (Math.abs(cam.x + W / 2 - tb.x) < 900 && rnd() < dt * .8) Sfx.swish(pan(tb.x));
    }
    // --- granizo ---
    hailMsgT -= dt;
    for (const hz of hails) {
      const inside = alive.filter(p => p.x > hz.x0 && p.x < hz.x1);
      if (hz.x1 > cam.x && hz.x0 < cam.x + W) {
        for (let k = 0; k < 4; k++) {
          const x = clamp(cam.x - 100 + rnd() * (W + 200), hz.x0, hz.x1);
          particles.push({ x, y: -20, vx: -60, vy: 900 + rnd() * 300, t: 0, life: 1.6, type: 'hail', rot: 0, vr: 0, size: 3 + rnd() * 3 });
        }
        if (inside.length) showTip('hail');
      }
      for (const p of inside) {
        if (p.auto || p.mode === 'hurt') continue;
        if (rnd() < dt * 2.2) {
          p.energy = Math.max(0, p.energy - 5); p.vy += 140; p.flash = .5;
          Sfx.tick(pan(p.x));
          if (hailMsgT <= 0) { hailMsgT = 1.5; floater('¡Granizo! −5', p.x, p.y - 80, '#dff3ff', 34); }
        }
      }
    }
  }

  /* ---- erupción: rocas de fuego con aviso en el suelo ---- */
  function updateVolcanos(dt, alive, cx) {
    let ashNear = lv.eruption ? .25 : 0;
    for (const v of volcanos) {
      if (!v.rock) ashNear = Math.max(ashNear, smooth(clamp(1 - Math.max(v.x0 - cx, cx - v.x1, 0) / 800, 0, 1)));
      const inside = alive.filter(p => p.x > v.x0 - 300 && p.x < v.x1);
      if (inside.length) {
        v.t -= dt;
        if (v.t <= 0) {
          v.t = .95 + rnd() * .35;
          const p = inside[Math.floor(rnd() * inside.length)];
          const tx = clamp(p.x + p.vx * 1.3 + (rnd() - .5) * 280, v.x0, v.x1 + 150);
          const ty = ground(tx);
          if (v.rock) { v.bombs.push({ tx, ty, sx: tx + (rnd() - .5) * 40, sy: -120, t: 0, dur: 1.35, x: tx, y: -120, rock: true, r: 14 + rnd() * 10 }); Sfx.crackle(pan(tx)); showTip('rocks'); }
          else { v.bombs.push({ tx, ty, sx: tx + 600 + rnd() * 250, sy: -140, t: 0, dur: 1.6, x: tx + 700, y: -140 }); Sfx.whistle(pan(tx)); showTip('volcano'); }
        }
      }
      for (const b of v.bombs) {
        b.t += dt;
        const u = clamp(b.t / b.dur, 0, 1);
        b.x = lerp(b.sx, b.tx, u); b.y = lerp(b.sy, b.ty, u * u);
        if (rnd() < (b.rock ? .25 : .6)) particles.push({ x: b.x, y: b.y, vx: (rnd() - .5) * 40, vy: -20, t: 0, life: .7, type: b.rock ? 'dust' : 'smoke', rot: 0, vr: 0, size: 10 + rnd() * 10 });
        if (u > .15 && u < 1) for (const p of alive) if (p.inv <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < (b.rock ? 40 : 46)) hurt(p, b.rock ? 'rock' : 'fire');
        if (u >= 1 && !b.done) {
          b.done = true;
          if (b.rock) { burst(b.tx, b.ty - 10, 'dust', 26); burst(b.tx, b.ty - 10, 'rockg', 16); cam.shake = Math.max(cam.shake, 9); Sfx.boom(pan(b.tx), .6); }
          else { burst(b.tx, b.ty - 10, 'fire', 34); burst(b.tx, b.ty - 10, 'smoke', 14); burst(b.tx, b.ty - 10, 'rock', 14); cam.shake = Math.max(cam.shake, 12); Sfx.boom(pan(b.tx), 1); }
          for (const p of alive) {
            const d = Math.hypot(p.x - b.tx, p.y - (b.ty - 40));
            if (d < (b.rock ? 80 : 100) && p.inv <= 0) hurt(p, b.rock ? 'rock' : 'fire');
            else if (d < 280) requestShot('¡Esquivando rocas de fuego!', 7);
          }
        }
      }
      v.bombs = v.bombs.filter(b => b.t < b.dur + .1);
    }
    ashiness += (ashNear - ashiness) * Math.min(1, dt);
    // erupción de fondo
    if (lv.eruption) {
      plumeT -= dt; eruptT -= dt;
      const big = eruptT <= 0;
      if (big) { eruptT = 7 + rnd() * 5; Sfx.rumble(0); cam.shake = Math.max(cam.shake, 5); }
      const n = big ? 26 : (plumeT <= 0 ? 1 : 0);
      if (plumeT <= 0) plumeT = .14;
      for (let i = 0; i < n; i++) plume.push({ dx: (rnd() - .5) * 20, dy: 0, vx: 6 + rnd() * 14 + (big ? (rnd() - .5) * 60 : 0), vy: -(28 + rnd() * 30) * (big ? 2.2 : 1), r: 10 + rnd() * 8, t: 0, life: 13 + rnd() * 5, lava: false });
      if (rnd() < dt * 9 || big) for (let i = 0; i < (big ? 18 : 1); i++) plume.push({ dx: 0, dy: 0, vx: (rnd() - .5) * 60, vy: -(60 + rnd() * 90), r: 2.5, t: 0, life: 1.6, lava: true });
      for (const q of plume) {
        q.t += dt; q.dx += q.vx * dt; q.dy += q.vy * dt;
        if (q.lava) q.vy += 110 * dt; else { q.vy *= (1 - dt * .08); q.r += 7 * dt; }
      }
      plume = plume.filter(q => q.t < q.life);
    }
  }
  /* ---- ráfagas de viento ---- */
  function updateGusts(dt, alive, cx) {
    let k = 0;
    for (const g of gusts) {
      const inside = alive.some(p => p.x > g.x0 && p.x < g.x1);
      if (!inside && g.st === 'calm') continue;
      g.t -= dt;
      if (g.t <= 0) {
        if (g.st === 'calm') { g.st = 'warn'; g.t = 1.0; showTip('gust'); Sfx.gust(g.dir < 0 ? .6 : -.6); }
        else if (g.st === 'warn') { g.st = 'blow'; g.t = 1.9; }
        else { g.st = 'calm'; g.t = 2.4 + rnd() * 1.5; }
      }
      const vis2 = cx > g.x0 - 600 && cx < g.x1 + 600;
      if (vis2) { k = Math.max(k, g.st === 'blow' ? 1 : g.st === 'warn' ? .4 : 0); gustDir = g.dir; }
    }
    gustK += (k - gustK) * Math.min(1, dt * 4);
  }
  function cableY(c, x) {
    const t = (x - c.x0) / (c.x1 - c.x0);
    return lerp(c.y0, c.y1, t) + c.sag * (1 - Math.pow(2 * t - 1, 2));
  }
  function sparksAt(x, y) { burst(x, y, 'spark', 30); }

  /* ================= OBJETOS ================= */
  function updateObjects(dt) {
    const alive = players.filter(p => !p.out);
    // refugios
    checks.forEach((c, i) => {
      if (!c.on && alive.some(p => p.x > c.x)) {
        c.on = true; checkpoint = { x: c.x, idx: i }; scoreAtCheck = score + 50;
        addScore(50, c.x, ground(c.x) - 200, '#ffd84d');
        Sfx.checkpoint(); showTip('check', true);
        floater('¡Refugio!', c.x, ground(c.x) - 260, '#ffffff', 52);
        burst(c.x, ground(c.x) - 150, 'confetti', 30);
        // revivir compañero
        players.forEach(p => { if (p.out) { p.out = false; p.lives = 2; p.mode = 'air'; p.x = c.x; p.y = 300; p.inv = 3; p.hurtT = 0; } });
      }
    });
    // plumas
    for (const f of feathers) {
      if (f.got) continue;
      for (const p of alive) {
        const fy = f.y + Math.sin(time * 2 + f.ph) * 8;
        if (Math.hypot(p.x - f.x, p.y - fy) < 52) {
          f.got = true; combo = Math.min(combo + 1, 6); comboT = 1.6; stats.feathers++; p.energy = Math.min(100, p.energy + 3);
          Sfx.pickup(pan(f.x), combo - 1);
          addScore(10 * combo, f.x, fy - 30, '#ffe066');
          burst(f.x, fy, 'glint', 8);
          break;
        }
      }
    }
    // línea ecuatorial
    if (equatorX != null && !equatorDone && alive.some(p => p.x > equatorX)) {
      equatorDone = true;
      Sfx.equator(); unlock('ecuador');
      floater('¡LATITUD 0°!', equatorX, 300, '#ffd84d', 64);
      floater('Cruzaste la línea ecuatorial', equatorX, 370, '#ffffff', 40);
      burst(equatorX, 300, 'confetti', 60);
      requestShot('Cruzando la línea ecuatorial en el Cayambe', 8);
    }
    updateFauna(dt, alive);
    // carroñas envenenadas evitadas
    for (const c of carr) {
      if (c.poison && !c.touched && !c.counted && alive.length && alive.every(p => p.x > c.x + 250)) {
        c.counted = true; stats.avoided++;
        const tot = Store.get('avoidedTotal', 0) + 1; Store.set('avoidedTotal', tot);
        if (tot >= 4) unlock('ojo');
      }
    }
  }

  /* ================= PARTÍCULAS ================= */
  function burst(x, y, type, n) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, s = 60 + rnd() * 260;
      const p = { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, t: 0, life: .6 + rnd() * .8, type, rot: rnd() * 6, vr: (rnd() - .5) * 8, size: 1 };
      if (type === 'feather') { p.vx *= .5; p.vy = -60 - rnd() * 120; p.life = 2 + rnd(); p.size = .7 + rnd() * .6; }
      if (type === 'dust') { p.vy = -20 - rnd() * 60; p.vx *= .5; p.life = .8 + rnd() * .6; p.size = 10 + rnd() * 16; }
      if (type === 'bubble') { p.vx *= .2; p.vy = -40 - rnd() * 80; p.life = 1.2 + rnd(); p.size = 4 + rnd() * 6; }
      if (type === 'confetti') { p.vy = -200 - rnd() * 260; p.life = 2 + rnd(); p.col = ['#ffd100', '#0033a0', '#ce1126', '#ffffff'][i % 4]; }
      if (type === 'glint') { p.life = .5; }
      if (type === 'rockg') { p.vy = -150 - rnd() * 220; p.life = 1.3; p.size = 3 + rnd() * 5; }
      if (type === 'splash') { p.vx *= .6; p.vy = -180 - rnd() * 260; p.life = .9; p.size = 2 + rnd() * 3; }
      if (type === 'fire') { p.vx *= .8; p.vy = -60 - rnd() * 260; p.life = .5 + rnd() * .6; p.size = 4 + rnd() * 8; }
      if (type === 'smoke') { p.vx *= .25; p.vy = -30 - rnd() * 70; p.life = 1.4 + rnd(); p.size = 14 + rnd() * 18; }
      if (type === 'rock') { p.vy = -200 - rnd() * 260; p.life = 1.4; p.size = 3 + rnd() * 5; }
      particles.push(p);
    }
  }
  function updateParticles(dt) {
    for (const p of particles) {
      p.t += dt; p.rot += p.vr * dt;
      if (p.type === 'feather') { p.vx += Math.sin(p.t * 3 + p.rot) * 60 * dt; p.vy = Math.min(p.vy + 90 * dt, 60); }
      else if (p.type === 'confetti') { p.vy += 380 * dt; p.vx *= .99; }
      else if (p.type === 'spark') { p.vy += 500 * dt; }
      else if (p.type === 'bubble') { p.vx += Math.sin(p.t * 6) * 30 * dt; }
      else if (p.type === 'dust') { p.vx *= .96; p.vy *= .96; }
      else if (p.type === 'splash' || p.type === 'rock' || p.type === 'rockg') { p.vy += 700 * dt; }
      else if (p.type === 'hail') { const gy = ground(p.x); if (p.y > gy - 2) { p.y = gy - 2; p.vy *= -.25; p.vx *= .5; if (Math.abs(p.vy) < 40) p.vy = 0; } }
      else if (p.type === 'fire') { p.vy += 120 * dt; p.vx *= .97; }
      else if (p.type === 'shell') { p.vy += 900 * dt; const gy = ground(p.x); if (p.y > gy) { p.y = gy; p.vy *= -.35; p.vx *= .5; p.vr *= .5; } }
      else if (p.type === 'gunsmoke') { p.vx *= .96; p.vy = p.vy * .96 - 12 * dt; }
      else if (p.type === 'puff') { p.vx *= .92; p.vy *= .92; }
      else if (p.type === 'leaf') { p.vy += Math.sin(p.t * 5 + p.rot) * 80 * dt; }
      else if (p.type === 'smoke') { p.vx *= .98; p.vy *= .985; p.size += 14 * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    particles = particles.filter(p => p.t < p.life);
    for (const f of floaters) { f.t += dt; f.y -= 50 * dt; }
    floaters = floaters.filter(f => f.t < 1.4);
  }

  /* ================= CÁMARA ================= */
  function updateCamera(dt, instant) {
    const act = players.filter(p => !p.out);
    if (!act.length) return;
    let fx;
    if (state === 'landing' || state === 'done') fx = len - W / 2;
    else if (act.length === 1) fx = act[0].x + act[0].facing * W * .14;
    else fx = (Math.min(...act.map(p => p.x)) + Math.max(...act.map(p => p.x))) / 2 + W * .08;
    const target = clamp(fx - W / 2, 0, len - W);
    cam.x += (target - cam.x) * (instant ? 1 : Math.min(1, dt * 3));
  }

  /* ================= CONSEJOS ================= */
  function showTip(key, force) {
    if (tipsSeen.has(key) && !force) return;
    if (tipsSeen.has(key) && force && key !== 'bad') return;
    tipsSeen.add(key);
    ev.tip(key);
  }
  G.tip = k => showTip(k);
  G.resetTips = () => { sessionTips.clear(); };   // cada visitante nuevo vuelve a ver los consejos
  function checkTips() {
    if (levelT < 2.3) return;     // primero se ve la ayuda de controles
    const edge = cam.x + W * .82;
    if (thermals.some(t => t.x < edge && t.x > cam.x)) showTip('thermal');
    if (carr.some(c => !c.poison && c.x < edge && c.x > cam.x)) showTip('good');
    if (carr.some(c => c.poison && c.x < edge && c.x > cam.x)) showTip('bad');
    if (lines.some(l => l.towers[0] < edge && l.towers[0] > cam.x)) showTip('lines');
    if (lakes.some(L => L.x0 < edge && L.x1 > cam.x)) showTip('lake');
    if (equatorX != null && equatorX < cam.x + W * 1.2 && equatorX > cam.x) showTip('equator');
  }

  /* ================= LOGROS ================= */
  function unlock(id) {
    const got = Store.get('logros', []);
    if (got.includes(id)) return;
    got.push(id); Store.set('logros', got);
    ev.achievement(id);
  }
  G.unlock = unlock;

  G.setPaused = v => { if (v && (state === 'play' || state === 'countdown' || state === 'landing')) { G._prev = state; state = 'paused'; } else if (!v && state === 'paused') state = G._prev || 'play'; };
  G.stop = () => { state = 'off'; Sfx.setAmbient(0, 0, 0); };

  /* ================= DIBUJO ================= */
  G.render = function () {
    if (!lv || state === 'off') return;
    const sh = cam.shake;
    const ox = (Math.random() - .5) * sh, oy = (Math.random() - .5) * sh;
    // cielo (en la gran tormenta: noche → amanecer con arcoíris)
    ctx.drawImage(scen.sky, 0, 0);
    if (scen.skyDawn && finaleDark < 1) {
      ctx.globalAlpha = 1 - finaleDark; ctx.drawImage(scen.skyDawn, 0, 0); ctx.globalAlpha = 1;
      drawRainbow(1 - finaleDark);
    }
    // capas lejanas
    drawLayer(scen.layers[0]);
    if (lv.eruption) drawEruption();
    drawClouds(.3);
    drawLayer(scen.layers[1]);
    drawLayer(scen.layers[2]);
    drawWilds();
    if (lv.fog) drawFog(0);
    drawLayer(scen.layers[3]);
    // oscurecer con tormenta / ceniza
    if (storminess > .01) { ctx.fillStyle = `rgba(20,26,40,${storminess * (lv.finale ? .6 : .5)})`; ctx.fillRect(0, 0, W, H); }
    if (ashiness > .01) { ctx.fillStyle = `rgba(90,60,40,${ashiness * .28})`; ctx.fillRect(0, 0, W, H); }
    ctx.save();
    ctx.translate(Math.round(-cam.x + ox), oy);
    drawStormClouds();
    drawGround();
    drawEquator();
    drawThermals();
    drawLines();
    drawTurbines();
    drawHailClouds();
    drawRoads();
    drawFires(false);
    drawChecks();
    drawCarrion();
    drawFauna();
    drawDogs();
    drawHunters();
    drawStormWarnings(false);
    drawBombs(false);
    drawFeathers();
    drawCliff();
    drawShadows();
    players.forEach(p => drawPlayer(p));
    drawBullets();
    drawBolts();
    drawBombs(true);
    drawBuses();
    drawFires(true);
    drawParticles();
    drawStormWarnings(true);
    ctx.restore();
    drawWater();
    ctx.save();
    ctx.translate(Math.round(-cam.x + ox), oy);
    drawReticles();
    drawLabels();
    drawFloaters();
    ctx.restore();
    drawForeground();
    if (lv.fog) drawFog(1);
    drawRain();
    if (smokiness > .02) { ctx.fillStyle = `rgba(110,100,92,${smokiness * .45})`; ctx.fillRect(0, 0, W, H); }
    drawFlakes();
    drawGusts();
    if (flash > 0) { ctx.fillStyle = `rgba(${flashCol},${flash * .55})`; ctx.fillRect(0, 0, W, H); }
    if (vignette > 0) { const vg = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 950); vg.addColorStop(0, 'rgba(200,0,0,0)'); vg.addColorStop(1, `rgba(190,0,0,${vignette * .55})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
    const lowE = players.some(p => !p.out && p.energy < 25 && state === 'play');
    if (lowE) { const k = .5 + Math.sin(time * 7) * .5; const vg = ctx.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 950); vg.addColorStop(0, 'rgba(255,120,0,0)'); vg.addColorStop(1, `rgba(255,90,0,${.12 + k * .14})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
    drawFlare();
    if (pendingShot) {   // la postal se toma sin el HUD
      const c = makeCanvas(640, 360); c.getContext('2d').drawImage(ctx.canvas, 0, 0, 640, 360);
      shot = { url: c.toDataURL('image/jpeg', .85), caption: pendingShot.caption, pri: pendingShot.pri };
      pendingShot = null; lastShotT = time;
    }
    if (!shot && state === 'play' && levelT > 4) requestShot('Volando sobre ' + lv.name, 1);
    drawHUD();
    if (state === 'countdown') drawCountdown();
  };

  /* ---------- efectos nuevos ---------- */
  function drawRainbow(a) {
    const cx = W * .62, cy = H * 1.02, r0 = 690;
    const cols = ['255,40,40', '255,140,0', '255,230,0', '60,200,60', '40,120,255', '90,40,200', '150,60,220'];
    ctx.save(); ctx.globalAlpha = a * .45; ctx.lineWidth = 16; ctx.filter = 'blur(3px)';
    cols.forEach((c, i) => { ctx.strokeStyle = `rgb(${c})`; ctx.beginPath(); ctx.arc(cx, cy, r0 - i * 15, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); });
    ctx.restore();
  }
  let puffSpr = null;
  function drawEruption() {
    if (!puffSpr) {
      puffSpr = makeCanvas(128, 128); const q = puffSpr.getContext('2d');
      const g = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(70,62,58,.9)'); g.addColorStop(.6, 'rgba(60,54,50,.55)'); g.addColorStop(1, 'rgba(60,54,50,0)');
      q.fillStyle = g; q.fillRect(0, 0, 128, 128);
    }
    const sx = (scen.peakX - cam.x * scen.farF) / 2 * 2, sy = scen.peakTop;
    // brillo del cráter
    const gl = ctx.createRadialGradient(sx, sy, 0, sx, sy, 120 + Math.sin(time * 7) * 10);
    gl.addColorStop(0, 'rgba(255,190,80,.95)'); gl.addColorStop(.25, 'rgba(255,90,20,.55)'); gl.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy, 130, 0, TAU); ctx.fill();
    // lava que baja por la ladera
    ctx.strokeStyle = 'rgba(255,110,30,.75)'; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.moveTo(sx + i * 6, sy + 4); ctx.quadraticCurveTo(sx + i * 30, sy + 50, sx + i * 48 + Math.sin(time) * 2, sy + 110); ctx.stroke(); }
    for (const q of plume) {
      const k = 1 - q.t / q.life, x = sx + q.dx, y = sy + q.dy;
      if (q.lava) { ctx.fillStyle = `rgba(255,${150 + Math.random() * 80 | 0},40,${k})`; ctx.beginPath(); ctx.arc(x, y, q.r, 0, TAU); ctx.fill(); continue; }
      ctx.globalAlpha = Math.min(1, k * 1.4) * .9;
      ctx.drawImage(puffSpr, x - q.r, y - q.r, q.r * 2, q.r * 2);
      if (q.dy > -120) { ctx.globalAlpha = (1 + q.dy / 120) * .35; ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.arc(x, y + q.r * .3, q.r * .6, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function drawWilds() {
    for (const w of wilds) {
      w.a += w.w * (1 / 60);
      const x = w.cx - cam.x * .55 + Math.cos(w.a) * w.rad, y = w.cy + Math.sin(w.a) * w.rad * .3;
      if (x < -120 || x > W + 120) continue;
      const fs = -Math.sin(w.a) >= 0 ? 1 : -1;
      ctx.save(); ctx.globalAlpha = .82 - storminess * .4; ctx.translate(x, y); ctx.scale(fs * w.s, w.s); ctx.rotate(Math.cos(w.a) * .1);
      Condor.drawFlying(ctx, { sex: w.sex, th: .14 + Math.sin(time + w.cx) * .03, fold: 0, curl: 1 });
      ctx.restore();
    }
  }
  function drawEquator() {
    if (equatorX == null || !vis(equatorX, 500)) return;
    const x = equatorX, gy = ground(x);
    const g = ctx.createLinearGradient(x - 70, 0, x + 70, 0);
    g.addColorStop(0, 'rgba(255,210,0,0)'); g.addColorStop(.5, `rgba(255,210,0,${.22 + Math.sin(time * 3) * .06})`); g.addColorStop(1, 'rgba(255,210,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 70, 40, 140, gy - 40);
    ctx.save(); ctx.lineWidth = 8; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -time * 40;
    ctx.strokeStyle = '#ffd100'; ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, gy); ctx.stroke();
    ctx.strokeStyle = '#ce1126'; ctx.lineDashOffset = -time * 40 + 22; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    // monumento a la mitad del mundo (obelisco con globo terráqueo)
    ctx.save(); ctx.translate(x, gy + 4);
    const sg = ctx.createLinearGradient(-26, 0, 26, 0); sg.addColorStop(0, '#d9cbb0'); sg.addColorStop(1, '#9e8f74');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-20, -150); ctx.lineTo(20, -150); ctx.lineTo(34, 0); ctx.fill();
    ctx.fillStyle = '#8c7d64'; ctx.fillRect(-44, -8, 88, 12);
    const gg = ctx.createRadialGradient(-8, -190, 4, 0, -180, 34); gg.addColorStop(0, '#7fd0ff'); gg.addColorStop(1, '#1d5f9a');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -180, 30, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -180, 12, 30, 0, 0, TAU); ctx.moveTo(-30, -180); ctx.lineTo(30, -180); ctx.stroke();
    ctx.strokeStyle = '#ffd100'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-34, -180); ctx.lineTo(34, -180); ctx.stroke();
    ctx.restore();
    // cartel
    ctx.font = 'bold 44px Trebuchet MS, Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,.6)';
    ctx.strokeText("LATITUD 0° 0' 0\"", x, 340); ctx.fillStyle = '#ffd84d'; ctx.fillText("LATITUD 0° 0' 0\"", x, 340);
    ctx.font = 'bold 30px Trebuchet MS, Verdana, sans-serif';
    ctx.strokeText('◀ SUR', x - 120, 390); ctx.fillStyle = '#fff'; ctx.fillText('◀ SUR', x - 120, 390);
    ctx.strokeText('NORTE ▶', x + 130, 390); ctx.fillText('NORTE ▶', x + 130, 390);
  }
  function drawFauna() {
    for (const a of animals) {
      if (a.gone || !vis(a.x, 120)) continue;
      ctx.save(); ctx.translate(a.x, ground(a.x) + 4 + a.y);
      ctx.scale(a.dir, 1);
      Fauna.draw(ctx, a.kind, { ph: a.ph, mode: a.mode, t: time + a.home, k: a.k });
      ctx.restore();
    }
  }
  function drawBombs(top) {
    for (const v of volcanos) {
      if (v.rock && !top && vis(v.sign)) Props.drawWarnSign(ctx, v.sign, ground(v.sign) + 4, '🪨');
      for (const b of v.bombs) {
      const u = clamp(b.t / b.dur, 0, 1);
      if (b.rock) {   // derrumbe: sombra que crece en el suelo + roca que cae
        if (!top) { const r = lerp(30, 70, u); ctx.fillStyle = `rgba(30,20,10,${.15 + u * .35})`; ctx.beginPath(); ctx.ellipse(b.tx, b.ty, r, r * .3, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = `rgba(255,200,60,${.5 + Math.sin(time * 16) * .4})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(b.tx, b.ty, 75, 22, 0, 0, TAU); ctx.stroke(); }
        else if (u < 1) {
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.t * 5);
          const g = ctx.createRadialGradient(-b.r * .3, -b.r * .3, 2, 0, 0, b.r); g.addColorStop(0, '#9a8f84'); g.addColorStop(1, '#4a423b');
          ctx.fillStyle = g; ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, rr = b.r * (.8 + ((k * 37) % 5) * .06); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = 'rgba(160,140,120,.35)'; ctx.lineWidth = b.r; ctx.beginPath(); ctx.moveTo(b.x, b.y - 10); ctx.lineTo(b.x, b.y - 90); ctx.stroke();
        }
        continue;
      }
      if (!top) {   // aviso: círculo rojo en el suelo que se cierra
        const r = lerp(110, 60, u), pul = .5 + Math.sin(time * 18) * .5;
        ctx.strokeStyle = `rgba(255,50,30,${.55 + pul * .4})`; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.ellipse(b.tx, b.ty, r, r * .28, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = `rgba(255,80,30,${.18 + u * .25})`; ctx.beginPath(); ctx.ellipse(b.tx, b.ty, r, r * .28, 0, 0, TAU); ctx.fill();
        ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffdd33'; ctx.fillText('⚠', b.tx, b.ty - 34);
      } else if (u < 1) {   // roca ardiente con estela
        const pu = Math.max(0, u - .07), px = lerp(b.sx, b.tx, pu), py = lerp(b.sy, b.ty, pu * pu);
        const tg = ctx.createLinearGradient(px, py, b.x, b.y); tg.addColorStop(0, 'rgba(255,120,20,0)'); tg.addColorStop(1, 'rgba(255,190,60,.9)');
        ctx.strokeStyle = tg; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(b.x, b.y); ctx.stroke();
        const g = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, 34); g.addColorStop(0, 'rgba(255,230,150,.9)'); g.addColorStop(.4, 'rgba(255,110,20,.5)'); g.addColorStop(1, 'rgba(255,60,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, 34, 0, TAU); ctx.fill();
        ctx.fillStyle = '#2a1d18'; ctx.beginPath(); ctx.arc(b.x, b.y, 15, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.t * 9);
        ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 2.2; ctx.beginPath();
        ctx.moveTo(-11, -4); ctx.lineTo(-4, -1); ctx.lineTo(-6, 7); ctx.moveTo(-4, -1); ctx.lineTo(5, -9); ctx.moveTo(2, 3); ctx.lineTo(11, 5); ctx.stroke();
        ctx.restore();
      }
      }
    }
  }
  function drawTurbines() {
    for (const tb of turbines) { if (vis(tb.x, 300)) Props.drawTurbine(ctx, tb.x, ground(tb.x) + 6, tb.ang, 560, 210); }
  }
  function drawHailClouds() {
    for (const hz of hails) {
      if (!vis(hz.x0, 400) && !vis(hz.x1, 400)) continue;
      if (!hz.clouds) { const r = mulberry32(hz.x0 | 0); hz.clouds = []; for (let x = hz.x0 - 100; x < hz.x1; x += 340) hz.clouds.push({ spr: Props.cloudSprite(440, 190, (x | 0) % 97, 'storm'), x, y: 10 + r() * 40 }); }
      for (const c of hz.clouds) ctx.drawImage(c.spr, c.x, c.y);
      Props.drawWarnSign(ctx, hz.x0 - 60, ground(hz.x0 - 60) + 4, '🧊');
    }
  }
  function drawRoads() {
    for (const r of roads) {
      if (!vis(r.x0, 200) && !vis(r.x1, 200)) continue;
      ctx.fillStyle = '#4a4a4c';
      ctx.beginPath();
      for (let x = r.x0; x <= r.x1; x += 20) ctx.lineTo(x, ground(x) - 2);
      for (let x = r.x1; x >= r.x0; x -= 20) ctx.lineTo(x, ground(x) + 20);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd100'; ctx.lineWidth = 3; ctx.setLineDash([26, 22]);
      ctx.beginPath(); for (let x = r.x0; x <= r.x1; x += 20) ctx.lineTo(x, ground(x) + 9); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#e8e8e2'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = r.x0; x <= r.x1; x += 20) ctx.lineTo(x, ground(x)); ctx.stroke();
      Props.drawWarnSign(ctx, r.x0 - 40, ground(r.x0 - 40) + 4, '🚌');
      if (r.warn && !r.bus) {   // luz de los faros que se acerca
        const ex = Math.min(r.x1 + 200, cam.x + W - 20), gy = ground(ex);
        const lg = ctx.createRadialGradient(ex, gy - 30, 5, ex, gy - 30, 220); lg.addColorStop(0, `rgba(255,245,190,${.5 + Math.sin(time * 14) * .2})`); lg.addColorStop(1, 'rgba(255,245,190,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(ex, gy - 30, 220, 0, TAU); ctx.fill();
        ctx.font = 'bold 46px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffdd33'; ctx.fillText('⚠ 🚌', ex - 120, gy - 160);
      }
    }
  }
  function drawBuses() {
    for (const r of roads) if (r.bus) Props.drawBus(ctx, r.bus.x, ground(r.bus.x) + 10, r.bus.t, true);
  }
  let smokeSpr = null;
  function drawFires(top) {
    for (const f of fires) {
      if (!vis(f.x0, 500) && !vis(f.x1, 500)) continue;
      if (!top) {
        // pajonal quemado
        ctx.fillStyle = 'rgba(25,18,12,.75)'; ctx.beginPath();
        for (let x = f.x0 - 60; x <= f.x1 + 60; x += 20) ctx.lineTo(x, ground(x) - 4); for (let x = f.x1 + 60; x >= f.x0 - 60; x -= 20) ctx.lineTo(x, ground(x) + 16); ctx.closePath(); ctx.fill();
        const gl = ctx.createLinearGradient(0, ground(f.x0) - 160, 0, ground(f.x0)); gl.addColorStop(0, 'rgba(255,120,30,0)'); gl.addColorStop(1, `rgba(255,120,30,${.3 + Math.sin(time * 8) * .05})`);
        ctx.fillStyle = gl; ctx.fillRect(f.x0 - 60, ground(f.x0) - 160, f.x1 - f.x0 + 120, 170);
        Props.drawFlames(ctx, f.x0, f.x1, ground, time);
        Props.drawWarnSign(ctx, f.x0 - 140, ground(f.x0 - 140) + 4, '🔥');
      } else {
        if (!smokeSpr) { smokeSpr = makeCanvas(128, 128); const q = smokeSpr.getContext('2d'); const g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(120,112,104,.75)'); g.addColorStop(.6, 'rgba(110,102,96,.4)'); g.addColorStop(1, 'rgba(110,102,96,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }
        for (const q of f.puffs) { const k = 1 - q.t / q.life; ctx.globalAlpha = Math.min(1, k * 1.5) * Math.min(1, q.t * 2); ctx.drawImage(smokeSpr, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); }
        ctx.globalAlpha = 1;
      }
    }
  }
  function drawDogs() {
    for (const d of dogs) {
      if (!vis(d.x, 120)) continue;
      ctx.save(); ctx.translate(d.x, ground(d.x) + 4); ctx.scale(d.dir, 1);
      Fauna.draw(ctx, 'perro', { ph: d.ph, mode: d.mode });
      ctx.restore();
      if (d.mode === 'run' && Math.sin(time * 9 + d.home) > .7) { ctx.font = 'bold 28px Trebuchet MS'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeText('¡GUAU!', d.x, ground(d.x) - 70); ctx.fillStyle = '#fff'; ctx.fillText('¡GUAU!', d.x, ground(d.x) - 70); }
    }
  }
  function drawWater() {
    for (const L of lakes) {
      if (L.wx0 == null) continue;
      const x0 = Math.max(0, Math.floor(L.wx0 - cam.x)), x1 = Math.min(W, Math.ceil(L.wx1 - cam.x));
      const w = x1 - x0, sy = Math.round(L.y), hgt = H - sy;
      if (w <= 0 || hgt <= 0) continue;
      // reflejo real de la escena (montañas, cielo, cóndores) volteado y ondulado
      if (!reflBuf || reflBuf.width < W || reflBuf.height < hgt) reflBuf = makeCanvas(W, Math.max(hgt, 200));
      const rb = reflBuf.getContext('2d');
      rb.clearRect(0, 0, W, hgt);
      rb.drawImage(ctx.canvas, x0, sy - hgt, w, hgt, x0, 0, w, hgt);
      // forma de la laguna: entre la superficie y el fondo (orillas en pendiente)
      ctx.save(); ctx.beginPath(); ctx.moveTo(L.wx0 - cam.x, sy);
      for (let wx = L.wx0; wx <= L.wx1; wx += 6) ctx.lineTo(wx - cam.x, Math.min(H + 2, ground(wx)));
      ctx.lineTo(L.wx1 - cam.x, sy); ctx.closePath(); ctx.clip();
      const base = hex(lv.water || '#4d7fa0');
      const g = ctx.createLinearGradient(0, sy, 0, H);
      g.addColorStop(0, rgbStr(mixRGB(base, [255, 255, 255], .2))); g.addColorStop(1, rgbStr(mixRGB(base, [0, 0, 0], .5)));
      ctx.fillStyle = g; ctx.fillRect(x0, sy, w, hgt);
      ctx.globalAlpha = .55;
      for (let yy = 0; yy < hgt; yy += 3) {
        const off = Math.sin(yy * .28 + time * 2.6) * (1 + yy * .06);
        ctx.drawImage(reflBuf, x0, hgt - yy - 3, w, 3, x0 + off, sy + yy, w, 3);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = rgbStr(base, .28); ctx.fillRect(x0, sy, w, hgt);
      // ondas y destellos del sol
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 18; i++) {
        const yy = sy + 6 + ((i * 37) % Math.max(1, hgt - 10)), xx = x0 + ((i * 173 + time * 18) % w);
        ctx.beginPath(); ctx.moveTo(xx - 22, yy); ctx.quadraticCurveTo(xx, yy - 3, xx + 22, yy); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,240,.8)';
      for (let i = 0; i < 26; i++) { if (Math.sin(time * 6 + i * 7.3) < .6) continue; const xx = x0 + (i * 211) % w, yy = sy + 4 + (i * 29) % Math.max(1, hgt * .5); ctx.fillRect(xx, yy, 3, 2); }
      // orilla
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x0, sy, w, 2);
      ctx.restore();
    }
  }
  function drawFlakes() {
    const snowy = lv.snowfall, ash = ashiness > .05;
    if (!snowy && !ash) return;
    ctx.fillStyle = snowy ? 'rgba(255,255,255,.85)' : `rgba(70,60,55,${ashiness * .8})`;
    const n = snowy ? 150 : Math.round(170 * ashiness);
    for (let i = 0; i < n; i++) {
      const x = ((i * 97.3 + time * (snowy ? 25 : 60) + Math.sin(time * .8 + i) * 30) % (W + 40) + W + 40) % (W + 40) - 20;
      const y = (i * 53.1 + time * (38 + (i % 5) * 12)) % (H + 20) - 10;
      ctx.beginPath(); ctx.arc(x, y, 1.4 + (i % 3), 0, TAU); ctx.fill();
    }
  }
  function drawGusts() {
    // ventisca: partículas arrastradas por el viento (nieve, lluvia, pajas u hojas según la ruta)
    if (gustK > .3 && state === 'play') {
      const n = Math.round(gustK * 3);
      for (let k = 0; k < n; k++) {
        const snow = lv.snowfall || lv.snowLine && lv.peak !== 'none' && lv.alt > 4000;
        particles.push({ x: cam.x + (gustDir < 0 ? W + 20 : -20), y: 120 + rnd() * (H - 200), vx: gustDir * (900 + rnd() * 500), vy: (rnd() - .3) * 120, t: 0, life: 2.2, type: snow ? 'puff' : 'leaf', rot: rnd() * 6, vr: (rnd() - .5) * 14, size: 3, col: lv.biome === 'bosque' ? '#4f7a3a' : ['#c4ae64', '#9aa860', '#b39f62'][Math.floor(rnd() * 3)] });
      }
    }
    if (gustK < .04) return;
    ctx.strokeStyle = `rgba(235,242,255,${.45 * gustK})`; ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const y = 90 + (i * 61.7) % (H - 160), len2 = 90 + (i % 4) * 50;
      const x = (((i * 211.3 + time * 1500 * (gustDir < 0 ? 1 : -1) * (gustDir < 0 ? -1 : 1)) % (W + 400)) + W + 400) % (W + 400) - 200;
      ctx.lineWidth = 1.5 + (i % 3);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len2 / 2, y - 6, x + len2, y + Math.sin(time * 4 + i) * 6); ctx.stroke();
    }
    if (gustK > .3) {
      ctx.font = 'bold 70px sans-serif'; ctx.textAlign = 'center'; ctx.globalAlpha = gustK;
      ctx.fillText('💨', gustDir < 0 ? W - 90 : 90, H / 2); ctx.globalAlpha = 1;
    }
  }
  function drawFlare() {
    let k = (1 - storminess) * (lv.eruption ? .4 : 1);
    if (lv.finale) k = (1 - finaleDark) * .9;
    if (k < .05) return;
    const sxp = lv.finale ? W * .22 : W * lv.sun[0], syp = lv.finale ? H * .5 : H * lv.sun[1];
    const cx = W / 2, cy = H / 2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // rayos en estrella del sol
    ctx.strokeStyle = `rgba(255,245,220,${.06 * k})`; ctx.lineWidth = 2;
    if (!lv.finale) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI + time * .05; ctx.beginPath(); ctx.moveTo(sxp - Math.cos(a) * 110, syp - Math.sin(a) * 110); ctx.lineTo(sxp + Math.cos(a) * 110, syp + Math.sin(a) * 110); ctx.stroke(); }
    const pts = [[.35, 34, '255,210,150', .1], [.6, 16, '170,220,255', .14], [.85, 52, '255,170,110', .07], [1.25, 26, '190,255,190', .09], [1.55, 80, '255,225,200', .05], [1.75, 12, '200,200,255', .12]];
    for (const [t, r, col, a] of pts) {
      const x = sxp + (cx - sxp) * t, y = syp + (cy - syp) * t;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${col},${a * k})`); g.addColorStop(.7, `rgba(${col},${a * k * .6})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawLayer(L) {
    const sx = cam.x * L.f / L.scale, sw = W / L.scale;
    const avail = Math.min(sw, L.c.width - sx);
    ctx.drawImage(L.c, sx, 0, avail, L.c.height, 0, L.y, avail * L.scale, L.c.height * L.scale);
  }
  function drawClouds() {
    for (const c of scen.clouds) {
      const x = c.x - cam.x * c.f + (time * c.drift) % 4000;
      const w = c.spr.width * c.s, h = c.spr.height * c.s;
      if (x > W + 50 || x + w < -50) continue;
      ctx.globalAlpha = c.a * (1 - storminess * .6);
      ctx.drawImage(c.spr, x, c.y, w, h);
    }
    ctx.globalAlpha = 1;
  }
  let fogSpr = null;
  function drawFog(front) {
    if (!fogSpr) {   // niebla suave pre-renderizada (sin bordes duros)
      fogSpr = makeCanvas(1200, 260); const f = fogSpr.getContext('2d'), r = mulberry32(5);
      for (let i = 0; i < 60; i++) {
        const x = 100 + r() * 1000, y = 90 + r() * 80, rad = 60 + r() * 110;
        const g = f.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, 'rgba(238,242,242,.22)'); g.addColorStop(1, 'rgba(238,242,242,0)');
        f.fillStyle = g; f.beginPath(); f.arc(x, y, rad, 0, TAU); f.fill();
      }
    }
    for (let i = 0; i < 3; i++) {
      const y = (front ? 560 : 420) + i * 90;
      const off = ((time * (14 + i * 6) - cam.x * (front ? 1.15 : .55) + i * 400) % 1200 + 1200) % 1200;
      ctx.globalAlpha = front ? .55 : .9;
      for (let x = -1200; x < W + 1200; x += 1200) ctx.drawImage(fogSpr, x + off, y - 130);
    }
    ctx.globalAlpha = 1;
  }
  function drawGround() {
    for (const ch of scen.chunks) {
      if (ch.x > cam.x + W || ch.x + ch.c.width < cam.x) continue;
      ctx.drawImage(ch.c, ch.x, ch.y);
    }
  }
  function drawForeground() {
    for (const f of scen.fg) {
      const x = f.x - cam.x * 1.3;
      if (x > W || x + f.w < -10) continue;
      ctx.globalAlpha = .9;
      // el pasto del primer plano se mece con el viento (y más con las ráfagas)
      const sway = Math.sin(time * 1.7 + f.seed) * .06 + gustDir * gustK * .22;
      ctx.save(); ctx.translate(x, H); ctx.transform(1, 0, -sway, 1, 0, 0);
      ctx.drawImage(scen.fgSprite, 0, -f.h, f.w, f.h); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  const vis = (x, m = 300) => x > cam.x - m && x < cam.x + W + m;

  function drawThermals() {
    for (const t of thermals) {
      if (!vis(t.x)) continue;
      const gy = ground(t.x);
      // columna de calor (brillo ondulante)
      const g = ctx.createLinearGradient(0, t.top, 0, gy);
      g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(.6, 'rgba(255,235,190,.10)'); g.addColorStop(1, 'rgba(255,220,160,.2)');
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let y = gy; y > t.top; y -= 20) { const r = lerp(30, t.w * .6, 1 - (y - t.top) / (gy - t.top)) * (1 - (gy - y) / (gy - t.top) * .3) + 20; ctx.lineTo(t.x - r + Math.sin(y * .03 + time * 3) * 8, y); }
      for (let y = t.top; y <= gy; y += 20) { const r = lerp(30, t.w * .6, 1 - (y - t.top) / (gy - t.top)) * (1 - (gy - y) / (gy - t.top) * .3) + 20; ctx.lineTo(t.x + r + Math.sin(y * .03 + time * 3 + 2) * 8, y); }
      ctx.fill();
      // torbellino: espirales y partículas girando (polvo, pajitas, hojas)
      const N = 90;
      for (let i = 0; i < N; i++) {
        const h = ((i / N + time * .12 + t.phase) % 1);
        const y = gy - h * (gy - t.top);
        const r = lerp(18, t.w * .62, Math.pow(h, .7));
        const a = time * (4.5 - h * 2) + i * 2.399;
        const x = t.x + Math.cos(a) * r;
        const front = Math.sin(a);
        const al = (.25 + .45 * (front * .5 + .5)) * (1 - h * .6) * (h < .05 ? h * 20 : 1);
        const kind = i % 5;
        if (kind < 3) { ctx.fillStyle = `rgba(${150 + kind * 20},${125 + kind * 15},90,${al})`; ctx.beginPath(); ctx.arc(x, y, 2 + (1 - h) * 3 + front, 0, TAU); ctx.fill(); }
        else { ctx.strokeStyle = kind === 3 ? `rgba(210,190,110,${al})` : `rgba(110,140,60,${al})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a + 1.6) * 9, y + Math.sin(a * 2) * 4); ctx.stroke(); }
      }
      ctx.strokeStyle = 'rgba(255,250,235,.28)'; ctx.lineWidth = 2.5;
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        for (let k = 0; k <= 40; k++) {
          const h = k / 40, y = gy - h * (gy - t.top), r = lerp(16, t.w * .6, Math.pow(h, .7));
          const a = h * 14 - time * 4 + s * 2.1;
          ctx.lineTo(t.x + Math.cos(a) * r, y + Math.sin(a) * r * .12);
        }
        ctx.stroke();
      }
      // un cóndor silvestre siempre comparte la térmica
      { const a = time * .55 + t.phase, wx = t.x + Math.cos(a) * 95, wy = t.top + 150 + Math.sin(a * .5) * 50, fs = -Math.sin(a) >= 0 ? 1 : -1;
        ctx.save(); ctx.translate(wx, wy); ctx.scale(fs * .5, .5); ctx.rotate(.08 * Math.cos(a)); Condor.drawFlying(ctx, { sex: t.phase > 5 ? 'f' : 'm', th: .17, fold: 0, curl: 1 }); ctx.restore(); }
      // polvo en la base
      ctx.fillStyle = 'rgba(170,140,100,.25)';
      ctx.beginPath(); ctx.ellipse(t.x, gy - 4, 60 + Math.sin(time * 5) * 6, 12, 0, 0, TAU); ctx.fill();
      // flecha guía
      const ay = t.top + 60 + Math.sin(time * 3) * 10;
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath(); ctx.moveTo(t.x, ay - 22); ctx.lineTo(t.x + 18, ay); ctx.lineTo(t.x + 7, ay); ctx.lineTo(t.x + 7, ay + 18); ctx.lineTo(t.x - 7, ay + 18); ctx.lineTo(t.x - 7, ay); ctx.lineTo(t.x - 18, ay); ctx.closePath(); ctx.fill();
    }
  }
  function drawLines() {
    const SS = Props.SS;
    for (const L of lines) {
      if (!vis(L.towers[0], 1500) && !vis(L.towers[2], 300)) continue;
      L.towers.forEach(tx => ctx.drawImage(pylon.c, tx - pylon.ax, ground(tx) - pylon.ay, pylon.w, pylon.h));
      for (const c of L.cables) {
        ctx.strokeStyle = c.guard ? '#3c3f44' : '#2b2d31'; ctx.lineWidth = c.guard ? 2 : 3;
        ctx.beginPath();
        for (let x = c.x0; x <= c.x1; x += 16) ctx.lineTo(x, cableY(c, x));
        ctx.lineTo(c.x1, cableY(c, c.x1)); ctx.stroke();
        if (L.hitFx > 0) { ctx.strokeStyle = `rgba(160,220,255,${L.hitFx})`; ctx.lineWidth = 6; ctx.stroke(); }
        // desviadores de vuelo (bolas naranjas que ayudan a las aves a ver el cable)
        if (c.guard) {
          for (let x = c.x0 + 90; x < c.x1 - 40; x += 120) { const y = cableY(c, x); ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.arc(x, y + 6, 9, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(x - 3, y + 3, 3, 0, TAU); ctx.fill(); }
        }
      }
      // chispas eléctricas ocasionales
      if (Math.random() < .04) { const c = L.cables[1 + Math.floor(Math.random() * 2)]; const x = lerp(c.x0, c.x1, Math.random()); burst(x, cableY(c, x), 'spark', 3); }
    }
  }
  function drawChecks() {
    for (const c of checks) {
      if (!vis(c.x)) continue;
      const s = c.on ? apOn : apOff, gy = ground(c.x);
      ctx.drawImage(s.c, c.x - s.ax, gy - s.ay + 6, s.w, s.h);
      Props.drawFlag(ctx, c.x + 2, gy - s.ay + 12, time, c.on);
    }
  }
  function drawCarrion() {
    for (const c of carr) {
      if (!vis(c.x)) continue;
      const gy = ground(c.x);
      if (c.eaten === true) { const b = Props.bonesSprite(); ctx.drawImage(b.c, c.x - b.ax * 1.3, gy - b.ay * 1.3 + 8, b.w * 1.3, b.h * 1.3); continue; }
      const s = Props.carcassSprite(c.kind, c.poison);
      if (!c.poison) {   // brillo de "comida" + moscas (realismo)
        const g = ctx.createRadialGradient(c.x, gy - 10, 10, c.x, gy - 10, 110);
        g.addColorStop(0, `rgba(255,230,120,${.22 + Math.sin(time * 3) * .06})`); g.addColorStop(1, 'rgba(255,230,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(c.x, gy - 10, 120, 50, 0, 0, TAU); ctx.fill();
      }
      const K = 1.35;
      ctx.drawImage(s.c, c.x - s.ax * K, gy - s.ay * K + 8, s.w * K, s.h * K);
      if (c.poison) {
        // vapores tóxicos verdes
        for (let i = 0; i < 9; i++) {
          const h = (time * .35 + i / 9) % 1;
          const x = c.x - 50 + (i * 29) % 120 + Math.sin(time * 2 + i) * 10 * h;
          const y = gy - 30 - h * 140;
          ctx.fillStyle = `rgba(120,255,60,${(1 - h) * .35})`;
          ctx.beginPath(); ctx.arc(x, y, 10 + h * 26, 0, TAU); ctx.fill();
        }
        if (Math.random() < .1) Sfx.bubble(pan(c.x));
      } else {
        // moscas
        ctx.fillStyle = '#111';
        for (let i = 0; i < 4; i++) { const a = time * (5 + i) + i * 2; ctx.beginPath(); ctx.arc(c.x + Math.cos(a) * 40, gy - 55 + Math.sin(a * 1.3) * 14, 2, 0, TAU); ctx.fill(); }
      }
    }
  }
  function drawHunters() {
    for (const h of hunters) {
      if (!vis(h.x, 900)) continue;
      const gy = ground(h.x);
      // zona de peligro: brillo rojizo suave cerca del suelo (sin bordes duros)
      const zg = ctx.createLinearGradient(h.zone0, 0, h.zone1, 0);
      zg.addColorStop(0, 'rgba(220,40,40,0)'); zg.addColorStop(.2, 'rgba(220,40,40,.07)'); zg.addColorStop(.8, 'rgba(220,40,40,.07)'); zg.addColorStop(1, 'rgba(220,40,40,0)');
      ctx.fillStyle = zg; ctx.fillRect(h.zone0, gy - 160, h.zone1 - h.zone0, 170);
      Props.drawWarnSign(ctx, h.sign, ground(h.sign) + 4, 'hunter');
      h.recoil = Math.max(0, (h.recoil || 0) - 1 / 60 * 4); h.flashT = Math.max(0, (h.flashT || 0) - 1 / 60);
      Props.drawHunter(ctx, h.x - h.recoil * 6, gy + 4, h.aim - h.recoil * .25, time, h.flashT > 0 ? 'fire' : '');
      if (h.flashT > 0) {   // destello del disparo ilumina alrededor
        const mx = h.x + Math.cos(h.aim) * 60, my = gy - 46 + Math.sin(h.aim) * 60;
        const fg = ctx.createRadialGradient(mx, my, 0, mx, my, 160); fg.addColorStop(0, 'rgba(255,240,180,.85)'); fg.addColorStop(.3, 'rgba(255,190,80,.35)'); fg.addColorStop(1, 'rgba(255,170,60,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(mx, my, 160, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(mx, my); ctx.rotate(h.aim); ctx.fillStyle = 'rgba(255,250,210,.95)';
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(46, 0); ctx.lineTo(0, 9); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(18, -22); ctx.lineTo(14, 0); ctx.lineTo(18, 22); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
  }
  function drawReticles() {
    for (const h of hunters) {
      if (h.st === 'track' || h.st === 'lock') {
        const lock = h.st === 'lock';
        const r = lock ? 34 : lerp(70, 40, clamp(h.t / lv.hunterLock, 0, 1));
        Props.drawReticle(ctx, h.rx, h.ry, r, lock ? '#ff2a2a' : '#ffe14d', time);
        if (lock) {
          ctx.font = 'bold 40px Trebuchet MS, Verdana, sans-serif'; ctx.textAlign = 'center';
          ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.strokeText('¡B!', h.rx, h.ry - 52); ctx.fillStyle = '#ff4040'; ctx.fillText('¡B!', h.rx, h.ry - 52);
        }
        // línea de mira tenue
        ctx.strokeStyle = lock ? 'rgba(255,40,40,.35)' : 'rgba(255,225,80,.18)'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
        ctx.beginPath(); ctx.moveTo(h.x + Math.cos(h.aim) * 56, ground(h.x) - 46 + Math.sin(h.aim) * 56); ctx.lineTo(h.rx, h.ry); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }
  function drawBullets() {
    for (const b of bullets) {
      const u = clamp(b.t / b.dur, 0, 1);
      const tx = lerp(b.sx, b.tx, Math.max(0, u - .12)), ty = lerp(b.sy, b.ty, Math.max(0, u - .12));
      const g = ctx.createLinearGradient(tx, ty, b.x, b.y); g.addColorStop(0, 'rgba(255,230,150,0)'); g.addColorStop(1, 'rgba(255,250,220,1)');
      ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
      // estela de aire alrededor del proyectil
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(lerp(tx, b.x, .5), lerp(ty, b.y, .5)); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  function drawStormClouds() {
    for (const s of storms) {
      if (!vis(s.x0, 600) && !vis(s.x1, 600)) continue;
      for (const c of s.clouds) ctx.drawImage(c.spr, c.x, c.y);
      // brillo interno al cargar el rayo (sin parpadeo aleatorio)
      if (s.warn) {
        const k = s.warn.t / s.warn.dur;
        const g = ctx.createRadialGradient(s.warn.x, 160, 10, s.warn.x, 160, 220);
        g.addColorStop(0, `rgba(255,250,200,${.25 + k * .45})`); g.addColorStop(1, 'rgba(255,250,200,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s.warn.x, 160, 240, 110, 0, 0, TAU); ctx.fill();
      }
      Props.drawWarnSign(ctx, s.x0 - 160, ground(s.x0 - 160) + 4, 'storm');
    }
  }
  function drawStormWarnings(top) {
    for (const s of storms) {
      if (!s.warn) continue;
      const x = s.warn.x, gy = ground(x), k = s.warn.t / s.warn.dur;
      if (!top) {
        // columna de aviso amarilla con rayas que bajan
        const g = ctx.createLinearGradient(x - 60, 0, x + 60, 0);
        g.addColorStop(0, 'rgba(255,220,0,0)'); g.addColorStop(.5, `rgba(255,220,0,${.18 + k * .22})`); g.addColorStop(1, 'rgba(255,220,0,0)');
        ctx.fillStyle = g; ctx.fillRect(x - 60, 170, 120, gy - 170);
        ctx.save(); ctx.beginPath(); ctx.rect(x - 58, 170, 116, gy - 170); ctx.clip();
        ctx.strokeStyle = `rgba(255,230,60,${.35 + k * .3})`; ctx.lineWidth = 8;
        const off = (time * 220) % 60;
        for (let y = 150 + off; y < gy; y += 60) { ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.lineTo(x + 60, y + 40); ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = `rgba(255,220,0,${.4 + k * .4})`; ctx.beginPath(); ctx.ellipse(x, gy - 2, 70, 14, 0, 0, TAU); ctx.fill();
      } else {
        // ícono de rayo con reloj circular
        const iy = 340;
        ctx.fillStyle = 'rgba(20,20,30,.75)'; ctx.beginPath(); ctx.arc(x, iy, 40, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#ffd400'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x, iy, 40, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
        Props.drawBoltIcon(ctx, x, iy, 26 + Math.sin(time * 20) * 2 * k);
      }
    }
  }
  function drawBolts() {
    for (const s of storms) if (s.bolt) Props.drawBolt(ctx, s.bolt, clamp(s.boltT / .32, 0, 1));
  }
  function drawRain() {
    if (storminess < .05) return;
    ctx.strokeStyle = `rgba(190,205,230,${.35 * storminess})`; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 220 * storminess; i++) {
      const x = ((i * 137.5 + time * 260) % (W + 100)) - 50;
      const y = ((i * 91.3 + time * 1100) % (H + 60)) - 30;
      ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 30);
    }
    ctx.stroke();
  }
  function drawFeathers() {
    const s = Props.featherSprite();
    for (const f of feathers) {
      if (f.got || !vis(f.x)) continue;
      const y = f.y + Math.sin(time * 2 + f.ph) * 8;
      ctx.save(); ctx.translate(f.x, y); ctx.rotate(Math.sin(time * 1.5 + f.ph) * .3);
      ctx.globalAlpha = .35; ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.drawImage(s.c, -30, -30, 60, 60);
      ctx.restore();
    }
  }
  function drawCliff() {
    if (!vis(cliffX, 200) && !vis(cliffX + cliff.w, 0)) return;
    const top = H - cliff.h;
    ctx.drawImage(cliff.c, cliffX, top);
    // pareja esperando y pollito
    const ly = top + cliff.ledgeY;
    ctx.save(); ctx.translate(cliffX + 540, ly); ctx.scale(-.92, .92);
    const other = players[0] ? (players[0].sex === 'm' ? 'f' : 'm') : 'f';
    Condor.drawStanding(ctx, { sex: other, mode: state === 'landing' || state === 'done' ? 'walk' : 'stand', ph: time * 2 });
    ctx.restore();
    const feedK = Math.max(0, ...players.map(p => p.feeding || 0));
    Condor.drawChick(ctx, cliffX + 445, ly + 2, 1.15, time * (1 + feedK * 3));
    if (feedK > .2) {   // el pichón pide comida batiendo sus alitas
      ctx.fillStyle = '#a9a49b';
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(cliffX + 445 + sd * 10, ly - 22); ctx.rotate(sd * (.6 + Math.sin(time * 26) * .5)); ctx.beginPath(); ctx.ellipse(sd * 10, 0, 14, 5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    }
    // estrella de meta
    if (state === 'play') {
      const y = ly - 150 + Math.sin(time * 3) * 8;
      ctx.font = 'bold 34px Trebuchet MS, Verdana, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeText('¡NIDO EN LA CUEVA!', cliffX + 430, y); ctx.fillStyle = '#ffe066'; ctx.fillText('¡NIDO EN LA CUEVA!', cliffX + 430, y);
    }
  }
  function drawShadows() {
    for (const p of players) {
      if (p.out || p.mode !== 'air') continue;
      const gy = surf(p.x), d = gy - p.y;
      if (d > 600) continue;
      const a = clamp(1 - d / 600, 0, 1) * .35;
      ctx.fillStyle = `rgba(0,0,0,${a})`;
      ctx.beginPath(); ctx.ellipse(p.x, gy + 2, 90 * (1 - d / 1400), 10, 0, 0, TAU); ctx.fill();
    }
  }
  function drawPlayer(p) {
    if (p.out) return;
    const blink = p.inv > 0 && p.inv < 50 && Math.floor(time * 12) % 2 === 0 && state === 'play';
    let fs = p.facing;
    if (p.turnT > 0) { const k = 1 - p.turnT / .28; fs = p.facing * lerp(-1, 1, k); if (Math.abs(fs) < .14) fs = .14 * (p.facing); }
    const S = p.mode === 'air' || p.mode === 'hurt' ? SCALE[p.sex] : GSCALE[p.sex];
    // estela de la esquiva
    if (p.dashT > 0) {
      p.trail.forEach((t, i) => {
        ctx.save(); ctx.globalAlpha = .18 * (1 - i / 6); ctx.translate(t[0], t[1]); ctx.scale(fs * S, S); ctx.rotate(p.pitch);
        Condor.drawFlying(ctx, { sex: p.sex, th: p.th, fold: p.fold, curl: 0, tail: p.tail }); ctx.restore();
      });
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3;
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(p.x - p.dashDir * 70, p.y + k * 18); ctx.lineTo(p.x - p.dashDir * 190, p.y + k * 18); ctx.stroke(); }
    }
    ctx.save();
    if (blink) ctx.globalAlpha = .4;
    ctx.translate(p.x, p.y);
    if (p.sickT > 0) {   // aura verde de envenenado
      const g = ctx.createRadialGradient(0, -20, 10, 0, -20, 110);
      g.addColorStop(0, `rgba(120,255,60,${p.sickT * .12})`); g.addColorStop(1, 'rgba(120,255,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -20, 110, 0, TAU); ctx.fill();
    }
    p.flash = Math.max(0, (p.flash || 0) - 1 / 60 * 3);
    if (p.mode === 'air' || p.mode === 'hurt' || p.mode === 'exhausted') {
      ctx.scale(fs * S, S);
      ctx.rotate(p.mode === 'hurt' ? p.spin : p.mode === 'exhausted' ? p.pitch + p.spin : p.pitch);
      Condor.drawFlying(ctx, { sex: p.sex, th: p.mode === 'hurt' ? .9 : p.th, fold: p.mode === 'hurt' ? .3 : p.fold, curl: p.curl, tail: p.tail, legs: p.legs, mouth: p.mode === 'hurt' ? 2 : 0, food: p.carry && p.mode !== 'hurt' ? time + p.i : 0 });
    } else {
      ctx.scale(fs * S, S);
      const feeding = p.auto && p.auto.landed && p.feeding > 0;
      const mode = p.mode === 'eat' || feeding ? 'eat' : (p.auto && p.auto.landed) ? 'stand' : Math.abs(p.vx) > 190 ? 'run' : Math.abs(p.vx) > 15 ? 'walk' : 'stand';
      const eatK = feeding ? p.feeding * .55 : p.mode === 'eat' ? clamp(Math.min((1.15 - p.eatT) * 5, p.eatT * 5), 0, 1) : 0;
      const showFood = p.carry && p.mode !== 'eat' && !(feeding && p.feeding > .6);
      Condor.drawStanding(ctx, { sex: p.sex, mode, ph: p.mode === 'eat' ? time * 9 : feeding ? time * 3 : p.walkPh, eat: eatK, wing: p.wingOpen, th: p.th, food: showFood ? time + p.i : 0 });
    }
    ctx.restore();
    if (p.flash > 0) {   // destello blanco del impacto
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 90); g.addColorStop(0, `rgba(255,255,255,${p.flash * .8})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 90, 0, TAU); ctx.fill();
    }
    if (p.mode === 'exhausted') {
      ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('😵', p.x, p.y - 70);
    }
    if (p.sickT > 0) {   // estrellitas de mareo
      for (let i = 0; i < 3; i++) { const a = time * 5 + i * 2.1; ctx.fillStyle = '#b6ff5a'; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 30, p.y - 70 + Math.sin(a) * 8, 5, 0, TAU); ctx.fill(); }
    }
  }
  function drawLabels() {
    if (nPlayers < 2) return;
    for (const p of players) {
      if (p.out) continue;
      const y = p.mode === 'air' || p.mode === 'hurt' ? p.y - 95 : p.y - 120;
      const txt = 'CÓNDOR ' + (p.i + 1);
      ctx.font = 'bold 26px Trebuchet MS, Verdana, sans-serif'; ctx.textAlign = 'center';
      const w = ctx.measureText(txt).width + 26;
      ctx.fillStyle = p.color; roundRect(ctx, p.x - w / 2, y - 22, w, 36, 18); ctx.fill();
      ctx.beginPath(); ctx.moveTo(p.x - 9, y + 13); ctx.lineTo(p.x, y + 24); ctx.lineTo(p.x + 9, y + 13); ctx.fill();
      ctx.fillStyle = '#10141c'; ctx.fillText(txt, p.x, y + 4);
    }
  }
  function drawParticles() {
    for (const p of particles) {
      const k = 1 - p.t / p.life;
      switch (p.type) {
        case 'feather':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.size, p.size);
          ctx.globalAlpha = k; ctx.fillStyle = '#16171c'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 3.5, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#dcdbd5'; ctx.beginPath(); ctx.ellipse(-4, 0, 6, 2.5, 0, 0, TAU); ctx.fill(); ctx.restore(); break;
        case 'spark':
          ctx.strokeStyle = `rgba(200,235,255,${k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); ctx.stroke(); break;
        case 'dust':
          ctx.fillStyle = `rgba(170,150,120,${k * .35})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.5 - k * .5), 0, TAU); ctx.fill(); break;
        case 'bubble':
          ctx.strokeStyle = `rgba(150,255,80,${k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.stroke(); break;
        case 'confetti':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.globalAlpha = k; ctx.fillRect(-6, -3, 12, 6); ctx.restore(); break;
        case 'hail':
          ctx.fillStyle = `rgba(235,248,255,${Math.min(1, k * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
          if (p.vy > 300) { ctx.strokeStyle = 'rgba(235,248,255,.35)'; ctx.lineWidth = p.size; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 3, p.y - 22); ctx.stroke(); } break;
        case 'rockg':
          ctx.fillStyle = `rgba(90,82,74,${k})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); break;
        case 'gunsmoke':
          ctx.fillStyle = `rgba(200,195,185,${k * .35})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (2 - k), 0, TAU); ctx.fill(); break;
        case 'shell':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(214,170,60,${k})`; ctx.fillRect(-4, -2, 8, 4); ctx.restore(); break;
        case 'ring':
          ctx.strokeStyle = `rgba(255,255,255,${k * .8})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 10 + (1 - k) * 50, 0, TAU); ctx.stroke(); break;
        case 'puff':
          ctx.fillStyle = `rgba(255,255,255,${k * .35})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.8 - k), 0, TAU); ctx.fill(); break;
        case 'streak':
          ctx.strokeStyle = `rgba(255,255,255,${k * .6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 40); ctx.stroke(); break;
        case 'leaf':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || '#9aa860'; ctx.globalAlpha = k; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.2, 0, 0, TAU); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; break;
        case 'splash':
          ctx.fillStyle = `rgba(210,240,255,${k})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); break;
        case 'fire': {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 1.6);
          g.addColorStop(0, `rgba(255,240,170,${k})`); g.addColorStop(.4, `rgba(255,140,30,${k * .8})`); g.addColorStop(1, 'rgba(200,40,0,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.6, 0, TAU); ctx.fill(); break;
        }
        case 'smoke':
          ctx.fillStyle = `rgba(70,64,60,${k * .4})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); break;
        case 'rock':
          ctx.fillStyle = `rgba(40,30,26,${k})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
          ctx.fillStyle = `rgba(255,120,30,${k * .7})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * .45, 0, TAU); ctx.fill(); break;
        case 'glint':
          ctx.fillStyle = `rgba(255,240,150,${k})`; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, TAU); ctx.fill(); break;
      }
    }
    ctx.globalAlpha = 1;
  }
  function drawFloaters() {
    for (const f of floaters) {
      const a = clamp(1.4 - f.t, 0, 1);
      ctx.font = `bold ${f.size}px Trebuchet MS, Verdana, sans-serif`; ctx.textAlign = 'center';
      ctx.globalAlpha = a; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  /* ================= HUD ================= */
  const icons = {};
  function lifeIcon(sex) { return icons[sex] || (icons[sex] = Condor.lifeIcon(sex, 64)); }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  G.roundRect = roundRect;
  function playerPanel(p, x, align) {
    const w = 380, h = 118, px = align === 'left' ? x : x - w;
    ctx.fillStyle = 'rgba(12,18,28,.62)'; roundRect(ctx, px, 16, w, h, 20); ctx.fill();
    ctx.strokeStyle = p.color; ctx.lineWidth = 3; roundRect(ctx, px, 16, w, h, 20); ctx.stroke();
    ctx.font = 'bold 26px Trebuchet MS, Verdana, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = p.color;
    ctx.fillText(nPlayers > 1 ? 'CÓNDOR ' + (p.i + 1) + (p.sex === 'm' ? ' · macho' : ' · hembra') : (p.sex === 'm' ? 'CÓNDOR MACHO' : 'CÓNDOR HEMBRA'), px + 18, 46);
    for (let k = 0; k < 3; k++) {
      ctx.globalAlpha = k < p.lives && !p.out ? 1 : .2;
      ctx.drawImage(lifeIcon(p.sex), px + 14 + k * 62, 52, 62, 62);
    }
    ctx.globalAlpha = 1;
    // energía
    const ex = px + 214, ey = 82, ew = 148, eh = 26;
    ctx.font = 'bold 18px Trebuchet MS, Verdana, sans-serif'; ctx.fillStyle = '#e8eef5'; ctx.fillText('ENERGÍA', ex, ey - 6);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; roundRect(ctx, ex, ey, ew, eh, 13); ctx.fill();
    const e = p.energy / 100;
    const blink = e < .25 && Math.floor(time * 5) % 2 === 0;
    ctx.fillStyle = e > .5 ? '#5fd35f' : e > .25 ? '#ffc93c' : blink ? '#ffffff' : '#ff3030';
    if (e > .01) { roundRect(ctx, ex, ey, Math.max(26, ew * e), eh, 13); ctx.fill(); }
    if (e < .25) { ctx.strokeStyle = blink ? '#ff3030' : '#ffffff'; ctx.lineWidth = 3; roundRect(ctx, ex, ey, ew, eh, 13); ctx.stroke(); }
    ctx.font = 'bold 16px Trebuchet MS, Verdana, sans-serif'; ctx.fillStyle = '#10141c'; ctx.textAlign = 'center';
    if (e > .2) ctx.fillText(Math.ceil(p.energy) + '%', ex + Math.max(26, ew * e) / 2, ey + 19);
    ctx.textAlign = 'left';
    // buche: comida para el pichón
    if (lv.carryFood) {
      ctx.fillStyle = 'rgba(12,18,28,.62)'; roundRect(ctx, px, 140, w, 44, 18); ctx.fill();
      ctx.font = 'bold 20px Trebuchet MS, Verdana, sans-serif'; ctx.fillStyle = '#ffd9a0'; ctx.fillText('COMIDA PARA EL PICHÓN', px + 14, 169);
      for (let k = 0; k < 3; k++) { ctx.globalAlpha = k < p.crop ? 1 : .25; ctx.font = '26px sans-serif'; ctx.fillText('🍖', px + 274 + k * 34, 171); }
      ctx.globalAlpha = 1;
    }
  }
  function drawHUD() {
    players.forEach((p, i) => playerPanel(p, i === 0 ? 16 : W - 16, i === 0 ? 'left' : 'right'));
    // centro: nombre + progreso + puntos
    const cw = 560, cx = W / 2 - cw / 2;
    ctx.fillStyle = 'rgba(12,18,28,.62)'; roundRect(ctx, cx, 16, cw, 96, 20); ctx.fill();
    ctx.textAlign = 'center'; ctx.font = 'bold 28px Trebuchet MS, Verdana, sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(lv.name.toUpperCase() + '   ★ ' + score, W / 2, 50);
    const bx = cx + 30, bw = cw - 60, by = 70;
    ctx.fillStyle = 'rgba(255,255,255,.2)'; roundRect(ctx, bx, by, bw, 18, 9); ctx.fill();
    const lead = Math.max(...players.filter(p => !p.out).map(p => p.x), checkpoint.x);
    const prog = clamp(lead / (cliffX + 300), 0, 1);
    ctx.fillStyle = '#ffd24d'; roundRect(ctx, bx, by, Math.max(18, bw * prog), 18, 9); ctx.fill();
    checks.forEach(c => { const x = bx + bw * clamp(c.x / (cliffX + 300), 0, 1); ctx.fillStyle = c.on ? '#ffd100' : '#9aa3ad'; ctx.beginPath(); ctx.moveTo(x, by - 6); ctx.lineTo(x + 9, by + 9); ctx.lineTo(x, by + 24); ctx.lineTo(x - 9, by + 9); ctx.closePath(); ctx.fill(); });
    ctx.font = '26px sans-serif'; ctx.fillText('🪺', bx + bw + 4, by + 18);
    // pantalla compartida: en 1 jugador, a la derecha mostrar altitud
    if (nPlayers === 1) {
      const p = players[0];
      const alt = Math.round(lv.alt + (ground(p.x) - p.y) * 2.2);
      ctx.fillStyle = 'rgba(12,18,28,.62)'; roundRect(ctx, W - 250, 16, 234, 96, 20); ctx.fill();
      ctx.fillStyle = '#cfe3f5'; ctx.font = 'bold 20px Trebuchet MS, Verdana, sans-serif'; ctx.fillText('ALTITUD', W - 133, 46);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 34px Trebuchet MS, Verdana, sans-serif'; ctx.fillText(alt.toLocaleString('es-EC') + ' m', W - 133, 88);
    }
    if (equatorX != null) {
      const north = players.some(p => !p.out && p.x > equatorX);
      ctx.fillStyle = 'rgba(12,18,28,.62)'; roundRect(ctx, W - 356, 140, 340, 46, 23); ctx.fill();
      ctx.fillStyle = north ? '#7ee8ff' : '#ffd84d'; ctx.font = 'bold 26px Trebuchet MS, Verdana, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(north ? '🌎 HEMISFERIO NORTE' : '🌎 HEMISFERIO SUR', W - 186, 172);
    }
  }
  function drawCountdown() {
    const n = Math.ceil(countdown);
    const k = countdown - Math.floor(countdown);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px Trebuchet MS, Verdana, sans-serif'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 8;
    const title = lv.name + ' · ' + lv.sub;
    ctx.strokeText(title, W / 2, 300); ctx.fillText(title, W / 2, 300);
    const txt = n > 3 ? '' : n >= 1 ? String(n) : '¡A VOLAR!';
    ctx.font = `bold ${Math.round(150 + k * 60)}px Trebuchet MS, Verdana, sans-serif`;
    ctx.fillStyle = '#ffd24d'; ctx.lineWidth = 12;
    ctx.strokeText(txt, W / 2, 520); ctx.fillText(txt, W / 2, 520);
  }

  return G;
})();
