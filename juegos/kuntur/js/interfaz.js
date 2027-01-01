/* =========================================================================
   Kuntur · Alas del Ande — INTERFAZ
   Pantallas HTML, HUD, avisos "¿Sabías que…?", enciclopedia, logros,
   puntajes (API de Python con respaldo en el navegador) y controles táctiles.
   ========================================================================= */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// ---------------- Almacenamiento en el navegador ----------------
const Almacen = {
  leer(clave, porDefecto) {
    try { const v = localStorage.getItem("kuntur-" + clave); return v ? JSON.parse(v) : porDefecto; }
    catch (e) { return porDefecto; }
  },
  guardar(clave, valor) {
    try { localStorage.setItem("kuntur-" + clave, JSON.stringify(valor)); } catch (e) { /* modo privado */ }
  },
};

// ---------------- API de puntajes (Flask) ----------------
const API = {
  enLinea: false,

  async comprobar() {
    if (location.protocol === "file:") { this.enLinea = false; return false; }
    try {
      const control = new AbortController();
      const t = setTimeout(() => control.abort(), 1800);
      const r = await fetch("/api/estado", { signal: control.signal });
      clearTimeout(t);
      this.enLinea = r.ok;
    } catch (e) { this.enLinea = false; }
    return this.enLinea;
  },

  locales() { return Almacen.leer("puntajes", []); },

  async leer() {
    if (this.enLinea) {
      try {
        const r = await fetch("/api/puntajes?limite=10");
        if (r.ok) return { lista: await r.json(), origen: "servidor" };
      } catch (e) { this.enLinea = false; }
    }
    return { lista: this.locales().slice(0, 10), origen: "navegador" };
  },

  async guardar(registro) {
    // Copia local siempre (para jugar sin servidor)
    const locales = this.locales();
    locales.push({ ...registro, fecha: new Date().toISOString().slice(0, 10) });
    locales.sort((a, b) => b.puntos - a.puntos);
    Almacen.guardar("puntajes", locales.slice(0, 30));

    if (this.enLinea) {
      try {
        const r = await fetch("/api/puntajes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(registro),
        });
        const cuerpo = await r.json();
        if (!r.ok) return { ok: false, mensaje: (cuerpo.detalles || [cuerpo.error]).join(" ") };
        return { ok: true, origen: "servidor", posicion: cuerpo.posicion };
      } catch (e) { this.enLinea = false; }
    }
    return { ok: true, origen: "navegador" };
  },
};

