// Encuentros progresivos con avisos, disparos sin homing, coberturas y un sector de descanso.
const CazadorCondor = (() => {
  "use strict";
  const SUELO = 468, RADIO = 980, ALTURA = 395;
  const limitar = (n, a, b) => Math.max(a, Math.min(b, n));
  const crear = () => ({ x: 4100, dir: 1, estado: "patrullar", reloj: 0, paso: 0, ritmo: 0,
    sector: -1, detectado: false, enfriamiento: 1, perdio: 0, disparos: [], eventos: [], mira: null,
    tiempo: 0, restantes: 0, ultima: null, disparados: 0 });
  const ajustes = (sector) => {
    const p = [0, .3, 0, .7, 1][Math.max(0, sector)] ?? 1;
    return { apuntado: 1.6 - .4 * p, intervalo: 2.1 - .6 * p, entreDisparos: .6,
      rafaga: sector >= 4 ? 3 : sector >= 1 ? 2 : 1, proyectil: 480 + 90 * p,
      persecucion: 245 + 35 * p, deteccion: .6 - .15 * p };
  };
  const protegido = (m, j) => (m.cfg.zonasSeguras ?? []).some((x) => Math.abs(j.x - x) < 210)
    || (m.cfg.patrullas ?? []).some((s) => s.descanso && j.x >= s.desde && j.x < s.hasta)
    || j.x > m.largo - 450;
  function segmentoEnRoca(a, b, r) {
    let entrada = 0, salida = 1;
    for (const [origen, delta, min, max] of [[a.x, b.x - a.x, r.x - r.ancho / 2, r.x + r.ancho / 2],
      [a.y, b.y - a.y, SUELO - r.alto - 5, SUELO + 20]]) {
      if (Math.abs(delta) < .001) { if (origen < min || origen > max) return false; continue; }
      const t1 = (min - origen) / delta, t2 = (max - origen) / delta;
      entrada = Math.max(entrada, Math.min(t1, t2)); salida = Math.min(salida, Math.max(t1, t2));
      if (entrada > salida) return false;
    }
    return salida > .001 && entrada < 1;
  }
  const bloqueado = (m, a, b) => m.rocas.some((r) => segmentoEnRoca(a, b, r));
  function visible(m, c, j) {
    if (!c || !j.activo || j.invuln > 0 || protegido(m, j)) return false;
    if (Math.abs(j.x - c.x) > RADIO || j.y < SUELO - ALTURA) return false;
    return !bloqueado(m, { x: c.x, y: SUELO - 62 }, j);
  }
  function predecir(c, j, demora, rapidez) {
    // Predice el rumbo al apuntar; tras fijarse el aviso, cambiar de rumbo permite esquivarlo.
    const vx = j.vx ?? 0, vy = limitar(j.vy ?? 0, -100, 100);
    const rx = j.x + vx * demora - c.x, ry = j.y + vy * demora - (SUELO - 62);
    const a = vx * vx + vy * vy - rapidez * rapidez, b = 2 * (rx * vx + ry * vy), d = b * b - 4 * a * (rx * rx + ry * ry);
    const soluciones = d >= 0 ? [(-b + Math.sqrt(d)) / (2 * a), (-b - Math.sqrt(d)) / (2 * a)].filter((t) => t > 0) : [];
    const vuelo = limitar(soluciones.length ? Math.min(...soluciones) : Math.hypot(rx, ry) / rapidez, .15, 2);
    return { x: j.x + vx * (demora + vuelo), y: limitar(j.y + vy * (demora + vuelo), 48, SUELO - 25) };
  }
  function iniciarApuntado(c, objetivo, a) {
    c.estado = "apuntar"; c.reloj = a.apuntado; c.restantes = a.rafaga;
    c.mira = predecir(c, objetivo, c.reloj, a.proyectil);
  }
  function disparar(c, a) {
    const origen = { x: c.x + c.dir * 28, y: SUELO - 62 };
    const dx = c.mira.x - origen.x, dy = c.mira.y - origen.y, d = Math.hypot(dx, dy) || 1;
    c.disparos.push({ ...origen, vx: dx / d * a.proyectil, vy: dy / d * a.proyectil, vida: 2.7, origen });
    c.disparados++; c.restantes--;
    c.eventos.push({ tipo: "disparo", instante: c.tiempo, sector: c.sector });
    if (c.restantes > 0) { c.estado = "rafaga"; c.reloj = a.entreDisparos; }
    else { c.estado = "perseguir"; c.enfriamiento = a.intervalo; c.mira = null; }
  }
  function alcanza(a, b, j) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const t = limitar(((j.x - a.x) * dx + (j.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(j.x - a.x - dx * t, j.y - a.y - dy * t) < 24;
  }
  function actualizar(m, jugadores, dt) {
    const c = m.cazador, lider = jugadores.find((j) => j.activo);
    if (!c || !lider) return;
    c.tiempo += dt;
    const sector = m.cfg.patrullas.findIndex((s) => lider.x >= s.desde && lider.x < s.hasta);
    if (sector >= 0 && sector !== c.sector) {
      const s = m.cfg.patrullas[sector];
      Object.assign(c, { sector, x: s.inicio, estado: s.descanso ? "descanso" : "patrullar", reloj: 0,
        dir: 1, mira: null, enfriamiento: 1, restantes: 0, ultima: null });
      c.disparos = [];
    }
    const s = m.cfg.patrullas[Math.max(0, c.sector)], a = ajustes(c.sector);
    if (s.descanso) { c.estado = "descanso"; c.mira = null; c.disparos = []; c.ritmo = 0; return; }
    const objetivo = jugadores.filter((j) => visible(m, c, j)).sort((x, y) => Math.abs(x.x - c.x) - Math.abs(y.x - c.x))[0];
    c.reloj = Math.max(0, c.reloj - dt); c.enfriamiento = Math.max(0, c.enfriamiento - dt);
    let velocidad = 0;
    if (["detectar", "apuntar", "rafaga", "perseguir"].includes(c.estado) && !objetivo) {
      c.estado = "buscar"; c.reloj = 1.8; c.mira = null; c.restantes = 0; c.perdio++;
      c.eventos.push({ tipo: "perdio" });
    }
    if (objetivo) c.ultima = { x: objetivo.x, y: objetivo.y };
    switch (c.estado) {
      case "patrullar":
        velocidad = 100 + c.sector * 8;
        if (c.x >= s.max) c.dir = -1;
        if (c.x <= s.min) c.dir = 1;
        if (objetivo) { c.estado = "detectar"; c.reloj = a.deteccion; c.detectado = true; c.eventos.push({ tipo: "alerta" }); }
        break;
      case "detectar":
        c.dir = Math.sign(objetivo.x - c.x) || c.dir;
        if (!c.reloj) iniciarApuntado(c, objetivo, a);
        break;
      case "apuntar":
        if (c.reloj > .7) c.mira = predecir(c, objetivo, c.reloj, a.proyectil);
        c.dir = Math.sign(c.mira.x - c.x) || c.dir;
        if (!c.reloj) disparar(c, a);
        break;
      case "rafaga":
        if (!c.reloj) disparar(c, a);
        break;
      case "perseguir":
        c.dir = Math.sign(objetivo.x - c.x) || c.dir;
        velocidad = Math.abs(objetivo.x - c.x) > 130 ? a.persecucion : 0;
        if (!c.enfriamiento) iniciarApuntado(c, objetivo, a);
        break;
      case "buscar":
        c.dir = Math.sign((c.ultima?.x ?? c.x) - c.x) || c.dir;
        velocidad = Math.abs((c.ultima?.x ?? c.x) - c.x) > 35 ? 120 : 0;
        if (objetivo) { c.estado = "detectar"; c.reloj = a.deteccion; }
        else if (!c.reloj) c.estado = "patrullar";
        break;
    }
    const antes = c.x;
    c.x = limitar(c.x + c.dir * velocidad * dt, s.min, s.max);
    const movimiento = Math.abs(c.x - antes);
    c.paso += movimiento; c.ritmo += ((movimiento > .01 ? 1 : 0) - c.ritmo) * (1 - Math.exp(-12 * dt));
    for (const d of c.disparos) {
      const antesDisparo = { x: d.x, y: d.y };
      d.vida -= dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.y > SUELO || d.y < 0 || bloqueado(m, antesDisparo, d)) { d.vida = 0; continue; }
      const j = jugadores.find((p) => p.activo && !p.invuln && !protegido(m, p) && alcanza(antesDisparo, d, p));
      if (j) { d.vida = 0; c.eventos.push({ tipo: "impacto", jugador: j }); }
    }
    c.disparos = c.disparos.filter((d) => d.vida > 0);
  }
  return { crear, actualizar, visible, protegido, ajustes, bloqueado, RADIO, ALTURA };
})();
