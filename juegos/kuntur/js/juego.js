/* =========================================================================
   Kuntur · Alas del Ande — LÓGICA DEL JUEGO
   Organización:
     1. Lienzo y entrada (teclado + táctil)
     2. Clase Condor (vuelo, energía, comer)
     3. Generación de niveles (térmicas, carroña, amenazas)
     4. Objeto Juego (estados, colisiones, eventos educativos, dibujo, bucle)
   ========================================================================= */
"use strict";

// ======================= 1. LIENZO Y ENTRADA =======================
const lienzo = document.getElementById("lienzo");
const ctx = lienzo.getContext("2d");
let escalaLienzo = 1;

function ajustarLienzo() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const caja = lienzo.getBoundingClientRect();
  lienzo.width = Math.max(1, Math.round(caja.width * dpr));
  lienzo.height = Math.max(1, Math.round(caja.height * dpr));
  escalaLienzo = lienzo.width / ANCHO;
}
window.addEventListener("resize", ajustarLienzo);

const aleatorio = (min, max) => min + Math.random() * (max - min);
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

const Entrada = {
  teclas: new Set(),
  tactil: { aletear: false, picada: false, izq: false, der: false, vista: false, correr: false },
  ESQUEMAS: {
    solo: { aletear: ["ArrowUp", "KeyW", "Space"], picada: ["ArrowDown", "KeyS"], izq: ["ArrowLeft", "KeyA"], der: ["ArrowRight", "KeyD"], vista: ["KeyV", "KeyE"], correr: ["ShiftLeft", "ShiftRight", "KeyC"] },
    j1: { aletear: ["KeyW"], picada: ["KeyS"], izq: ["KeyA"], der: ["KeyD"], vista: ["KeyE"], correr: ["ShiftLeft"] },
    j2: { aletear: ["ArrowUp"], picada: ["ArrowDown"], izq: ["ArrowLeft"], der: ["ArrowRight"], vista: ["KeyL", "Enter"], correr: ["ShiftRight", "Slash"] },
  },
  /** Devuelve qué acciones están pulsadas para un esquema de controles. */
  leer(esquema, conTactil) {
    const mapa = this.ESQUEMAS[esquema];
    const r = {};
    for (const accion in mapa) {
      r[accion] = mapa[accion].some((t) => this.teclas.has(t)) || (conTactil && this.tactil[accion]);
    }
    return r;
  },
};

const TECLAS_JUEGO = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"];

window.addEventListener("keydown", (e) => {
  const escribiendo = e.target.tagName === "INPUT";
  if (escribiendo) return;
  if (Juego.estado === "jugando" && TECLAS_JUEGO.includes(e.code)) e.preventDefault();
  Entrada.teclas.add(e.code);
  Sonido.iniciar();
  if (e.code === "Escape" || e.code === "KeyP") {
    if (Juego.estado === "pausa" && $("#pantalla-pausa").hidden) UI.volver();
    else Juego.alternarPausa();
  }
  if (e.code === "KeyM") UI.alternarSonido();
  if (e.code === "KeyF") {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  }
});
window.addEventListener("keyup", (e) => Entrada.teclas.delete(e.code));
window.addEventListener("blur", () => { Entrada.teclas.clear(); if (Juego.estado === "jugando") Juego.alternarPausa(); });

// ======================= 2. CLASE CONDOR =======================
const ENERGIA = {
  aleteo: 3.5,        // aletear en el aire
  despegue: 9.5,      // despegar del suelo (~75 % del aleteo real ocurre al despegar)
  planeo: 0.45,       // por segundo, planeando
  tormenta: 2.6,      // por segundo extra dentro de una tormenta
  correr: 5,          // por segundo, corriendo en el suelo
  carrona: 40,        // al comer carroña sana
};

class Condor {
  constructor(indice, sexo, esquema, color) {
    this.indice = indice;
    this.sexo = sexo;
    this.esquema = esquema;
    this.color = color;
    this.vidas = 3;
    this.fuera = false;
  }

  /** Coloca al cóndor al inicio de un nivel. */
  preparar(x, y) {
    Object.assign(this, {
      x, y, vy: 0, energia: 100, enSuelo: false, invulnerable: 1.5,
      enfriamiento: 0, aleteo: 0, fase: Math.random() * 6,
      vistaActiva: 0, vistaRecarga: 0, vistaPrevia: false,
      comiendo: 0, buche: 0, agotado: 0, termica: null, enTormenta: false,
      picada: false, tiempoPicada: 0, vidasPerdidasNivel: 0, tiempoPlaneo: 0, pasos: 0, caminando: false, corriendo: false, dir: 1,
      tiempoQuieto: 0, acicalando: false,
    });
    if (this.fuera) { this.fuera = false; this.vidas = 1; } // revive en el nuevo nivel
  }

  entrada() { return Entrada.leer(this.esquema, this.indice === 0); }