// ---------------- Interfaz ----------------
const UI = {
  pila: [],
  descubiertos: new Set(Almacen.leer("datos", [])),
  logros: new Set(Almacen.leer("logros", [])),
  colaAvisos: [],
  avisosVisibles: 0,
  filtroTema: "",

  iniciar() {
    // Navegación con data-ir / data-volver
    $$("[data-ir]").forEach((b) => b.addEventListener("click", () => {
      Sonido.iniciar(); Sonido.reproducir("clic");
      const destino = b.dataset.ir;
      if (destino === "seleccion") this.prepararSeleccion(Number(b.dataset.modo));
      this.ir(destino);
    }));
    $$("[data-volver]").forEach((b) => b.addEventListener("click", () => { Sonido.reproducir("clic"); this.volver(); }));

    $("#boton-sonido-menu").addEventListener("click", () => this.alternarSonido());
    $("#boton-sonido-pausa").addEventListener("click", () => this.alternarSonido());
    this.pintarBotonesSonido();

    $("#datos-total") && ($("#datos-total").textContent = DATOS_CONDOR.length);
    $("#hud-datos-total").textContent = DATOS_CONDOR.length;

    this.iniciarTactil();
    this.dibujarFicha();
    Sonido.musica("menu");
    document.addEventListener("pointerdown", () => Sonido.iniciar(), { once: true });

    API.comprobar().then((ok) => {
      $("#estado-servidor").textContent = ok ? "🟢 Servidor Python conectado" : "🟠 Sin servidor: los puntajes se guardan en este navegador";
    });
  },

  // ----- Navegación entre pantallas -----
  ir(id, { apilar = true } = {}) {
    const actual = $$(".pantalla").find((p) => !p.hidden);
    if (actual && apilar) this.pila.push(actual.id.replace("pantalla-", ""));
    $$(".pantalla").forEach((p) => { p.hidden = true; });
    const p = $("#pantalla-" + id);
    p.hidden = false;
    if (id === "enciclopedia") this.pintarEnciclopedia();
    if (id === "logros") this.pintarLogros();
    if (id === "puntajes") this.pintarPuntajes($("#puntajes-lista"), $("#puntajes-origen"));
    // Llevar el foco al primer botón (navegación con teclado)
    const foco = p.querySelector(".boton.primario, .boton, button");
    if (foco) setTimeout(() => foco.focus({ preventScroll: true }), 30);
  },

  volver() {
    const anterior = this.pila.pop() || "menu";
    this.ir(anterior, { apilar: false });
  },

  ocultarPantallas() {
    $$(".pantalla").forEach((p) => { p.hidden = true; });
    this.pila = [];
  },

  hayPantallaAbierta() { return $$(".pantalla").some((p) => !p.hidden); },

  alternarSonido() {
    Sonido.iniciar();
    Sonido.alternar();
    this.pintarBotonesSonido();
  },
  pintarBotonesSonido() {
    const texto = Sonido.activado ? "🔊 Sonido: sí" : "🔇 Sonido: no";
    $("#boton-sonido-menu").textContent = texto;
    $("#boton-sonido-pausa").textContent = texto;
  },

  // ----- Selección de cóndor -----
  prepararSeleccion(modo) {
    this.modoElegido = modo;
    this.sexosElegidos = Almacen.leer("sexos", ["macho", "hembra"]);
    const cont = $("#seleccion-jugadores");
    cont.innerHTML = "";
    for (let j = 0; j < modo; j++) {
      const bloque = document.createElement("div");
      bloque.className = "seleccion-jugador";
      bloque.innerHTML = `<h3>${modo === 1 ? "Tu cóndor" : `Jugador ${j + 1} · ${j === 0 ? "W A S D + E" : "Flechas + L"}`}</h3>
        <div class="opciones-sexo" role="group" aria-label="Elegir macho o hembra"></div>`;
      const grupo = bloque.querySelector(".opciones-sexo");
      [["macho", "Macho", "Cresta roja y ojos cafés"], ["hembra", "Hembra", "Sin cresta y ojos rojos"]].forEach(([sexo, nombre, desc]) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "opcion-sexo";
        b.setAttribute("aria-pressed", String(this.sexosElegidos[j] === sexo));
        b.innerHTML = `<canvas width="200" height="110" aria-hidden="true"></canvas><b>${nombre}</b><small>${desc}</small>`;
        const c = b.querySelector("canvas").getContext("2d");
        c.translate(112, 80);
        Dibujo.condor(c, 0, 0, { sexo, alas: 0.22, escala: 1.3 });
        b.addEventListener("click", () => {
          Sonido.reproducir("clic");
          this.sexosElegidos[j] = sexo;
          grupo.querySelectorAll(".opcion-sexo").forEach((o) => o.setAttribute("aria-pressed", "false"));
          b.setAttribute("aria-pressed", "true");
        });
        grupo.appendChild(b);
      });
      cont.appendChild(bloque);
    }
  },

  // ----- HUD -----
  configurarHUD(jugadores) {
    $("#hud").hidden = false;
    $("#hud").classList.toggle("dos", jugadores.length === 2);
    $("#hud-j2").hidden = jugadores.length < 2;
    jugadores.forEach((j, i) => {
      $(`#hud-j${i + 1}-nombre`).textContent = jugadores.length === 1 ? `Cóndor ${j.sexo}` : `J${i + 1} · ${j.sexo}`;
      $(`#hud-j${i + 1}-nombre`).style.color = j.color;
    });
  },

  ocultarHUD() { $("#hud").hidden = true; },

  actualizarHUD(estado) {
    estado.jugadores.forEach((j, i) => {
      const n = i + 1;
      const vidas = "♥".repeat(j.vidas) + `<span class="perdida">${"♥".repeat(Math.max(0, 3 - j.vidas))}</span>`;
      const elVidas = $(`#hud-j${n}-vidas`);
      if (elVidas.dataset.v !== String(j.vidas)) { elVidas.innerHTML = vidas; elVidas.dataset.v = j.vidas; }
      const barra = $(`#hud-j${n}-energia`);
      const e = Math.round(j.energia);
      barra.firstElementChild.style.width = e + "%";
      barra.firstElementChild.style.backgroundColor = e > 50 ? "var(--energia-alta)" : e > 22 ? "var(--energia-media)" : "var(--energia-baja)";
      barra.setAttribute("aria-valuenow", e);
      $(`#hud-j${n}`).classList.toggle("alerta", e <= 22 && !j.fuera);
      $(`#hud-j${n}`).classList.toggle("fuera", j.fuera);
      const vista = $(`#hud-j${n}-vista`);
      if (j.vistaActiva > 0) vista.innerHTML = `<span class="lista">👁 Vista activa ${Math.ceil(j.vistaActiva)} s</span>`;
      else if (j.vistaRecarga > 0) vista.textContent = `👁 Recargando ${Math.ceil(j.vistaRecarga)} s`;
      else vista.innerHTML = `<span class="lista">👁 Vista lista</span>`;
      const buche = $(`#hud-j${n}-buche`);
      buche.hidden = !estado.nivel.cria;
      if (estado.nivel.cria) buche.textContent = `Buche ${"🍖".repeat(j.buche)}${"·".repeat(3 - j.buche)}`;
    });
    $("#hud-nivel").textContent = `${estado.nivelIdx + 1}/${NIVELES.length} · ${estado.nivel.nombre}`;
    $("#hud-progreso").style.width = (estado.progreso * 100).toFixed(1) + "%";
    $("#hud-puntos").textContent = estado.puntos.toLocaleString("es");
    $("#hud-altitud").textContent = estado.altitud.toLocaleString("es");
    $("#hud-km").textContent = estado.km.toFixed(1);
    $("#hud-limpio").textContent = estado.limpio;
    $("#hud-datos").textContent = this.descubiertos.size;
  },

  // ----- Avisos contextuales -----
  aviso({ tipo = "dato", etiqueta = "¿Sabías que…?", titulo, texto, fuente, duracion = 7000 }) {
    this.colaAvisos.push({ tipo, etiqueta, titulo, texto, fuente, duracion });
    this.siguienteAviso();
  },

  siguienteAviso() {
    if (this.avisosVisibles >= 2 || !this.colaAvisos.length) return;
    const a = this.colaAvisos.shift();
    const el = document.createElement("article");
    el.className = "aviso " + a.tipo;
    el.innerHTML = `<span class="etiqueta">${a.etiqueta}</span><strong>${a.titulo}</strong>${a.texto ? `<p>${a.texto}</p>` : ""}${a.fuente ? `<cite>Fuente: ${a.fuente}</cite>` : ""}`;
    $("#avisos").appendChild(el);
    this.avisosVisibles++;
    setTimeout(() => {
      el.classList.add("saliendo");
      setTimeout(() => { el.remove(); this.avisosVisibles--; this.siguienteAviso(); }, 400);
    }, a.duracion);
  },

  limpiarAvisos() {
    this.colaAvisos = [];
    $("#avisos").innerHTML = "";
    this.avisosVisibles = 0;
  },

  /** Desbloquea un dato del cóndor. Devuelve true si era nuevo. */
  descubrir(id, mostrar = true) {
    const dato = DATOS_CONDOR.find((d) => d.id === id);
    if (!dato) return false;
    const nuevo = !this.descubiertos.has(id);
    if (nuevo) {
      this.descubiertos.add(id);
      Almacen.guardar("datos", [...this.descubiertos]);
      if (this.descubiertos.size === DATOS_CONDOR.length) this.lograr("enciclopedia");
    }
    if (mostrar && nuevo) {
      Sonido.reproducir("dato");
      this.aviso({
        tipo: dato.tema === "Amenazas" ? "peligro" : "dato",
        etiqueta: `¿Sabías que…? · Dato nuevo ${this.descubiertos.size}/${DATOS_CONDOR.length}`,
        titulo: dato.titulo, texto: dato.texto, fuente: FUENTES[dato.fuente].cita.split(".")[0] + ".",
      });
    }
    return nuevo;
  },

  lograr(id) {
    if (this.logros.has(id)) return;
    const l = LOGROS.find((x) => x.id === id);
    if (!l) return;
    this.logros.add(id);
    Almacen.guardar("logros", [...this.logros]);
    Sonido.reproducir("logro");
    this.aviso({ tipo: "logro", etiqueta: "🏆 Logro desbloqueado", titulo: `${l.icono} ${l.titulo}`, texto: l.texto, duracion: 5000 });
  },

  // ----- Enciclopedia -----
  pintarEnciclopedia() {
    const temas = [...new Set(DATOS_CONDOR.map((d) => d.tema))];
    if (!temas.includes(this.filtroTema)) this.filtroTema = temas[0];
    const filtros = $("#enciclopedia-filtros");
    filtros.innerHTML = "";
    temas.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "filtro"; b.textContent = t;
      b.setAttribute("aria-pressed", String(t === this.filtroTema));
      b.addEventListener("click", () => {
        if (this.filtroTema === t) return;
        this.filtroTema = t;
        Sonido.iniciar();
        Sonido.reproducir("pagina");          // sonido de pasar la página de un libro
        this.pintarEnciclopedia();
      });
      filtros.appendChild(b);
    });
    $("#enciclopedia-resumen").textContent = `Has descubierto ${this.descubiertos.size} de ${DATOS_CONDOR.length} datos. Los que faltan se desbloquean jugando: la pista te dice cómo.`;
    // Imagen de la pestaña: aparece cuando se han descubierto TODOS sus datos
    const datosTema = DATOS_CONDOR.filter((d) => d.tema === this.filtroTema);
    const hallados = datosTema.filter((d) => this.descubiertos.has(d.id)).length;
    const archivo = this.filtroTema.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const zonaImg = $("#enciclopedia-imagen");
    zonaImg.innerHTML = hallados === datosTema.length
      ? `<figure class="imagen-tema"><img src="imagenes/${archivo}.webp" alt="Ilustración del tema ${this.filtroTema}"><figcaption>🔓 ${this.filtroTema}: ¡completaste los ${datosTema.length} datos de esta pestaña!</figcaption></figure>`
      : `<div class="imagen-tema bloqueada">🔒 Imagen por descubrir · ${hallados} de ${datosTema.length} datos de ${this.filtroTema}</div>`;
    const lista = $("#enciclopedia-lista");
    lista.innerHTML = "";
    datosTema.forEach((d) => {
      const visto = this.descubiertos.has(d.id);
      const art = document.createElement("article");
      art.className = "dato" + (visto ? "" : " bloqueado");
      const f = FUENTES[d.fuente];
      art.innerHTML = visto
        ? `<span class="tema">${d.tema}</span><h3>${d.titulo}</h3><p>${d.texto}</p><cite>${f.cita} <a href="${f.url}" target="_blank" rel="noopener">Ver fuente</a></cite>`
        : `<span class="tema">${d.tema}</span><h3>🔒 Dato por descubrir</h3><p>Pista: ${d.cuando.toLowerCase()}.</p>`;
      lista.appendChild(art);
    });
  },

  dibujarFicha() {
    const c = $("#ficha-condor").getContext("2d");
    const g = c.createLinearGradient(0, 0, 0, 170);
    g.addColorStop(0, "#7aa3c4"); g.addColorStop(1, "#e99a6b");
    c.fillStyle = g; c.fillRect(0, 0, 320, 170);
    c.fillStyle = "#eef3f6";
    c.beginPath(); c.moveTo(150, 170); c.lineTo(240, 80); c.lineTo(280, 80); c.lineTo(370, 170); c.fill();
    Dibujo.condor(c, 150, 92, { sexo: "macho", alas: 0.25, escala: 2.1 });
    c.fillStyle = "rgba(20,33,43,0.8)"; c.fillRect(0, 146, 320, 24);
    c.fillStyle = "#f4eee2"; c.font = "bold 12px Nunito, sans-serif"; c.textAlign = "center";
    c.fillText("◄────── hasta 3,3 m de envergadura ──────►", 160, 162);
  },

  // ----- Logros -----
  pintarLogros() {
    $("#logros-resumen").textContent = `${this.logros.size} de ${LOGROS.length} logros desbloqueados.`;
    const lista = $("#logros-lista");
    lista.innerHTML = "";
    LOGROS.forEach((l) => {
      const ok = this.logros.has(l.id);
      const div = document.createElement("div");
      div.className = "logro" + (ok ? "" : " bloqueado");
      div.innerHTML = `<span class="icono" aria-hidden="true">${l.icono}</span><div><b>${l.titulo}</b><small>${l.texto}</small></div>`;
      lista.appendChild(div);
    });
  },

  // ----- Puntajes -----
  async pintarPuntajes(lista, origenEl, resaltar) {
    lista.innerHTML = `<li class="vacio">Cargando…</li>`;
    const { lista: datos, origen } = await API.leer();
    if (origenEl) origenEl.textContent = origen === "servidor" ? "Tabla compartida guardada por el servidor Python." : "Puntajes guardados en este navegador (servidor no disponible).";
    lista.innerHTML = "";
    if (!datos.length) { lista.innerHTML = `<li class="vacio">Aún no hay puntajes. ¡Sé el primero!</li>`; return; }
    datos.forEach((r) => {
      const li = document.createElement("li");
      if (resaltar && r.nombre === resaltar.nombre && r.puntos === resaltar.puntos) li.className = "yo";
      li.innerHTML = `<div><b></b><small>${"★".repeat(Math.min(9, r.estrellas || 0))} · nivel ${r.nivel || 1} · ${r.limpio ?? 0}% limpio · ${r.modo || ""}</small></div><span class="pts">${Number(r.puntos).toLocaleString("es")}</span>`;
      li.querySelector("b").textContent = r.nombre; // textContent evita inyectar HTML
      lista.appendChild(li);
    });
  },

  // ----- Pantallas del flujo de juego -----
  introNivel(nivel, idx, alEmpezar) {
    $("#nivel-subtitulo").textContent = nivel.subtitulo;
    $("#nivel-titulo").textContent = nivel.nombre;
    $("#nivel-intro").innerHTML = nivel.intro;
    $("#nivel-nuevo").innerHTML = nivel.nuevo.map((n) => `<li>${n}</li>`).join("");
    $("#nivel-meta").innerHTML = `🎯 Meta: recorre <b>${nivel.km} km</b> hasta el nido a unos <b>${(nivel.altitudBase + (SUELO_BASE - NIDO_Y) * METROS_POR_PIXEL).toLocaleString("es")} m</b> de altitud${nivel.cria ? " con el buche lleno" : ""}.`;
    const b = $("#boton-iniciar-nivel");
    b.onclick = () => { Sonido.reproducir("clic"); this.ocultarPantallas(); alEmpezar(); };
    this.ir("nivel", { apilar: false });
  },

  pregunta(idxNivel, alTerminar) {
    const lista = PREGUNTAS[idxNivel];
    const p = lista[Math.floor(Math.random() * lista.length)];
    $("#pregunta-texto").textContent = p.pregunta;
    const cont = $("#pregunta-opciones");
    cont.innerHTML = "";
    const expl = $("#pregunta-explicacion");
    expl.hidden = true;
    const seguir = $("#boton-pregunta-seguir");
    seguir.hidden = true;
    let acierto = false;
    p.opciones.forEach((texto, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "opcion";
      b.textContent = `${"ABCD"[i]}) ${texto}`;
      b.addEventListener("click", () => {
        acierto = i === p.correcta;
        Sonido.reproducir(acierto ? "correcto" : "incorrecto");
        cont.querySelectorAll(".opcion").forEach((o, k) => {
          o.disabled = true;
          if (k === p.correcta) o.classList.add("correcta");
          else if (k === i) o.classList.add("incorrecta");
        });
        expl.innerHTML = `<b>${acierto ? "¡Correcto! +300 puntos." : "Casi…"}</b> ${p.explicacion}`;
        expl.hidden = false;
        seguir.hidden = false;
        seguir.focus();
      });
      cont.appendChild(b);
    });
    seguir.onclick = () => { Sonido.reproducir("clic"); alTerminar(acierto); };
    this.ir("pregunta", { apilar: false });
  },

  resumen(datos, alSeguir) {
    $("#resumen-titulo").textContent = datos.titulo;
    $("#resumen-estrellas").innerHTML = [0, 1, 2].map((i) => `<span class="${i < datos.estrellas ? "ganada" : ""}">★</span>`).join("");
    $("#resumen-estadisticas").innerHTML = datos.filas.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    const b = $("#boton-siguiente");
    b.textContent = datos.ultimo ? "Ver escena final →" : "Siguiente nivel →";
    b.onclick = () => { Sonido.reproducir("clic"); alSeguir(); };
    this.ir("resumen", { apilar: false });
  },

  final(datos, alGuardar) {
    $("#final-sobretitulo").textContent = datos.gano ? "¡Misión cumplida, Kuntur!" : "Fin del vuelo";
    $("#final-titulo").textContent = datos.gano ? "Tu cóndor juvenil ya vuela libre" : "Cada cóndor cuenta";
    $("#final-estadisticas").innerHTML = datos.filas.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    const form = $("#form-puntaje");
    const msg = $("#form-mensaje");
    msg.textContent = "";
    form.querySelector("button").disabled = false;
    const input = $("#nombre-jugador");
    input.value = Almacen.leer("nombre", "");
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const nombre = input.value.trim();
      if (!input.checkValidity()) { msg.textContent = "Escribe un nombre de 2 a 20 letras o números."; return; }
      Almacen.guardar("nombre", nombre);
      form.querySelector("button").disabled = true;
      msg.textContent = "Guardando…";
      const res = await alGuardar(nombre);
      if (!res.ok) { msg.textContent = "⚠ " + res.mensaje; form.querySelector("button").disabled = false; return; }
      msg.textContent = res.origen === "servidor" ? `✓ Guardado en el servidor${res.posicion ? ` · puesto ${res.posicion}` : ""}.` : "✓ Guardado en este navegador.";
      this.pintarPuntajes($("#final-puntajes"), null, { nombre, puntos: datos.puntos });
    };
    this.pintarPuntajes($("#final-puntajes"));
    this.ir("final", { apilar: false });
  },

  // ----- Controles táctiles -----
  iniciarTactil() {
    const esTactil = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
    this.esTactil = esTactil;
    $$("#tactil button").forEach((b) => {
      const accion = b.dataset.accion;
      const activar = (v) => (ev) => {
        ev.preventDefault();
        Sonido.iniciar();
        Entrada.tactil[accion] = v;
        b.classList.toggle("activo", v);
      };
      b.addEventListener("pointerdown", activar(true));
      b.addEventListener("pointerup", activar(false));
      b.addEventListener("pointercancel", activar(false));
      b.addEventListener("pointerleave", activar(false));
      b.addEventListener("contextmenu", (e) => e.preventDefault());
    });
    $("#boton-pausa").addEventListener("click", () => Juego.alternarPausa());
  },

  mostrarTactil(visible) {
    $("#tactil").hidden = !(visible && this.esTactil);
    $("#marco").classList.toggle("con-tactil", visible && this.esTactil);
  },
};
