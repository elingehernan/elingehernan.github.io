/* =========================================================================
   Kuntur · Alas del Ande — AUDIO
   Los efectos generados usan la Web Audio API; música y algunos efectos
   se reproducen desde los archivos de static/audio/.
   ========================================================================= */
const Sonido = (() => {
  let ctx = null;
  let maestro = null;
  let busMusica = null;
  let busEfectos = null;
  let viento = null;
  let activado = true;
  let pistaDeseada = null;

  function crearAudio(ruta) {
    const audio = new Audio();
    audio.preload = "none";
    audio.src = ruta;
    return audio;
  }

  // Pistas de música ambiental (.m4a en static/audio/)
  const pistas = {
    menu: crearAudio("audio/vjgalaxy-traditional-ancient-andean-ceremonial-music-01.m4a"),
    nivel: crearAudio("audio/lunarboommusic-sikuri-del-titicaca.m4a"),
  };
  pistas.menu.loop = true;
  pistas.menu.volume = 0.25;
  pistas.nivel.loop = true;
  pistas.nivel.volume = 0.18; // suave para no opacar lluvia, disparos, truenos ni ladridos

  // Efectos de archivo (.m4a en static/audio/)
  const audioDisparo = crearAudio("audio/disparo.m4a");
  const audioLadridos = crearAudio("audio/ladridos.m4a");
  audioLadridos.loop = true;
  audioLadridos.volume = 0.55;
  let ladridosActivos = false;

  try { activado = localStorage.getItem("kuntur-sonido") !== "no"; } catch (e) { /* sin almacenamiento */ }

  // Escala pentatónica andina (La menor pentatónica) en Hz.
  const ESCALA = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

  function iniciar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        maestro = ctx.createGain();
        maestro.gain.value = activado ? 0.9 : 0;
        maestro.connect(ctx.destination);
        busMusica = ctx.createGain(); busMusica.gain.value = 0.32; busMusica.connect(maestro);
        busEfectos = ctx.createGain(); busEfectos.gain.value = 0.85; busEfectos.connect(maestro);
        crearViento();
      }
    } else if (ctx.state === "suspended") {
      ctx.resume();
    }
    if (activado && pistaDeseada && pistas[pistaDeseada]?.paused) {
      pistas[pistaDeseada].play().catch(() => {});
    }
  }

  function ruido(segundos) {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * segundos), ctx.sampleRate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buffer;
  }

  // Viento de fondo: ruido filtrado cuyo volumen sube con la velocidad.
  function crearViento() {
    const fuente = ctx.createBufferSource();
    fuente.buffer = ruido(2);
    fuente.loop = true;
    const filtro = ctx.createBiquadFilter();
    filtro.type = "bandpass"; filtro.frequency.value = 500; filtro.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = 0;
    fuente.connect(filtro).connect(g).connect(busEfectos);
    fuente.start();
    viento = { g, filtro };
  }

  function tono(frec, dur, { tipo = "sine", vol = 0.2, desliz = 0, ataque = 0.01, bus = busEfectos, retraso = 0, vibrato = 0 } = {}) {
    if (!ctx || !activado) return;
    const t = ctx.currentTime + retraso;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(frec, t);
    if (desliz) osc.frequency.exponentialRampToValueAtTime(Math.max(30, frec + desliz), t + dur);
    if (vibrato) {
      const lfo = ctx.createOscillator(); const lg = ctx.createGain();
      lfo.frequency.value = 5.5; lg.gain.value = vibrato;
      lfo.connect(lg).connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(bus);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  function golpeRuido(dur, { vol = 0.3, frec = 800, tipo = "lowpass", hasta = 0, retraso = 0 } = {}) {
    if (!ctx || !activado) return;
    const t = ctx.currentTime + retraso;
    const fuente = ctx.createBufferSource(); fuente.buffer = ruido(dur + 0.1);
    const filtro = ctx.createBiquadFilter(); filtro.type = tipo; filtro.frequency.setValueAtTime(frec, t);
    if (hasta) filtro.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    fuente.connect(filtro).connect(g).connect(busEfectos);
    fuente.start(t); fuente.stop(t + dur + 0.1);
  }

  // ---------- Efectos ----------
  const efectos = {
    aleteo: () => golpeRuido(0.18, { vol: 0.35, frec: 300, hasta: 1200, tipo: "bandpass" }),
    despegue: () => { golpeRuido(0.25, { vol: 0.45, frec: 200, hasta: 1500, tipo: "bandpass" }); golpeRuido(0.2, { vol: 0.3, frec: 250, hasta: 1100, tipo: "bandpass", retraso: 0.15 }); },
    termica: () => { [0, 2, 4, 7].forEach((n, i) => tono(ESCALA[n] * 2, 0.35, { vol: 0.08, retraso: i * 0.07, tipo: "triangle" })); },
    comer: () => { tono(392, 0.12, { tipo: "square", vol: 0.06 }); tono(523, 0.18, { tipo: "square", vol: 0.06, retraso: 0.1 }); },
    veneno: () => { tono(400, 0.6, { tipo: "sawtooth", vol: 0.1, desliz: -300, vibrato: 30 }); },
    golpe: () => { tono(140, 0.35, { tipo: "sine", vol: 0.5, desliz: -90 }); golpeRuido(0.25, { vol: 0.35, frec: 1200, hasta: 200 }); },
    chispa: () => { golpeRuido(0.3, { vol: 0.4, frec: 3000, tipo: "highpass" }); tono(90, 0.3, { tipo: "square", vol: 0.12 }); },
    trueno: () => { golpeRuido(1.6, { vol: 0.6, frec: 600, hasta: 60 }); },
    disparo: () => {
      if (!activado) return;
      const s = audioDisparo.cloneNode();
      s.volume = 0.65;
      s.play().catch(() => {});
    },
    apuntar: () => tono(880, 0.08, { tipo: "square", vol: 0.04 }),
    vista: () => { tono(660, 0.5, { tipo: "sine", vol: 0.1, desliz: 400 }); tono(990, 0.4, { tipo: "sine", vol: 0.06, retraso: 0.1 }); },
    dato: () => { tono(1046, 0.5, { vol: 0.07 }); tono(1568, 0.6, { vol: 0.05, retraso: 0.08 }); },
    logro: () => { [0, 2, 4, 7, 9].forEach((n, i) => tono(ESCALA[n] * 2, 0.4, { tipo: "triangle", vol: 0.08, retraso: i * 0.08 })); },
    nido: () => { [0, 2, 4, 5, 7, 9].forEach((n, i) => tono(ESCALA[n] * 2, 0.5, { tipo: "triangle", vol: 0.1, retraso: i * 0.11, vibrato: 4 })); },
    correcto: () => { tono(659, 0.15, { tipo: "triangle", vol: 0.12 }); tono(880, 0.3, { tipo: "triangle", vol: 0.12, retraso: 0.12 }); },
    incorrecto: () => { tono(330, 0.2, { tipo: "square", vol: 0.06 }); tono(247, 0.35, { tipo: "square", vol: 0.06, retraso: 0.15 }); },
    pagina: () => {
      golpeRuido(0.24, { vol: 0.3, frec: 1500, hasta: 5200, tipo: "bandpass" });
      golpeRuido(0.14, { vol: 0.2, frec: 4200, hasta: 1800, tipo: "highpass", retraso: 0.13 });
      golpeRuido(0.05, { vol: 0.12, frec: 900, tipo: "lowpass", retraso: 0.27 });
    },
    clic: () => tono(700, 0.05, { tipo: "triangle", vol: 0.05 }),
    finJuego: () => { [7, 5, 4, 2, 0].forEach((n, i) => tono(ESCALA[n], 0.6, { tipo: "triangle", vol: 0.1, retraso: i * 0.22, vibrato: 3 })); },
    perroLadrido: () => {
      tono(480, 0.13, { tipo: "sawtooth", vol: 0.42, desliz: -270 });
      golpeRuido(0.11, { vol: 0.35, frec: 1100, tipo: "bandpass" });
      tono(440, 0.14, { tipo: "sawtooth", vol: 0.38, desliz: -250, retraso: 0.16 });
      golpeRuido(0.11, { vol: 0.3, frec: 950, tipo: "bandpass", retraso: 0.16 });
    },
    perroAtaque: () => {
      tono(340, 0.24, { tipo: "sawtooth", vol: 0.5, desliz: -220, vibrato: 26 });
      golpeRuido(0.24, { vol: 0.55, frec: 1200, hasta: 260 });
    },
  };

  function pausarPistas() {
    Object.values(pistas).forEach((a) => { try { a.pause(); } catch (e) {} });
  }

  function actualizarLadridos() {
    if (ladridosActivos && activado) {
      if (audioLadridos.paused) audioLadridos.play().catch(() => {});
    } else if (!audioLadridos.paused) {
      try { audioLadridos.pause(); audioLadridos.currentTime = 0; } catch (e) {}
    }
  }

  return {
    iniciar,
    reproducir(nombre) { if (efectos[nombre]) efectos[nombre](); },
    ladridos(encender) {
      ladridosActivos = !!encender;
      actualizarLadridos();
    },
    musica(modo) {
      if (!modo) {
        pistaDeseada = null;
        pausarPistas();
        return;
      }
      const clave = modo === true ? "nivel" : modo;
      if (!pistas[clave]) return;
      pistaDeseada = clave;
      for (const [k, a] of Object.entries(pistas)) {
        if (k !== clave) {
          try { a.pause(); a.currentTime = 0; } catch (e) {}
        }
      }
      if (activado) pistas[clave].play().catch(() => {});
    },
    // intensidad 0..1 (velocidad del cóndor), tormenta añade ruido grave
    viento(intensidad, tormenta = false) {
      if (!viento || !ctx) return;
      const objetivo = activado ? Math.min(0.25, 0.03 + intensidad * 0.16 + (tormenta ? 0.1 : 0)) : 0;
      viento.g.gain.setTargetAtTime(objetivo, ctx.currentTime, 0.3);
      viento.filtro.frequency.setTargetAtTime(tormenta ? 260 : 380 + intensidad * 700, ctx.currentTime, 0.3);
    },
    alternar() {
      activado = !activado;
      try { localStorage.setItem("kuntur-sonido", activado ? "si" : "no"); } catch (e) { /* nada */ }
      if (maestro) maestro.gain.setTargetAtTime(activado ? 0.9 : 0, ctx.currentTime, 0.05);
      if (!activado) pausarPistas();
      else if (pistaDeseada && pistas[pistaDeseada]) pistas[pistaDeseada].play().catch(() => {});
      actualizarLadridos();
      return activado;
    },
    get activado() { return activado; },
  };
})();
