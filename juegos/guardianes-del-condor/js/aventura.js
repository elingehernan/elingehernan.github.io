(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const inicio = $("inicio");
  const mapa = $("mapa");
  const jugar = $("jugar");
  const dialogo = $("dialogo");
  const reducirSistema = matchMedia("(prefers-reduced-motion: reduce)");
  const ICONOS_ESTADO = { bloqueado: "candado", disponible: "volar", completado: "listo" };
  const NOMBRES_ESTADO = { bloqueado: "Bloqueado", disponible: "Disponible", completado: "Completado" };

  let seleccion = null;
  let regresoY = 0;
  let sexo = AlmacenCondor.leer("condor_personaje", "macho") === "hembra" ? "hembra" : "macho";
  let modo = AlmacenCondor.leer("condor_modo", 1) === 2 ? 2 : 1;
  let reducir = AlmacenCondor.leer("condor_movimiento_reducido", false) === true;
  let faseNido = "huevo";
  let esperaNido;
  let nidoAutomatico = false, nidoRaf = 0;

  const icono = (nombre, clase = "") =>
    `<svg class="icono ${clase}" aria-hidden="true"><use href="#ic-${nombre}"/></svg>`;
  const sprite = (etapa, personaje = sexo) => "img/" + etapa + "-" + personaje + ".webp";
  const estado = ProgresoCondor.estado;
  const destinoActivo = () => seleccion ?? ProgresoCondor.siguiente();

  // Los caminos y las posiciones comparten un sistema de coordenadas porcentual.
  const nodos = new Map();
  const caminos = [];
  for (const destino of DESTINOS) {
    const boton = document.createElement("button");
    const [x, y] = destino.mapa;
    boton.type = "button";
    boton.className = "nodo";
    boton.id = "destino-" + destino.id;
    boton.style.setProperty("--x", x + "%");
    boton.style.setProperty("--y", y + "%");
    boton.innerHTML = `
      <span class="nodo-pin">${icono("candado")}</span>
      <span class="nodo-etiqueta">${destino.nombre}${destino === NIDO ? "" : `<small>${ETAPAS[destino.etapa].nombre}</small>`}</span>`;
    boton.addEventListener("click", () => {
      seleccion = destino;
      mostrarSeleccion();
    });
    boton.addEventListener("animationend", () => boton.classList.remove("nuevo"));
    $("nodos").append(boton);
    nodos.set(destino.id, boton);

    for (const ruta of destino.rutas) {
      const camino = document.createElementNS("http://www.w3.org/2000/svg", "path");
      camino.setAttribute("d", ruta.d);
      camino.setAttribute("vector-effect", "non-scaling-stroke");
      $("rutas").append(camino);
      caminos.push({ camino, desde: DESTINOS.find((lugar) => lugar.id === ruta.desde), hasta: destino });
    }
  }

  function mostrarSeleccion() {
    const destino = destinoActivo();
    const situacion = estado(destino);
    const etapa = ETAPAS[destino.etapa].nombre;
    for (const [id, boton] of nodos) boton.setAttribute("aria-pressed", String(id === destino.id));

    const estadoMision = document.createElement("span");
    estadoMision.className = "estado-mision";
    estadoMision.dataset.estado = situacion;
    estadoMision.textContent = NOMBRES_ESTADO[situacion];
    $("mision-etapa").replaceChildren(destino === NIDO ? "Desenlace " : etapa + " ", estadoMision);
    $("mision-nombre").textContent = destino.nombre;
    $("mision-texto").textContent = destino.mision;
    const estrellas = ProgresoCondor.estrellas(destino);
    const marca = $("mision-estrellas");
    marca.hidden = !estrellas;
    marca.textContent = "★".repeat(estrellas) + "☆".repeat(3 - estrellas);
    marca.setAttribute("aria-label", "Mejor vuelo con " + estrellas + " de 3 estrellas");
    $("mision-icono").setAttribute("href", destino === NIDO ? "#ic-huevo" : "#ic-montana");
    const condicion = $("mision-condicion");
    condicion.hidden = situacion !== "bloqueado";
    condicion.textContent = situacion === "bloqueado"
      ? "Completa " + destino.rutas.map(({ desde }) => DESTINOS.find((lugar) => lugar.id === desde).nombre).join(" o ") + " para desbloquearlo."
      : "";
    jugar.disabled = situacion === "bloqueado";
    if (!jugar.disabled) ArteCondor.preparar(destino);
    jugar.setAttribute("aria-label", "Jugar en " + destino.nombre);
  }

  function mostrarCrecimiento() {
    const actual = ProgresoCondor.siguiente().etapa;
    const completadas = new Set(DESTINOS.filter((destino) => estado(destino) === "completado").map((destino) => destino.etapa));
    $("etapas").innerHTML = Object.entries(ETAPAS).map(([id, etapa]) => `
      <li ${id === actual ? 'aria-current="step"' : ""}>
        <span class="etapa-arte">${id === "nido" ? icono("huevo") : `<img src="${sprite(id)}" alt="">`}</span>
        <span class="etapa-texto"><strong>${etapa.nombre}</strong><small>${etapa.detalle}</small></span>
        ${completadas.has(id) ? icono("listo", "etapa-estado") + '<span class="solo-lector">Etapa completada</span>' : ""}
      </li>`).join("");
  }

  function actualizarMapa() {
    const nuevos = [];
    for (const destino of DESTINOS) {
      const boton = nodos.get(destino.id);
      const situacion = estado(destino);
      if (boton.dataset.estado === "bloqueado" && situacion === "disponible") {
        boton.classList.add("nuevo");
        nuevos.push(destino.nombre);
      }
      boton.dataset.estado = situacion;
      const tipo = destino === NIDO && situacion === "disponible" ? "huevo" : ICONOS_ESTADO[situacion];
      boton.querySelector("use").setAttribute("href", "#ic-" + tipo);
      const nombre = destino === NIDO ? destino.nombre : destino.nombre + ", " + ETAPAS[destino.etapa].nombre;
      boton.setAttribute("aria-label", nombre + ", " + NOMBRES_ESTADO[situacion].toLowerCase());
    }

    for (const { camino, desde, hasta } of caminos) {
      camino.dataset.estado = estado(desde) === "completado" ? estado(hasta) : "bloqueado";
    }

    const vuelos = NIVELES.filter((nivel) => estado(nivel) === "completado").length;
    $("vuelos-completados").textContent = vuelos + "/" + NIVELES.length + " vuelos";
    if (nuevos.length) {
      const verbo = nuevos.length === 1 ? "Se desbloqueó " : "Se desbloquearon ";
      $("anuncio").textContent = verbo + nuevos.join(" y ") + ".";
      AudioCondor.reproducir("desbloqueo", { demora: $("vuelo").hidden ? 0 : .65 });
    }
    mostrarSeleccion();
    mostrarCrecimiento();
  }

  function mostrarMapa() {
    clearTimeout(esperaNido);
    cancelAnimationFrame(nidoRaf);
    nidoAutomatico = false;
    AudioCondor.escena("");
    AudioCondor.fase("mapa");
    $("nido").hidden = true;
    inicio.hidden = false;
    actualizarMapa();
    $("ver-ultimo-vuelo").hidden = !AlmacenCondor.leer("condor_ultimo_vuelo", null);
    mapa.focus({ preventScroll: true });
    window.scrollTo(0, Math.min(regresoY, mapa.offsetTop));
  }

  jugar.onclick = () => {
    const destino = destinoActivo();
    if (estado(destino) === "bloqueado") return;
    regresoY = window.scrollY;
    inicio.hidden = true;
    if (destino === NIDO) abrirNido();
    else JuegoCondor.iniciar(destino, modo, sexo);
    window.scrollTo(0, 0);
  };

  function actualizarPersonaje() {
    document.querySelector(`input[name="condor"][value="${sexo}"]`).checked = true;
    $("descripcion-condor").textContent = PERSONAJES[sexo].descripcion;
    mostrarCrecimiento();
  }

  for (const input of document.querySelectorAll('input[name="condor"]')) {
    input.addEventListener("change", () => {
      sexo = input.value;
      AlmacenCondor.guardar("condor_personaje", sexo);
      actualizarPersonaje();
    });
  }

  document.querySelector(`input[name="modo"][value="${modo}"]`).checked = true;
  for (const input of document.querySelectorAll('input[name="modo"]')) {
    input.addEventListener("change", () => {
      modo = Number(input.value);
      AlmacenCondor.guardar("condor_modo", modo);
    });
  }

  function actualizarSonido() {
    const activado = !AudioCondor.silencio;
    for (const id of ["sonido", "sonido-vuelo"]) {
      const boton = $(id);
      boton.setAttribute("aria-pressed", activado);
      boton.querySelector("use").setAttribute("href", activado ? "#ic-sonido" : "#ic-silencio");
    }
    const prefs = AudioCondor.preferencias;
    if ($("ajuste-sonido")) {
      $("ajuste-sonido").checked = prefs.activado;
      $("ajuste-mudo").checked = prefs.mudo;
    }
  }

  function aplicarMovimiento() {
    document.documentElement.dataset.movimiento = reducir ? "reducido" : "normal";
    document.dispatchEvent(new Event("condor:movimiento"));
  }

  // La escena avanza con el jugador y respeta su preferencia de movimiento.
  function mostrarFase(fase) {
    faseNido = fase;
    const relato = RELATO_NIDO[fase];
    const escena = $("escena-nido");
    escena.dataset.fase = fase;
    escena.setAttribute("aria-label", relato.escena);
    $("momento-nido").textContent = relato.momento;
    $("titulo-nido").textContent = relato.titulo;
    $("texto-nido").textContent = relato.texto;
    const accion = $("avanzar-nido");
    accion.hidden = nidoAutomatico || !relato.boton;
    accion.textContent = relato.boton ?? "";
    accion.disabled = fase === "transicion" || fase === "eclosion";
    $("dato-nido").hidden = fase !== "polluelo";
    $("seguir-explorando").hidden = nidoAutomatico || fase !== "polluelo";
  }

  function abrirNido(automatico = false) {
    clearTimeout(esperaNido); cancelAnimationFrame(nidoRaf);
    nidoAutomatico = automatico;
    $("nido-auto-control").hidden = !automatico;
    AudioCondor.escena("nido");
    AudioCondor.fase("nido");
    $("logro-nido").hidden = true;
    $("escena-nido").dataset.personaje = sexo;
    $("adulto-nido").src = sprite("adulto");
    $("pareja-nido").src = sprite("adulto", sexo === "macho" ? "hembra" : "macho");
    const dato = DATOS_CONDOR.find(({ id }) => id === "huevo");
    $("dato-nido").innerHTML = `
      <p><strong>${dato.titulo}.</strong> ${dato.texto}</p>
      <p class="fuente"><a href="${NIDO.fuente.url}" target="_blank" rel="noopener">${NIDO.fuente.titulo}</a></p>
      <p>${NIDO.conservacion}</p>`;
    mostrarFase("huevo");
    $("nido").hidden = false;
    $("titulo-nido").focus({ preventScroll: true });
    if (automatico) {
      window.scrollTo(0, 0);
      let reloj = 0, ultimo = performance.now();
      const etapas = [[0, "huevo"], [3, "transicion"], [6, "incubado"], [9, "eclosion"], [11, "polluelo"]];
      const animar = (ahora) => {
        if (!nidoAutomatico || $("nido").hidden) return;
        if (!document.hidden && !dialogo.open) reloj += Math.min(.1, (ahora - ultimo) / 1000);
        ultimo = ahora;
        const fase = etapas.findLast(([t]) => reloj >= t)[1];
        if (fase !== faseNido) {
          mostrarFase(fase);
          if (fase === "eclosion") AudioCondor.reproducir("cascaron");
          if (fase === "polluelo") registrarPolluelo();
        }
        if (reloj >= 18) { mostrarMapa(); return; }
        nidoRaf = requestAnimationFrame(animar);
      };
      nidoRaf = requestAnimationFrame(animar);
    }
  }

  function registrarPolluelo() {
    ProgresoCondor.completar(NIDO);
    AudioCondor.reproducir("polluelo");
    const nuevos = JuegoCondor.registrarNacimiento();
    if (nuevos.length) {
      const tarjeta = $("logro-nido");
      tarjeta.innerHTML = `<h2>Logros desbloqueados</h2>${LogrosCondor.tarjetas(nuevos, true)}`;
      tarjeta.hidden = false;
      AudioCondor.reproducir("logro", { demora: .93 });
    }
  }

  function pasarTiempo(temporal, siguiente, duracion) {
    mostrarFase(temporal);
    if (temporal === "eclosion") AudioCondor.reproducir("cascaron");
    esperaNido = setTimeout(() => {
      mostrarFase(siguiente);
      const aunLeyendo = [document.body, $("avanzar-nido")].includes(document.activeElement);
      if (siguiente === "polluelo") {
        registrarPolluelo();
        if (aunLeyendo) $("seguir-explorando").focus({ preventScroll: true });
      } else if (aunLeyendo) $("avanzar-nido").focus({ preventScroll: true });
    }, reducir || reducirSistema.matches ? 0 : duracion);
  }

  $("avanzar-nido").onclick = () => {
    if (faseNido === "huevo") pasarTiempo("transicion", "incubado", 2200);
    else if (faseNido === "incubado") pasarTiempo("eclosion", "polluelo", 1150);
  };
  $("nido-mapa").onclick = mostrarMapa;
  $("nido-saltar").onclick = () => { registrarPolluelo(); mostrarMapa(); };
  $("seguir-explorando").onclick = () => {
    seleccion = NIVELES.find((nivel) => nivel.etapa === "subadulto" && estado(nivel) === "disponible") ?? NIVELES[0];
    mostrarMapa();
  };

  function abrirDialogo(titulo, cuerpo) {
    $("dialogo-contenido").innerHTML = `<h2 id="titulo-dialogo">${titulo}</h2>${cuerpo}`;
    dialogo.showModal();
    $("cerrar-dialogo").focus();
  }

  async function verPuntajes() {
    abrirDialogo("Puntajes", '<div id="resultados-puntajes"><p role="status">Cargando…</p></div>');
    const resultados = $("resultados-puntajes");
    const { lista, origen } = await JuegoCondor.leerPuntajes();
    const escapar = JuegoCondor.escapar;
    resultados.innerHTML = `
      <p class="fuente">Puntajes de ${escapar(origen)}</p>
      ${Array.isArray(lista) && lista.length ? `
        <table class="tabla-puntajes">
          <thead><tr><th scope="col">Nombre</th><th scope="col">Páramo limpio</th><th scope="col">Puntos</th></tr></thead>
          <tbody>${lista.slice(0, 10).map((p) => `<tr><td>${escapar(p.nombre)}</td><td>${escapar(p.limpio)}%</td><td>${escapar(p.puntos)}</td></tr>`).join("")}</tbody>
        </table>` : "<p>Aún no hay puntajes guardados.</p>"}`;
  }

  $("ir-inicio").onclick = () => window.scrollTo(0, 0);
  $("sonido").onclick = JuegoCondor.alternarSonido;
  $("cerrar-dialogo").onclick = () => dialogo.close();
  $("abrir-ficha").onclick = () => abrirDialogo("Enciclopedia del cóndor", JuegoCondor.ficha());
  $("abrir-puntajes").onclick = verPuntajes;
  $("ver-ultimo-vuelo").onclick = () => {
    const r = AlmacenCondor.leer("condor_ultimo_vuelo", null);
    if (!r) return;
    const cfg = NIVELES.find((n) => n.id === r.nivel);
    const q = PREGUNTAS[cfg.pregunta];
    abrirDialogo("Tu último vuelo", `<h3>${JuegoCondor.escapar(cfg.nombre)}</h3>
      <p class="estrellas">${"★".repeat(r.estrellas)}${"☆".repeat(3 - r.estrellas)}</p>
      <p>${r.puntos} puntos · ${Math.floor(r.segundos / 60)}:${String(r.segundos % 60).padStart(2, "0")} de vuelo</p>
      ${q && !r.quizRespondido ? `<h3>Reto opcional · +200 puntos</h3><p>${JuegoCondor.escapar(q.pregunta)}</p>
        <div class="opciones" id="quiz-mapa">${q.opciones.map((o, i) => `<button data-respuesta="${i}">${JuegoCondor.escapar(o)}</button>`).join("")}</div><p id="quiz-exp" role="status"></p>` : ""}
      <form id="nombre-futuros" class="botones"><label for="nombre-vuelo">Nombre para tus próximos puntajes</label>
        <input type="text" id="nombre-vuelo" maxlength="16" value="${JuegoCondor.escapar(r.nombre)}" required><button>Guardar nombre</button>
      </form><p id="nombre-estado" role="status"></p>`);
    $("nombre-futuros").onsubmit = (e) => {
      e.preventDefault(); const nombre = $("nombre-vuelo").value.trim();
      if (nombre) { AlmacenCondor.guardar("condor_nombre", nombre); $("nombre-estado").textContent = "Nombre guardado para los próximos vuelos."; }
    };
    $("quiz-mapa")?.querySelectorAll("button").forEach((b) => b.onclick = () => {
      const correcta = Number(b.dataset.respuesta) === q.correcta;
      $("quiz-mapa").querySelectorAll("button").forEach((opcion) => {
        opcion.disabled = true; opcion.classList.toggle("correcta", Number(opcion.dataset.respuesta) === q.correcta);
      });
      $("quiz-exp").textContent = (correcta ? "¡Correcto! " : "Sigue aprendiendo. ") + q.explicacion;
      r.quizRespondido = true;
      if (correcta) {
        r.puntos += 200; AudioCondor.reproducir("puntos");
        JuegoCondor.guardarPuntaje({ nombre: r.nombre, puntos: r.puntos, limpio: r.limpio, datos: r.datos });
      }
      AlmacenCondor.guardar("condor_ultimo_vuelo", r);
    });
  };
  $("ayuda").onclick = () => abrirDialogo("Cómo jugar", `
    <p>Elige un destino disponible y pulsa <strong>Jugar</strong>. Termina Chimborazo y Cotopaxi para abrir Antisana y Cayambe-Coca. Con una de esas rutas podrás continuar hacia El Ángel.</p>
    <p>Sigue el objetivo que aparece sobre el paisaje. Las térmicas doradas te ayudan a ganar altura. Al final de cada vuelo, entra en el círculo del risco. Puedes ganar estrellas al completar retos extra.</p>
    ${JuegoCondor.textoControles()}
    <p class="fuente">El mapa usa posiciones esquemáticas. Las etapas del juego ilustran el crecimiento del cóndor a lo largo de la historia.</p>`);
  const VOLUMENES = { musica: "Música", efectos: "Efectos", narracion: "Narración", ambiente: "Ambiente" };

  function abrirAjustes() {
    const prefs = AudioCondor.preferencias;
    abrirDialogo("Ajustes", `
      <fieldset class="ajustes-audio">
        <legend>Audio</legend>
        <label class="ajuste"><input type="checkbox" id="ajuste-sonido" ${prefs.activado ? "checked" : ""}> Activar sonido</label>
        <label class="ajuste"><input type="checkbox" id="ajuste-mudo" ${prefs.mudo ? "checked" : ""}> Silenciar todo</label>
        ${Object.entries(VOLUMENES).map(([id, etiqueta]) => {
          const valor = Math.round(prefs[id] * 100);
          return `<div class="ajuste-volumen">
            <label for="volumen-${id}">${etiqueta}</label>
            <input type="range" id="volumen-${id}" min="0" max="100" value="${valor}" aria-valuetext="${valor}%">
            <output for="volumen-${id}" id="valor-${id}">${valor}%</output>
          </div>`;
        }).join("")}
      </fieldset>
      <label class="ajuste"><input type="checkbox" id="ajuste-movimiento" ${reducir ? "checked" : ""}> Reducir movimiento y destellos</label>`);
    $("ajuste-sonido").onchange = (evento) => AudioCondor.configurar({ activado: evento.target.checked }, evento);
    $("ajuste-mudo").onchange = (evento) => AudioCondor.configurar({ mudo: evento.target.checked }, evento);
    for (const id of Object.keys(VOLUMENES)) {
      $("volumen-" + id).oninput = (evento) => {
        const valor = evento.target.valueAsNumber;
        evento.target.setAttribute("aria-valuetext", valor + "%");
        $("valor-" + id).textContent = valor + "%";
        AudioCondor.configurar({ [id]: valor / 100 }, evento);
      };
      $("volumen-" + id).onchange = () => {
        if (id === "efectos") AudioCondor.reproducir("seleccion");
      };
    }
    $("ajuste-movimiento").onchange = (evento) => {
      reducir = evento.target.checked;
      AlmacenCondor.guardar("condor_movimiento_reducido", reducir);
      aplicarMovimiento();
    };
  }

  $("ajustes").onclick = abrirAjustes;
  document.addEventListener("condor:ajustes", abrirAjustes);

  const botonesConEfecto = new Set(["sonido", "sonido-vuelo", "b-volar", "pausa-vuelo", "b-reanudar", "camara-vuelo"]);
  document.addEventListener("click", (evento) => {
    const boton = evento.target.closest?.("button, label:has(input[type='radio'])");
    if (boton && !boton.disabled && !botonesConEfecto.has(boton.id) && !boton.closest("#tactil")) {
      AudioCondor.reproducir("seleccion");
    }
  }, true);

  document.addEventListener("condor:mapa", (evento) => {
    if (evento.detail.completado) seleccion = null;
    if (evento.detail.nido) {
      abrirNido(evento.detail.automatico === true);
      return;
    }
    mostrarMapa();
  });
  let anunciabaSonido = !AudioCondor.silencio;
  document.addEventListener("condor:sonido", () => {
    actualizarSonido();
    const audible = !AudioCondor.silencio;
    if (audible !== anunciabaSonido) {
      anunciabaSonido = audible;
      $("anuncio").textContent = audible ? "Sonido activado" : "Sonido silenciado";
    }
  });
  ProgresoCondor.escuchar(actualizarMapa);
  aplicarMovimiento();
  actualizarSonido();
  actualizarPersonaje();
  actualizarMapa();
  $("ver-ultimo-vuelo").hidden = !AlmacenCondor.leer("condor_ultimo_vuelo", null);
  ProgresoCondor.sincronizar();
})();
