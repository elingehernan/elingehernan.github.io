// =====================================================================
// Guardianes del Cóndor — motor de vuelo y pantallas de la aventura.
// =====================================================================
const JuegoCondor = (() => {
  "use strict";

  // ---------- Constantes ----------
  let W = 960;
  const H = 540, SUELO = 468;
  const ALTITUD_BASE = 3200, ALTITUD_TECHO = 6000;   // metros que representa la pantalla
  const API = "api/puntajes";

  const lienzo = document.getElementById("lienzo");
  const ctx = lienzo.getContext("2d");
  const capa = document.getElementById("capa");
  const aviso = document.getElementById("aviso");
  const tactil = document.getElementById("tactil");
  const $ = (id) => document.getElementById(id);

  // ---------- Utilidades ----------
  const azar = (semilla) => () => {               // generador con semilla (niveles repetibles)
    semilla |= 0; semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // ---------- Pantalla nítida ----------
  let dibujoPendiente = true;
  function ajustarLienzo() {
    const anchoAnterior = W;
    // La altura del mundo y la física no cambian; se muestra más o menos paisaje a los lados.
    if (lienzo.clientWidth > 0 && lienzo.clientHeight > 0) W = H * lienzo.clientWidth / lienzo.clientHeight;
    ArteCondor.encuadre(W);
    CamaraCondor.encuadre(W);
    const dpr = Math.min(window.devicePixelRatio || 1, ArteCondor.ligero() ? 1.25 : 2);
    lienzo.width = Math.round(W * dpr); lienzo.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = ArteCondor.ligero() ? "low" : "high";
    if (W !== anchoAnterior && mundo) {
      const vivos = jugadores.filter((j) => j.activo);
      if (vivos.length) {
        const centro = vivos.reduce((suma, j) => suma + j.x, 0) / vivos.length;
        dist = limitar(centro - W * .41, 0, Math.max(0, mundo.largo - W * .55));
      }
    }
    dibujoPendiente = true;
  }
  window.addEventListener("resize", ajustarLienzo);
  window.visualViewport?.addEventListener("resize", ajustarLienzo);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(ajustarLienzo).observe(lienzo);
  document.addEventListener("condor:movimiento", ajustarLienzo);

  const alternarSonido = AudioCondor.alternarSilencio;

  function sonidoJugador(id, j, volumen = 1) {
    const lado = camara.primera && j === piloto() ? 0 : limitar((j.x - dist) / W * 2 - 1, -1, 1) * .62;
    AudioCondor.reproducir(id, { terreno: mundo.terrenoAudio, lado, volumen });
  }

  // ---------- Entrada ----------
  const teclas = new Set();
  const punteros = new Map();
  const PARA_JUEGO = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "ShiftLeft", "ShiftRight"];
  window.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.target.closest?.("input, textarea, select, dialog, [contenteditable]")) return;
    if (e.code === "KeyM" && !e.repeat) alternarSonido(e);
    if (["Escape", "KeyP"].includes(e.code) && !e.repeat && ["jugando", "pausa"].includes(estado)) {
      e.preventDefault();
      alternarPausa();
      return;
    }
    if (estado !== "jugando" || (e.code === "Space" && e.target.closest?.("button, a"))) return;
    if (["KeyC", "KeyV"].includes(e.code) && !e.repeat) {
      alternarCamara();
      return;
    }
    if (PARA_JUEGO.includes(e.code)) e.preventDefault();
    teclas.add(e.code);
  });
  window.addEventListener("keyup", (e) => teclas.delete(e.code));
  window.addEventListener("blur", () => { if (estado === "jugando") alternarPausa(); });
  function moverPalanca(e, palanca) {
    const rect = palanca.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width * 2 - 1;
    const y = (e.clientY - rect.top) / rect.height * 2 - 1;
    const mando = jugadores[Number(palanca.dataset.jugador)].mando;
    const teclas = [];
    if (Math.abs(x) > .26) teclas.push(mando[x < 0 ? "izq" : "der"][0]);
    if (Math.abs(y) > .3) teclas.push(mando[y < 0 ? "arriba" : "abajo"][0]);
    punteros.set(e.pointerId, teclas);
    palanca.style.setProperty("--dx", limitar(x, -1, 1) * 15 + "px");
    palanca.style.setProperty("--dy", limitar(y, -1, 1) * 15 + "px");
  }

  tactil.addEventListener("pointerdown", (e) => {
    const control = e.target.closest("button, .palanca");
    if (!control || estado !== "jugando") return;
    e.preventDefault();
    control.setPointerCapture(e.pointerId);
    if (control.matches(".palanca")) moverPalanca(e, control);
    else punteros.set(e.pointerId, [control.dataset.tecla]);
  });
  tactil.addEventListener("pointermove", (e) => {
    const palanca = e.target.closest(".palanca");
    if (palanca?.hasPointerCapture(e.pointerId) && punteros.has(e.pointerId)) moverPalanca(e, palanca);
  });
  for (const evento of ["pointerup", "pointercancel", "lostpointercapture"]) {
    tactil.addEventListener(evento, (e) => {
      punteros.delete(e.pointerId);
      e.target.style.removeProperty("--dx");
      e.target.style.removeProperty("--dy");
    });
  }
  const algunaTecla = (lista) => lista.some((k) => teclas.has(k)) ||
    Array.from(punteros.values()).some((pulsadas) => pulsadas.some((k) => lista.includes(k)));

  const MANDOS = {
    solo: { arriba: ["ArrowUp", "KeyW", "Space"], abajo: ["ArrowDown", "KeyS"], izq: ["ArrowLeft", "KeyA"], der: ["ArrowRight", "KeyD"], vista: ["KeyQ"], accion: ["KeyE", "KeyF"], correr: ["ShiftLeft", "ShiftRight"] },
    j1: { arriba: ["KeyW"], abajo: ["KeyS"], izq: ["KeyA"], der: ["KeyD"], vista: ["KeyE"], accion: ["KeyF"], correr: ["ShiftLeft"] },
    j2: { arriba: ["ArrowUp"], abajo: ["ArrowDown"], izq: ["ArrowLeft"], der: ["ArrowRight"], vista: ["KeyL"], accion: ["KeyK"], correr: ["ShiftRight"] },
  };

  // ---------- Estado general ----------
  let estado = "mapa";
  let numJugadores = 1, sexo = "macho", puntos = 0, dist = 0, tiempo = 0;
  let avanceMaximo = 0;
  let mundo = null, jugadores = [], particulas = [], destello = 0;
  let camara, cierre, camaraPulsada = false, pausaMandoPulsada = false;
  const registroDatos = AlmacenCondor.leer("condor_datos", []);
  const desbloqueados = new Set(DATOS_CONDOR.filter((dato) => Array.isArray(registroDatos) && registroDatos.includes(dato.id)).map((dato) => dato.id));
  const piloto = () => jugadores.find((j) => j.activo);
  let vistosEsta = new Set();
  let carronasComidas = 0, carronasTotales = 0, correctas = 0;
  const porcentajeLimpio = () => carronasTotales ? Math.round(carronasComidas / carronasTotales * 100) : 0;

  // ---------- Generación de nivel ----------
  function crearNivel(cfg) {
    const semilla = 1000 + NIVELES.indexOf(cfg) * 77;
    const r = azar(semilla);
    const arte = ArteCondor.crear(cfg, azar(semilla + 600));
    const largo = cfg.largo;
    const termicas = cfg.termicas.map(([x, ancho]) => ({ x, ancho, fase: r() * 6 }));
    const carronas = (cfg.carronas ?? []).map((c) => ({
      ...c, comida: false, descartada: false, observada: false, tipo: Math.floor(r() * 3),
    }));
    const gallinazos = carronas.filter((c) => !c.veneno && c.nombre !== "El mirador").map((c) => ({ c, fase: r() * 6 }));
    const tormentas = (cfg.tormentas ?? []).map((t, i) => ({
      ...t, rayo: 0, carga: .14, descarga: null, impacto: t.x + t.ancho * .56,
      estado: "calma", cruzada: false, forma: i % 2 ? 5 : 4,
    }));
    const decor = Array.from({ length: Math.ceil((largo + 550) / 53) }, (_, i) => ({ x: (i + r()) * 53, t: r(), y: r() }));
    const aros = (cfg.aros ?? []).map(([x, y]) => ({ x, y, recogido: false }));
    const [xSecreto, ySecreto] = cfg.secreto;
    const secreto = { x: xSecreto, y: ySecreto, recogido: false };
    const puestos = (cfg.puestos ?? []).map((puesto) => ({ ...puesto, registrado: false }));
    const refugios = (cfg.refugios ?? []).map((x) => ({ x, y: SUELO - 33 }));
    const cazador = cfg.supervivencia ? CazadorCondor.crear() : null;
    const aves = ["chimborazo", "el-angel"].includes(cfg.id)
      ? [{ x: 480, y: 106, oidas: false }, { x: largo * .56, y: 132, oidas: false }]
      : [];
    const terrenoAudio = { cotopaxi: "roca", antisana: "humedo", "cayambe-coca": "humedo", "el-angel": "pajonal" }[cfg.id] ?? "tierra";
    return {
      cfg, largo, termicas, carronas, gallinazos, cables: cfg.cables ?? [], tormentas, decor, aves,
      rocas: cfg.rocas ?? [], cazador, arte, terrenoAudio, oscuridad: 0, rafaga: 0, golpeTormenta: false,
      riscoX: largo, riscoY: cfg.riscoY, aros, secreto, puestos, refugios,
      tutorial: aros.length ? "aleteo" : null, totalAros: 0, totalPuestos: 0, totalFrentes: 0,
      punto: { x: 180, y: cfg.id === "chimborazo" ? SUELO - 22 : 222 }, abrigo: false, perdidas: 0, mision: MisionesCondor.crear(cfg),
      exploracion: cfg.exploracion.map((p) => ({ ...p, recogido: false })), decisionesErradas: 0,
    };
  }

  function crearJugador(i) {
    const mando = numJugadores === 1 ? MANDOS.solo : (i === 0 ? MANDOS.j1 : MANDOS.j2);
    const personaje = i === 0 ? sexo : sexo === "macho" ? "hembra" : "macho";
    const enSuelo = mundo.cfg.id === "chimborazo";
    return { i, mando, sexo: personaje, x: 180 + i * 57, y: enSuelo ? SUELO - 22 : 222 + i * 56, vx: 0, vy: 0, dir: 1, paso: 0, carrera: 0, descanso: 0, corria: false, alas: 0, energia: 100, vidas: 3, activo: true,
      invuln: 0, aleteo: 0, cadencia: 0, enSuelo, vista: 0, vistaPulsada: false, accionPulsada: false, anim: 0, comiendo: 0, planeo: 0, termicaPlaneo: false, abrigo: 0 };
  }

  // ---------- Datos educativos ----------
  function desbloquear(id) {
    if (desbloqueados.has(id)) return;
    desbloqueados.add(id);
    AlmacenCondor.guardar("condor_datos", [...desbloqueados]);
    if (mundo) puntos += 50;
    if (estado === "jugando" && desbloqueados.size >= 10) anunciarLogro("guardian");
  }
  function descubrirDato() {
    const id = DATOS_EXPLORACION.find((x) => !desbloqueados.has(x));
    if (id) desbloquear(id);
  }

  function recuperarDatosDeVuelos() {
    const antes = desbloqueados.size;
    for (const nivel of NIVELES) {
      if (ProgresoCondor.estado(nivel) === "completado") desbloqueados.add(nivel.datoLlegada);
    }
    if (desbloqueados.size !== antes) AlmacenCondor.guardar("condor_datos", [...desbloqueados]);
  }
  recuperarDatosDeVuelos();
  ProgresoCondor.escuchar(recuperarDatosDeVuelos);

  let temporizadorAviso = 0, temporizadorLogro = 0;
  function anunciarLogro(id) {
    if (!LogrosCondor.otorgar(id).length) return;
    const avisoLogro = $("aviso-logro");
    avisoLogro.innerHTML = LogrosCondor.notificacion(id);
    avisoLogro.hidden = false;
    clearTimeout(temporizadorLogro);
    temporizadorLogro = setTimeout(() => { avisoLogro.hidden = true; }, 4700);
    AudioCondor.reproducir("logro");
  }

  function mostrarAviso(titulo, texto, ms = 5000) {
    aviso.innerHTML = `<b>${escapar(titulo)}</b>${escapar(texto)}`;
    aviso.classList.remove("oculto");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.add("oculto"), ms);
  }

  function avisarUnaVez(clave, titulo, texto, duracion) {
    if (vistosEsta.has(clave)) return;
    vistosEsta.add(clave);
    mostrarAviso(titulo, texto, duracion);
  }

  // ---------- Bucle principal ----------
  let ultimo = performance.now(), versionDibujada = -1;
  function bucle(ahora) {
    const pausaMando = navigator.getGamepads?.()[0]?.buttons[9]?.pressed === true;
    if (pausaMando && !pausaMandoPulsada && ["jugando", "pausa"].includes(estado)) alternarPausa();
    pausaMandoPulsada = pausaMando;
    let restante = limitar((ahora - ultimo) / 1000, 0, .09);
    ultimo = ahora;
    if (estado === "jugando") {
      while (estado === "jugando" && restante > .0001) {
        const dt = Math.min(restante, .033);
        actualizar(dt);
        restante -= dt;
      }
      dibujoPendiente = true;
      if (estado === "jugando") actualizarHud();
    } else if (estado === "cierre") {
      actualizarCierre(ahora);
    }
    if (mundo && (dibujoPendiente || ArteCondor.version !== versionDibujada)) {
      dibujar();
      versionDibujada = ArteCondor.version;
      dibujoPendiente = false;
    }
    requestAnimationFrame(bucle);
  }

  function distanciaJugador(x, y = null) {
    let menor = Infinity;
    for (const j of jugadores) {
      if (!j.activo) continue;
      const dx = j.x - x;
      menor = Math.min(menor, y === null ? Math.abs(dx) : Math.hypot(dx, (j.y - y) * .64));
    }
    return menor;
  }

  function actualizarClima(m, dt) {
    let oscuridad = 0;
    for (const t of m.tormentas) {
      const d = Math.max(0, distanciaJugador(t.x + t.ancho / 2) - t.ancho / 2);
      const pulso = tiempo + t.fase, ciclo = Math.floor(pulso / 12);
      const momento = pulso % 12;
      const anterior = t.estado;
      t.estado = t.intensidad < .4 ? "llovizna" : momento < 4.7 ? "calma" : momento < 6.5 ? "aviso" : "activa";
      t.impacto = t.x + t.ancho * (ciclo % 2 ? .72 : .55);
      const fuerza = t.estado === "llovizna" ? .34 + t.intensidad * .25
        : (t.estado === "activa" ? 1 : t.estado === "aviso" ? .68 : .35) * (t.intensidad ?? 1);
      t.carga += (fuerza - t.carga) * (1 - Math.exp(-2.6 * dt));
      oscuridad = Math.max(oscuridad, fuerza * limitar(1 - d / 435, 0, 1));
      t.rayo = Math.max(0, t.rayo - dt);
      if (anterior !== "aviso" || t.estado !== "activa") continue;
      t.rayo = .33;
      t.descarga = ArteCondor.crearRayo(t.impacto, Math.random, t.altura);
      const sx = t.impacto - dist;
      if (d < 490) destello = .24;
      const dSonido = distanciaJugador(t.impacto);
      if (dSonido < 780) {
        AudioCondor.reproducir("trueno", {
          demora: .30 + dSonido / 1140, volumen: 1 - dSonido / 990, lado: limitar((sx / W * 2 - 1) * .74, -1, 1),
        });
      }
    }
    m.oscuridad += (oscuridad - m.oscuridad) * (1 - Math.exp(-1.55 * dt));
    m.rafaga = m.oscuridad * (.32 + .68 * Math.sin(tiempo * 1.36) ** 2);
  }

  function actualizar(dt) {
    tiempo += dt;
    const m = mundo;
    actualizarClima(m, dt);

    const mandoCamara = navigator.getGamepads?.()[piloto().i]?.buttons[3]?.pressed === true;
    if (mandoCamara && !camaraPulsada) alternarCamara();
    camaraPulsada = mandoCamara;
    for (const j of jugadores) {
      if (j.activo) actualizarJugador(j, dt);
      if (estado !== "jugando") return;
    }

    if (m.cazador) actualizarCazador(dt);
    if (estado !== "jugando") return;

    const vivos = jugadores.filter((j) => j.activo);
    const tension = m.cazador ? TENSION_CAZADOR[m.cazador.estado] ?? 0
      : Math.max((MisionesCondor.fase(m).viento ?? 0) * .32, m.oscuridad * .5);
    const rapidez = Math.max(...vivos.map((j) => j.enSuelo ? 0 : Math.hypot(j.vx, j.vy) / 410));
    CamaraCondor.seguir(camara, vivos[0], dt);
    AudioCondor.ambiente(limitar(m.oscuridad * .72 + m.rafaga * .30, 0, 1),
      limitar((m.oscuridad - .28) / .72, 0, 1), tension, rapidez, camara.mezcla);
    for (const ave of m.aves) {
      const distancia = distanciaJugador(ave.x, ave.y);
      if (ave.oidas || distancia > 300 || m.oscuridad > .38) continue;
      ave.oidas = true;
      AudioCondor.reproducir("aves", { volumen: .88 - distancia / 625, lado: (ave.x - dist - W / 2) / W });
    }
    const centro = vivos.reduce((total, j) => total + j.x, 0) / vivos.length;
    const encuadre = limitar(centro - W * .41, 0, m.largo - W * .55);
    dist += (encuadre - dist) * (1 - Math.exp(-5 * dt));
    avanceMaximo = Math.max(avanceMaximo, ...vivos.map((j) => j.x));

    MisionesCondor.actualizar(m, jugadores, dt);
    for (const evento of m.mision.eventos.splice(0)) {
      puntos += evento.valor ?? 0;
      if (evento.tipo === "fase") {
        mostrarAviso(evento.nombre, evento.texto, 4500);
        AudioCondor.reproducir("desbloqueo");
      } else {
        polvo(evento.x, evento.y, 8, "#ffe29e");
        AudioCondor.reproducir("puntos", { volumen: .65 });
        if (m.totalAros >= 4 && m.cfg.id === "chimborazo") anunciarLogro("aros");
      }
      // También funciona tras volver a una ladera: el objetivo, no la distancia, fija el control.
      m.punto = { x: evento.x, y: evento.y };
      guardarPartida();
    }

    for (const j of vivos) {
      if (Math.abs(j.x - m.riscoX) >= 77 || Math.abs(j.y - (m.riscoY - 14)) >= 56) continue;
      completarNivel(j);
      return;
    }

    particulas = particulas.filter((p) => (p.vida -= dt) > 0);
    for (const p of particulas) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; }
    destello = Math.max(0, destello - dt);
  }

  const RADIO_CAZADOR = CazadorCondor.RADIO;
  const ALTURA_CAZADOR = CazadorCondor.ALTURA;
  const TENSION_CAZADOR = { detectar: .65, apuntar: 1, rafaga: 1, perseguir: .85, buscar: .3 };
  const AVISO_CAZADOR = {
    detectar: "¡Te ha visto! Busca altura o una roca.",
    apuntar: "¡Está apuntando! Sal de la línea discontinua.",
    rafaga: "¡Disparos! Cambia de altura o busca una roca.",
    perseguir: "¡Persecución! Usa las térmicas y las coberturas.",
    buscar: "Te perdió de vista. Sigue hacia el refugio.",
  };
  function actualizarCazador(dt) {
    CazadorCondor.actualizar(mundo, jugadores, dt);
    for (const e of mundo.cazador.eventos.splice(0)) {
      if (e.tipo === "alerta") AudioCondor.reproducir("alerta");
      if (e.tipo === "disparo") AudioCondor.reproducir("disparo");
      if (e.tipo === "perdio") AudioCondor.reproducir("puntos", { volumen: .5 });
      if (e.tipo === "impacto") herir(e.jugador, "¡Inténtalo desde el punto de control!",
        "El aviso te permite subir o esconderte detrás de una roca.", "caza");
    }
  }

  function chocaRayo(t, j) {
    if (t.rayo <= .07 || !t.descarga || j.y < t.altura) return false;
    const puntos = t.descarga.puntos;
    const indice = puntos.findIndex((p, i) => i > 0 && j.y <= p.y);
    if (indice < 1) return false;
    const a = puntos[indice - 1], b = puntos[indice];
    const fraccion = limitar((j.y - a.y) / (b.y - a.y), 0, 1);
    return Math.abs(j.x - (a.x + (b.x - a.x) * fraccion)) < 20;
  }

  function guardarPunto(x, y) {
    if (x > mundo.punto.x) mundo.punto = { x, y };
  }

  const clavePartida = () => `condor_partida_v2_${mundo.cfg.id}_${numJugadores}_${sexo}`;
  function guardarPartida() {
    if (!mundo || misionSuperada) return;
    const s = mundo.mision;
    AlmacenCondor.guardar(clavePartida(), {
      version: 2, versionRecorrido: mundo.cfg.versionRecorrido, puntos, tiempo, punto: mundo.punto, perdidas: mundo.perdidas,
      fase: s.fase, objetivo: s.objetivo, terminada: s.terminada, completados: s.completados, rutas: s.rutas,
      recogidos: s.recogidos, avanceMision: s.avance,
      carronas: mundo.carronas.map(({ comida, descartada, observada, decisionCorrecta }) => ({ comida, descartada, observada, decisionCorrecta })),
      puestos: mundo.puestos.map(({ registrado }) => registrado),
      exploracion: mundo.exploracion.map(({ recogido }) => recogido), secreto: mundo.secreto.recogido,
      totalAros: mundo.totalAros, golpeTormenta: mundo.golpeTormenta, abrigo: mundo.abrigo,
      decisionesErradas: mundo.decisionesErradas, frentes: mundo.tormentas.map((t) => t.cruzada),
      detectado: Boolean(mundo.cazador?.detectado),
      jugadores: jugadores.map(({ vidas, energia }) => ({ vidas, energia })),
    });
  }
  function partidaGuardada() {
    const p = AlmacenCondor.leer(clavePartida(), null);
    if (p?.version === 2 && p.versionRecorrido !== mundo.cfg.versionRecorrido &&
      Number.isInteger(p.fase) && Number.isInteger(p.objetivo) && mundo.cfg.fases[p.fase]?.objetivos[p.objetivo]) {
      // Conserva lo completado y sitúa el control en su equivalente del recorrido compacto.
      const anterior = p.terminada ? mundo.cfg.fases.at(-1).objetivos.at(-1)
        : mundo.cfg.fases[p.fase].objetivos[p.objetivo - 1] ?? mundo.cfg.fases[p.fase - 1]?.objetivos.at(-1);
      p.punto = anterior ? { x: anterior.x, y: anterior.y } : { x: 180, y: mundo.cfg.id === "chimborazo" ? SUELO - 22 : 222 };
      if (!Array.isArray(p.recogidos)) p.recogidos = mundo.cfg.fases.flatMap((f, fi) =>
        f.objetivos.flatMap((o, i) => p.terminada || fi < p.fase || fi === p.fase && i < p.objetivo ? [`${fi}:${i}`] : []));
      p.completados = p.recogidos.length;
      p.versionRecorrido = mundo.cfg.versionRecorrido;
    }
    const lista = (datos, total) => Array.isArray(datos) && datos.length === total;
    return p?.version === 2 && Number.isInteger(p.fase) && Number.isInteger(p.objetivo)
      && mundo.cfg.fases[p.fase]?.objetivos[p.objetivo] && Number.isFinite(p.puntos) && Number.isFinite(p.tiempo)
      && Number.isFinite(p.punto?.x) && p.punto.x >= 37 && p.punto.x <= mundo.largo + 180
      && Number.isFinite(p.punto?.y) && p.punto.y >= 35 && p.punto.y <= SUELO - 22
      && lista(p.jugadores, numJugadores) && p.jugadores.every((j) => Number.isInteger(j.vidas) && j.vidas >= 0 && j.vidas <= 3 && Number.isFinite(j.energia))
      && lista(p.carronas, mundo.carronas.length) && p.carronas.every((c) => c && typeof c === "object")
      && lista(p.puestos, mundo.puestos.length) && lista(p.exploracion, mundo.exploracion.length)
      && lista(p.frentes, mundo.tormentas.length) && Array.isArray(p.rutas) ? p : null;
  }
  function continuarPartida(p) {
    puntos = p.puntos; tiempo = p.tiempo;
    Object.assign(mundo.mision, { fase: p.fase, objetivo: p.objetivo, terminada: p.terminada,
      completados: p.completados, rutas: p.rutas, recogidos: p.recogidos ?? [], avance: p.punto.x,
      eventos: [], recorrido: {}, planeo: {}, sinSugerencia: false });
    Object.assign(mundo, { punto: p.punto, perdidas: p.perdidas, totalAros: p.totalAros,
      golpeTormenta: p.golpeTormenta, abrigo: p.abrigo, decisionesErradas: p.decisionesErradas ?? 0 });
    mundo.carronas.forEach((c, i) => Object.assign(c, p.carronas[i]));
    mundo.puestos.forEach((c, i) => { c.registrado = p.puestos[i]; });
    mundo.exploracion.forEach((c, i) => { c.recogido = p.exploracion[i]; });
    mundo.secreto.recogido = p.secreto;
    mundo.tormentas.forEach((t, i) => { t.cruzada = p.frentes[i]; });
    mundo.totalFrentes = p.frentes.filter(Boolean).length;
    if (mundo.cazador) mundo.cazador.detectado = p.detectado;
    carronasComidas = mundo.carronas.filter((c) => c.comida).length;
    mundo.totalPuestos = mundo.puestos.filter((c) => c.registrado).length;
    const sinVidas = p.jugadores.every((j) => j.vidas <= 0);
    jugadores.forEach((j, i) => Object.assign(j, { x: p.punto.x + i * 42, y: p.punto.y,
      energia: Math.max(78, p.jugadores[i]?.energia ?? 78), vidas: sinVidas ? 3 : p.jugadores[i]?.vidas ?? 3,
      activo: sinVidas || (p.jugadores[i]?.vidas ?? 3) > 0, invuln: 3, vx: 0, vy: 0 }));
    dist = Math.max(0, p.punto.x - W * .41);
    camara = CamaraCondor.crear(piloto());
    comenzarVuelo();
  }

  function objetivoRestante(j = piloto()) {
    return null; // Los retos otorgan bonificaciones, nunca bloquean el refugio.
  }

  function objetivoVisible(j) {
    const m = mundo;
    return objetivoRestante(j) ?? {
      x: m.riscoX, y: m.riscoY - 14,
      nombre: m.cazador ? "Refugio" : m.cfg.puestos ? "Risco del nido" : "Risco",
      texto: "Llega al refugio · Aros y retos opcionales dan puntos extra.",
    };
  }

  function masCercano(objetos, j, yDefecto = SUELO - 28) {
    let elegido, menor = Infinity;
    for (const objeto of objetos) {
      const distancia = Math.hypot(j.x - objeto.x, ((objeto.y ?? yDefecto) - j.y) * .72);
      if (distancia < menor) { elegido = objeto; menor = distancia; }
    }
    return elegido;
  }

  function celebrar(titulo, texto, valor, j) {
    puntos += valor;
    polvo(j.x, j.y, 12, "#ffe29e");
    mostrarAviso(titulo, texto, 4000);
    sonidoJugador("puntos", j);
  }

  function pasarPorRetos(j, enTermica) {
    const m = mundo;
    if (enTermica && m.tutorial === "termica") {
      m.tutorial = "aros";
      guardarPunto(m.termicas[0].x + 55, 205);
      celebrar("¡El aire te eleva!", "Planea hacia los aros sin gastar energía.", 50, j);
    }
    for (const aro of m.aros) {
      if (aro.recogido || Math.hypot((aro.x - j.x) / 78, (aro.y - j.y) / 62) >= 1) continue;
      aro.recogido = true;
      m.totalAros++;
      guardarPunto(aro.x - 48, aro.y);
      const texto = m.totalAros === m.cfg.meta ? "Ya puedes volar al risco. Quedan más aros por descubrir." : "Sigue las corrientes de aire.";
      celebrar("¡Aro superado!", texto, 80, j);
      if (m.totalAros >= 4) anunciarLogro("aros");
    }
    if (m.tutorial === "aros" && m.totalAros >= m.cfg.meta) m.tutorial = "risco";

    const pluma = m.secreto;
    if (!pluma.recogido && Math.hypot(pluma.x - j.x, pluma.y - j.y) < 57) {
      pluma.recogido = true;
      descubrirDato();
      celebrar("¡Encontraste una pluma secreta!", "Ganaste 150 puntos extra por explorar.", 150, j);
      anunciarLogro("mirador");
    }

    for (const t of m.tormentas) {
      if (t.cruzada || j.x < t.x + t.ancho + 26) continue;
      t.cruzada = true;
      m.totalFrentes++;
      celebrar("¡Cruzaste el frente!", "El aire es más tranquilo. Sigue planeando.", 90, j);
    }
    for (const p of m.exploracion) {
      if (p.recogido || Math.hypot(p.x - j.x, p.y - j.y) > 62) continue;
      p.recogido = true; j.energia = Math.min(100, j.energia + 18);
      descubrirDato(); celebrar("¡Desvío explorado!", "+120 puntos · Energía y un dato para tu álbum", 120, j);
      guardarPartida();
    }
  }


  function inspeccionar(j) {
    j.vista = 3.8;
    const m = mundo;
    const observables = [...m.carronas.filter((c) => !c.comida), ...m.puestos.filter((p) => !p.registrado)];
    const elegido = masCercano(observables, j);
    if (!elegido || Math.abs(j.x - elegido.x) > 440) {
      const objetivo = objetivoVisible(j);
      mostrarAviso(objetivo.nombre, objetivo.texto, 4100);
      return;
    }
    elegido.observada = true;
    desbloquear("vista");
    if (elegido.veneno) desbloquear("veneno");
    mostrarAviso(elegido.nombre, elegido.pista, 6400);
    sonidoJugador("inspeccion", j, .7);
  }

  function actuar(j) {
    const m = mundo;
    const puesto = masCercano(m.puestos.filter((p) => !p.registrado), j);
    if (puesto && Math.abs(j.x - puesto.x) < 116 && Math.abs(j.y - puesto.y) < 88) {
      puesto.registrado = true;
      m.totalPuestos++;
      if (puesto.dato !== m.cfg.datoLlegada) desbloquear(puesto.dato);
      guardarPunto(puesto.x + 34, puesto.y);
      j.energia = Math.min(100, j.energia + 17);
      celebrar("¡Aviso registrado!", puesto.pista, 140, j);
      if (m.totalPuestos === m.puestos.length) anunciarLogro("conservacion");
      return;
    }

    const zona = masCercano(m.carronas.filter((c) => !c.comida && !c.descartada), j);
    if (!zona || Math.abs(j.x - zona.x) > 104) {
      if (m.puestos.length || m.carronas.length) mostrarAviso("Acércate un poco más", objetivoVisible(j).texto, 3000);
      return;
    }
    if (!zona.decisionCorrecta) { investigarAlimento(zona, j); return; }
    if (!j.enSuelo) {
      mostrarAviso(zona.nombre, "Baja y aterriza cerca para alimentarte.", 3000);
      return;
    }
    if (zona.veneno) {
      zona.descartada = true;
      zona.observada = true;
      desbloquear("veneno");
      mostrarAviso("Mejor busca otra zona", zona.pista + " El veneno puede quedar oculto en la carroña.", 6500);
      sonidoJugador("inspeccion", j);
      return;
    }
    zona.comida = true;
    j.energia = Math.min(100, j.energia + 37);
    j.comiendo = .48;
    carronasComidas++;
    guardarPunto(zona.x + 40, 298);
    if (desbloqueados.has("carronero")) descubrirDato();
    celebrar("¡Comida segura!", "Recuperaste energía. El cóndor retira carroña del páramo.", 110, j);
    sonidoJugador("comer", j);
    if (m.cfg.id === "cotopaxi" && carronasComidas === carronasTotales) anunciarLogro("carrona");
  }

  function investigarAlimento(zona, j) {
    zona.observada = true; j.vista = 8;
    cambiarEstado("decision");
    AudioCondor.reproducir("inspeccion");
    mostrarCapa(`<section class="tarjeta decision-alimento">
      <p class="etiqueta">Informe del guardaparque</p><h2>${escapar(zona.nombre)}</h2>
      <p>${escapar(zona.pista)}</p><p class="advertencia-alimento">El aspecto y las otras aves no demuestran que un alimento sea seguro.</p>
      <div class="botones"><button id="comida-elegir">Zona revisada: alimentarme</button>
      <button id="comida-avisar">Alejarme y avisar</button></div>
      <p id="decision-exp" role="status"></p><button id="decision-volver">Volver al vuelo</button>
    </section>`);
    const elegir = (seguro) => {
      if (seguro === Boolean(zona.veneno)) {
        m.decisionesErradas++;
        $("decision-exp").textContent = zona.veneno ? "El informe advierte de un posible cebo. Elige alejarte y avisar."
          : "El informe confirma la revisión de esta zona del juego. Puedes alimentarte aquí.";
        AudioCondor.reproducir("inspeccion"); return;
      }
      zona.decisionCorrecta = true;
      if (zona.veneno) { zona.descartada = true; desbloquear("veneno"); }
      desbloquear("vista");
      celebrar("¡Decisión segura!", zona.veneno ? "Cebo señalado para el guardaparque." : "Aterriza y pulsa E para comer.", 85, j);
      comenzarVuelo();
      guardarPartida();
    };
    $("comida-elegir").onclick = () => elegir(true);
    $("comida-avisar").onclick = () => elegir(false);
    $("decision-volver").onclick = comenzarVuelo;
    capa.querySelector("h2").tabIndex = -1;
    capa.querySelector("h2").focus({ preventScroll: true });
  }

  function actualizarJugador(j, dt) {
    const m = mundo, k = j.mando;
    j.anim += dt;
    j.invuln = Math.max(0, j.invuln - dt);
    j.vista = Math.max(0, j.vista - dt);
    j.cadencia -= dt;
    j.aleteo = Math.max(0, j.aleteo - dt);
    j.comiendo = Math.max(0, j.comiendo - dt);

    const mando = navigator.getGamepads?.()[j.i];
    const ejeX = mando?.axes[0] ?? 0, ejeY = mando?.axes[1] ?? 0;
    const horizontal = Number(algunaTecla(k.der) || ejeX > .26 || mando?.buttons[15]?.pressed === true)
      - Number(algunaTecla(k.izq) || ejeX < -.26 || mando?.buttons[14]?.pressed === true);
    const aletear = algunaTecla(k.arriba) || ejeY < -.32 || mando?.buttons[0]?.pressed || mando?.buttons[12]?.pressed;
    const picada = algunaTecla(k.abajo) || ejeY > .32 || mando?.buttons[13]?.pressed;
    const antesX = j.x, antesY = j.y;
    const abrigo = m.refugios.find((r) => Math.abs(j.x - r.x) < 89 && j.y > SUELO - 83);
    const tormenta = m.tormentas.find((t) => j.x > t.x && j.x < t.x + t.ancho && j.y > t.altura);
    const lluvia = !!(tormenta && ["activa", "llovizna"].includes(tormenta.estado) && !abrigo);
    const intensidad = tormenta?.intensidad ?? 1;

    j.carrera = Math.max(0, j.carrera - dt);
    j.descanso = Math.max(0, j.descanso - dt);
    const correr = algunaTecla(k.correr) || mando?.buttons[1]?.pressed;
    if (j.enSuelo && horizontal && correr && !j.corria && !j.descanso) {
      j.carrera = .65;
      j.descanso = 1.9;
      sonidoJugador("carrera", j);
    }
    j.corria = correr;
    if (j.enSuelo && correr && horizontal) j.carrera = .2;
    const velocidad = j.enSuelo ? (j.carrera > 0 ? 265 : 145) : m.cfg.velocidad;
    const vientoFase = j.enSuelo ? 0 : (MisionesCondor.fase(m).viento ?? 0) * Math.sin(tiempo * 1.2 + j.x / 900) * 26;
    const viento = vientoFase + (lluvia && !j.enSuelo ? tormenta.viento * (45 + 50 * m.rafaga) * intensidad : 0);
    const empuje = horizontal * velocidad + viento;
    const traslado = j.enSuelo ? 13 : 7;
    j.vx += (empuje - j.vx) * (1 - Math.exp(-traslado * dt));
    const companero = jugadores.find((p) => p !== j && p.activo);
    j.x = limitar(j.x + j.vx * dt, Math.max(37, (companero?.x ?? 37) - 690),
      Math.min(m.largo + 180, (companero?.x ?? m.largo + 180) + 690));
    if (Math.abs(j.vx) > 27) j.dir = Math.sign(j.vx);

    if (aletear && j.cadencia <= 0 && j.energia > 0 && j.y > 53) {
      j.vy = Math.min(j.vy, j.enSuelo ? -285 : -195);
      j.energia -= j.enSuelo ? 5 : 2.6;
      j.cadencia = .34; j.aleteo = .30;
      sonidoJugador(j.enSuelo ? "despegue" : "aleteo", j);
      j.planeo = 0;
      j.termicaPlaneo = false;
      if (j.enSuelo) desbloquear("despegue");
      j.enSuelo = false;
      if (m.tutorial === "aleteo") {
        m.tutorial = "termica";
        celebrar("¡Buen aleteo!", "Usa ← y → para acercarte a la corriente dorada.", 35, j);
      }
    }

    // Durante el planeo puedes mantener una térmica para subir y recobrar energía.
    const caidaObjetivo = j.enSuelo ? 0 : picada ? 250 : 42;
    j.vy += (caidaObjetivo - j.vy) * Math.min(1, (picada ? 4.2 : 1.8) * dt);
    const enTermica = !j.enSuelo && m.termicas.some((t) => Math.abs(j.x - t.x) < t.ancho / 2 && j.y < SUELO - 20);
    if (enTermica && !picada) j.vy = Math.max(j.vy - 465 * dt, -154);
    if (lluvia && !j.enSuelo) j.vy += (180 + m.rafaga * 100) * intensidad * dt;

    j.y = Math.max(35, j.y + j.vy * dt);
    if (j.y === 35) j.vy = Math.max(0, j.vy);
    for (const roca of m.rocas) {
      const techo = SUELO - roca.alto - 18, borde = roca.ancho / 2 + 13;
      if (Math.abs(j.x - roca.x) >= borde || j.y <= techo) continue;
      if (antesY <= techo && j.vy > 0 && Math.abs(j.x - roca.x) < borde - 8) {
        j.y = techo; j.vy = 0;
      } else {
        j.x = roca.x + (antesX < roca.x ? -borde : borde); j.vx = 0;
      }
    }

    if (j.y >= SUELO - 22) {
      if (!j.enSuelo) {
        sonidoJugador("aterrizaje", j, limitar(.43 + j.vy / 285, .43, 1));
        polvo(j.x, SUELO, m.oscuridad > .55 ? 4 : 10);
      } else {
        const anterior = j.paso;
        j.paso += Math.abs(j.x - antesX) * .065;
        if (Math.floor(j.paso / Math.PI) > Math.floor(anterior / Math.PI)) {
          sonidoJugador(j.carrera > 0 ? "pasoRapido" : "paso", j, j.carrera > 0 ? .82 : .68);
        }
      }
      j.y = SUELO - 22; j.vy = 0; j.enSuelo = true;
    } else j.enSuelo = false;
    j.alas += ((j.enSuelo ? 1 : 0) - j.alas) * (1 - Math.exp(-10 * dt));

    if (abrigo) {
      j.energia = Math.min(100, j.energia + 13 * dt);
      j.abrigo += dt;
      if (tormenta?.estado === "activa" && j.abrigo > .7 && !m.abrigo) {
        m.abrigo = true;
        celebrar("¡A cubierto!", "Recuperas energía mientras esperas que pase la lluvia.", 75, j);
        if (m.cfg.id === "antisana") anunciarLogro("cobijo");
      }
    } else {
      j.abrigo = 0;
      const descanso = j.enSuelo && !horizontal ? 2.8 : 0;
      const recuperacion = enTermica && !aletear ? 12 : j.enSuelo ? descanso : !aletear ? 1.3 : 0;
      j.energia = limitar(j.energia + (recuperacion - (lluvia ? 3.1 : .77)) * dt, 0, 100);
    }

    if (!LogrosCondor.tiene("planeo")) {
      if (j.y < SUELO - 45 && !j.aleteo && !picada && Math.abs(j.vx) > 62) {
        j.planeo += dt;
        j.termicaPlaneo ||= enTermica;
        if (j.planeo >= 6 && j.termicaPlaneo) anunciarLogro("planeo");
      } else {
        j.planeo = 0;
        j.termicaPlaneo = false;
      }
    }

    if (j.invuln <= 0 && !abrigo && tormenta && chocaRayo(tormenta, j)) {
      m.golpeTormenta = true;
      herir(j, "El viento te hizo retroceder", "Puedes esperar bajo la roca o subir con la térmica para cruzar.");
      return;
    }
    for (const c of m.cables) {
      if (j.x < c.x1 - 14 || j.x > c.x2 + 14) continue;
      const t = limitar((j.x - c.x1) / (c.x2 - c.x1), 0, 1);
      const y = c.yA + (c.yB - c.yA) * t + c.comba * 4 * t * (1 - t);
      const poste = Math.abs(j.x - c.x1) < 14 && j.y > c.yA || Math.abs(j.x - c.x2) < 14 && j.y > c.yB;
      if (j.invuln <= 0 && (poste || Math.abs(j.y - y) < 14)) {
        herir(j, "Cuidado con los cables", "Fíjate en las espirales que marcan el tendido y pasa por encima.", "cables");
        return;
      }
    }

    const descansoProtegido = (m.cfg.patrullas ?? []).some((s) => s.descanso && j.x >= s.desde && j.x < s.hasta);
    if (descansoProtegido) j.energia = Math.min(100, j.energia + 10 * dt);
    if (j.energia <= 0) {
      herir(j, "Recupera el aliento", "Descansa en el suelo o planea con las térmicas para recuperar energía.");
      return;
    }

    pasarPorRetos(j, enTermica);
    const vista = algunaTecla(k.vista) || mando?.buttons[2]?.pressed;
    const accion = algunaTecla(k.accion) || mando?.buttons[5]?.pressed;
    if (vista && !j.vistaPulsada) inspeccionar(j);
    if (accion && !j.accionPulsada) actuar(j);
    j.vistaPulsada = vista;
    j.accionPulsada = accion;
  }

  function herir(j, titulo, texto, idDato) {
    const m = mundo;
    j.vidas--;
    m.perdidas++;
    j.invuln = 2.5;
    if (idDato) desbloquear(idDato);
    sonidoJugador("dano", j);
    plumas(j.x, j.y);
    Object.assign(j, { planeo: 0, comiendo: 0, termicaPlaneo: false, energia: 78, y: m.punto.y,
      vx: 0, vy: 0, enSuelo: false, activo: j.vidas > 0 });
    const companero = jugadores.find((p) => p !== j && p.activo);
    j.x = limitar(m.punto.x + j.i * 42, Math.max(37, (companero?.x ?? 37) - 590),
      Math.min(m.largo + 180, (companero?.x ?? m.largo + 180) + 590));
    m.mision.planeo[j.i] = 0;
    m.mision.recorrido[j.i] = {};
    guardarPartida();
    if (jugadores.every((p) => !p.activo)) { finDelJuego(false); return; }
    mostrarAviso(titulo, texto, 5700);
  }

  // ---------- Partículas ----------
  function polvo(x, y, n, color = "#b9a77c") {
    const cantidad = ArteCondor.ligero() ? Math.ceil(n / 2) : n;
    for (let i = 0; i < cantidad; i++) {
      particulas.push({ x, y, vx: (Math.random() - .55) * 98, vy: -17 - Math.random() * 52,
        vida: .56 + Math.random() * .22, color, r: 2 + Math.random() * 3, polvo: true });
    }
  }
  function plumas(x, y) {
    for (let i = 0; i < 12; i++) particulas.push({ x, y, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 160, vida: 1.1, color: i % 3 ? "#1b1b1b" : "#e9e5dc", r: 3 });
  }

  // ---------- Dibujo ----------
  function dibujar() {
    if (cierre && ["cierre", "resumen", "quiz", "fin"].includes(estado)) { dibujarCierre(); return; }
    if (camara.mezcla > .5 && piloto()) dibujarPrimera();
    else dibujarTercera();

    if (destello > 0 && !ArteCondor.reducido()) {
      ctx.fillStyle = "rgba(220, 234, 255, " + destello * .45 + ")";
      ctx.fillRect(0, 0, W, H);
    }
    if (camara.mezcla > 0 && camara.mezcla < 1) {
      ctx.fillStyle = "rgba(22, 40, 44, " + (1 - Math.abs(camara.mezcla * 2 - 1)) * .58 + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }

  function dibujarTercera() {
    const m = mundo;
    ArteCondor.fondo(ctx, m, dist, tiempo);
    ArteCondor.tormentas(ctx, m, dist, tiempo);
    ArteCondor.viento(ctx, tiempo, dist, m.oscuridad * .56 + m.rafaga * .44);
    ArteCondor.suelo(ctx, m, dist, tiempo);
    const visible = (x) => x >= -138 && x <= W + 165;
    const inspeccion = jugadores.some((j) => j.activo && j.vista > 0);
    dibujarBandadas(m.aves);

    for (const t of m.termicas) {
      const x = t.x - dist;
      if (visible(x)) ArteCondor.termica(ctx, x, t.ancho, t.fase, tiempo);
    }
    if (m.tutorial === "termica") {
      const x = m.termicas[0].x - dist;
      if (visible(x)) rotulo("↑ TÉRMICA", x, 140);
    }
    for (const t of m.tormentas) {
      const x = t.x + t.ancho / 2 - dist;
      if (visible(x) && !t.cruzada) dibujarPasoAlto(x, t);
    }
    for (const c of m.cables) {
      if (c.x2 - dist < -30 || c.x1 - dist > W + 30) continue;
      dibujarCable(c);
    }
    for (const r of m.refugios) {
      if (visible(r.x - dist)) dibujarAbrigo(r.x - dist);
    }
    for (const seguro of m.cfg.zonasSeguras ?? []) {
      const x = seguro - dist;
      if (!visible(x)) continue;
      ctx.save(); ctx.fillStyle = "#76bea32b"; ctx.fillRect(x - 205, 50, 410, SUELO - 50);
      rotulo("⌂ ZONA SEGURA", x, 72, 17, "#e2ffd7"); ctx.restore();
    }
    for (const a of m.aros) {
      if (!a.recogido && visible(a.x - dist)) dibujarAro(a.x - dist, a.y);
    }
    for (const c of m.carronas) {
      if (visible(c.x - dist) && !c.comida) dibujarZona(c.x - dist, c, inspeccion);
    }
    for (const puesto of m.puestos) {
      if (visible(puesto.x - dist)) dibujarPuesto(puesto.x - dist, puesto);
    }
    for (const pluma of m.exploracion) if (!pluma.recogido && visible(pluma.x - dist)) dibujarPluma(pluma.x - dist, pluma.y);
    dibujarObjetivoMision();
    const p = m.secreto;
    if (!p.recogido && visible(p.x - dist)) dibujarPluma(p.x - dist, p.y);

    for (const gz of m.gallinazos) {
      if (!gz.c.comida && visible(gz.c.x - dist)) dibujarGallinazos(gz.c.x - dist, gz.fase, inspeccion);
    }
    dibujarSupervivencia(m);
    for (const [i, roca] of m.rocas.entries()) {
      const rx = roca.x - dist;
      if (rx + roca.ancho < 0 || rx - roca.ancho > W) continue;
      ArteCondor.roca(ctx, i % 2 ? "roca-inclinada" : "roca-escarpada", rx, SUELO + 1, roca.ancho, roca.alto + 1);
    }

    const nx = m.riscoX - dist;
    if (nx < W + 200) dibujarRisco(nx, m.riscoY, m.cazador ? "REFUGIO" : m.puestos.length ? "NIDO" : "RISCO");

    for (const j of jugadores) {
      if (!j.activo) continue;
      const x = j.x - dist;
      const proximidad = limitar((j.y - SUELO + 255) / 232, 0, 1);
      ArteCondor.sombra(ctx, x + (1 - proximidad) * 24, SUELO + 2, 71 + (1 - proximidad) * 41, 15, proximidad * .76);
      if (!ArteCondor.reducido() && j.invuln > 0 && Math.floor(j.invuln * 8) % 2 === 0) ctx.globalAlpha = .69;
      dibujarCondor({ ...j, x }, m.cfg.etapa);
      ctx.globalAlpha = 1;
      if (numJugadores === 2) rotulo("J" + (j.i + 1), x, j.y - 34, 16, j.i === 0 ? "#ffe3a1" : "#b9edff");
    }

    dibujarParticulas();
  }

  function dibujarPrimera() {
    const m = mundo, j = piloto();
    CamaraCondor.paisaje(ctx, m, camara, tiempo);
    const figuras = [];
    const poner = (x, y, pintar, lado = 0) => figuras.push({ x, y, pintar, lado });
    for (const t of m.tormentas) {
      const centro = t.x + t.ancho / 2;
      poner(centro, t.altura, () => {
        ArteCondor.tormentas(ctx, { ...m, tormentas: [t] }, centro, tiempo);
        if (!t.cruzada) dibujarPasoAlto(0, t);
      });
    }
    for (const t of m.termicas) {
      poner(t.x, (SUELO + 60) / 2, () => ArteCondor.termica(ctx, 0, t.ancho, t.fase, tiempo));
    }
    for (const r of m.refugios) poner(r.x, r.y, () => dibujarAbrigo(0));
    for (const a of m.aros) if (!a.recogido) poner(a.x, a.y, () => dibujarAro(0, a.y));
    for (const c of m.carronas) {
      if (!c.comida) poner(c.x, SUELO - 19, () => dibujarZona(0, c, j.vista > 0));
    }
    for (const gz of m.gallinazos) {
      if (!gz.c.comida) poner(gz.c.x, 250, () => dibujarGallinazos(0, gz.fase, j.vista > 0), 48);
    }
    for (const p of m.puestos) poner(p.x, p.y, () => dibujarPuesto(0, p));
    const pluma = m.secreto;
    if (!pluma.recogido) poner(pluma.x, pluma.y, () => dibujarPluma(0, pluma.y));
    for (const p of m.exploracion) if (!p.recogido) poner(p.x, p.y, () => dibujarPluma(0, p.y));
    for (const reto of MisionesCondor.retosVisibles(m)) for (const p of reto.alternativas ?? [reto])
      poner(p.x, p.y, () => dibujarBaliza({ ...reto, ...p }, 0));

    if (m.cazador && m.cazador.estado !== "descanso") {
      const c = m.cazador;
      poner(c.x, SUELO - 36, () => {
        const altura = ArteCondor.cazador(ctx, { ...c, dir: c.dir * camara.dir }, 0, tiempo);
        if (AVISO_CAZADOR[c.estado]) dibujarAlertaCazador(0, SUELO - altura - 13, c.estado !== "buscar");
      });
    }
    for (const [i, r] of m.rocas.entries()) {
      poner(r.x, SUELO - r.alto / 2, () => ArteCondor.roca(ctx, i === 1 ? "roca-inclinada" : "roca-escarpada", 0, SUELO, r.ancho, r.alto));
    }
    for (const otro of jugadores) {
      if (otro === j || !otro.activo) continue;
      poner(otro.x, otro.y, () => {
        dibujarCondor({ ...otro, x: 0, dir: otro.dir * camara.dir }, m.cfg.etapa);
        rotulo("J" + (otro.i + 1), 0, otro.y - 33, 20, "#b9edff");
      }, -50);
    }
    poner(m.riscoX, m.riscoY - 14, () => dibujarRisco(0, m.riscoY, m.cazador ? "REFUGIO" : m.puestos.length ? "NIDO" : "RISCO"));

    figuras.sort((a, b) => (b.x - a.x) * camara.dir);
    for (const figura of figuras) CamaraCondor.objeto(ctx, camara, figura.x, figura.y, figura.pintar, figura.lado);
    for (const cable of m.cables) dibujarCablePrimera(cable);
    if (m.cazador) {
      const c = m.cazador;
      const a = CamaraCondor.proyectar(camara, c.x, SUELO - 62);
      const b = c.mira && CamaraCondor.proyectar(camara, c.mira.x, c.mira.y);
      if (a && b) {
        ctx.save(); ctx.strokeStyle = "#ffe3a3"; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore();
      }
      for (const d of c.disparos) {
        const p = CamaraCondor.proyectar(camara, d.x, d.y);
        if (!p) continue;
        ctx.fillStyle = "#ffe3a3"; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(4, p.escala * 6), 0, Math.PI * 2); ctx.fill();
      }
    }
    dibujarParticulas(camara);

    CamaraCondor.bordes(ctx, camara, m.cfg.etapa, tiempo, j.sexo);
    dibujarNavegacion(j);
  }

  function dibujarNavegacion(j) {
    const objetivo = objetivoVisible(j);
    const p = CamaraCondor.proyectar(camara, objetivo.x, objetivo.y);
    const atras = (objetivo.x - j.x) * camara.dir < -64;
    const x = limitar(p?.x ?? W / 2, 100, W - 100);
    const y = limitar(p?.y ?? CamaraCondor.horizonte(camara), 73, H - 133);
    ctx.save();
    ctx.strokeStyle = "#fff2b7";
    ctx.lineWidth = 2;
    if (p && !atras && mundo.tutorial !== "aleteo") {
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.arc(x, y, 39, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    const linea = CamaraCondor.horizonte(camara), centro = W / 2 - camara.dir * 42;
    ctx.strokeStyle = "#f6efd7ba"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centro - 25, linea); ctx.lineTo(centro - 8, linea);
    ctx.moveTo(centro + 8, linea); ctx.lineTo(centro + 25, linea);
    ctx.stroke();
    ctx.fillStyle = "#172e36e8";
    ctx.beginPath(); ctx.roundRect(18, 17, 325, 70, 11); ctx.fill();
    ctx.fillStyle = "#e7f0e1"; ctx.font = "700 19px system-ui"; ctx.textAlign = "left";
    ctx.fillText("Rumbo " + (camara.dir > 0 ? "→" : "←"), 33, 43);
    ctx.fillStyle = "#ffe3a2"; ctx.font = "700 19px system-ui";
    ctx.fillText(atras ? "Da la vuelta · " + objetivo.nombre : objetivo.nombre + (p ? "" : " · Más adelante"), 33, 70, 294);
    if (mundo.cazador && ["detectar", "apuntar", "rafaga", "perseguir"].includes(mundo.cazador.estado)
      && (mundo.cazador.x - j.x) * camara.dir < -45) {
      rotulo("¡Cazador detrás!", W / 2, H - 43, 24, "#ffd8b0");
    }
    ctx.restore();
  }

  function dibujarParticulas(vista = null) {
    for (const p of particulas) {
      const proyeccion = vista && CamaraCondor.proyectar(vista, p.x, p.y);
      if (vista && !proyeccion) continue;
      const escala = proyeccion?.escala ?? 1;
      ctx.globalAlpha = p.vida * (p.polvo ? .56 : .80) * (proyeccion?.alfa ?? 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(proyeccion?.x ?? p.x - dist, proyeccion?.y ?? p.y, p.r * (p.polvo ? 1.6 : .71) * escala, p.r * .72 * escala, p.vx * .013, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function rotulo(texto, x, y, fuente = 19, color = "#fff0c7") {
    ctx.save();
    ctx.fillStyle = color; ctx.font = "750 " + fuente + "px system-ui";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#223632"; ctx.lineWidth = 4.8; ctx.lineJoin = "round";
    ctx.strokeText(texto, x, y);
    ctx.fillText(texto, x, y);
    ctx.restore();
  }

  function dibujarAro(x, y) {
    ctx.save();
    const brillo = ctx.createRadialGradient(x, y, 12, x, y, 69);
    brillo.addColorStop(0, "#fff5b000"); brillo.addColorStop(.7, "#ffe39a43"); brillo.addColorStop(1, "#ffe39a00");
    ctx.fillStyle = brillo; ctx.fillRect(x - 70, y - 70, 140, 140);
    ctx.beginPath(); ctx.ellipse(x, y, 44, 38, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "#544c38b8"; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = "#ffdfa1"; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = "#fff3c7"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(x - 1, y - 1, 44, 38, 0, Math.PI, 1.85 * Math.PI); ctx.stroke();
    rotulo("✦", x, y - 41, 21);
    ctx.restore();
  }

  function dibujarBaliza(o, x) {
    const y = o.y, radio = o.radio ?? 62;
    ctx.save(); ctx.translate(x, y);
    const activa = ArteCondor.reducido() ? 0 : Math.sin(tiempo * 2) * 3;
    ctx.fillStyle = "#173e4360"; ctx.strokeStyle = "#ffe2a0"; ctx.lineWidth = o.tipo === "aro" ? 6 : 3;
    ctx.setLineDash(o.tipo === "aro" ? [] : [9, 6]);
    ctx.beginPath(); ctx.ellipse(0, 0, radio * .7 + activa, Math.min(55, radio) + activa, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    const simbolo = ["decision", "comer", "puesto"].includes(o.tipo) ? (numJugadores === 1 ? "E" : "◎")
      : { aterrizar: "↓", caminar: "⇆", despegar: "↑", termica: "↑", planeo: "≈", abrigo: "⌂", alerta: "!", ocultarse: "◇" }[o.tipo] ?? "✦";
    rotulo(simbolo, 0, 7, 24);
    rotulo("+ " + o.nombre, 0, -Math.min(55, radio) - 15, 17);
    ctx.restore();
  }
  function dibujarObjetivoMision() {
    for (const o of MisionesCondor.retosVisibles(mundo)) for (const p of o.alternativas ?? [o]) {
      const x = p.x - dist;
      if (x > -95 && x < W + 95) dibujarBaliza({ ...o, ...p }, x);
    }
    const meta = objetivoVisible(piloto()), x = meta.x - dist;
    if (x < 30 || x > W - 30) {
      const borde = x < 30 ? 30 : W - 30;
      rotulo(x < 30 ? "◀" : "▶", borde, limitar(meta.y, 110, 390), 30);
    }
  }

  function dibujarPluma(x, y) {
    const pulso = ArteCondor.reducido() ? 0 : 5 * Math.sin(tiempo * 2.6);
    ctx.save();
    ctx.translate(x, y + pulso);
    ctx.rotate(-.55);
    ctx.fillStyle = "#ffe4a2"; ctx.strokeStyle = "#6b492e"; ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(0, 17); ctx.bezierCurveTo(-18, 6, -13, -18, 4, -21);
    ctx.bezierCurveTo(17, -15, 14, 6, 1, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 24); ctx.lineTo(4, -15);
    ctx.moveTo(1, 9); ctx.lineTo(-7, -1);
    ctx.moveTo(3, 3); ctx.lineTo(10, -5); ctx.stroke();
    ctx.restore();
  }

  function dibujarZona(x, c, inspeccion) {
    const y = SUELO - 6;
    ArteCondor.carrona(ctx, x, c);
    ctx.save();
    ctx.translate(x + 43, y);
    ctx.strokeStyle = "#6a4a34"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -39); ctx.stroke();
    ctx.fillStyle = "#dfc396"; ctx.fillRect(-16, -45, 32, 22);
    ctx.strokeStyle = "#625140"; ctx.lineWidth = 1.5; ctx.strokeRect(-16, -45, 32, 22);
    ctx.fillStyle = "#4a4032"; ctx.font = "bold 18px system-ui"; ctx.textAlign = "center";
    ctx.fillText(c.veneno ? "!" : "✓", 0, -27);
    ctx.restore();
    if (c.senal === "saco") {
      ctx.fillStyle = "#a58d6c"; ctx.strokeStyle = "#564636"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 46, y); ctx.quadraticCurveTo(x - 65, y - 7, x - 56, y - 22);
      ctx.lineTo(x - 62, y - 29); ctx.lineTo(x - 42, y - 28);
      ctx.lineTo(x - 47, y - 21); ctx.quadraticCurveTo(x - 29, y - 6, x - 41, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (c.senal === "huellas") {
      ctx.fillStyle = "#524635b8";
      for (let i = 0; i < 4; i++) {
        const huella = x - 48 - i * 17, fondo = y + (i % 2 ? 3 : -3);
        ctx.beginPath(); ctx.ellipse(huella, fondo, 4.6, 2.5, -.2, 0, 2 * Math.PI);
        ctx.ellipse(huella + 5, fondo - 3, 2.1, 1.7, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    if (inspeccion && c.observada) rotulo(c.descartada ? "Busca otra zona" : c.nombre, x, y - 65, 21);
  }

  function dibujarGallinazos(x, fase, inspeccion) {
    const anim = ArteCondor.reducido() ? 0 : tiempo;
    for (let k = 0; k < 2; k++) {
      const a = anim * 1.45 + fase + k * Math.PI;
      dibujarGallinazo(x + Math.cos(a) * 44, 249 + Math.sin(a) * 17, inspeccion);
    }
  }

  function dibujarPuesto(x, p) {
    ctx.save();
    ctx.translate(x, p.y);
    ctx.lineWidth = 3;
    ctx.strokeStyle = p.registrado ? "#b4dbaf" : "#ffe2a6";
    ctx.fillStyle = "#214a41e8";
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(28, 0);
    ctx.lineTo(0, 26); ctx.lineTo(-28, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    rotulo(p.registrado ? "✓" : "i", 0, 8, 23);
    rotulo(p.nombre, 0, -40, 18);
    ctx.restore();
  }

  function dibujarPasoAlto(x, t) {
    ctx.save();
    ctx.strokeStyle = "#f1eee1ac";
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(x - t.ancho * .43, t.altura - 25);
    ctx.quadraticCurveTo(x, t.altura - 67, x + t.ancho * .43, t.altura - 25);
    ctx.stroke(); ctx.restore();
    rotulo("PASO ALTO", x, t.altura - 55, 15);
  }

  function dibujarAbrigo(x) {
    ArteCondor.roca(ctx, "roca-escarpada", x, SUELO + 4, 169, 86);
    const sombra = ctx.createLinearGradient(0, SUELO - 62, 0, SUELO);
    sombra.addColorStop(0, "#202a27"); sombra.addColorStop(1, "#3a4636");
    ctx.fillStyle = sombra; ctx.strokeStyle = "#b3b79a"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 76, SUELO + 1); ctx.quadraticCurveTo(x - 58, SUELO - 64, x, SUELO - 61);
    ctx.quadraticCurveTo(x + 57, SUELO - 66, x + 75, SUELO + 1);
    ctx.fill(); ctx.stroke();
    rotulo("ABRIGO", x, SUELO - 73, 17, "#e5eac1");
  }

  function dibujarCable(c) {
    const s1 = c.x1 - dist, s2 = c.x2 - dist;
    dibujarTorre(s1, c.yA); dibujarTorre(s2, c.yB);
    ctx.strokeStyle = "#222d31"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(s1, c.yA);
    for (let i = 1; i <= 20; i++) {
      const f = i / 20;
      ctx.lineTo(s1 + (s2 - s1) * f, c.yA + (c.yB - c.yA) * f + c.comba * 4 * f * (1 - f));
    }
    ctx.stroke();
    for (let i = 1; i < 4; i++) {
      const f = i / 4, x = s1 + (s2 - s1) * f, y = c.yA + (c.yB - c.yA) * f + c.comba * 4 * f * (1 - f);
      ctx.fillStyle = i % 2 ? "#f6ae62" : "#f8edd3"; ctx.fillRect(x - 4, y - 3, 8, 8);
    }
  }

  function dibujarCablePrimera(c) {
    CamaraCondor.objeto(ctx, camara, c.x1, c.yA, () => dibujarTorre(0, c.yA));
    CamaraCondor.objeto(ctx, camara, c.x2, c.yB, () => dibujarTorre(0, c.yB));
    let anterior = null;
    for (let i = 0; i <= 16; i++) {
      const f = i / 16, x = c.x1 + (c.x2 - c.x1) * f;
      const y = c.yA + (c.yB - c.yA) * f + c.comba * 4 * f * (1 - f);
      const p = CamaraCondor.proyectar(camara, x, y);
      if (p && anterior) {
        ctx.strokeStyle = "#29323b"; ctx.lineWidth = Math.max(1.2, 3 * p.escala);
        ctx.beginPath(); ctx.moveTo(anterior.x, anterior.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      if (p && i > 0 && i < 16 && i % 4 === 0) {
        ctx.fillStyle = "#ffc27d"; ctx.fillRect(p.x - 4, p.y - 3, 9, 7);
      }
      anterior = p;
    }
  }

  function dibujarSupervivencia(m) {
    const c = m.cazador;
    if (!c) return;
    const x = c.x - dist;
    const peligro = ["detectar", "apuntar", "rafaga", "perseguir"].includes(c.estado);
    if (c.estado === "descanso") return;
    if (x > -RADIO_CAZADOR && x < W + RADIO_CAZADOR) {
      if (!["desistir", "explorar"].includes(c.estado)) {
        ctx.save();
        ctx.translate(x, SUELO);
        ctx.scale(c.dir, 1);
        const izquierda = -RADIO_CAZADOR;
        const luz = ctx.createLinearGradient(izquierda, 0, RADIO_CAZADOR, 0);
        luz.addColorStop(0, peligro ? "#ee724414" : "#f4d88805");
        luz.addColorStop(-izquierda / (RADIO_CAZADOR - izquierda), peligro ? "#ed704a58" : "#f4d88831");
        luz.addColorStop(1, peligro ? "#ee724414" : "#f4d88805");
        ctx.fillStyle = luz;
        ctx.fillRect(izquierda, -ALTURA_CAZADOR, RADIO_CAZADOR - izquierda, ALTURA_CAZADOR);
        ctx.strokeStyle = peligro ? "#fee3a7ad" : "#f7dfa874";
        ctx.lineWidth = 1.3; ctx.setLineDash([5, 7]);
        ctx.beginPath();
        ctx.moveTo(izquierda, -7); ctx.lineTo(izquierda, -ALTURA_CAZADOR);
        ctx.lineTo(RADIO_CAZADOR, -ALTURA_CAZADOR); ctx.lineTo(RADIO_CAZADOR, -7); ctx.stroke();
        ctx.restore();
      }
    }

    const visible = x >= -70 && x <= W + 70;
    const altura = visible ? ArteCondor.cazador(ctx, c, x, tiempo) : 0;
    if (c.mira) {
      ctx.save(); ctx.strokeStyle = "#ffe1a0"; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(x + c.dir * 28, SUELO - 62); ctx.lineTo(c.mira.x - dist, c.mira.y); ctx.stroke();
      ctx.setLineDash([]); ctx.beginPath(); ctx.arc(c.mira.x - dist, c.mira.y, 30, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (const d of c.disparos) {
      ctx.save(); ctx.strokeStyle = "#ffe3a3"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(d.x - dist - d.vx * .1, d.y - d.vy * .1); ctx.lineTo(d.x - dist, d.y); ctx.stroke();
      ctx.fillStyle = "#fff7d6"; ctx.beginPath(); ctx.arc(d.x - dist, d.y, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    if (visible && (peligro || c.estado === "buscar")) dibujarAlertaCazador(x, SUELO - altura - 13, peligro);
  }

  function dibujarAlertaCazador(x, y, peligro) {
    const brillo = ArteCondor.reducido() ? 0 : Math.sin(tiempo * 5) * .8;
    ctx.save();
    ctx.translate(x, y + brillo);
    ctx.fillStyle = peligro ? "#54261d" : "#293b32";
    ctx.strokeStyle = peligro ? "#ffd0a8" : "#cce2bd";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 13); ctx.lineTo(-5, 7);
    ctx.bezierCurveTo(-18, 6, -16, -15, 0, -14);
    ctx.bezierCurveTo(16, -15, 18, 6, 5, 7);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = peligro ? "#ffe3ba" : "#e5eed0";
    ctx.font = "bold 17px system-ui"; ctx.textAlign = "center";
    ctx.fillText(peligro ? "!" : "?", 0, 2);
    ctx.restore();
  }

  function dibujarBandadas(aves) {
    for (const ave of aves) {
      const x = ave.x - dist * .80;
      if (x < -100 || x > W + 100) continue;
      for (let i = 0; i < 3; i++) {
        const anim = ArteCondor.reducido() ? 0 : tiempo;
        ctx.save();
        ctx.globalAlpha = .51;
        ctx.translate(x + i * 22 + Math.sin(anim * .53 + i * .3) * 37, ave.y + i * 9 + Math.sin(anim + i) * 5);
        ctx.scale(.55 + i * .07, .52 + Math.sin(anim * 3 + i) * .17);
        dibujarGallinazo(0, 0, false);
        ctx.restore();
      }
    }
  }

  function dibujarTorre(x, top) {
    ctx.strokeStyle = "#3b434a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 12, SUELO); ctx.lineTo(x, top); ctx.lineTo(x + 12, SUELO); ctx.stroke();
    for (let y = top + 20; y < SUELO; y += 26) {
      const a = 12 * (y - top) / (SUELO - top);
      ctx.beginPath(); ctx.moveTo(x - a, y); ctx.lineTo(x + a, y + 13); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x - 14, top + 4); ctx.lineTo(x + 14, top + 4); ctx.stroke();
  }

  function dibujarGallinazo(x, y, resaltar) {
    ctx.strokeStyle = resaltar ? "#ffe9a8" : "#20252a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 12, y - 4); ctx.quadraticCurveTo(x - 5, y - 8, x, y); ctx.quadraticCurveTo(x + 5, y - 8, x + 12, y - 4); ctx.stroke();
  }

  function dibujarRisco(x, y, nombre = "") {
    const piedra = ctx.createLinearGradient(x - 100, y, x + 165, SUELO);
    piedra.addColorStop(0, "#b2a487");
    piedra.addColorStop(.43, "#726c59");
    piedra.addColorStop(1, "#393d35");
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 112, SUELO + 4);
    ctx.lineTo(x - 85, y + 53); ctx.lineTo(x - 63, y + 23);
    ctx.lineTo(x - 46, y + 3); ctx.quadraticCurveTo(x - 15, y + 10, x - 4, y + 3);
    ctx.lineTo(x + 42, y + 8); ctx.lineTo(x + 63, y - 6); ctx.lineTo(x + 77, y - 48);
    ctx.lineTo(x + 114, y - 62); ctx.lineTo(x + 153, y - 101); ctx.lineTo(x + 195, y - 89);
    ctx.lineTo(x + 224, y + 30); ctx.lineTo(x + 261, SUELO + 4);
    ctx.closePath(); ctx.fillStyle = piedra; ctx.fill(); ctx.clip();
    for (let i = 0; i < 18; i++) {
      const py = y - 82 + i * 20 + Math.sin(i * 2.1) * 15;
      ctx.fillStyle = i % 3 ? "#463f365c" : "#d5c29c61";
      ctx.beginPath(); ctx.moveTo(x - 115, py + 112);
      ctx.lineTo(x - 38, py + 43); ctx.lineTo(x + 41, py + 31);
      ctx.lineTo(x + 111, py + 1); ctx.lineTo(x + 249, py - 49);
      ctx.lineTo(x + 217, py - 28); ctx.lineTo(x + 87, py + 25);
      ctx.lineTo(x + 8, py + 46); ctx.lineTo(x - 109, py + 122); ctx.fill();
    }
    ctx.restore();

    if (!nombre) return;
    const centro = y - 14;
    const aura = ctx.createRadialGradient(x, centro, 4, x, centro, 48);
    aura.addColorStop(0, "#ffd07852");
    aura.addColorStop(.58, "#ffe5a447");
    aura.addColorStop(1, "#ffe5a400");
    ctx.fillStyle = aura; ctx.fillRect(x - 49, centro - 49, 98, 98);
    ctx.strokeStyle = "#312d27a8"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, centro, 25, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffe8a8"; ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "#f7d777b5"; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, centro, 32 + (ArteCondor.reducido() ? 0 : Math.sin(tiempo * 2.6) * 2.6), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fff0c6"; ctx.font = "bold 12px system-ui"; ctx.textAlign = "center";
    ctx.strokeStyle = "#27322c"; ctx.lineWidth = 4; ctx.lineJoin = "round";
    ctx.strokeText(nombre, x, y - 54);
    ctx.fillText(nombre, x, y - 54);
  }

  const PLUMAJES = {
    volanton: { tamaño: .85, ala: .84, sombra: "#4c332e", pluma: "#896143", luz: "#ae8961", collar: "#b99e7b", cabeza: "#806256" },
    juvenil: { tamaño: .96, ala: .94, sombra: "#452d24", pluma: "#705037", luz: "#98714c", collar: "#81644e", cabeza: "#8a5e4b" },
    subadulto: { tamaño: 1.04, ala: 1.02, sombra: "#211f25", pluma: "#454044", luz: "#ac9c88", collar: "#c3b39e", cabeza: "#9b6157" },
    adulto: { tamaño: 1.12, ala: 1.1, sombra: "#1d2023", pluma: "#353941", luz: "#eee8d4", collar: "#fff0d4", cabeza: "#b46a54" },
  };

  const PRIMARIAS = new Path2D("M8 3 Q-19-20-49-23 Q-68-28-85-19 L-92-13 Q-84-14-76-12 L-89-6 Q-84-5-75-6 L-84 2 Q-77 4-67 0 L-74 9 Q-68 10-58 5 L-62 14 Q-54 15-43 7 Q-17 12 8 3Z");
  const COBERTORAS = new Path2D("M4 0 Q-12-14-38-16 Q-49-18-64-16 Q-55-11-52-6 L-57-2 Q-44 3-29 3 Q-10 3 4 0Z");
  const CUERPO = new Path2D("M-30 1 Q-17-13 2-11 Q16-12 26-7 Q32 0 19 10 Q6 16-18 10 Q-29 8-30 1Z");
  const COLA = new Path2D("M-17-4 Q-40-2-55-3 L-48 4 L-54 9 L-44 8 L-42 13 Q-30 10-18 8Z");

  function dibujarCondor(jugador, etapa, acercamiento = 1) {
    if (SpritesCondor.dibujar(ctx, jugador, etapa, acercamiento, ArteCondor.reducido())) return;
    const { x, y, sexo: personaje, aleteo, anim, alas, paso, dir, vx, vy, comiendo, mirada = 0 } = jugador;
    const plumaje = PLUMAJES[etapa];
    const macho = personaje === "macho";
    const escala = plumaje.tamaño * (macho ? 1 : .92) * acercamiento;
    const movilidad = limitar(Math.abs(vx) / 85, 0, 1);
    const zancada = Math.sin(paso) * 8.2 * movilidad;
    const piso = alas > .2;
    const oscilacion = aleteo > 0 ? Math.sin((.3 - aleteo) * Math.PI * 2 / .3) * (aleteo / .3) ** .6 : 0;
    const ritmo = ArteCondor.reducido() ? 0 : Math.sin(anim * 2) * .054;
    const angulo = -.14 + ritmo - oscilacion * 1.04;
    ctx.save();
    ctx.translate(x, y - Math.abs(zancada) * alas * .23);
    ctx.scale(escala * dir, escala);
    ctx.rotate(limitar(vy / 1050, -.17, .21) * (1 - alas));

    const ala = (rotacion, lejana) => {
      ctx.save();
      ctx.translate(3, lejana ? -6 : -3);
      ctx.rotate(rotacion);
      const amplitud = (1 - .52 * alas) * (1 - Math.abs(oscilacion) * .14);
      ctx.scale(plumaje.ala * amplitud, (1 - .34 * alas) * (lejana ? .82 : 1));
      const sombra = ctx.createLinearGradient(-12, -18, -30, 19);
      sombra.addColorStop(0, lejana ? plumaje.pluma : plumaje.sombra);
      sombra.addColorStop(.65, lejana ? plumaje.sombra : plumaje.pluma);
      sombra.addColorStop(1, plumaje.sombra);
      ctx.fillStyle = sombra;
      ctx.strokeStyle = "#1d2527";
      ctx.lineWidth = 1.2;
      ctx.fill(PRIMARIAS); ctx.stroke(PRIMARIAS);
      const alfa = ctx.globalAlpha;
      ctx.fillStyle = plumaje.luz;
      ctx.globalAlpha = alfa * (lejana ? .46 : .87);
      ctx.fill(COBERTORAS);
      ctx.strokeStyle = plumaje.luz;
      ctx.lineCap = "round";
      ctx.globalAlpha = alfa * (lejana ? .23 : .37);
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-46 - i * 4.8, -5 - i * .92);
        ctx.quadraticCurveTo(-53 - i * 4.6, 1 - i * 1.9, -61 - i * 6.3, 10 - i * 4.7);
        ctx.stroke();
      }
      ctx.restore();
    };
    ala(angulo + .18 + (1 - alas) * .70 + oscilacion * .39, true);

    ctx.fillStyle = plumaje.sombra;
    ctx.fill(COLA);
    if (piso) {
      ctx.lineCap = "round";
      for (const lado of [-1, 1]) {
        const avance = zancada * lado;
        const apoyo = 21 - Math.max(0, Math.cos(paso) * lado) * 5 * movilidad;
        ctx.strokeStyle = lado > 0 ? "#80664b" : "#56473a";
        ctx.lineWidth = 2.9;
        ctx.beginPath();
        ctx.moveTo(5 + lado * 4, 9);
        ctx.quadraticCurveTo(2 + lado * 5 + avance * .36, 16, 5 + lado * 5 + avance, apoyo);
        ctx.lineTo(11 + lado * 5 + avance, apoyo + .3);
        ctx.stroke();
      }
    }

    const cuerpo = ctx.createLinearGradient(0, -14, 0, 14);
    cuerpo.addColorStop(0, plumaje.pluma);
    cuerpo.addColorStop(.5, plumaje.pluma);
    cuerpo.addColorStop(1, plumaje.sombra);
    ctx.fillStyle = cuerpo;
    ctx.strokeStyle = "#232828";
    ctx.lineWidth = 1.1;
    ctx.fill(CUERPO); ctx.stroke(CUERPO);
    ala(angulo - alas * .29, false);

    const picar = comiendo > 0 ? Math.sin(comiendo * Math.PI / .48) * .46 : 0;
    ctx.save();
    ctx.translate(19, -2);
    ctx.rotate(mirada + picar + zancada * .009 * alas);
    ctx.fillStyle = plumaje.collar;
    ctx.beginPath(); ctx.ellipse(2, 0, 9.5, etapa === "adulto" ? 9 : 7, -.35, 0, Math.PI * 2); ctx.fill();
    const cabeza = ctx.createLinearGradient(7, -15, 16, 6);
    cabeza.addColorStop(0, macho ? plumaje.cabeza : (etapa === "adulto" ? "#a7726c" : "#906b5d"));
    cabeza.addColorStop(1, "#694c42");
    ctx.fillStyle = cabeza;
    ctx.beginPath(); ctx.ellipse(12, -5, 8.8, 7.6, -.36, 0, Math.PI * 2); ctx.fill();
    if (macho && ["subadulto", "adulto"].includes(etapa)) {
      ctx.fillStyle = etapa === "adulto" ? "#ad4e3c" : "#9f6150";
      ctx.beginPath(); ctx.moveTo(5, -11); ctx.quadraticCurveTo(11, -22, 20, -12);
      ctx.lineTo(18, -9); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#ebd7a5";
    ctx.beginPath(); ctx.moveTo(18, -6); ctx.quadraticCurveTo(32, -7, 25, 3);
    ctx.quadraticCurveTo(25, -1, 18, 0); ctx.fill();
    ctx.fillStyle = !macho && etapa === "adulto" ? "#972d2e" : "#36261e";
    ctx.beginPath(); ctx.arc(15, -7, 2.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff2d8";
    ctx.beginPath(); ctx.arc(15.65, -7.65, .68, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // ---------- HUD y controles ----------
  let ultimoHud = 0;
  function actualizarHud(forzar = false) {
    const cazador = mundo.cazador;
    const avisoActual = cazador?.estado === "apuntar" && cazador.reloj <= .7
      ? "¡Trayectoria fijada! Cambia de altura." : AVISO_CAZADOR[cazador?.estado] ?? "";
    const peligro = $("peligro-cazador");
    const ocultar = !avisoActual || estado !== "jugando";
    if (ocultar !== peligro.hidden) peligro.hidden = ocultar;
    if (peligro.textContent !== avisoActual) peligro.textContent = avisoActual;

    const ahora = performance.now();
    if (!forzar && ahora - ultimoHud < 90) return;
    ultimoHud = ahora;
    $("hud-datos").textContent = desbloqueados.size;
    $("hud-datos-total").textContent = DATOS_CONDOR.length;
    $("hud-puntos").textContent = puntos;
    const recorrido = Math.round(MisionesCondor.progreso(mundo) * 100);
    $("hud-progreso").style.width = recorrido + "%";
    $("hud-distancia").setAttribute("aria-valuenow", recorrido);
    $("hud-limpio").textContent = porcentajeLimpio();
    const vivos = jugadores.filter((j) => j.activo);
    const alto = vivos.length ? Math.min(...vivos.map((j) => j.y)) : SUELO;
    $("hud-altitud").textContent = Math.round(ALTITUD_BASE + (SUELO - alto) / SUELO * (ALTITUD_TECHO - ALTITUD_BASE)).toLocaleString("es-EC");
    for (const j of jugadores) {
      const prefijo = "hud-j" + (j.i + 1);
      const vidas = $(prefijo + "-vidas");
      vidas.textContent = j.activo ? "♥".repeat(j.vidas) + "♡".repeat(3 - j.vidas) : "Fuera";
      vidas.setAttribute("aria-label", j.vidas + " vidas");
      const barra = $(prefijo + "-barra");
      const energia = Math.round(limitar(j.energia, 0, 100));
      barra.setAttribute("aria-valuenow", energia);
      barra.firstElementChild.style.width = energia + "%";
      barra.classList.toggle("baja", energia < 30);
      const vista = $(prefijo + "-vista");
      vista.hidden = !(j.activo && j.vista > 0 && (mundo.carronas.length || mundo.puestos.length));
      vista.textContent = vista.hidden ? "" : "Inspección activa";
    }
    const estadoMision = $("hud-objetivo");
    const lider = vivos[0];
    if (!lider || estado !== "jugando") return;
    const objetivo = objetivoVisible(lider);
    const mision = mundo.mision, f = MisionesCondor.fase(mundo);
    const totalFases = mundo.cfg.id === "el-angel" ? 5 : mision.fases.length;
    $("hud-fase").textContent = `${mision.fase + 1}/${totalFases} · ${f.nombre}`;
    $("hud-etapa-progreso").textContent = `✦ ${mision.completados} extras`;
    const distancia = objetivo.x - lider.x;
    const rumbo = Math.abs(distancia) > 165 ? (distancia < 0 ? " ← " : " → ") + objetivo.nombre : "";
    const texto = objetivo.texto + (rumbo ? " ·" + rumbo : "");
    if (estadoMision.textContent !== texto) estadoMision.textContent = texto;
  }

  function crearTactil() {
    const acciones = [
      ["arriba", "↑<small>Aletear</small>", "Aletear"], ["abajo", "↓<small>Bajar</small>", "Bajar"],
      ["correr", "⇆<small>Correr</small>", "Correr en tierra"],
    ];
    if (mundo.carronas.length || mundo.puestos.length) acciones.push(["accion", `${numJugadores === 1 ? "E" : "◎"}<small>Actuar</small>`, "Investigar, comer o registrar un aviso"]);
    tactil.innerHTML = jugadores.map((j) => {
      const nombre = numJugadores === 1 ? "" : "Jugador " + (j.i + 1);
      return `<div class="tactil-jugador" role="group" aria-label="${nombre || "Jugador"}">
        ${nombre ? `<span>${nombre}</span>` : ""}
        <div class="tactil-botones"><div class="palanca" data-jugador="${j.i}" aria-hidden="true"><span></span></div>${acciones.map(([accion, icono, etiqueta]) =>
          `<button type="button" data-tecla="${j.mando[accion][0]}" aria-label="${etiqueta}">${icono}</button>`).join("")}</div>
      </div>`;
    }).join("");
  }

  // ---------- Pantallas ----------
  let misionSuperada = false;
  const pausa = $("pausa-vuelo");
  const botonCamara = $("camara-vuelo");

  function mostrarModoCamara() {
    botonCamara.setAttribute("aria-pressed", camara.primera);
    botonCamara.querySelector("span").textContent = camara.primera ? "1.ª persona" : "3.ª persona";
  }

  function alternarCamara() {
    if (estado !== "jugando") return;
    camara.primera = !camara.primera;
    mostrarModoCamara();
    AudioCondor.reproducir("inspeccion", { volumen: .48 });
  }

  function cambiarEstado(nuevo) {
    estado = nuevo;
    $("vuelo").dataset.estado = nuevo;
    document.body.classList.toggle("en-vuelo", nuevo !== "mapa");
    requestAnimationFrame(ajustarLienzo);
    dibujoPendiente = true;
    if (nuevo !== "cierre") $("rotulo-llegada").hidden = true;
    AudioCondor.fase(nuevo);
    if (["mapa", "intro", "cierre"].includes(nuevo)) {
      clearTimeout(temporizadorLogro);
      $("aviso-logro").hidden = true;
    }
    teclas.clear();
    punteros.clear();
    tactil.querySelectorAll(".palanca").forEach((p) => { p.style.removeProperty("--dx"); p.style.removeProperty("--dy"); });
    if (nuevo !== "jugando") $("peligro-cazador").hidden = true;
    tactil.hidden = nuevo !== "jugando";
    $("mision-hud").hidden = nuevo !== "jugando";
    $("hud-objetivo").hidden = nuevo !== "jugando";
    if (nuevo !== "jugando") $("hud-objetivo").textContent = "";
    botonCamara.disabled = nuevo !== "jugando";
    pausa.disabled = !["jugando", "pausa"].includes(nuevo);
    pausa.querySelector("use").setAttribute("href", nuevo === "pausa" ? "#ic-jugar" : "#ic-pausa");
    pausa.lastChild.textContent = nuevo === "pausa" ? "Continuar" : "Pausa";
    if (nuevo !== "jugando") {
      clearTimeout(temporizadorAviso);
      aviso.classList.add("oculto");
      aviso.replaceChildren();
    }
  }

  function mostrarCapa(html) {
    capa.classList.toggle("cierre-vuelo", estado === "cierre");
    capa.innerHTML = html;
    capa.hidden = false;
  }
  function ocultarCapa() { capa.hidden = true; capa.innerHTML = ""; }
  function comenzarVuelo() {
    // Esta llamada sucede en el clic de inicio/continuar, que autoriza la API del navegador.
    if (estado === "intro" && document.fullscreenEnabled && !document.fullscreenElement) {
      $("vuelo").requestFullscreen?.().catch(() => {});
    }
    AudioCondor.reproducir(estado === "intro" ? "iniciar" : "reanudar");
    ocultarCapa();
    cambiarEstado("jugando");
    ajustarLienzo();
    actualizarHud(true);
    ultimo = performance.now();
    lienzo.focus({ preventScroll: true });
  }

  const textoControles = () => {
    const tarjetas = numJugadores === 1
      ? [["← ↑ ↓ →", "ic-rutas", "Moverse"], ["Espacio", "ic-pluma", "Aletear"],
        ["Shift", "ic-jugar", "Correr"], ["E", "ic-hoja", "Interactuar"],
        ["V", "ic-camara", "Cambiar vista"], ["Esc", "ic-pausa", "Pausar"]]
      : [["W A S D", "ic-rutas", "Mover J1"], ["← ↑ ↓ →", "ic-rutas", "Mover J2"],
        ["F / K", "ic-hoja", "Interactuar"], ["E / L", "ic-camara", "Investigar"],
        ["Shift", "ic-jugar", "Correr"], ["V / Esc", "ic-pausa", "Vista / Pausa"]];
    return `<div class="controles controles-visuales">${tarjetas.map(([tecla, icono, texto]) =>
      `<div><kbd>${tecla}</kbd><svg class="icono" aria-hidden="true"><use href="#${icono}"/></svg><b>${texto}</b></div>`).join("")}</div>
      <div class="controles-mando"><span>🎮 Palanca · Mover</span><span>A · Aletear</span><span>B · Correr</span><span>RB · Interactuar</span><span>Y · Vista</span></div>`;
  };

  function volverMapa(destino) {
    guardarPartida();
    NarradorCondor.detener();
    cancelAnimationFrame(recompensaRaf);
    capa.classList.remove("con-narrador");
    cambiarEstado("mapa");
    AudioCondor.escena("");
    mundo = null;
    cierre = null;
    if (document.fullscreenElement === $("vuelo")) document.exitFullscreen().catch(() => {});
    $("vuelo").hidden = true;
    ocultarCapa();
    document.dispatchEvent(new CustomEvent("condor:mapa", { detail: { completado: misionSuperada, nido: destino === NIDO, automatico: destino === NIDO } }));
  }

  function iniciar(cfg, modo, personaje) {
    if (!NIVELES.includes(cfg) || ProgresoCondor.estado(cfg) === "bloqueado") return;
    numJugadores = modo;
    sexo = personaje;
    puntos = 0;
    correctas = 0;
    dist = 0;
    avanceMaximo = 180;
    tiempo = 0;
    destello = 0;
    particulas = [];
    cierre = null;
    vistosEsta = new Set();
    misionSuperada = false;
    const carga = ArteCondor.preparar(cfg);
    mundo = crearNivel(cfg);
    AudioCondor.escena(cfg.id);
    carronasComidas = 0;
    carronasTotales = mundo.carronas.filter((c) => !c.veneno).length;
    $("hud-limpio-grupo").hidden = !carronasTotales;
    jugadores = Array.from({ length: numJugadores }, (_, i) => crearJugador(i));
    camara = CamaraCondor.crear(jugadores[0]);
    camaraPulsada = false;
    mostrarModoCamara();
    $("hud-j2").hidden = numJugadores === 1;
    for (const j of jugadores) {
      const nombre = PERSONAJES[j.sexo].nombre;
      $("hud-j" + (j.i + 1) + "-nombre").textContent = numJugadores === 1 ? nombre : "J" + (j.i + 1) + " · " + nombre;
    }
    const etapa = ETAPAS[cfg.etapa].nombre;
    $("hud-nivel").textContent = cfg.nombre + " · " + etapa;
    lienzo.setAttribute("aria-label", "Vuelo sobre el páramo de " + cfg.nombre + " como " + etapa.toLowerCase());
    crearTactil();
    cambiarEstado("intro");
    $("vuelo").hidden = false;
    ajustarLienzo();
    actualizarHud(true);
    mostrarCapa(`
      <div class="tarjeta" role="region" aria-labelledby="intro-titulo">
        <p class="etiqueta">${escapar(cfg.nombre)} · ${escapar(etapa)}</p>
        <h1 id="intro-titulo" tabindex="-1">${escapar(cfg.titulo)}</h1>
        <p>${cfg.intro}</p>
        ${textoControles()}
        <div class="botones"><button class="principal" id="b-volar" ${carga ? "disabled" : ""}>${carga ? "Cargando escenario…" : "¡A volar!"}</button></div>
      </div>`);
    const boton = $("b-volar");
    const titulo = $("intro-titulo");
    boton.onclick = () => { AlmacenCondor.guardar(clavePartida(), null); comenzarVuelo(); guardarPartida(); };
    const guardada = partidaGuardada();
    if (guardada) {
      const continuar = document.createElement("button");
      continuar.id = "b-continuar-control"; continuar.className = "principal";
      continuar.textContent = `Continuar · Etapa ${guardada.fase + 1}`;
      continuar.disabled = Boolean(carga);
      boton.before(continuar);
      continuar.onclick = () => continuarPartida(guardada);
      boton.classList.remove("principal"); boton.textContent = "Desde el inicio";
    }
    if (carga) {
      titulo.focus({ preventScroll: true });
      const habilitar = () => {
        if (estado !== "intro" || $("b-volar") !== boton || !boton.disabled) return;
        boton.disabled = false;
        boton.textContent = guardada ? "Desde el inicio" : "¡A volar!";
        if ($("b-continuar-control")) $("b-continuar-control").disabled = false;
        if (document.activeElement === titulo) boton.focus({ preventScroll: true });
      };
      const respaldo = setTimeout(habilitar, 4500);
      carga.then(() => {
        clearTimeout(respaldo);
        habilitar();
      });
    } else boton.focus({ preventScroll: true });
  }

  function alternarPausa() {
    if (estado === "pausa") { comenzarVuelo(); return; }
    if (estado !== "jugando") return;
    cambiarEstado("pausa");
    AudioCondor.reproducir("pausa");
    mostrarCapa(`
      <div class="tarjeta">
        <h2>Vuelo en pausa</h2>
        ${textoControles()}
        <div class="botones">
          <button class="principal" id="b-reanudar">Continuar</button>
          <button id="b-ficha2">Enciclopedia</button>
          <button id="b-salir">Volver al mapa</button>
        </div>
      </div>`);
    $("b-reanudar").onclick = comenzarVuelo;
    $("b-ficha2").onclick = enciclopediaEnVuelo;
    $("b-salir").onclick = volverMapa;
    $("b-reanudar").focus();
  }

  const DURACION_CIERRE = 5.6;
  const TOMAS = {
    chimborazo: { trayecto: 375, desnivel: -117, mirada: -.38, luz: "#ffe3a5" },
    cotopaxi: { trayecto: 355, desnivel: -157, mirada: .3, luz: "#ffdfa9" },
    antisana: { trayecto: 440, desnivel: -122, mirada: -.22, luz: "#f2e3bb" },
    "cayambe-coca": { trayecto: 414, desnivel: -66, mirada: -.44, luz: "#e3dfa7" },
    "el-angel": { trayecto: 400, desnivel: -150, mirada: .26, luz: "#ffdc92" },
  };

  function retoExtra() {
    const m = mundo;
    if (m.secreto.recogido) return "Pluma secreta";
    if (m.exploracion.filter((p) => p.recogido).length >= 2) return "Dos desvíos explorados";
    if (m.cfg.id === "cotopaxi" && !m.decisionesErradas && m.carronas.every((c) => c.decisionCorrecta)) return "Decisiones seguras al primer intento";
    if (m.cfg.id === "antisana" && m.abrigo) return "Abrigo descubierto";
    return "";
  }

  function completarNivel(j) {
    misionSuperada = true;
    AlmacenCondor.guardar(clavePartida(), null);
    avanceMaximo = mundo.riscoX;
    const cfg = mundo.cfg;
    const vivos = jugadores.filter((j) => j.activo);
    const energia = Math.round(vivos.reduce((suma, jugador) => suma + jugador.energia, 0) / vivos.length);
    const extra = retoExtra();
    const estrellas = 1 + Number(Boolean(extra)) + Number(mundo.perdidas === 0);
    const bono = 150 + energia + (extra ? 150 : 0);
    cambiarEstado("cierre");
    puntos += bono;
    desbloquear(cfg.datoLlegada);
    ProgresoCondor.completar(cfg, estrellas);
    const obtenidos = LogrosCondor.otorgar(
      "primer-vuelo",
      ...(cfg.supervivencia ? ["superviviente"] : []),
      ...(mundo.tormentas.length && !mundo.golpeTormenta ? ["tormentas"] : []),
      ...(NIVELES.every((nivel) => ProgresoCondor.estado(nivel) === "completado") ? ["explorador"] : []),
      ...(desbloqueados.size >= 10 ? ["guardian"] : []),
    );
    cierre = { reloj: 0, ultimo: performance.now(), j, energia, bono, estrellas, extra, obtenidos, aterrizo: false, narrando: false };
    AudioCondor.reproducir(cfg.id === "el-angel" || cfg.supervivencia ? "victoria" : "mision");
    actualizarHud(true);
    ocultarCapa();
    $("rotulo-llegada").textContent = cfg.cierre;
    $("rotulo-llegada").hidden = false;
  }

  function iniciarNarracion() {
    $("rotulo-llegada").hidden = true;
    mostrarCapa("");
    const dato = DATOS_CONDOR.find((d) => d.id === mundo.cfg.datoLlegada);
    NarradorCondor.iniciar({ contenedor: capa, guion: NARRACIONES[mundo.cfg.id],
      fuente: fuenteDato(dato), alTerminar: mostrarResumen });
  }

  function actualizarCierre(ahora) {
    const dt = limitar((ahora - cierre.ultimo) / 1000, 0, .18);
    cierre.ultimo = ahora;
    if (document.hidden) return;
    cierre.reloj = Math.min(DURACION_CIERRE, cierre.reloj + dt);
    dibujoPendiente = true;
    if (!cierre.aterrizo && cierre.reloj >= 3.55) {
      cierre.aterrizo = true;
      sonidoJugador("aterrizaje", cierre.j, .66);
    }
    if (cierre.reloj >= DURACION_CIERRE && !cierre.narrando) {
      cierre.narrando = true;
      iniciarNarracion();
    }
  }



  function dibujarCierre() {
    const m = mundo, toma = TOMAS[m.cfg.id];
    const reloj = cierre.reloj;
    const tranquilo = ArteCondor.reducido();
    const suavizar = (f) => f * f * (3 - 2 * f);
    const vuelo = suavizar(limitar(reloj / 3.55, 0, 1));
    const oscurecer = m.oscuridad * (1 - suavizar(limitar(reloj / 2.8, 0, 1))) * .69;
    const cam = m.riscoX - W * .57 - (tranquilo ? 0 : (1 - vuelo) * 70);
    const x = m.riscoX - cam;
    const y = Math.max(320, m.riscoY + 100);
    const zoom = tranquilo ? 1 : 1 + .08 * suavizar(limitar((reloj - 4.95) / .6, 0, 1));
    ctx.save(); ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
    const mundoCierre = { ...m, oscuridad: oscurecer, rafaga: 0 };
    ArteCondor.fondo(ctx, mundoCierre, cam, tiempo + reloj);
    ArteCondor.suelo(ctx, mundoCierre, cam, tiempo + reloj);
    const luz = ctx.createRadialGradient(W * .77, H * .18, 13, W * .77, H * .18, 440);
    luz.addColorStop(0, toma.luz + "65"); luz.addColorStop(1, toma.luz + "00");
    ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H);
    if (m.cfg.id === "cotopaxi") {
      dibujarGallinazo(x - 92 - (tranquilo ? 0 : reloj * 32), 112, false);
      dibujarGallinazo(x - 145 - (tranquilo ? 0 : reloj * 31), 127, false);
    }
    dibujarRisco(x, y);
    if (m.cfg.id === "el-angel") {
      ArteCondor.detalleSuelo(ctx, m, x + 193, y - 89, { x: 0, y: .23, t: .9 });
      const pareja = cierre.j.sexo === "macho" ? "hembra" : "macho";
      dibujarCondor({ x: x + 110, y: y - 111, sexo: pareja, dir: -1, alas: 1, paso: 0, vx: 0,
        vy: 0, anim: reloj, comiendo: 0, mirada: tranquilo ? 0 : Math.sin(reloj * 1.3) * .12 }, m.cfg.etapa, 1.75);
    }
    const cerca = suavizar(limitar((reloj - 2.1) / 1.45, 0, 1));
    const reposo = suavizar(limitar((reloj - 3.68) / .72, 0, 1));
    const xx = x - 4 - (1 - vuelo) * toma.trayecto;
    const acercamiento = 1.35 + .10 * vuelo;
    const tamEtapa = PLUMAJES[m.cfg.etapa].tamaño * (cierre.j.sexo === "hembra" ? .94 : 1);
    const tam = (196 - reposo * 74) * tamEtapa * acercamiento;
    const pies = .40 * tam * (1 - reposo) + 22 * reposo;
    const yy = y - pies + (1 - vuelo) * toma.desnivel;
    ArteCondor.sombra(ctx, x - 6, y + 4, 104, 18, cerca * .66);
    const mirada = tranquilo ? 0 : toma.mirada * Math.sin(Math.PI * limitar((reloj - 4.4) / .55, 0, 1));
    dibujarCondor({
      x: xx, y: yy, dir: 1, sexo: cierre.j.sexo, paso: 0, vx: 0, vy: 115 * (1 - vuelo), comiendo: 0,
      alas: reposo, anim: reloj, mirada,
      frenando: reloj >= 2.25 && reloj < 4.4,
      aleteo: reloj > 2.84 && reloj < 3.14 && !tranquilo ? 3.14 - reloj : 0,
    }, m.cfg.etapa, acercamiento);
    if (!tranquilo) {
      for (let i = 0; i < 16; i++) {
        const p = (reloj * .28 + i * .618) % 1;
        ctx.globalAlpha = Math.sin(p * Math.PI) * .59;
        ctx.fillStyle = toma.luz;
        ctx.beginPath(); ctx.arc(x - 145 + (i * 23 % 270) + p * 32, y - 7 - p * 125, 1.3 + i % 3, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function fuenteDato(dato) {
    const enlace = ENLACES_FUENTES[dato.fuente];
    return enlace
      ? `<a href="${enlace}" target="_blank" rel="noopener">${escapar(dato.fuente)}</a>`
      : escapar(dato.fuente);
  }

  let recompensaRaf = 0;
  function mostrarResumen() {
    if (estado !== "cierre") return;
    cierre.reloj = DURACION_CIERRE;
    cambiarEstado("resumen");
    const { estrellas, energia, bono, extra, obtenidos } = cierre;
    AudioCondor.reproducir(obtenidos.length ? "logro" : "victoria");
    const resultado = { nivel: mundo.cfg.id, puntos, energia, bono, extra, estrellas,
      segundos: Math.round(tiempo), fases: mundo.cfg.id === "el-angel" ? 5 : mundo.mision.fases.length,
      nombre: AlmacenCondor.leer("condor_nombre", "Guardián"), limpio: porcentajeLimpio(), datos: desbloqueados.size };
    AlmacenCondor.guardar("condor_ultimo_vuelo", resultado);
    // La secuencia automática conserva también los puntajes; el nombre puede cambiarse desde el mapa.
    guardarPuntaje({ nombre: resultado.nombre, puntos, limpio: resultado.limpio, datos: resultado.datos });
    mostrarCapa(`<div class="tarjeta recompensa-automatica">
      <p class="etiqueta">¡Misión completada!</p><h2>${escapar(mundo.cfg.nombre)} a salvo</h2>
      <div class="estrellas" aria-label="${estrellas} de 3 estrellas">${"★".repeat(estrellas)}${"☆".repeat(3 - estrellas)}</div>
      <div class="resumen"><div><span>Puntos</span><b>${puntos}</b></div><div><span>Bono</span><b>+${bono}</b></div>
      <div><span>Vuelo</span><b>${Math.floor(tiempo / 60)}:${String(Math.floor(tiempo % 60)).padStart(2, "0")}</b></div></div>
      ${extra ? `<p class="recompensa">✦ ${escapar(extra)}</p>` : ""}
      ${obtenidos.length ? LogrosCondor.tarjetas(obtenidos, true) : ""}
      <p role="status">${mundo.cfg.id === "el-angel" ? "Continuamos hacia el nido…" : "Volvemos al mapa…"}</p>
    </div>`);
    capa.querySelector("h2").tabIndex = -1;
    capa.querySelector("h2").focus({ preventScroll: true });
    let restante = Math.max(5, obtenidos.length * 2), ultimo = performance.now();
    const esperar = (ahora) => {
      if (estado !== "resumen") return;
      if (!document.hidden && !document.querySelector("dialog[open]")) restante -= Math.min(.1, (ahora - ultimo) / 1000);
      ultimo = ahora;
      if (restante <= 0) { volverMapa(mundo.cfg.id === "el-angel" ? NIDO : undefined); return; }
      recompensaRaf = requestAnimationFrame(esperar);
    };
    recompensaRaf = requestAnimationFrame(esperar);
  }



  function quiz(i, despues) {
    cambiarEstado("quiz");
    const q = PREGUNTAS[i];
    mostrarCapa(`
      <div class="tarjeta">
        <p class="etiqueta">Pregunta · +200 puntos</p>
        <h2>${escapar(q.pregunta)}</h2>
        <div class="opciones">${q.opciones.map((o, k) => `<button data-k="${k}">${escapar(o)}</button>`).join("")}</div>
        <p id="q-exp" role="status"></p>
        <div class="botones"><button class="principal" id="b-q-seguir" hidden>Continuar</button></div>
      </div>`);
    const botones = capa.querySelectorAll(".opciones button");
    botones.forEach((boton) => boton.onclick = () => {
      const bien = Number(boton.dataset.k) === q.correcta;
      for (const opcion of botones) {
        opcion.disabled = true;
        if (Number(opcion.dataset.k) === q.correcta) opcion.classList.add("correcta");
      }
      if (bien) { puntos += 200; correctas++; AudioCondor.reproducir("puntos"); }
      else boton.classList.add("incorrecta");
      $("q-exp").textContent = (bien ? "¡Correcto! " : "La respuesta correcta está marcada. ") + q.explicacion;
      const seguir = $("b-q-seguir");
      seguir.hidden = false; seguir.onclick = despues; seguir.focus();
    });
    botones[0].focus();
  }

  function finDelJuego(gano) {
    if (estado === "fin") return;
    cambiarEstado("fin");
    if (!gano) AudioCondor.reproducir("derrota");
    actualizarHud(true);
    const limpio = porcentajeLimpio();
    const cfg = mundo.cfg;
    mostrarCapa(`
      <div class="tarjeta">
        <h2>${gano ? "Resultado del vuelo" : cfg.supervivencia ? "Se agotaron tus vidas" : "El páramo te necesita"}</h2>
        <div class="resumen">
          <div><span>Puntos</span><b>${puntos}</b></div>
          ${carronasTotales ? `<div><span>Páramo limpio</span><b>${limpio}%</b></div>` : ""}
          <div><span>Datos descubiertos</span><b>${desbloqueados.size}/${DATOS_CONDOR.length}</b></div>
          <div><span>Preguntas correctas</span><b>${correctas}</b></div>
        </div>
        ${!gano ? "<p>¡Puedes intentarlo de nuevo! Planea en las térmicas para recuperar energía.</p>" : ""}
        <form id="f-nombre" class="botones" autocomplete="off">
          <label class="etiqueta" for="i-nombre">Guarda tu puntaje</label>
          <input type="text" id="i-nombre" maxlength="16" placeholder="Tu nombre" required>
          <button type="submit">Guardar</button>
        </form>
        <p id="f-estado" class="fuente" role="status"></p>
        <div class="botones">
          ${!gano ? '<button class="principal" id="b-control">Reintentar desde el control</button>' : ""}
          <button class="principal" id="b-menu">Volver al mapa</button>
          <button id="b-otra">Repetir el vuelo</button>
        </div>
      </div>`);
    const formulario = $("f-nombre");
    const estadoEnvio = $("f-estado");
    formulario.onsubmit = async (evento) => {
      evento.preventDefault();
      const nombre = $("i-nombre").value.trim();
      if (!nombre) return;
      formulario.querySelector("button").disabled = true;
      estadoEnvio.textContent = "Guardando…";
      const lugar = await guardarPuntaje({ nombre, puntos, limpio, datos: desbloqueados.size });
      estadoEnvio.textContent = `Guardado ${lugar}.`;
    };
    $("b-otra").onclick = () => iniciar(cfg, numJugadores, sexo);
    if ($("b-control")) $("b-control").onclick = () => continuarPartida(partidaGuardada());
    $("b-menu").onclick = volverMapa;
    $("b-menu").focus();
  }

  function ficha() {
    const marcas = NIVELES.filter((nivel) => ProgresoCondor.estrellas(nivel));
    return `
      <h3>Logros</h3>
      ${LogrosCondor.tarjetas()}
      ${marcas.length ? `<h3>Mejores vuelos</h3>
      <ul class="marcas-vuelo">${marcas.map((nivel) => {
        const estrellas = ProgresoCondor.estrellas(nivel);
        return `<li>${escapar(nivel.nombre)} <span class="estrellas" aria-label="${estrellas} de 3 estrellas">${"★".repeat(estrellas)}${"☆".repeat(3 - estrellas)}</span></li>`;
      }).join("")}</ul>` : ""}
      <h3>Datos científicos</h3>
      <p>Has descubierto ${desbloqueados.size} de ${DATOS_CONDOR.length} datos.</p>
      <div class="ficha-grid">${DATOS_CONDOR.map((d) => desbloqueados.has(d.id)
        ? `<article class="ficha"><h3>${escapar(d.titulo)}</h3><p>${escapar(d.texto)}</p><span class="fuente">${fuenteDato(d)}</span></article>`
        : `<article class="ficha bloqueada"><h3>Dato por descubrir</h3></article>`).join("")}</div>`;
  }

  function enciclopediaEnVuelo() {
    cambiarEstado("ficha");
    mostrarCapa(`
      <div class="tarjeta ancha">
        <h2>Enciclopedia del cóndor</h2>
        ${ficha()}
        <div class="botones"><button class="principal" id="b-volver">Volver a la pausa</button></div>
      </div>`);
    $("b-volver").onclick = () => { cambiarEstado("jugando"); alternarPausa(); };
    $("b-volver").focus();
  }

  // ---------- Puntajes ----------
  async function leerPuntajes() {
    try { return { lista: await AlmacenCondor.pedir(API), origen: "servidor" }; }
    catch { return { lista: puntajesLocales(), origen: "este navegador" }; }
  }

  function puntajesLocales() {
    const guardados = AlmacenCondor.leer("condor_puntajes", []);
    return Array.isArray(guardados) ? guardados.filter((registro) => registro && typeof registro.nombre === "string") : [];
  }

  async function guardarPuntaje(registro) {
    registro.fecha = new Date().toISOString().slice(0, 10);
    try {
      await AlmacenCondor.pedir(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(registro) });
      return "en el servidor";
    } catch {
      const lista = [...puntajesLocales(), registro].sort((a, b) => b.puntos - a.puntos);
      AlmacenCondor.guardar("condor_puntajes", lista.slice(0, 10));
      return "en este navegador";
    }
  }

  const pantallaCompleta = $("pantalla-completa");
  const vuelo = $("vuelo");
  pantallaCompleta.hidden = !document.fullscreenEnabled;
  pantallaCompleta.onclick = async () => {
    try {
      if (document.fullscreenElement === vuelo) await document.exitFullscreen();
      else await vuelo.requestFullscreen();
      if (estado === "jugando") lienzo.focus({ preventScroll: true });
    } catch {
      if (estado === "jugando") mostrarAviso("Pantalla completa", "El navegador no pudo activar este modo.");
    }
  };
  document.addEventListener("fullscreenchange", () => {
    pantallaCompleta.textContent = document.fullscreenElement === vuelo ? "Salir de pantalla completa" : "Pantalla completa";
    ajustarLienzo();
  });

  pausa.onclick = alternarPausa;
  botonCamara.onclick = () => {
    alternarCamara();
    lienzo.focus({ preventScroll: true });
  };
  $("vuelo-mapa").onclick = volverMapa;
  $("sonido-vuelo").onclick = alternarSonido;
  $("ajustes-vuelo").onclick = () => {
    if (estado === "jugando") alternarPausa();
    document.dispatchEvent(new Event("condor:ajustes"));
  };

  // Estado de lectura para depurar el motor de vuelo.
  window.__condor = { get estado() { return estado; }, get puntos() { return puntos; }, get dist() { return dist; },
    get jugadores() { return jugadores; }, get mundo() { return mundo; }, get datos() { return desbloqueados.size; },
    get narrador() { return NarradorCondor.estado; } };
  ajustarLienzo();
  requestAnimationFrame(bucle);

  return {
    iniciar, alternarSonido, textoControles, ficha, leerPuntajes, guardarPuntaje, escapar,
    registrarNacimiento() {
      desbloquear("huevo");
      return LogrosCondor.otorgar("nido", ...(desbloqueados.size >= 10 ? ["guardian"] : []));
    },
  };
})();