  actualizar(dt, J) {
    const e = this.entrada();
    const m = J.mundo;

    // --- Vista de cóndor ---
    if (e.vista && !this.vistaPrevia && this.vistaRecarga <= 0) J.activarVista(this);
    this.vistaPrevia = e.vista;
    this.vistaActiva = Math.max(0, this.vistaActiva - dt);
    this.vistaRecarga = Math.max(0, this.vistaRecarga - dt);
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.enfriamiento = Math.max(0, this.enfriamiento - dt);
    this.aleteo = Math.max(0, this.aleteo - dt);

    // --- Movimiento horizontal (la cámara avanza sola) ---
    const mov = e.der ? 1 : e.izq ? -1 : 0;
    if (this.enSuelo) {
      // Caminar (o correr con el botón, gastando energía)
      if (mov) this.dir = mov;
      const corre = e.correr && mov !== 0 && this.energia > 0;
      this.x += mov * (corre ? 250 : 85) * dt;
      if (corre) this.energia -= ENERGIA.correr * dt;
      this.corriendo = corre;
      this.caminando = mov !== 0 || (J.vel > 0 && this.x <= J.camara + 32);
      if (this.caminando) this.pasos += dt * (corre ? 16 : 9);
    } else {
      // Volar: ◀ cambia el sentido (la cámara retrocede y el cóndor mira atrás)
      this.dir = e.izq && !e.der ? -1 : 1;
      this.caminando = false; this.corriendo = false;
      this.x += (J.vel + (e.der ? 150 : e.izq ? -60 : 0)) * dt;
    }
    const maxX = J.camara < J.camMax - 1 ? J.camara + ANCHO - 40 : m.largo + 150;
    this.x = limitar(this.x, J.camara + 28, maxX);
    // pared del risco por debajo de la repisa
    if (this.y > NIDO_Y - 2 && this.x > m.largo - 12 && this.x < m.largo + 20) this.x = m.largo - 12;

    const suelo = J.sueloEn(this.x) - 15;

    if (this.enSuelo) {
      this.y = suelo;
      this.vy = 0;
      this.picada = false;
      if (e.aletear && this.enfriamiento <= 0 && this.energia > 0) {
        // Despegar cuesta mucho más que aletear en el aire
        this.enSuelo = false;
        this.vy = -260;
        this.energia -= ENERGIA.despegue;
        this.enfriamiento = 0.28;
        this.aleteo = 0.32;
        this.comiendo = 0;
        Sonido.reproducir("despegue");
        J.polvo(this.x, suelo + 15, 10);
        if (UI.descubrir("despegue")) J.texto(this.x, this.y - 30, `Despegar: −${ENERGIA.despegue} energía`, "#ffd27a");
      }
    } else {
      // --- Vuelo: gravedad, planeo y picada ---
      this.picada = e.picada;
      let gravedad = 300;
      let caidaMax = 85;               // planear: se hunde muy despacio
      if (this.picada) { gravedad = 900; caidaMax = 430; this.tiempoPicada += dt; }
      else this.tiempoPicada = 0;
      if (this.tiempoPicada > 0.35) UI.descubrir("peso");

      this.vy += gravedad * dt;

      // Térmicas: elevan sin gastar energía
      const t = m.termicas.find((k) => Math.abs(this.x - k.x) < k.ancho / 2 && this.y > k.tope - 10);
      if (t) {
        const fuerza = limitar((this.y - t.tope) / 70, 0.15, 1);
        this.vy -= 920 * fuerza * dt;
        if (this.vy < -190) this.vy = -190;
        if (this.termica !== t) J.entrarTermica(this, t);
      }
      this.termica = t || null;

      // Tormentas: corrientes hacia abajo y turbulencia
      const tormenta = m.tormentas.find((s) => this.x > s.x1 && this.x < s.x2);
      if (tormenta) {
        this.vy += (260 + Math.sin(J.t * 7 + this.x) * 380) * dt;
        this.energia -= ENERGIA.tormenta * dt;
        if (!this.enTormenta) J.entrarTormenta(this);
      }
      this.enTormenta = !!tormenta;

      if (!this.picada && this.vy > caidaMax) this.vy -= (this.vy - caidaMax) * 4.5 * dt; // salir de la picada poco a poco
      if (this.vy > 430) this.vy = 430;

      // Aletear (mantener pulsado = aletear seguido)
      if (e.aletear && this.enfriamiento <= 0 && this.energia > 0) {
        this.vy = Math.max(-245, Math.min(this.vy, 40) - 175);
        this.energia -= ENERGIA.aleteo;
        this.enfriamiento = 0.24;
        this.aleteo = 0.3;
        Sonido.reproducir("aleteo");
      }

      if (!t) this.energia -= ENERGIA.planeo * dt;
      if (!e.aletear && !t) {
        this.tiempoPlaneo += dt;
        if (this.tiempoPlaneo > 2.5) UI.descubrir("envergadura");
      }

      this.y += this.vy * dt;
      if (this.y < 26) { this.y = 26; this.vy = Math.max(this.vy, 0); }

      // Aterrizar
      if (this.y >= suelo) {
        if (this.vy > 330) J.polvo(this.x, suelo + 15, 16);
        this.y = suelo;
        this.vy = 0;
        this.enSuelo = true;
        if (UI.descubrir("patas")) J.texto(this.x, this.y - 30, "Sus patas no agarran: come en el suelo", "#fff");
      }
    }

    // --- Comer carroña (quieto en el suelo junto al animal) ---
    if (this.enSuelo) {
      const c = m.carronas.find((k) => !k.comida && Math.abs(k.x - this.x) < 38);
      if (c) {
        this.comiendo += dt;
        this.carronaObjetivo = c;
        if (this.comiendo >= 0.9) { this.comiendo = 0; J.comer(this, c); }
      } else { this.comiendo = 0; this.carronaObjetivo = null; }
    } else { this.comiendo = 0; this.carronaObjetivo = null; }

    // --- Acicalamiento cuando está quieto en el suelo sin desplazarse ni comer ---
    const quietoEnSuelo = this.enSuelo && !this.caminando && !this.corriendo && this.comiendo === 0 && !e.aletear && !e.picada;
    if (quietoEnSuelo) {
      this.tiempoQuieto += dt;
      if (this.tiempoQuieto >= 1.5) this.acicalando = true;
    } else {
      this.tiempoQuieto = 0;
      this.acicalando = false;
    }

    // --- Sin energía ---
    if (this.energia <= 0) {
      this.energia = 0;
      if (this.enSuelo) {
        this.agotado += dt;
        if (this.agotado > 1.5) { this.agotado = 0; J.herir(this, "agotamiento"); this.energia = 50; }
      }
    } else this.agotado = 0;
    this.energia = Math.min(100, this.energia);

    this.fase += dt * (this.aleteo > 0 ? 0 : 1.5);
  }

  /** Ángulo de las alas para el dibujo. */
  anguloAlas() {
    if (this.aleteo > 0) return 0.35 + Math.sin(((0.3 - this.aleteo) / 0.3) * Math.PI * 2) * 1.0;
    if (this.picada) return 0.55;
    return 0.32 + Math.sin(this.fase) * 0.06;
  }
}

