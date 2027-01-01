// Narrador realista con audio neuronal local. No utiliza la voz robótica del navegador.
const NarradorCondor = (() => {
  "use strict";
  let sesion = null;
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const personaje = () => `<div class="condor-comentarista condor-realista" role="img" aria-label="Cóndor andino realista con plumaje negro, collar blanco y pico articulado">
    <div class="condor-fotograma"></div><div class="condor-boca" aria-hidden="true"></div></div>`;
  function detener() {
    if (!sesion) return;
    sesion.activa = false; cancelAnimationFrame(sesion.raf); sesion.audio?.pause();
    sesion = null; AudioCondor.narrando(false);
  }
  document.addEventListener("visibilitychange", () => {
    if (!sesion) return;
    sesion.oculto = document.hidden;
    if (document.hidden) { sesion.audio?.pause(); sesion.hablando = false; }
    else { sesion.ultimo = performance.now(); sesion.reanudar(); }
  });
  document.addEventListener("condor:sonido", () => {
    if (!sesion) return;
    const volumen = AudioCondor.volumenNarracion ?? AudioCondor.preferencias.narracion ?? .95;
    if (sesion.audio) sesion.audio.volume = volumen;
    const silenciada = AudioCondor.silencio || volumen === 0;
    if (silenciada) sesion.visual();
    else if (sesion.pausadoPorVolumen && !sesion.mudo) sesion.reanudar();
    sesion.pausadoPorVolumen = silenciada;
  });
  function iniciar({ contenedor, guion, fuente, alTerminar }) {
    detener();
    const locucion = guion.locucion;
    const s = sesion = { activa: true, indice: 0, reloj: 0, ultimo: performance.now(), palabra: -1,
      hablando: false, finVoz: false, mudo: AlmacenCondor.leer("condor_narrador_mudo", false), oculto: false,
      espera: 0, estancado: 0, transcurrido: 0, estadoAudio: "visual", audio: null, spans: [] };
    const palabras = guion.frases.flatMap((f) => f.match(/\S+/g) ?? []);
    const marcas = locucion?.palabras ?? [];
    const duracion = locucion?.duracion ?? Math.max(6, palabras.length / 2.5);
    let inicio = 0;
    const frases = guion.frases.map((texto) => {
      const tokens = texto.match(/\S+/g) ?? [];
      const f = { tokens, inicio, fin: inicio + tokens.length }; inicio = f.fin; return f;
    });
    AudioCondor.narrando(true); contenedor.classList.add("con-narrador");
    contenedor.innerHTML = `<section class="narrador" aria-labelledby="narrador-titulo">
      <div class="personaje-narrador">${personaje()}</div>
      <div class="nube-narrador"><p class="etiqueta">Desde los Andes</p>
        <h2 id="narrador-titulo" tabindex="-1">${escapar(guion.resumen)}</h2>
        <p class="subtitulos-narrador" id="narrador-subtitulos" aria-live="polite" aria-atomic="true"></p>
        <p class="estado-voz" id="narrador-voz"></p><p class="fuente">${fuente}</p>
      </div><div class="botones narrador-controles">
        <button type="button" id="narrador-repetir">↻ Repetir</button>
        <button type="button" id="narrador-silenciar" aria-pressed="${s.mudo}">${s.mudo ? "Activar voz" : "Silenciar voz"}</button>
        <button type="button" id="narrador-saltar">Saltar</button>
      </div></section>`;
    const $ = (id) => contenedor.querySelector("#" + id);
    $("narrador-titulo").focus({ preventScroll: true });
    s.visual = () => {
      s.estadoAudio = "visual"; s.hablando = false; s.audio?.pause();
      $("narrador-voz").textContent = s.mudo || AudioCondor.silencio ? "Voz silenciada · Subtítulos" : "Continúa con subtítulos · Audio no disponible";
    };
    function reproducir() {
      if (!s.activa || s.oculto) return;
      if (!s.audio || s.mudo || AudioCondor.silencio || AudioCondor.preferencias.narracion === 0) { s.visual(); return; }
      s.estadoAudio = "pendiente"; s.espera = 0; s.estancado = 0;
      $("narrador-voz").textContent = "Voz natural · Español de Ecuador";
      try {
        s.audio.currentTime = s.reloj;
        s.audio.play()?.catch(() => { if (s.activa) s.visual(); });
      } catch { s.visual(); }
    }
    s.reanudar = reproducir;
    if (locucion && typeof window.Audio === "function") {
      try {
        s.audio = new Audio(locucion.archivo); s.audio.preload = "auto";
        s.audio.volume = AudioCondor.volumenNarracion ?? AudioCondor.preferencias.narracion ?? .95;
        s.audio.onplaying = () => {
          if (!s.activa || s.mudo || AudioCondor.silencio || s.oculto || s.estadoAudio === "visual") { s.audio.pause(); return; }
          s.estadoAudio = "audio"; s.hablando = true;
        };
        s.audio.onpause = s.audio.onwaiting = () => { s.hablando = false; };
        s.audio.onended = () => { if (s.activa) { s.hablando = false; s.finVoz = true; } };
        s.audio.onerror = () => { if (s.activa) s.visual(); };
      } catch { s.audio = null; }
    }
    function presentar() {
      let n = s.estadoAudio === "audio" && marcas.length ? marcas.findLastIndex((p) => p.inicio <= s.reloj)
        : Math.floor(s.reloj / duracion * palabras.length);
      n = Math.max(0, Math.min(palabras.length - 1, n));
      const indice = Math.max(0, frases.findIndex((f) => n >= f.inicio && n < f.fin));
      const f = frases[indice];
      if (!s.spans.length || indice !== s.indice) {
        s.indice = indice;
        $("narrador-subtitulos").innerHTML = f.tokens.map((p) => `<span>${escapar(p)}</span>`).join(" ");
        s.spans = [...$("narrador-subtitulos").children]; s.palabra = -1;
      }
      const local = n - f.inicio;
      if (local !== s.palabra) {
        s.spans[s.palabra]?.classList.remove("palabra-activa"); s.spans[local]?.classList.add("palabra-activa"); s.palabra = local;
      }
      const vozActiva = s.estadoAudio === "audio" && s.hablando && !s.audio.paused;
      const boca = vozActiva && (!marcas[n] || s.reloj <= marcas[n].fin + .08);
      contenedor.querySelector(".condor-comentarista").classList.toggle("hablando", boca);
    }
    function terminar() {
      if (!s.activa) return;
      detener(); contenedor.classList.remove("con-narrador"); alTerminar();
    }
    $("narrador-repetir").onclick = () => {
      s.reloj = s.transcurrido = 0; s.finVoz = false; s.spans = []; s.indice = 0; presentar(); reproducir();
    };
    $("narrador-silenciar").onclick = () => {
      s.mudo = !s.mudo; AlmacenCondor.guardar("condor_narrador_mudo", s.mudo);
      $("narrador-silenciar").setAttribute("aria-pressed", s.mudo);
      $("narrador-silenciar").textContent = s.mudo ? "Activar voz" : "Silenciar voz";
      reproducir();
    };
    $("narrador-saltar").onclick = terminar;
    presentar(); reproducir();
    function cuadro(ahora) {
      if (!s.activa) return;
      const dt = Math.min(.1, (ahora - s.ultimo) / 1000); s.ultimo = ahora;
      if (document.hidden || s.oculto) { s.raf = requestAnimationFrame(cuadro); return; }
      s.transcurrido += dt;
      if (s.estadoAudio === "audio") {
        const t = s.audio.currentTime;
        s.estancado = Math.abs(t - s.reloj) < .001 ? s.estancado + dt : 0;
        s.reloj = t;
        if (s.estancado > 3) s.visual();
      } else if (s.estadoAudio === "pendiente") {
        s.espera += dt;
        if (s.espera > 3) s.visual();
      } else s.reloj += dt;
      presentar();
      if (s.finVoz || s.estadoAudio === "visual" && s.reloj >= duracion || s.transcurrido > duracion + 8) { terminar(); return; }
      s.raf = requestAnimationFrame(cuadro);
    }
    s.raf = requestAnimationFrame(cuadro);
  }
  return { iniciar, detener, personaje, get estado() { return sesion && { frase: sesion.indice, audio: sesion.estadoAudio, hablando: sesion.hablando }; } };
})();
