// Mezcla y música original de Guardianes del Cóndor, sintetizadas localmente.
const AudioCondor = (() => {
  "use strict";

  const GUARDADO = "condor_audio";
  const canales = ["musica", "efectos", "ambiente", "narracion"];
  const motivo = (notas) => notas.map((n, i) => [i * 2, n, i === 7 ? 2 : 1.55]);
  const niveles = {
    chimborazo: {
      bpm: 120, voz: "arcade", viento: .03, brillo: 610, arcade: true,
      acordes: [[48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]],
      melodia: [[72, 76, 79, 76, 74, 72, 74, 79], [71, 74, 79, 74, 72, 71, 67, 74],
        [72, 76, 81, 79, 76, 72, 74, 76], [77, 76, 74, 72, 69, 72, 74, 79]].map(motivo),
    },
    cotopaxi: {
      bpm: 126, voz: "arcade", viento: .035, brillo: 740, pulso: true, arcade: true,
      acordes: [[45, 57, 60, 64], [48, 55, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60]],
      melodia: [[69, 72, 76, 72, 71, 67, 69, 72], [72, 76, 79, 76, 74, 72, 67, 72],
        [71, 74, 79, 74, 76, 74, 71, 67], [69, 72, 77, 76, 74, 72, 69, 72]].map(motivo),
    },
    antisana: {
      bpm: 144, voz: "arcade", viento: .045, brillo: 940, arcade: true,
      acordes: [[40, 52, 55, 59], [41, 53, 57, 60], [36, 52, 55, 60], [35, 50, 54, 57]],
      melodia: [[76, 79, 83, 79, 78, 76, 74, 78], [77, 81, 84, 81, 79, 77, 76, 72],
        [76, 79, 84, 83, 79, 76, 74, 79], [74, 78, 83, 81, 78, 74, 71, 78]].map(motivo),
    },
    "cayambe-coca": {
      bpm: 156, voz: "arcade", viento: .035, brillo: 705, tension: true, arcade: true,
      acordes: [[38, 50, 57, 62], [39, 50, 55, 63], [34, 46, 53, 62], [36, 48, 55, 60]],
      melodia: [[69, 72, 76, 72, 71, 67, 68, 71], [67, 70, 75, 70, 72, 70, 67, 63],
        [65, 69, 74, 69, 72, 69, 65, 62], [67, 72, 76, 75, 72, 67, 68, 71]].map(motivo),
    },
    "el-angel": {
      bpm: 132, voz: "arcade", viento: .025, brillo: 530, arcade: true,
      acordes: [[41, 53, 57, 60], [45, 53, 60, 65], [46, 53, 57, 62], [48, 55, 58, 64]],
      melodia: [[77, 81, 84, 81, 79, 77, 79, 84], [76, 81, 84, 88, 84, 81, 79, 76],
        [77, 82, 86, 84, 82, 81, 77, 74], [79, 84, 88, 86, 84, 79, 81, 84]].map(motivo),
    },
    nido: {
      bpm: 65, voz: "campana", viento: .16, brillo: 470,
      acordes: [[41, 53, 57, 60], [46, 53, 57, 62], [43, 55, 58, 62], [41, 53, 57, 64]],
      melodia: [[[1, 72, 5], [8, 77, 6]], [[3, 74, 5], [11, 70, 4]], [[1, 69, 5], [9, 67, 4]], [[2, 65, 10]]],
    },
  };

  const limitar = (n, max = 1) => Math.max(0, Math.min(max, n));
  const registro = AlmacenCondor.leer(GUARDADO, null);
  const preferencias = {
    activado: registro?.activado !== false,
    mudo: typeof registro?.mudo === "boolean" ? registro.mudo : AlmacenCondor.leer("condor_silencio", false) === true,
    musica: .72, efectos: .72, ambiente: .16, narracion: .95,
  };
  for (const canal of canales) {
    if (Number.isFinite(registro?.[canal])) preferencias[canal] = limitar(registro[canal]);
  }
  const silenciado = () => !preferencias.activado || preferencias.mudo;
  const volumenEscena = { intro: .52, jugando: 1, pausa: .24, ficha: .20, decision: .35, cierre: .85, resumen: .4, quiz: .31, fin: .22, nido: .86 };
  let ctx, maestra, mezcla, zonaMusica, zonaTension, zonaAmbiente, duck, ruidoBase;
  let narracion = false;
  function narrando(valor) { narracion = valor; actualizarMezcla(); }
  let viento, lluvia, partitura, escenaActual = "", faseActual = "mapa", reloj = 0, siguienteNota = 0, paso = 0;
  let clima = 0, agua = 0, amenaza = 0, velocidad = 0, perspectiva = 0, ultimoAmbiente = -1, mezclaPendiente = false;
  const voces = new Set(), ultimos = new Map(), notas = new Set();

  function ganancia(valor, salida) {
    const nodo = ctx.createGain();
    nodo.gain.value = valor;
    nodo.connect(salida);
    return nodo;
  }

  function suave(param, valor, tau = .1) {
    param.setTargetAtTime(valor, ctx.currentTime, tau);
  }

  function crearRuido() {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const muestras = buffer.getChannelData(0);
    let semilla = 317, cola = 0;
    for (let i = 0; i < muestras.length; i++) {
      semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
      const blanco = (semilla / 4294967296) * 2 - 1;
      cola = .86 * cola + .14 * blanco;
      muestras[i] = .62 * blanco + .85 * cola;
    }
    return buffer;
  }

  function textura(tipo, hz, salida) {
    const fuente = ctx.createBufferSource();
    const filtro = ctx.createBiquadFilter();
    const volumen = ganancia(0, salida);
    fuente.buffer = ruidoBase;
    fuente.loop = true;
    filtro.type = tipo;
    filtro.frequency.value = hz;
    filtro.Q.value = .4;
    fuente.connect(filtro).connect(volumen);
    fuente.start(ctx.currentTime, tipo === "bandpass" ? .25 : 2.1);
    return { fuente, filtro, volumen };
  }

  function crearMezcla() {
    const compresor = ctx.createDynamicsCompressor();
    compresor.threshold.value = -15;
    compresor.ratio.value = 5;
    compresor.connect(ctx.destination);
    maestra = ganancia(0, compresor);
    mezcla = Object.fromEntries(canales.map((c) => [c, ganancia(preferencias[c], maestra)]));
    duck = ganancia(1, mezcla.musica);
    zonaMusica = ganancia(0, duck);
    zonaTension = ganancia(0, zonaMusica);
    zonaAmbiente = ganancia(0, mezcla.ambiente);
    ruidoBase = crearRuido();
    viento = textura("bandpass", 540, zonaAmbiente);
    lluvia = textura("highpass", 1800, zonaAmbiente);
    actualizarMezcla();
  }

  function activar(evento) {
    if (silenciado() || document.hidden) return;
    if (navigator.userActivation ? !navigator.userActivation.isActive : !evento?.isTrusted) return;
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    try {
      if (!ctx) {
        ctx = new Contexto();
        crearMezcla();
        iniciarReloj();
      }
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch {
      ctx = null;
    }
  }

  for (const evento of ["pointerup", "click", "keydown"]) document.addEventListener(evento, activar, { capture: true, passive: true });

  function configurar(cambios, evento) {
    for (const campo of ["activado", "mudo"]) {
      if (typeof cambios[campo] === "boolean") preferencias[campo] = cambios[campo];
    }
    for (const canal of canales) {
      if (Number.isFinite(cambios[canal])) preferencias[canal] = limitar(cambios[canal]);
    }
    AlmacenCondor.guardar(GUARDADO, { ...preferencias });
    activar(evento);
    if (ctx) {
      actualizarMezcla();
      if (silenciado()) detenerReloj();
      else iniciarReloj();
    }
    document.dispatchEvent(new Event("condor:sonido"));
  }

  function alternarSilencio(evento) {
    if (silenciado()) {
      configurar({ mudo: false, activado: true }, evento);
      reproducir("seleccion");
    } else configurar({ mudo: true }, evento);
  }

  function actualizarMezcla() {
    if (!ctx) return;
    mezclaPendiente = false;
    const presente = document.hidden ? 0 : (volumenEscena[faseActual] ?? 0);
    suave(maestra.gain, silenciado() ? 0 : .83, .035);
    for (const canal of canales) suave(mezcla[canal].gain, preferencias[canal], .075);
    suave(zonaMusica.gain, presente * (1 - .18 * amenaza) * (narracion ? .20 : 1), .27);
    suave(zonaTension.gain, faseActual === "jugando" ? amenaza * .82 : 0, .52);
    suave(zonaAmbiente.gain, presente * .25 * (faseActual === "jugando" ? 1 : .58) * (narracion ? .15 : 1), .27);
    suave(viento.filtro.frequency, (partitura?.brillo ?? 500) + clima * 590 + velocidad * (112 + 245 * perspectiva), .26);
    suave(viento.volumen.gain, (partitura?.viento ?? 0) + clima * .10 + velocidad * (.025 + .035 * perspectiva), .29);
    suave(lluvia.volumen.gain, agua * .055, .38);
  }

  function ambiente(fuerza, precipitacion, peligro, rapidez, primera = 0) {
    const vientoLocal = limitar(fuerza), lluviaLocal = limitar(precipitacion);
    const peligroLocal = limitar(peligro), rapidezLocal = limitar(rapidez);
    const camara = limitar(primera);
    if (Math.abs(vientoLocal - clima) + Math.abs(lluviaLocal - agua) + Math.abs(peligroLocal - amenaza) +
        Math.abs(rapidezLocal - velocidad) + Math.abs(camara - perspectiva) >= .025) {
      clima = vientoLocal;
      agua = lluviaLocal;
      amenaza = peligroLocal;
      velocidad = rapidezLocal;
      perspectiva = camara;
      mezclaPendiente = true;
    }
    if (ctx && mezclaPendiente && ctx.currentTime - ultimoAmbiente >= .075) {
      ultimoAmbiente = ctx.currentTime;
      actualizarMezcla();
    }
  }

  function cortar(registros, filtrar = () => true) {
    for (const registro of registros) {
      if (!filtrar(registro)) continue;
      for (const fuente of registro.fuentes) {
        try { fuente.stop(ctx.currentTime + .045); } catch { /* La voz ya terminó. */ }
      }
      registros.delete(registro);
    }
  }

  function escena(id) {
    if (id === escenaActual) return;
    escenaActual = id;
    partitura = niveles[id];
    clima = agua = amenaza = velocidad = perspectiva = 0;
    paso = 0;
    if (!ctx) return;
    cortar(notas);
    cortar(voces, (voz) => voz.espacial);
    detenerReloj();
    actualizarMezcla();
    iniciarReloj();
  }

  function fase(nueva) {
    faseActual = nueva;
    if (nueva !== "jugando") clima = agua = amenaza = velocidad = perspectiva = 0;
    actualizarMezcla();
  }

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    actualizarMezcla();
    if (document.hidden) {
      detenerReloj();
      cortar(voces);
      ctx.suspend().catch(() => {});
    } else if (!silenciado()) {
      ctx.resume().catch(() => {});
      iniciarReloj();
    }
  });

  const frecuencia = (midi) => 440 * 2 ** ((midi - 69) / 12);

  function envolver(salida, inicio, duracion, volumen, ataque, sostenido) {
    const nodo = ganancia(.0001, salida);
    const curva = nodo.gain;
    curva.setValueAtTime(.0001, inicio);
    curva.exponentialRampToValueAtTime(Math.max(.0002, volumen), inicio + ataque);
    if (sostenido) curva.setTargetAtTime(Math.max(.00015, volumen * .60), inicio + ataque, duracion * .14);
    curva.exponentialRampToValueAtTime(.0001, inicio + duracion);
    return nodo;
  }

  // Los osciladores de cada voz se mezclan antes de la envolvente.
  function nota(registro, salida, hz, inicio, duracion, volumen, timbre, destinoHz = hz) {
    const formas = timbre === "arcade" ? [["square", 1, .34], ["triangle", 2, .16]]
      : timbre === "bajo" ? [["triangle", 1, .86], ["sine", .5, .13]]
      : timbre === "flauta" ? [["sine", 1, .78], ["sine", 2.003, .19]]
      : timbre === "cuerda" ? [["triangle", 1, .64], ["sine", 2.01, .18], ["sine", 3, .09]]
      : timbre === "campana" ? [["sine", 1, .78], ["sine", 2.41, .12], ["sine", 3.97, .07]]
      : [["sine", 1, .87]];
    const ataque = Math.min(duracion * .22, ["arcade", "bajo"].includes(timbre) ? .006 : timbre === "flauta" ? .11 : timbre === "pad" ? .42 : .023);
    const envolvente = envolver(salida, inicio, duracion, volumen, ataque, timbre === "pad" || timbre === "flauta");
    registro.nodos.push(envolvente);
    for (const [forma, razon, nivel] of formas) {
      const o = ctx.createOscillator();
      o.type = forma;
      o.frequency.setValueAtTime(hz * razon, inicio);
      if (hz !== destinoHz) o.frequency.exponentialRampToValueAtTime(destinoHz * razon, inicio + duracion * .85);
      const armonico = ganancia(nivel, envolvente);
      registro.nodos.push(armonico);
      o.connect(armonico);
      o.start(inicio);
      o.stop(inicio + duracion + .02);
      registro.fuentes.push(o);
    }
  }

  function soplido(registro, salida, inicio, duracion, hz, volumen, ataque = .025, tipo = "bandpass") {
    const fuente = ctx.createBufferSource(), filtro = ctx.createBiquadFilter();
    fuente.buffer = ruidoBase;
    filtro.type = tipo;
    filtro.Q.value = .62;
    filtro.frequency.setValueAtTime(hz, inicio);
    filtro.frequency.exponentialRampToValueAtTime(hz * .58, inicio + duracion);
    const envolvente = envolver(salida, inicio, duracion, volumen, ataque, false);
    registro.nodos.push(filtro, envolvente);
    fuente.connect(filtro).connect(envolvente);
    fuente.start(inicio, .3 + (inicio % 1) * 1.25);
    fuente.stop(inicio + duracion);
    registro.fuentes.push(fuente);
  }

  function registrar(conjunto, registro) {
    if (!registro.fuentes.length) return;
    conjunto.add(registro);
    let pendientes = registro.fuentes.length;
    for (const fuente of registro.fuentes) {
      fuente.onended = () => {
        fuente.disconnect();
        if (--pendientes === 0) {
          for (const nodo of registro.nodos) nodo.disconnect();
          conjunto.delete(registro);
        }
      };
    }
  }

  function compas(inicio) {
    const negra = 60 / (partitura.bpm * (1 + (partitura.arcade ? amenaza * .08 : 0)));
    const subdiv = paso % 16;
    const indice = Math.floor(paso / 16) % 4;
    const acorde = partitura.acordes[indice];
    const registro = { fuentes: [], nodos: [] };
    const notasMusica = (salida, n, duracion, volumen, timbre, retardo = 0) =>
      nota(registro, salida, frecuencia(n), inicio + retardo, duracion, volumen, timbre);
    if (subdiv === 0) {
      for (const n of acorde) notasMusica(zonaMusica, n, negra * 4.4, partitura.arcade ? .017 : .025, "pad");
    }
    if (partitura.arcade) {
      if (subdiv % 2 === 0) notasMusica(zonaMusica, acorde[(subdiv / 2) % acorde.length] + 12,
        negra * .23, .044, "arcade");
      if (subdiv % 4 === 0) notasMusica(zonaMusica, acorde[0] - 12 + (subdiv === 8 ? 7 : 0), negra * .67, .15, "bajo");
      if (subdiv === 0 || subdiv === 8) nota(registro, zonaMusica, 120, inicio, .13, .19, "bajo", 42);
      if (subdiv === 4 || subdiv === 12) soplido(registro, zonaMusica, inicio, .095, 2200, .12, .004, "highpass");
      if (subdiv % 2 === 0 || amenaza > .5) soplido(registro, zonaMusica, inicio, .031, 6500, .035, .002, "highpass");
    }
    if ([0, 5, 8, 13].includes(subdiv)) {
      const indiceArpegio = [0, 2, 1, 3][[0, 5, 8, 13].indexOf(subdiv)];
      notasMusica(zonaMusica, acorde[indiceArpegio] + (subdiv === 13 ? 12 : 0),
        negra * .85, partitura.pulso ? .095 : .047, "cuerda");
    }
    for (const [entrada, n, dur] of partitura.melodia[indice]) {
      if (entrada === subdiv) notasMusica(zonaMusica, n, negra * dur / 4, .108, partitura.voz);
    }
    if (partitura.pulso && [0, 8].includes(subdiv)) {
      soplido(registro, zonaMusica, inicio, .15, 330, .07);
    }
    if (partitura.tension && amenaza > .04 && subdiv % 2 === 0) {
      notasMusica(zonaTension, acorde[0] - 12 + (subdiv % 4 === 0 ? 0 : 7), negra * .45, .24, "cuerda");
      if (subdiv === 4 || subdiv === 12) {
        notasMusica(zonaTension, acorde[0] + 13, negra * .5, .12, "campana", .018);
      }
    }
    registrar(notas, registro);
    paso++;
    siguienteNota += negra / 4;
  }

  function iniciarReloj() {
    if (reloj || !ctx || !partitura || silenciado() || document.hidden) return;
    siguienteNota = ctx.currentTime + .08;
    reloj = setInterval(() => {
      if (ctx.state !== "running") return;
      const ahora = ctx.currentTime;
      if (siguienteNota < ahora - .2) siguienteNota = ahora + .05;
      while (siguienteNota < ahora + .15) compas(siguienteNota);
    }, 70);
  }

  function detenerReloj() {
    clearInterval(reloj);
    reloj = 0;
  }

  const efectos = {
    seleccion:       { espera: .08, notas: [[0, 81, .085, .13, "cuerda"]] },
    iniciar:         { notas: [[0, 60, .20, .22, "cuerda"], [.11, 67, .24, .18], [.23, 74, .36, .17, "flauta"]] },
    pausa:           { notas: [[0, 69, .13, .15], [.08, 64, .16, .13]] },
    reanudar:        { notas: [[0, 64, .10, .15], [.07, 71, .18, .13]] },
    aleteo:          { fisico: true, espera: .11, aire: [[0, .20, 640, .49, .05], [.088, .11, 1250, .16, .022]] },
    despegue:        { fisico: true, espera: .16, aire: [[0, .11, 470, .62], [.056, .24, 1020, .46, .054]] },
    aterrizaje:      { fisico: true, espera: .12, aire: [[0, .17, 390, .62], [.034, .11, 1550, .33]] },
    paso:            { fisico: true, espera: .11, aire: [[0, .092, 950, .42, .012], [.012, .07, 345, .24, .019]] },
    pasoRapido:      { fisico: true, espera: .08, aire: [[0, .085, 1320, .47, .009]] },
    carrera:         { fisico: true, espera: .4, aire: [[0, .21, 930, .32, .046]] },
    pasoCazador:     { fisico: true, espera: .15, aire: [[0, .12, 300, .58], [.032, .10, 965, .32]] },
    inspeccion:      { espera: .3, notas: [[0, 74, .12, .13, "cuerda"], [.09, 79, .18, .10, "flauta"]] },
    comer:           { espera: .28, aire: [[0, .07, 730, .47], [.12, .07, 600, .33]], notas: [[.18, 74, .11, .12, "cuerda"], [.25, 81, .17, .15]] },
    aves:            { fisico: true, espera: 2, notas: [[0, 91, .15, .055, "flauta", 96], [.19, 95, .12, .05, "flauta", 91], [.43, 89, .14, .043, "flauta", 93]] },
    trueno:          { fisico: true, espera: .9, aire: [[0, .86, 215, .88, .07, "lowpass"], [.10, .74, 115, .57, .135, "lowpass"]],
                        notas: [[.06, 37, .66, .22, "pad", 29]] },
    alerta:          { prioridad: true, espera: .38, notas: [[0, 62, .22, .24, "cuerda"], [.10, 74, .25, .18, "flauta", 78]] },
    persecucion:     { prioridad: true, espera: .9, notas: [[0, 50, .17, .21, "cuerda"], [.10, 54, .26, .15, "cuerda"]] },
    disparo:        { espera: .3, aire: [[0, .15, 1550, .19]], notas: [[0, 58, .12, .10, "cuerda", 47]] },
    dano:            { prioridad: true, espera: .22, notas: [[0, 56, .28, .23, "cuerda", 42]], aire: [[0, .15, 870, .35]] },
    puntos:          { espera: .36, notas: [[0, 76, .15, .13, "campana"], [.095, 81, .28, .12, "campana"]] },
    logro:           { prioridad: true, espera: .65, notas: [[0, 72, .31, .20, "campana"], [.13, 79, .33, .17, "campana"], [.26, 84, .56, .16, "campana"]] },
    desbloqueo:      { espera: .7, notas: [[0, 67, .18, .12, "cuerda"], [.13, 74, .26, .14], [.25, 78, .32, .12, "campana"]] },
    mision:          { prioridad: true, notas: [[0, 60, .38, .21, "cuerda"], [.11, 67, .34, .18], [.28, 72, .49, .20, "flauta"]] },
    victoria:        { prioridad: true, notas: [[0, 65, .44, .18, "cuerda"], [.12, 72, .37, .17], [.28, 77, .52, .20, "flauta"], [.46, 81, .53, .15, "campana"]] },
    derrota:         { prioridad: true, notas: [[0, 60, .29, .18, "cuerda"], [.17, 55, .28, .17, "flauta"], [.36, 50, .55, .14, "pad"]] },
    cascaron:        { aire: [[0, .08, 1860, .27, .008], [.21, .13, 1360, .24, .015]] },
    polluelo:        { prioridad: true, notas: [[0, 88, .13, .095, "flauta", 92], [.14, 92, .17, .075, "flauta", 94],
                        [.29, 77, .46, .13, "campana"], [.41, 84, .56, .11, "campana"]] },
  };

  function reproducir(id, { volumen = 1, demora = 0, terreno, lado = 0 } = {}) {
    if (!ctx || silenciado() || document.hidden || volumen < .026) return;
    const efecto = efectos[id];
    if (!efecto) return;
    const ahora = ctx.currentTime;
    const inicio = ahora + Math.max(.014, demora);
    if (inicio - (ultimos.get(id) ?? -Infinity) < (efecto.espera ?? .11)) return;
    if (voces.size >= 8) {
      if (!efecto.prioridad) return;
      const reemplazo = [...voces].find((voz) => !voz.prioridad);
      if (!reemplazo) return;
      cortar(voces, (voz) => voz === reemplazo);
    }
    ultimos.set(id, inicio);
    const canal = id === "aves" || id === "trueno" ? "ambiente" : "efectos";
    const registro = { fuentes: [], nodos: [], espacial: efecto.fisico === true, prioridad: efecto.prioridad === true };
    let salida = mezcla[canal];
    if (lado && ctx.createStereoPanner) {
      const paneo = ctx.createStereoPanner();
      paneo.pan.value = Math.max(-1, Math.min(1, lado));
      paneo.connect(salida);
      registro.nodos.push(paneo);
      salida = paneo;
    }
    const texturaTerreno = { tierra: .94, roca: 1.47, humedo: .63, pajonal: 1.19 }[terreno] ?? 1;
    for (const [t, dur, hz, vol, ataque, tipo] of efecto.aire ?? []) {
      soplido(registro, salida, inicio + t, dur, hz * texturaTerreno, vol * volumen, ataque, tipo);
    }
    for (const [t, midi, dur, vol, timbre = "campana", fin = midi] of efecto.notas ?? []) {
      nota(registro, salida, frecuencia(midi), inicio + t, dur, vol * volumen, timbre, frecuencia(fin));
    }
    registrar(voces, registro);
    if (efecto.prioridad) {
      const nivel = duck.gain;
      nivel.cancelScheduledValues(ahora);
      nivel.setTargetAtTime(.54, ahora, .06);
      nivel.setTargetAtTime(1, inicio + .36, .27);
    }
  }

  return { activar, configurar, alternarSilencio, escena, fase, ambiente, reproducir, narrando,
    get silencio() { return silenciado(); },
    get volumenNarracion() { return silenciado() ? 0 : preferencias.narracion; },
    get preferencias() { return { ...preferencias }; } };
})();