// ======================= 3. GENERACIÓN DE NIVELES =======================
function generarNivel(cfg, demo = false) {
  const m = {
    largo: cfg.largo, termicas: [], carronas: [], torres: [], tramos: [],
    tormentas: [], cazadores: [], jaurias: [], rayos: [], proyectiles: [], totalSanas: 0, limpias: 0,
    banderas: [0.36, 0.7].map((f) => ({ x: Math.round(cfg.largo * f), alcanzada: false })),
  };
  const libre = (x, lista, distancia) => lista.every((o) => Math.abs(o.x - x) > distancia);

  // Tormentas (zonas sin térmicas)
  const nTormentas = demo ? 0 : cfg.tormentas;
  for (let i = 0; i < nTormentas; i++) {
    const tramo = (cfg.largo - 3000) / nTormentas;
    const x1 = 1600 + tramo * i + aleatorio(0, tramo - 900);
    m.tormentas.push({ x1, x2: x1 + aleatorio(560, 780), proxRayo: 1.5 });
  }
  const enTormenta = (x) => m.tormentas.some((s) => x > s.x1 - 60 && x < s.x2 + 60);

  // Térmicas
  for (let x = 420; x < cfg.largo - 250; x += aleatorio(cfg.sepTermicas[0], cfg.sepTermicas[1])) {
    if (enTormenta(x)) continue;
    m.termicas.push({ x, ancho: aleatorio(78, 118), tope: aleatorio(70, 165), fase: Math.random() * 6, usada: false });
  }

  // Tendidos eléctricos: 2 o 3 torres unidas por cables
  const nTendidos = demo ? 0 : cfg.tendidos;
  for (let i = 0; i < nTendidos; i++) {
    const tramo = (cfg.largo - 2400) / nTendidos;
    let x = 1500 + tramo * i + aleatorio(0, Math.max(10, tramo - 900));
    const nTorres = Math.random() < 0.5 ? 2 : 3;
    const primera = m.torres.length;
    for (let k = 0; k < nTorres; k++) {
      m.torres.push({ x, alto: aleatorio(150, 205) });
      x += aleatorio(270, 330);
    }
    for (let k = primera; k < m.torres.length - 1; k++) m.tramos.push({ a: m.torres[k], b: m.torres[k + 1], comba: aleatorio(22, 34) });
    m.tramos.at(-1).ultimo = true;
  }

  // Cazadores
  const nCazadores = demo ? 0 : cfg.cazadores;
  for (let i = 0; i < nCazadores; i++) {
    const tramo = (cfg.largo - 3000) / nCazadores;
    let x = 2000 + tramo * i + aleatorio(0, tramo - 400);
    if (!libre(x, m.torres, 90)) x += 200;
    m.cazadores.push({ x, apunta: 0, radio: 215, angulo: -0.8, descanso: 0, avisado: false });
  }

  // Jaurías de perros ferales (3 ejemplares por jauría, caminan de derecha a izquierda)
  const nJaurias = demo ? 0 : (cfg.jaurias || 0);
  for (let i = 0; i < nJaurias; i++) {
    const tramo = (cfg.largo - 2600) / nJaurias;
    const x = 1900 + tramo * i + aleatorio(0, Math.max(40, tramo - 400));
    m.jaurias.push({
      x,
      vel: cfg.velocidad * 0.42,
      fase: Math.random() * 6,
      activa: false,
      perros: [
        { dx: 0, desfase: 0 },
        { dx: 34, desfase: 1.4 },
        { dx: 68, desfase: 2.8 },
      ],
    });
  }

  // Carroña (la primera siempre sana)
  for (let x = 650; x < cfg.largo - 350; x += aleatorio(cfg.sepCarronas[0], cfg.sepCarronas[1])) {
    if (!libre(x, m.torres, 45) || !libre(x, m.cazadores, 130)) continue;
    const veneno = !demo && m.carronas.length > 0 && Math.random() < cfg.probVeneno;
    const c = {
      x, tipo: veneno ? "veneno" : "sana", comida: false, revelada: false,
      animal: ANIMALES_CARRONA[Math.floor(Math.random() * ANIMALES_CARRONA.length)],
      gallinazos: !veneno && Math.random() < 0.75, fase: Math.random() * 6,
    };
    if (!veneno) m.totalSanas++;
    m.carronas.push(c);
  }
  return m;
}

// ======================= 4. JUEGO =======================
const COLORES_JUGADOR = ["#ffd27a", "#7fe0d4"];

const Juego = {
  estado: "menu",          // menu | jugando | pausa | transicion | fin
  modo: 1,
  jugadores: [],
  nivelIdx: 0,
  nivel: NIVELES[0],
  mundo: null,
  camara: 0,
  vel: 0,
  t: 0,
  puntos: 0,
  particulas: [],
  sacudida: 0,
  destello: 0,
  relojHUD: 0,
  avisados: new Set(),     // consejos y eventos ya mostrados en esta partida
  partida: null,           // estadísticas de toda la partida
  foto: null,              // estado al inicio del nivel (para reiniciar)

  // ---------- Flujo de partida ----------
  iniciarPartida(modo, sexos) {
    this.modo = modo;
    this.jugadores = sexos.slice(0, modo).map((s, i) =>
      new Condor(i, s, modo === 1 ? "solo" : i === 0 ? "j1" : "j2", COLORES_JUGADOR[i]));
    this.puntos = 0;
    this.avisados = new Set();
    this.partida = { termicas: 0, venenosVistos: 0, preguntasBien: 0, estrellas: [], limpio: [], comidas: 0, tiempo: 0 };
    Almacen.guardar("sexos", sexos);
    this.empezarNivel(0);
  },

  empezarNivel(idx) {
    this.nivelIdx = idx;
    this.nivel = NIVELES[idx];
    this.mundo = generarNivel(this.nivel);
    this.camara = 0;
    this.vel = 0;
    this.tiempoNivel = 0;
    this.particulas = [];
    this.jugadores.forEach((j, i) => j.preparar(150 + i * 50, 190 + i * 70));
    this.puntoControl = { x: 150, puntos: this.puntos, buches: this.jugadores.map(() => 0) };
    this.foto = { puntos: this.puntos, vidas: this.jugadores.map((j) => j.vidas), fuera: this.jugadores.map((j) => j.fuera) };
    this.estado = "transicion";
    UI.limpiarAvisos();
    UI.ocultarHUD();
    UI.mostrarTactil(false);
    UI.introNivel(this.nivel, idx, () => this.arrancar());
  },

  arrancar() {
    this.estado = "jugando";
    UI.configurarHUD(this.jugadores);
    UI.mostrarTactil(true);
    Sonido.iniciar();
    Sonido.musica("nivel");
    // Datos que se descubren al empezar cada nivel
    const datoInicio = ["dimorfismo", "collar", "estado", null, null, null, null][this.nivelIdx];
    if (datoInicio) setTimeout(() => { if (this.estado === "jugando") UI.descubrir(datoInicio); }, 1200);
    if (this.nivelIdx === 0) this.consejo("inicio", "Mantén ▲ (↑ / W / Espacio) para aletear. ¡Cuidado! Cada aleteo gasta energía. Suelta para planear. Con ◀ vuelas hacia atrás; en el suelo, Shift corre (gasta energía).");
  },

  /** Tras perder todas las vidas: vuelve al último punto de control del nivel actual (no al nivel 1). */
  reintentarDesdePunto() {
    const cp = this.puntoControl || { x: 150, puntos: this.puntos, buches: [] };
    const m = this.mundo;
    this.puntos = cp.puntos;
    m.rayos = []; m.proyectiles = [];
    for (const c of m.carronas) if (c.x > cp.x - 20) c.comida = false;
    m.limpias = m.carronas.filter((c) => c.comida && c.tipo === "sana").length;
    for (const c of m.cazadores) { c.apunta = 0; c.descanso = 0; c.blanco = null; }
    this.camara = limitar(cp.x - 200, 0, m.largo);
    this.vel = 0;
    this.jugadores.forEach((j, i) => {
      j.vidas = 3; j.fuera = false;
      j.preparar(cp.x + i * 40, 190 + i * 70);
      j.buche = cp.buches[i] || 0;
    });
    this.estado = "jugando";
    UI.ocultarPantallas();
    UI.configurarHUD(this.jugadores);
    UI.mostrarTactil(true);
    Sonido.iniciar();
    Sonido.musica("nivel");
    this.texto(cp.x, 150, "🚩 Sigues desde el punto de control", "#9be27a", 20);
  },

  reiniciarNivel() {
    this.puntos = this.foto.puntos;
    this.jugadores.forEach((j, i) => { j.vidas = this.foto.vidas[i]; j.fuera = this.foto.fuera[i]; });
    this.empezarNivel(this.nivelIdx);
  },

  salirAlMenu() {
    this.estado = "menu";
    Sonido.ladridos(false);
    Sonido.musica("menu");
    UI.ocultarHUD();
    UI.mostrarTactil(false);
    UI.limpiarAvisos();
    this.prepararDemo();
    UI.ocultarPantallas();
    UI.ir("menu", { apilar: false });
  },

  alternarPausa() {
    if (this.estado === "jugando") {
      this.estado = "pausa";
      Sonido.musica(false);
      Sonido.viento(0);
      Sonido.ladridos(false);
      const vistos = DATOS_CONDOR.filter((d) => UI.descubiertos.has(d.id));
      const d = vistos[Math.floor(Math.random() * vistos.length)];
      $("#pausa-dato").textContent = d ? `Recuerda: ${d.texto}` : "Respira. El cóndor también descansa en los riscos.";
      UI.ir("pausa", { apilar: false });
    } else if (this.estado === "pausa") {
      UI.ocultarPantallas();
      this.estado = "jugando";
      Sonido.musica("nivel");
    }
  },

  prepararDemo() {
    this.nivel = NIVELES[0];
    this.mundo = generarNivel(NIVELES[0], true);
    this.camara = 0;
    this.particulas = [];
  },

  // ---------- Utilidades ----------
  sueloEn(wx) {
    const m = this.mundo;
    if (m && wx >= m.largo - 2 && wx <= m.largo + 152) return NIDO_Y + 4;
    return alturaSuelo(wx);
  },

  texto(x, y, texto, color = "#fff", tam = 18) {
    this.particulas.push({ tipo: "texto", x, y, vx: 0, vy: -28, g: 0, vida: 1.8, vidaMax: 1.8, texto, color, tam });
  },

  polvo(x, y, n, color = "#c9b98a") {
    for (let i = 0; i < n; i++) {
      this.particulas.push({ tipo: "punto", x, y, vx: aleatorio(-80, 80), vy: aleatorio(-90, -20), g: 160, vida: 0.7, vidaMax: 0.7, color, r: aleatorio(1.5, 3.5) });
    }
  },

  plumas(x, y) {
    for (let i = 0; i < 8; i++) {
      this.particulas.push({ tipo: "pluma", x, y, vx: aleatorio(-90, 90), vy: aleatorio(-120, 10), g: 60, vida: 1.6, vidaMax: 1.6, color: i % 3 ? "#1b1b1f" : "#efe9de", giro: Math.random() * 6 });
    }
  },

  consejo(clave, texto) {
    if (this.avisados.has(clave)) return;
    this.avisados.add(clave);
    UI.aviso({ tipo: "info", etiqueta: "Consejo de vuelo", titulo: texto, duracion: 6500 });
  },

  lider() {
    const vivos = this.jugadores.filter((j) => !j.fuera);
    return vivos.sort((a, b) => b.x - a.x)[0] || this.jugadores[0];
  },

  // ---------- Eventos educativos ----------
  entrarTermica(j, t) {
    if (t.usada) return;
    t.usada = true;
    this.puntos += 10;
    this.partida.termicas++;
    Sonido.reproducir("termica");
    this.texto(j.x, j.y - 30, "Térmica ↑ subes gratis", "#ffe3a3");
    UI.descubrir("vuelo");
    if (this.partida.termicas >= 10) UI.lograr("jinete");
  },

  entrarTormenta(j) {
    this.texto(j.x, j.y - 30, "¡Tormenta! Corrientes hacia abajo", "#bcd3ff");
    UI.descubrir("corrientes");
    this.consejo("tormenta", "En la tormenta no hay térmicas y el aire te empuja hacia abajo. Atraviésala rápido (→) y esquiva los rayos marcados en amarillo.");
  },

  activarVista(j) {
    j.vistaActiva = 6;
    j.vistaRecarga = 16;
    Sonido.reproducir("vista");
    UI.descubrir("vista");
    this.texto(j.x, j.y - 34, "👁 Vista de cóndor", "#ffe3a3");
  },

  comer(j, c) {
    c.comida = true;
    if (c.tipo === "veneno") {
      Sonido.reproducir("veneno");
      j.energia = Math.max(0, j.energia - 20);
      this.texto(j.x, j.y - 34, "☠ ¡Carroña envenenada!", "#ff8095", 18);
      this.herir(j, "veneno");
      UI.descubrir("veneno");
      return;
    }
    j.energia = Math.min(100, j.energia + ENERGIA.carrona);
    this.puntos += 150;
    this.mundo.limpias++;
    this.partida.comidas++;
    Sonido.reproducir("comer");
    for (let i = 0; i < 10; i++) {
      this.particulas.push({ tipo: "punto", x: c.x, y: j.y, vx: aleatorio(-60, 60), vy: aleatorio(-140, -60), g: 120, vida: 1, vidaMax: 1, color: "#9be27a", r: 2.5 });
    }
    this.texto(j.x, j.y - 34, "+150 · páramo más limpio 🌿", "#b8f59a");
    if (this.nivel.cria) {
      if (j.buche < 3) { j.buche++; this.texto(j.x, j.y - 54, `Buche ${j.buche}/3`, "#ffd27a"); }
      else this.texto(j.x, j.y - 54, "Buche lleno: ¡al nido!", "#ffd27a");
    }
    if (!UI.descubrir("carronero") && this.partida.comidas >= 2) UI.descubrir("cabeza");
  },

  herir(j, causa) {
    if (j.invulnerable > 0 || j.fuera) return;
    const info = {
      cable: ["⚡ ¡Choque con el cable!", "chispa"],
      torre: ["⚡ ¡Choque con la torre!", "chispa"],
      rayo: ["⚡ ¡Te alcanzó un rayo!", "golpe"],
      caza: ["💥 ¡Disparo de un cazador!", "disparo"],
      perro: ["🐕 ¡Ataque de perros ferales!", "perroAtaque"],
      veneno: ["", "golpe"],
      agotamiento: ["😵 Agotado: sin energía", "golpe"],
    }[causa];
    j.vidas--;
    j.vidasPerdidasNivel++;
    j.invulnerable = 2.2;
    this.sacudida = 0.45;
    Sonido.reproducir(info[1]);
    this.plumas(j.x, j.y);
    if (info[0]) this.texto(j.x, j.y - 40, info[0] + "  −1 ♥", "#ff8b8b", 18);
    if (causa === "cable" || causa === "torre") j.vy = 140;
    UI.descubrir("longevidad");

    if (j.vidas <= 0) {
      j.fuera = true;
      this.texto(j.x, j.y - 64, "Un cóndor menos… cada uno cuenta", "#ffb0b0", 15);
      if (this.jugadores.every((k) => k.fuera)) {
        this.estado = "transicion";
        setTimeout(() => this.finPartida(false), 1600);
      }
    }
  },

  completarNivel(quien) {
    this.estado = "transicion";
    UI.mostrarTactil(false);
    Sonido.reproducir("nido");
    const vivos = this.jugadores.filter((j) => !j.fuera);
    const energiaMedia = vivos.reduce((s, j) => s + j.energia, 0) / Math.max(1, vivos.length);
    const entregado = this.nivel.cria ? Math.min(3, this.jugadores.reduce((s, j) => s + j.buche, 0)) : 0;
    const limpio = this.porcentajeLimpio();
    const sinDanos = this.jugadores.every((j) => j.vidasPerdidasNivel === 0);
    const bonoNido = 500 + Math.round(energiaMedia) * 3 + entregado * 200;
    this.puntos += bonoNido;
    this.mundo.entregado = entregado;
    this.texto(quien.x, quien.y - 40, "🪺 ¡Llegaste al nido!", "#ffe3a3", 22);

    // Datos y logros del nido
    if (this.nivelIdx === 0) UI.descubrir("anidacion");
    if (this.nivelIdx === 1) UI.descubrir("huevo");
    if (this.nivelIdx === 2 && entregado > 0) UI.descubrir("pichon");
    if (sinDanos) UI.lograr("intacto");
    if (energiaMedia > 70) UI.lograr("planeador");
    if (limpio >= 100) UI.lograr("guardian");
    if (this.modo === 2) UI.lograr("pareja");
    if (entregado >= 3) UI.lograr("padres");

    const estrellas = 1 + (limpio >= 60 && (!this.nivel.cria || entregado >= 2) ? 1 : 0) + (sinDanos ? 1 : 0);
    this.partida.estrellas[this.nivelIdx] = estrellas;
    this.partida.limpio[this.nivelIdx] = limpio;
    this.partida.tiempo += this.tiempoNivel;

    setTimeout(() => {
      Sonido.ladridos(false);
      Sonido.musica("menu");
      UI.ocultarHUD();
      UI.pregunta(this.nivelIdx, (acierto) => {
        if (acierto) { this.puntos += 300; this.partida.preguntasBien++; }
        const ultimo = this.nivelIdx === NIVELES.length - 1;
        const filas = [
          ["Bono del nido", `+${bonoNido}`],
          ["Páramo limpio", `${limpio}%`],
          ["Carroña comida", `${this.mundo.limpias}/${this.mundo.totalSanas}`],
          ["Vidas perdidas", this.jugadores.reduce((s, j) => s + j.vidasPerdidasNivel, 0)],
          ["Tiempo", `${Math.round(this.tiempoNivel)} s`],
          ["Pregunta", acierto ? "✓ +300" : "✗"],
          ["Puntos totales", this.puntos.toLocaleString("es")],
        ];
        if (this.nivel.cria) filas.splice(2, 0, ["Alimento al pichón", `${entregado}/3`]);
        UI.resumen({ titulo: this.nivel.nombre, estrellas, filas, ultimo }, () => {
          if (ultimo) this.iniciarEscenaFinal();
          else {
            this.jugadores.forEach((j) => { j.vidas = 3; j.fuera = false; });   // la vida se regenera
            this.empezarNivel(this.nivelIdx + 1);
          }
        });
      });
    }, 1700);
  },

  porcentajeLimpio() {
    return this.mundo.totalSanas ? Math.round((this.mundo.limpias / this.mundo.totalSanas) * 100) : 0;
  },

  iniciarEscenaFinal() {
    this.estado = "escena_final";
    this.tiempoEscenaFinal = 0;
    UI.ocultarPantallas();
    UI.ocultarHUD();
    UI.mostrarTactil(false);
    Sonido.musica("menu");
    const btn = $("#boton-saltar-final");
    if (btn) {
      btn.hidden = false;
      btn.onclick = () => {
        btn.hidden = true;
        this.finPartida(true);
      };
    }
  },

  finPartida(gano) {
    this.estado = "fin";
    const btn = $("#boton-saltar-final");
    if (btn) btn.hidden = true;
    Sonido.musica("menu");
    Sonido.viento(0);
    Sonido.ladridos(false);
    Sonido.reproducir(gano ? "nido" : "finJuego");
    UI.ocultarHUD();
    UI.mostrarTactil(false);
    UI.limpiarAvisos();
    UI.descubrir("poblacion", false);
    UI.descubrir("simbolo", false);
    if (gano) UI.lograr("kuntur");
    if (this.partida.preguntasBien >= 5) UI.lograr("sabio");

    const estrellas = this.partida.estrellas.reduce((s, e) => s + (e || 0), 0);
    const limpios = this.partida.limpio.filter((v) => v !== undefined);
    if (!gano) limpios.push(this.porcentajeLimpio());
    const limpioMedio = limpios.length ? Math.round(limpios.reduce((s, v) => s + v, 0) / limpios.length) : 0;
    const nivelAlcanzado = this.nivelIdx + 1;

    $("#boton-punto").hidden = gano;
    UI.final({
      gano,
      puntos: this.puntos,
      filas: [
        ["Puntos", this.puntos.toLocaleString("es")],
        ["Nivel alcanzado", `${nivelAlcanzado}/${NIVELES.length}`],
        ["Estrellas", `${"★".repeat(Math.min(21, estrellas)) || "—"} (${estrellas}/${NIVELES.length * 3})`],
        ["Páramo limpio (media)", `${limpioMedio}%`],
        ["Térmicas usadas", this.partida.termicas],
        ["Datos descubiertos", `${UI.descubiertos.size}/${DATOS_CONDOR.length}`],
      ],
    }, (nombre) => API.guardar({
      nombre, puntos: this.puntos, nivel: nivelAlcanzado, estrellas,
      limpio: limpioMedio, datos: UI.descubiertos.size,
      modo: this.modo === 2 ? "2 jugadores" : "1 jugador",
    }));
  },

  // ---------- Actualización por fotograma ----------
  actualizar(dt) {
    this.t += dt;
    this.sacudida = Math.max(0, this.sacudida - dt);
    this.destello = Math.max(0, this.destello - dt * 2);
    this.actualizarParticulas(dt);

    if (this.estado === "escena_final") {
      this.tiempoEscenaFinal += dt;
      return;
    }

    if (this.estado === "menu") {
      this.camara += 40 * dt;
      if (this.camara > this.mundo.largo - ANCHO * 1.5) this.camara = 0;
      return;
    }
    if (this.estado !== "jugando" && this.estado !== "transicion") return;

    const m = this.mundo;
    const camMax = m.largo - ANCHO + 260;
    if (this.estado === "jugando") {
      this.tiempoNivel += dt;
      this.camMax = camMax;
      const v = this.nivel.velocidad;
      const volando = this.jugadores.filter((j) => !j.fuera && !j.enSuelo).map((j) => j.entrada());
      const atras = volando.some((e) => e.izq) && !volando.some((e) => e.der);
      if (atras && this.camara > 0) this.vel = -v;
      else this.vel = this.camara < camMax ? v : 0;
      this.camara = limitar(this.camara + this.vel * dt, 0, camMax);
    }

    for (const j of this.jugadores) {
      if (j.fuera) continue;
      if (this.estado === "jugando") j.actualizar(dt, this);
      if (this.estado !== "jugando") break;
      this.revisarAmenazas(j);
      // ¿llegó al nido?
      if (Math.hypot(j.x - (m.largo + 70), j.y - (NIDO_Y - 12)) < 48) { this.completarNivel(j); break; }
    }
    if (this.estado === "jugando") {
      const l0 = this.lider();
      for (const b of m.banderas) {
        if (!b.alcanzada && l0.x >= b.x) {
          b.alcanzada = true;
          this.puntoControl = { x: b.x, puntos: this.puntos, buches: this.jugadores.map((j) => j.buche) };
          this.texto(b.x, l0.y - 40, "🚩 Punto de control", "#9be27a", 22);
          Sonido.reproducir("termica");
        }
      }
      this.actualizarMundo(dt);
    }

    // HUD (10 veces por segundo basta)
    this.relojHUD -= dt;
    if (this.relojHUD <= 0 && this.estado === "jugando") {
      this.relojHUD = 0.1;
      const l = this.lider();
      const progreso = limitar(l.x / (m.largo + 70), 0, 1);
      if (this.nivelIdx === 0 && progreso > 0.5) UI.descubrir("distancia");
      UI.actualizarHUD({
        jugadores: this.jugadores, nivel: this.nivel, nivelIdx: this.nivelIdx, puntos: this.puntos,
        progreso, km: progreso * this.nivel.km, limpio: this.porcentajeLimpio(),
        altitud: Math.round(this.nivel.altitudBase + (SUELO_BASE - l.y) * METROS_POR_PIXEL),
      });
      const velRel = l.enSuelo ? 0 : limitar((Math.abs(l.vy) + Math.abs(this.vel)) / 500, 0, 1);
      Sonido.viento(velRel, l.enTormenta);
    }
  },

  revisarAmenazas(j) {
    const m = this.mundo;
    if (j.enSuelo) return;                      // caminando no se choca con torres ni cables
    // Cables y torres
    for (const tr of m.tramos) {
      if (j.x < tr.a.x - 12 || j.x > tr.b.x + 12) continue;
      const sa = alturaSuelo(tr.a.x), sb = alturaSuelo(tr.b.x);
      if (Math.abs(j.x - tr.a.x) < 10 && j.y > sa - tr.a.alto) { this.herir(j, "torre"); return; }
      if (tr.ultimo && Math.abs(j.x - tr.b.x) < 10 && j.y > sb - tr.b.alto) { this.herir(j, "torre"); return; }
      if (j.x > tr.a.x && j.x < tr.b.x) {
        const u = (j.x - tr.a.x) / (tr.b.x - tr.a.x);
        for (const desfase of [8, 26]) {
          const y1 = sa - tr.a.alto + desfase, y2 = sb - tr.b.alto + desfase;
          const yCable = y1 + (y2 - y1) * u + tr.comba * 4 * u * (1 - u);
          if (Math.abs(j.y - yCable) < 8) { this.herir(j, "cable"); return; }
        }
      }
    }
  },

  actualizarMundo(dt) {
    const m = this.mundo;
    const visible = (x, margen = 0) => x > this.camara - margen && x < this.camara + ANCHO + margen;
    const vivos = this.jugadores.filter((j) => !j.fuera);
    const vistaActiva = vivos.some((j) => j.vistaActiva > 0);

    // Vista de cóndor: revelar veneno cercano
    if (vistaActiva) {
      for (const c of m.carronas) {
        if (c.tipo === "veneno" && !c.revelada && !c.comida && visible(c.x, 700)) {
          c.revelada = true;
          this.partida.venenosVistos++;
          UI.descubrir("veneno");
          if (this.partida.venenosVistos >= 3) UI.lograr("ojo");
        }
      }
    }

    // Primeras apariciones → datos y consejos en el momento justo
    if (!this.avisados.has("gallinazos") && m.carronas.some((c) => c.gallinazos && !c.comida && visible(c.x, -120))) {
      this.avisados.add("gallinazos");
      UI.descubrir("gallinazos");
      if (this.nivelIdx === 0) this.consejo("comer", "¿Ves los gallinazos en círculo? Debajo hay comida. Baja con ▼ (↓ / S) y aterriza junto al animal para comer.");
    }
    if (!this.avisados.has("termica1") && m.termicas.some((t) => visible(t.x, -200))) {
      this.avisados.add("termica1");
      if (this.nivelIdx === 0) this.consejo("termica", "Las columnas doradas con una nube encima son térmicas: entra en ellas para subir sin gastar energía.");
    }
    if (!this.avisados.has("cables") && m.torres.some((t) => visible(t.x, -60))) {
      this.avisados.add("cables");
      UI.descubrir("cables");
      this.consejo("cables", "¡Tendido eléctrico! Pasa por encima de las torres o por debajo de los cables.");
    }
    if (!this.avisados.has("veneno-consejo") && this.nivelIdx >= 1 && this.tiempoNivel > 4) {
      this.consejo("veneno-consejo", "Fíjate bien: la carroña envenenada tiene un tono violáceo y granitos verdosos. 👁 (V / E) la confirma: ☠ veneno, ✓ segura.");
      this.avisados.add("veneno-consejo");
    }
    if (this.nivel.cria && !this.avisados.has("buche") && this.tiempoNivel > 3) {
      this.consejo("buche", "Come carroña sana para llenar el buche (hasta 3) y llévalo al pichón en el nido.");
    }

    // Tormentas y rayos
    for (const s of m.tormentas) {
      if (!visible(s.x1, 0) && !visible(s.x2, 0)) continue;
      const dentro = vivos.filter((j) => j.x > s.x1 - 40 && j.x < s.x2 + 40);
      s.proxRayo -= dt;
      if (s.proxRayo <= 0 && dentro.length) {
        const objetivo = dentro[Math.floor(Math.random() * dentro.length)];
        m.rayos.push({ x: objetivo.x + aleatorio(40, 130), aviso: 0.95, golpe: 0, semilla: Math.random() * 100 });
        s.proxRayo = aleatorio(1.6, 2.8);
      }
    }
    for (const r of m.rayos) {
      r.x -= 0; // los rayos quedan fijos en el mundo
      if (r.aviso > 0) {
        r.aviso -= dt;
        if (r.aviso <= 0) {
          r.golpe = 0.25;
          this.destello = 0.6;
          Sonido.reproducir("trueno");
          for (const j of vivos) if (Math.abs(j.x - r.x) < 24) this.herir(j, "rayo");
        }
      } else r.golpe -= dt;
    }
    m.rayos = m.rayos.filter((r) => r.aviso > 0 || r.golpe > 0);

    // Cazadores: disparan desde cualquier distancia, pero la bala es un proyectil que se puede esquivar
    for (const c of m.cazadores) {
      if (!visible(c.x, 60)) { c.apunta = 0; continue; }
      if (!c.avisado && visible(c.x, -80)) {
        c.avisado = true;
        UI.descubrir("caza");
        this.consejo("caza", "¡Cazador! Dispara desde lejos: cuando veas la mira, cambia de altura para esquivar el proyectil.");
      }
      const ys = alturaSuelo(c.x) - 26;
      c.descanso = Math.max(0, c.descanso - dt);
      const objetivos = vivos.filter((j) => j.invulnerable <= 0 && visible(j.x, 0))
        .sort((p, q) => Math.hypot(p.x - c.x, p.y - ys) - Math.hypot(q.x - c.x, q.y - ys));
      const blanco = objetivos[0];
      if (blanco && c.descanso <= 0) {
        const antes = c.apunta;
        c.apunta += dt / 1.5;
        c.angulo = Math.atan2(blanco.y - ys, blanco.x - c.x);
        c.blanco = blanco;
        if (Math.floor(antes * 6) !== Math.floor(c.apunta * 6)) Sonido.reproducir("apuntar");
        if (c.apunta >= 1) {
          c.apunta = 0; c.descanso = 2.6;
          Sonido.reproducir("disparo");
          m.proyectiles.push({ x: c.x, y: ys, vx: Math.cos(c.angulo) * 330, vy: Math.sin(c.angulo) * 330, vida: 6 });
        }
      } else {
        c.apunta = Math.max(0, c.apunta - dt * 1.5);
        c.blanco = null;
      }
    }
    for (const p of m.proyectiles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt;
      for (const j of vivos) {
        if (j.invulnerable <= 0 && Math.hypot(j.x - p.x, (j.y - 2) - p.y) < 17) { p.vida = 0; this.herir(j, "caza"); break; }
      }
      if (p.y > alturaSuelo(p.x) + 6) { p.vida = 0; this.polvo(p.x, p.y, 4); }
    }
    m.proyectiles = m.proyectiles.filter((p) => p.vida > 0 && p.x > this.camara - 200 && p.x < this.camara + ANCHO + 300 && p.y > -50);

    // Jaurías de perros ferales: se mueven de derecha a izquierda, comen carroña sana y dañan al tocar
    let hayPerrosVisibles = false;
    for (const jauria of m.jaurias) {
      if (!jauria.activa && jauria.x < this.camara + ANCHO + 180) jauria.activa = true;
      if (!jauria.activa) continue;
      jauria.x -= jauria.vel * dt;
      jauria.fase += dt * 11;
      if (visible(jauria.x, 60)) {
        hayPerrosVisibles = true;
        if (!this.avisados.has("perros")) {
          this.avisados.add("perros");
          UI.descubrir("perros");
          this.consejo("perros", "¡Jauría de perros ferales! Comen la carroña sana y te hieren si te tocan. Vuela por encima de ellos para superarlos.");
        }
      }
      for (const p of jauria.perros) {
        const px = jauria.x + p.dx;
        const py = alturaSuelo(px) - 12;
        // Comer carroña sana (no envenenada)
        for (const c of m.carronas) {
          if (!c.comida && c.tipo === "sana" && Math.abs(c.x - px) < 28) {
            c.comida = true;
            this.polvo(c.x, alturaSuelo(c.x), 6, "#a66a4e");
            this.texto(c.x, alturaSuelo(c.x) - 28, "🐕 ¡Se comieron la carroña!", "#ffb085", 15);
          }
        }
        // Dañar al cóndor si lo toca (para superarlos hay que pasar por encima)
        for (const j of vivos) {
          if (j.invulnerable <= 0 && Math.abs(j.x - px) < 24 && j.y > py - 24) {
            this.herir(j, "perro");
            break;
          }
        }
      }
    }
    Sonido.ladridos(hayPerrosVisibles);
  },

  actualizarParticulas(dt) {
    for (const p of this.particulas) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.vida -= dt;
      if (p.giro !== undefined) p.giro += dt * 3;
    }
    this.particulas = this.particulas.filter((p) => p.vida > 0);
  },

  // ---------- Dibujo ----------
  dibujar() {
    ctx.setTransform(escalaLienzo, 0, 0, escalaLienzo, 0, 0);
    if (this.estado === "escena_final") {
      Dibujo.escenaFinal(ctx, this.t, this.tiempoEscenaFinal);
      return;
    }
    if (this.sacudida > 0) ctx.translate(aleatorio(-6, 6) * this.sacudida * 2, aleatorio(-6, 6) * this.sacudida * 2);

    const m = this.mundo;
    const cam = this.camara;
    const t = this.t;
    const visible = (x, margen = 150) => x - cam > -margen && x - cam < ANCHO + margen;

    Dibujo.cielo(ctx, this.nivel, t, cam);
    Dibujo.montanas(ctx, this.nivel, cam);

    for (const k of m.termicas) {
      if (visible(k.x)) Dibujo.termica(ctx, t, k.x - cam, k.ancho, k.tope, alturaSuelo(k.x), k.fase);
    }

    Dibujo.suelo(ctx, this.nivel, cam, m.totalSanas ? m.limpias / m.totalSanas : 0);

    if (visible(m.largo, 450)) {
      Dibujo.risco(ctx, m.largo - cam, NIDO_Y, this.nivel.faseCria || "vacio", t, (m.entregado || 0) > 0 || this.jugadores.some((j) => j.buche > 0));
    }

    // Tendidos eléctricos
    const vista = this.estado !== "menu" && this.jugadores.some((j) => !j.fuera && j.vistaActiva > 0);
    for (const tr of m.tramos) {
      if (!visible(tr.a.x, 400)) continue;
      const sa = alturaSuelo(tr.a.x), sb = alturaSuelo(tr.b.x);
      [8, 26].forEach((d) => Dibujo.cable(ctx, tr.a.x - cam, sa - tr.a.alto + d, tr.b.x - cam, sb - tr.b.alto + d, tr.comba, vista));
    }
    for (const to of m.torres) if (visible(to.x)) Dibujo.torre(ctx, to.x - cam, alturaSuelo(to.x), to.alto);

    for (const b of m.banderas) if (visible(b.x)) Dibujo.bandera(ctx, b.x - cam, alturaSuelo(b.x), b.alcanzada, t);

    // Carroña y gallinazos
    for (const c of m.carronas) {
      if (c.comida || !visible(c.x)) continue;
      const ys = alturaSuelo(c.x);
      Dibujo.carrona(ctx, c.x - cam, ys + 4, c, vista || c.revelada && vista, t);
      if (c.gallinazos) {
        for (let i = 0; i < 3; i++) {
          const a = t * 0.9 + i * 2.1 + c.fase;
          Dibujo.gallinazo(ctx, c.x - cam + Math.cos(a) * 46, ys - 120 - i * 14 + Math.sin(a) * 14, t, i + c.fase);
        }
      }
    }

    // Cazadores
    for (const c of m.cazadores) {
      if (!visible(c.x, 260)) continue;
      const ys = alturaSuelo(c.x);
      Dibujo.cazador(ctx, c.x - cam, ys + 2, c.angulo, c.apunta, vista, 0, t);
      if (c.blanco && c.apunta > 0) Dibujo.mira(ctx, c.x - cam, ys - 24, c.blanco.x - cam, c.blanco.y, c.apunta);
    }

    // Jaurías de perros ferales
    for (const jauria of m.jaurias) {
      jauria.perros.forEach((p, idx) => {
        const px = jauria.x + p.dx;
        if (visible(px, 80)) {
          Dibujo.perro(ctx, px - cam, alturaSuelo(px) + 2, jauria.fase + p.desfase, idx);
        }
      });
    }

    for (const p of m.proyectiles) Dibujo.proyectil(ctx, p.x - cam, p.y, p.vx, p.vy);

    // Tormentas y rayos
    for (const s of m.tormentas) {
      if (s.x2 - cam < -100 || s.x1 - cam > ANCHO + 100) continue;
      Dibujo.tormenta(ctx, s.x1 - cam, s.x2 - cam, t, 1);
    }
    for (const r of m.rayos) {
      const ys = alturaSuelo(r.x);
      if (r.aviso > 0) Dibujo.rayoAviso(ctx, r.x - cam, ys, 1 - r.aviso / 0.95);
      else Dibujo.rayo(ctx, r.x - cam, ys, r.semilla);
    }

    // Cóndores
    if (this.estado === "menu") {
      const x = 480 + Math.sin(t * 0.45) * 220;
      const y = 210 + Math.sin(t * 0.8) * 50;
      const aleteo = (t % 7) < 0.6;
      Dibujo.condor(ctx, x, y, { sexo: "macho", alas: aleteo ? 0.35 + Math.sin(t * 20) : 0.32 + Math.sin(t) * 0.05, inclinacion: Math.cos(t * 0.8) * 0.12, escala: 1.25 });
      Dibujo.condor(ctx, x - 160 + Math.sin(t * 0.6) * 60, y + 60 + Math.cos(t * 0.7) * 30, { sexo: "hembra", alas: 0.3 + Math.sin(t * 1.3) * 0.05, inclinacion: Math.sin(t * 0.7) * 0.1, escala: 0.9 });
    } else {
      for (const j of this.jugadores) {
        if (j.fuera) continue;
        if (j.invulnerable > 0 && Math.floor(j.invulnerable * 10) % 2 === 0) continue;
        const comiendo = j.comiendo > 0;
        const bob = j.enSuelo && j.caminando ? Math.abs(Math.sin(j.pasos)) * 2.5 : 0;
        Dibujo.condor(ctx, j.x - cam, j.y - bob, {
          sexo: j.sexo, alas: j.enSuelo && j.caminando ? 0.32 + Math.sin(j.pasos * 2) * 0.07 : j.anguloAlas(), enSuelo: j.enSuelo, plegado: j.enSuelo, picada: j.picada,
          mirarIzq: j.dir < 0, pasos: j.pasos, caminando: j.caminando, corriendo: j.corriendo, acicalando: j.acicalando, t,
          inclinacion: j.enSuelo ? (comiendo ? 0.25 + Math.sin(t * 14) * 0.12 : j.caminando ? (j.corriendo ? 0.14 : 0.05) : 0) : limitar(j.vy / 700, -0.3, 0.55),
          etiqueta: this.modo === 2 ? `J${j.indice + 1}` : null, colorEtiqueta: j.color,
        });
        if (comiendo) {
          ctx.strokeStyle = "#9be27a"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(j.x - cam, j.y - 34, 10, -Math.PI / 2, -Math.PI / 2 + (j.comiendo / 0.9) * Math.PI * 2); ctx.stroke();
        }
      }
    }

    Dibujo.particulas(ctx, this.particulas, cam);

    if (this.estado !== "menu") {
      // Vista de cóndor: viñeta dorada + flechas hacia la comida fuera de pantalla
      if (vista) {
        Dibujo.vineta(ctx, "rgba(255,200,90,A)", 0.35);
        const lider = this.lider();
        const ocultas = m.carronas.filter((c) => !c.comida && c.x - cam > ANCHO - 10 && c.x - cam < ANCHO + 1600).slice(0, 4);
        ocultas.forEach((c, i) => Dibujo.indicador(ctx, 300 + i * 46, Math.round((c.x - lider.x) / 10) * 10, c.tipo === "veneno"));
      }
      // Poca energía: viñeta roja que late
      const debil = this.jugadores.some((j) => !j.fuera && j.energia < 20);
      if (debil && this.estado === "jugando") Dibujo.vineta(ctx, "rgba(200,30,40,A)", 0.25 + Math.sin(t * 6) * 0.12);
    }

    if (this.destello > 0) {
      ctx.fillStyle = `rgba(255,255,240,${this.destello * 0.6})`;
      ctx.fillRect(-20, -20, ANCHO + 40, ALTO + 40);
    }
  },
};

// ======================= ARRANQUE Y BUCLE =======================
let ultimoTiempo = performance.now();
function bucle(ahora) {
  const dt = Math.min(0.05, (ahora - ultimoTiempo) / 1000);
  ultimoTiempo = ahora;
  Juego.actualizar(dt);
  Juego.dibujar();
  requestAnimationFrame(bucle);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden && Juego.estado === "jugando") Juego.alternarPausa();
});

// Botones de las pantallas que dependen del juego
$("#boton-empezar").addEventListener("click", () => {
  Sonido.iniciar(); Sonido.reproducir("clic");
  UI.ocultarPantallas();
  Juego.iniciarPartida(UI.modoElegido, UI.sexosElegidos);
});
$("#boton-continuar").addEventListener("click", () => Juego.alternarPausa());
$("#boton-punto").addEventListener("click", () => Juego.reintentarDesdePunto());
$("#boton-reiniciar").addEventListener("click", () => { UI.ocultarPantallas(); Juego.reiniciarNivel(); });
$("#boton-salir").addEventListener("click", () => Juego.salirAlMenu());
$("#boton-final-menu").addEventListener("click", () => Juego.salirAlMenu());
$("#boton-jugar-otra").addEventListener("click", () => { UI.ocultarPantallas(); Juego.iniciarPartida(Juego.modo, Juego.jugadores.map((j) => j.sexo)); });

UI.iniciar();
Juego.prepararDemo();
ajustarLienzo();
requestAnimationFrame(bucle);
