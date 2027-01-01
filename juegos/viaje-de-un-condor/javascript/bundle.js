"use strict";
(() => {
  // src/javascript/util.js
  var $ = (id) => document.getElementById(id);
  var rnd = (a, b) => a + Math.random() * (b - a);
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function uuid() {
    if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }
  function primerIndice(lista, z) {
    let a = 0, b = lista.length;
    while (a < b) {
      const m = a + b >> 1;
      if (lista[m].z < z) a = m + 1;
      else b = m;
    }
    return a;
  }

  // src/javascript/datos/datos.js
  var DATOS = {
    vuelo: { titulo: "Vuela sin aletear", texto: "Aletea cerca del 1 % del tiempo de vuelo; el resto planea aprovechando las t\xE9rmicas.", fuente: "Williams et al. (2020), PNAS" },
    despegue: { titulo: "Despegar cuesta", texto: "Cerca del 75 % del aleteo ocurre al despegar desde el suelo.", fuente: "Williams et al. (2020), PNAS" },
    tamano: { titulo: "Gigante de los Andes", texto: "Su envergadura promedia 2,8 m (hasta 3,3 m) y pesa de 10 a 15 kg.", fuente: "Andean condor, Wikipedia" },
    alimentacion: { titulo: "Limpia el p\xE1ramo", texto: "Es carro\xF1ero: al comer carro\xF1a limpia el ecosistema y evita enfermedades.", fuente: "Andean condor, Wikipedia" },
    busqueda: { titulo: "Ojos de c\xF3ndor", texto: "Encuentra comida con la vista y siguiendo a otras aves carro\xF1eras.", fuente: "Andean condor, Wikipedia" },
    patas: { titulo: "Patas para caminar", texto: "Sus patas no sirven para agarrar presas: come en el suelo.", fuente: "Andean condor, Wikipedia" },
    recorrido: { titulo: "Grandes distancias", texto: "Puede recorrer m\xE1s de 200 km en un solo d\xEDa.", fuente: "Andean condor, Wikipedia" },
    nido: { titulo: "Nidos en los riscos", texto: "Anida en riscos entre 3.000 y 5.000 m de altitud.", fuente: "Andean condor, Wikipedia" },
    reproduccion: { titulo: "Crianza lenta", texto: "Pone un solo huevo cada dos a\xF1os; la incubaci\xF3n dura de 54 a 58 d\xEDas.", fuente: "Andean condor, Wikipedia" },
    longevidad: { titulo: "Larga vida", texto: "Puede vivir m\xE1s de 50 a\xF1os: cada c\xF3ndor perdido cuenta.", fuente: "Andean condor, Wikipedia" },
    veneno: { titulo: "Cebos envenenados", texto: "El veneno caus\xF3 el 63 % de los c\xF3ndores heridos o muertos registrados en el norte de Sudam\xE9rica (1979\u20132021).", fuente: "Restrepo-Cardona et al. (2022), PLOS ONE" },
    cables: { titulo: "Cables peligrosos", texto: "Los choques y la electrocuci\xF3n en tendidos el\xE9ctricos son una amenaza real.", fuente: "Restrepo-Cardona et al. (2022), PLOS ONE" },
    poblacion: { titulo: "Quedan muy pocos", texto: "Los censos de 2015 y 2018 estimaron entre 94 y 150 c\xF3ndores en Ecuador.", fuente: "Gu\xEDa del proyecto (confirmar fuente del censo)" },
    hembra: { titulo: "C\xF3ndor hembra", texto: "La hembra no tiene cresta y es algo m\xE1s peque\xF1a; sus ojos son rojizos, los del macho son pardos.", fuente: "Andean condor, Wikipedia" },
    tormenta: { titulo: "Clima de monta\xF1a", texto: "En la alta monta\xF1a andina el clima cambia muy r\xE1pido: del sol a la tormenta en pocas horas.", fuente: "Por confirmar (clima de alta monta\xF1a andina)" },
    caceria: { titulo: "Cazadores y disparos", texto: "Los disparos son otra amenaza para los c\xF3ndores en Sudam\xE9rica. Cazarlos da\xF1a a una especie en peligro cr\xEDtico en Ecuador.", fuente: "Por confirmar (Libro Rojo de las aves del Ecuador)" },
    paramo: { titulo: "El p\xE1ramo guarda agua", texto: "Los p\xE1ramos andinos funcionan como esponjas: captan la lluvia y la neblina y las liberan poco a poco.", fuente: "Por confirmar (p\xE1ramos andinos del Ecuador)" },
    simbolo: { titulo: "Ave nacional", texto: "Es el ave nacional del Ecuador; el D\xEDa del C\xF3ndor Andino es el 7 de julio.", fuente: "Primicias (2019)" }
  };

  // src/javascript/datos/niveles.js
  var NIVELES = [
    {
      id: "cayambe",
      nombre: "Amanecer en el Cayambe",
      lugar: "Cayambe",
      provincia: "Pichincha",
      lat: 0.03,
      lon: -77.99,
      alt: 4e3,
      descripcion: "Volc\xE1n nevado cuya cumbre se cruza con la l\xEDnea ecuatorial.",
      largo: 500,
      vel: 13,
      termicas: 6,
      carronas: 5,
      venenos: 1,
      cables: 2,
      consejo: "Aletear gasta energ\xEDa. Planea y busca las columnas de aire caliente (t\xE9rmicas)."
    },
    {
      id: "antisana",
      nombre: "Tendidos y veneno",
      lugar: "Antisana",
      provincia: "Napo y Pichincha",
      lat: -0.48,
      lon: -78.14,
      alt: 4100,
      descripcion: "Volc\xE1n con glaciares, rodeado de p\xE1ramo y lagunas.",
      largo: 650,
      vel: 14,
      termicas: 7,
      carronas: 6,
      venenos: 3,
      cables: 5,
      consejo: "Come solo donde vuelan los gallinazos: la carro\xF1a sin aves puede estar envenenada."
    },
    {
      id: "cotopaxi",
      nombre: "Cazadores en el Cotopaxi",
      lugar: "Cotopaxi",
      provincia: "Cotopaxi",
      lat: -0.68,
      lon: -78.44,
      alt: 4300,
      descripcion: "Uno de los volcanes activos m\xE1s altos del mundo.",
      largo: 750,
      vel: 15,
      termicas: 7,
      carronas: 6,
      venenos: 2,
      cables: 3,
      cazadores: 4,
      consejo: "Hay cazadores en el suelo. Cuando te apunten, mu\xE9vete de lado o vuela por encima de 20: all\xED no te alcanzan."
    },
    {
      id: "chimborazo",
      nombre: "Tormenta en el Chimborazo",
      lugar: "Chimborazo",
      provincia: "Chimborazo",
      lat: -1.47,
      lon: -78.82,
      alt: 4500,
      descripcion: "La cumbre m\xE1s lejana del centro de la Tierra.",
      largo: 800,
      vel: 15,
      termicas: 8,
      carronas: 6,
      venenos: 3,
      cables: 4,
      tormentas: 6,
      lluvia: true,
      consejo: "Las nubes oscuras lanzan rayos: cuando el c\xEDrculo rojo se fije en el suelo, \xA1mu\xE9vete de lado!"
    },
    {
      id: "cajas",
      nombre: "Lagunas del Cajas",
      lugar: "El Cajas",
      provincia: "Azuay",
      lat: -2.78,
      lon: -79.23,
      alt: 3900,
      descripcion: "Parque nacional con cientos de lagunas de p\xE1ramo.",
      largo: 900,
      vel: 16,
      termicas: 8,
      carronas: 6,
      venenos: 3,
      cables: 5,
      cazadores: 4,
      consejo: "Cazadores junto a las lagunas. Vigila el suelo y cuida tu energ\xEDa: el recorrido es largo."
    },
    {
      id: "podocarpus",
      nombre: "Rumbo al nido",
      lugar: "Podocarpus",
      provincia: "Loja y Zamora Chinchipe",
      lat: -4.1,
      lon: -79.17,
      alt: 3300,
      descripcion: "Donde el p\xE1ramo se une con el bosque nublado del sur.",
      largo: 1e3,
      vel: 17,
      termicas: 9,
      carronas: 6,
      venenos: 4,
      cables: 5,
      cazadores: 3,
      tormentas: 4,
      lluvia: true,
      consejo: "El nido est\xE1 en un risco: llega a su altura, esquiva los rayos y a los cazadores."
    }
  ];

  // src/javascript/datos/preguntas.js
  var PREGUNTAS = [
    {
      q: "\xBFQu\xE9 parte de su vuelo pasa el c\xF3ndor aleteando?",
      ops: ["Cerca del 50 %", "Cerca del 1 %", "Casi todo el tiempo"],
      ok: 1,
      expl: "Planea en t\xE9rmicas y aletea cerca del 1 % del tiempo (Williams et al., 2020)."
    },
    {
      q: "\xBFC\xF3mo encuentra el c\xF3ndor su comida?",
      ops: ["Cazando presas vivas", "Solo por el olfato", "Con la vista y siguiendo a otras aves carro\xF1eras"],
      ok: 2,
      expl: "Sus patas no agarran presas: busca carro\xF1a con la vista y observando a otras aves."
    },
    {
      q: "\xBFCu\xE1l fue la principal causa de c\xF3ndores heridos o muertos en el norte de Sudam\xE9rica (1979\u20132021)?",
      ops: ["El veneno", "Las tormentas", "La falta de agua"],
      ok: 0,
      expl: "El veneno caus\xF3 el 63 % de los casos registrados (Restrepo-Cardona et al., 2022)."
    }
  ];
  PREGUNTAS.push(
    {
      q: "\xBFC\xF3mo se reconoce a la c\xF3ndor hembra?",
      ops: ["Tiene una gran cresta en la cabeza", "No tiene cresta y sus ojos son rojizos", "Es m\xE1s grande que el macho"],
      ok: 1,
      expl: "El macho tiene cresta y ojos pardos; la hembra no tiene cresta, sus ojos son rojizos y es algo m\xE1s peque\xF1a (Andean condor, Wikipedia)."
    },
    {
      q: "\xBFCu\xE1ntos huevos pone un c\xF3ndor andino cada dos a\xF1os?",
      ops: ["Uno", "Cinco", "Diez"],
      ok: 0,
      expl: "Pone un solo huevo cada dos a\xF1os y lo incuba de 54 a 58 d\xEDas: cada c\xF3ndor cuenta."
    },
    {
      q: "\xBFQu\xE9 debes hacer si ves a alguien poniendo veneno o cazando c\xF3ndores?",
      ops: ["Avisar a un guardaparque o a una autoridad", "No hacer nada", "Quedarte con sus plumas"],
      ok: 0,
      expl: "Envenenar o cazar da\xF1a a una especie en peligro. Lo correcto es avisar a un guardaparque o a las autoridades."
    }
  );

  // src/javascript/config.js
  var ANCHO = 14;
  var TECHO = 30;
  var NIDO_ALTO = 8;
  var TRAMO_ATERRIZAJE = 90;
  var CAM_ATRAS = 9;
  var VIDAS = 3;

  // src/javascript/datos/paisajes.js
  var PAISAJES = {
    cayambe: {
      cielo: [[0, "#1c2f40"], [1, "#e3b36a"]],
      sol: { x: 0.22, y: 0.14, color: "rgba(255,236,180,.9)", r: 0.06 },
      bruma: "rgba(227,179,106,.6)",
      nube: "255,236,214",
      nubes: 5,
      monte: { forma: "cordillera", cuerpo: "#4b5d6d", nieve: "#eef2f4", x: 0.68 },
      colinas: ["#3f5646", "#5a6b3c"],
      suelo: ["#6d7a3d", "#788640", "#6b7939"],
      decor: [["frailejon", 3], ["pajonal", 5], ["roca", 2], ["mancha", 3], ["arbusto", 2], ["flor", 1], ["eucalipto", 1]],
      lugares: [["choza", 2], ["llama", 3], ["ave", 4], ["cultivo", 2], ["casa", 4], ["persona", 5], ["oveja", 4], ["vaca", 2], ["muro", 3]]
    },
    antisana: {
      cielo: [[0, "#25506e"], [0.55, "#7fb2c9"], [1, "#f2d9a6"]],
      sol: { x: 0.8, y: 0.16, color: "rgba(255,243,196,.95)", r: 0.05 },
      bruma: "rgba(242,217,166,.55)",
      nube: "255,255,255",
      nubes: 7,
      monte: { forma: "cordillera", cuerpo: "#5a6f80", nieve: "#f2f6f8", x: 0.35 },
      colinas: ["#4a6a58", "#6a7d43"],
      suelo: ["#76833f", "#808f46", "#707d38"],
      decor: [["frailejon", 3], ["pajonal", 4], ["roca", 2], ["quenua", 1], ["mancha", 3], ["arbusto", 2], ["flor", 2]],
      lugares: [["laguna", 3], ["ave", 3], ["llama", 1], ["casa", 1], ["persona", 2], ["vaca", 2]]
    },
    cotopaxi: {
      cielo: [[0, "#1f4f86"], [0.6, "#6fa6d8"], [1, "#f4e0b8"]],
      sol: { x: 0.18, y: 0.2, color: "rgba(255,248,214,.95)", r: 0.05 },
      bruma: "rgba(244,224,184,.5)",
      nube: "255,255,255",
      nubes: 6,
      monte: { forma: "cono", cuerpo: "#6b6560", nieve: "#f4f6f8", x: 0.62, humo: true },
      colinas: ["#6a5f55", "#7a6f4f"],
      suelo: ["#8a7c62", "#948568", "#80735a"],
      decor: [["roca", 5], ["pajonal", 3], ["frailejon", 1], ["mancha", 4], ["arbusto", 2], ["flor", 1]],
      lugares: [["choza", 1], ["ave", 3], ["llama", 1], ["casa", 3], ["persona", 3], ["oveja", 3], ["vaca", 2], ["muro", 2]]
    },
    chimborazo: {
      cielo: [[0, "#161b2c"], [0.5, "#3a3f5e"], [1, "#a58a8e"]],
      sol: { x: 0.3, y: 0.1, color: "rgba(230,200,190,.55)", r: 0.045 },
      bruma: "rgba(150,140,160,.5)",
      nube: "120,125,150",
      nubes: 9,
      monte: { forma: "domo", cuerpo: "#5b6277", nieve: "#dfe6f0", x: 0.6 },
      colinas: ["#3c4150", "#55573f"],
      suelo: ["#7b7258", "#857b5f", "#716850"],
      decor: [["roca", 4], ["pajonal", 3], ["frailejon", 1], ["mancha", 4], ["arbusto", 1]],
      lugares: [["llama", 4], ["ave", 2], ["casa", 2], ["persona", 3], ["oveja", 3], ["muro", 3]]
    },
    cajas: {
      cielo: [[0, "#52667a"], [0.6, "#9fb4c2"], [1, "#dfe6e4"]],
      sol: { x: 0.5, y: 0.18, color: "rgba(255,255,255,.35)", r: 0.07 },
      bruma: "rgba(220,230,228,.7)",
      nube: "240,244,246",
      nubes: 8,
      monte: { forma: "colinas", cuerpo: "#6b7f86", nieve: "#cfd8da", x: 0.5 },
      colinas: ["#587068", "#6e8466"],
      suelo: ["#5f7a4a", "#69864f", "#587043"],
      decor: [["quenua", 4], ["frailejon", 2], ["pajonal", 3], ["roca", 3], ["mancha", 3], ["arbusto", 2], ["flor", 1]],
      lugares: [["laguna", 8], ["ave", 3], ["llama", 1], ["casa", 1], ["persona", 2]]
    },
    podocarpus: {
      cielo: [[0, "#16314a"], [0.5, "#d98a5a"], [1, "#f6c47a"]],
      sol: { x: 0.25, y: 0.12, color: "rgba(255,214,150,.9)", r: 0.06 },
      bruma: "rgba(246,196,122,.45)",
      nube: "255,226,196",
      nubes: 6,
      monte: { forma: "selva", cuerpo: "#2f5b45", nieve: "#cfe0d2", x: 0.6 },
      colinas: ["#2c5240", "#3f6b46"],
      suelo: ["#3f6a3a", "#487540", "#386233"],
      decor: [["arbol", 7], ["quenua", 1], ["pajonal", 2], ["roca", 1], ["mancha", 2], ["arbusto", 3], ["flor", 2], ["eucalipto", 1]],
      lugares: [["choza", 1], ["ave", 5], ["casa", 2], ["persona", 2], ["vaca", 1]]
    }
  };

  // src/javascript/juego/mundo.js
  function ponderado(tabla) {
    let r = Math.random() * tabla.reduce((a, [, w]) => a + w, 0);
    for (const [clase, w] of tabla) {
      if ((r -= w) < 0) return clase;
    }
    return tabla[0][0];
  }
  var ESCALA_BASE = [0.8, 1.35];
  var ESCALA = { persona: [1.25, 1.5], oveja: [0.85, 1.1], vaca: [0.95, 1.1], casa: [1, 1.3] };
  var DENSIDAD = 1.25;
  var FRANJA_CERCANA = 0.55;
  var GRUPOS = { oveja: [3, 5], vaca: [2, 3] };
  var CADENAS = { muro: [3, 5] };
  var crearEntrada = () => ({ izq: false, der: false, aleteo: false, pica: false, tx: null });
  function crearMundo(nivel, { vidas = VIDAS, descubiertos: descubiertos2 = /* @__PURE__ */ new Set(), nombre = "", entrada = crearEntrada(), puntos = 0, estrellas = 0, comidas = 0, limpio = 0, sexo = "macho", compa = false } = {}) {
    const cfg = NIVELES[nivel];
    const p = { tipo: "jugador", sexo, x: 0, y: 12, z: 0, vx: 0, vy: 0, energia: 100, vidas, invul: 0, cd: 0, aleteo: 0, suelo: false, enTermica: false };
    const ents = [], termicas = [];
    const reparto = (n, fn, hasta = cfg.largo - 40) => {
      const paso = (hasta - 50) / n;
      for (let i = 0; i < n; i++) fn(50 + paso * (i + rnd(0.1, 0.9)), paso);
    };
    const AYUDA = 30;
    reparto(cfg.termicas, (z) => {
      const t = { tipo: "termica", x: rnd(-9, 9), z, r: 3.4, len: 14 };
      termicas.push(t);
      ents.push(t);
    }, cfg.largo - TRAMO_ATERRIZAJE - AYUDA - 14);
    const fin = { tipo: "termica", x: 0, z: cfg.largo - TRAMO_ATERRIZAJE - AYUDA, r: 4, len: AYUDA };
    termicas.push(fin);
    ents.push(fin);
    reparto(cfg.carronas, (z) => ents.push({ tipo: "carrona", x: rnd(-9, 9), z, veneno: false, v: Math.random() }));
    reparto(cfg.venenos, (z) => ents.push({ tipo: "carrona", x: rnd(-9, 9), z: z + 11, veneno: true, v: Math.random() }));
    const tormentas = [];
    reparto(cfg.tormentas || 0, (z) => {
      const r = rnd(9, 12), o = {
        tipo: "tormenta",
        x: rnd(-6, 6),
        y: rnd(17, 21),
        z: z + rnd(0, 10),
        r,
        estado: "espera",
        t: 0,
        mx: 0,
        rx: 0,
        semilla: 0,
        puffs: Array.from({ length: 7 }, (_, k) => ({ dx: (k - 3) * r * 0.3 + rnd(-1, 1), dy: rnd(-0.2, 0.2) * r, r: r * rnd(0.32, 0.5) }))
      };
      tormentas.push(o);
      ents.push(o);
    });
    const cazadores = [];
    reparto(cfg.cazadores || 0, (z) => {
      const lado2 = Math.random() < 0.5 ? -1 : 1, o = { tipo: "cazador", x: lado2 * rnd(8, 15), z: z + rnd(0, 12), estado: "espera", t: 0, mx: 0, my: 0, mvy: 0 };
      cazadores.push(o);
      ents.push(o);
    });
    reparto(cfg.cables, (z) => ents.push({ tipo: "cable", x: 0, z: z + 5, y: rnd(5, 12) }));
    const pais = PAISAJES[cfg.id], lado = () => Math.random() < 0.5 ? -1 : 1, largo = cfg.largo + 40;
    const decor = (clase, extra = {}) => ents.push({ tipo: "decor", clase, s: rnd(...ESCALA[clase] ?? ESCALA_BASE), v: Math.random(), dir: lado(), ...extra });
    const entre = ([min, max]) => Math.floor(rnd(min, max + 1));
    for (let i = 0; i < Math.round(largo * DENSIDAD); i++) {
      const cerca = Math.random() < FRANJA_CERCANA;
      decor(ponderado(pais.decor), { x: lado() * (cerca ? rnd(6, 26) : rnd(26, 62)), z: rnd(0, largo) });
    }
    for (const [clase, n] of pais.lugares) for (let i = 0; i < Math.round(n * cfg.largo / 500); i++) {
      const extra = { z: rnd(20, largo), x: lado() * rnd(clase === "ave" ? 0 : 9, clase === "laguna" ? 34 : 40) };
      if (clase === "laguna") {
        extra.r = rnd(5, 10);
        extra.x = lado() * rnd(extra.r + 6, 40);
      }
      if (clase === "ave") extra.y = rnd(7, 22);
      if (GRUPOS[clase]) for (let k = entre(GRUPOS[clase]); k > 0; k--) decor(clase, { z: extra.z + rnd(-3, 3), x: extra.x + rnd(-2.5, 2.5) });
      else if (CADENAS[clase]) for (let k = entre(CADENAS[clase]) - 1; k >= 0; k--) decor(clase, { z: extra.z + k * 6.4, x: extra.x });
      else decor(clase, extra);
      if (clase === "casa") {
        for (let k = entre([1, 2]); k > 0; k--) decor("eucalipto", { z: extra.z + rnd(-3, 3), x: extra.x + Math.sign(extra.x) * rnd(2.8, 4.5) });
        if (Math.random() < 0.6) decor("persona", { z: extra.z - rnd(2, 3.5), x: extra.x + rnd(-2, 2) });
      }
    }
    for (let i = 0; i < Math.round(pais.nubes * cfg.largo / 400); i++) {
      const r = rnd(7, 15);
      ents.push({
        tipo: "nube",
        x: rnd(-75, 75),
        y: rnd(26, 46),
        z: rnd(40, largo),
        r,
        v: Math.random(),
        puffs: Array.from({ length: 6 }, (_, k) => ({ dx: (k - 2.5) * r * 0.32 + rnd(-1, 1), dy: rnd(-0.18, 0.2) * r, r: r * rnd(0.3, 0.5) }))
      });
    }
    ents.push({ tipo: "nido", x: 0, z: cfg.largo });
    ents.sort((a, b) => a.z - b.z);
    const acompanante = compa ? { tipo: "compa", x: 3, y: 14, z: 18, vx: 0 } : null;
    return {
      nivel,
      cfg,
      p,
      ents,
      tormentas,
      cazadores,
      balas: [],
      flash: 0,
      compa: acompanante,
      termicas,
      cam: { x: 0, y: 4, z: 0 },
      tiempo: 0,
      puntos,
      estrellas,
      comidas,
      limpio,
      descubiertos: descubiertos2,
      entrada,
      nombre,
      terminado: false,
      fin: null
    };
  }

  // src/javascript/juego/eventos.js
  function descubrir(m, id, ev2) {
    if (m.descubiertos.has(id)) return;
    m.descubiertos.add(id);
    m.puntos += 10;
    ev2.dato(id);
  }
  function dano(m, texto, ev2) {
    const p = m.p;
    if (p.invul > 0 || m.fin) return;
    p.vidas--;
    p.invul = 1.8;
    p.vy = 3;
    ev2.aviso("\xA1Ay!", texto);
    if (p.vidas <= 0) m.fin = "muerte";
  }

  // src/javascript/audio.js
  var AudioJuego = class {
    constructor() {
      this.ctx = null;
      this.iniciado = false;
      this.buses = null;
      this.viento = null;
      this.ambienteEstado = "silencio";
      this.ajustes = { master: 0.8, ambiente: 0.7, sfx: 0.8, silenciado: false };
      this.ultimoCanto = 0;
    }
    /* Inicialización bajo demanda tras la primera interacción del usuario */
    iniciar() {
      if (this.iniciado) return;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      try {
        this.ctx = new AudioContextClass();
        const master = this.ctx.createGain();
        const ambiente = this.ctx.createGain();
        const sfx = this.ctx.createGain();
        ambiente.connect(master);
        sfx.connect(master);
        master.connect(this.ctx.destination);
        this.buses = { master, ambiente, ambient: ambiente, sfx };
        this.iniciado = true;
        this.cargarAjustes();
        this.aplicarVolumenes();
        this._crearViento();
      } catch (e) {
      }
    }
    reanudar() {
      try {
        if (!this.iniciado) this.iniciar();
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume();
        }
      } catch {
      }
    }
    cargarAjustes() {
      try {
        const raw = localStorage.getItem("ajustes-condor");
        if (raw) {
          const datos = JSON.parse(raw);
          if (typeof datos.volumenMaster === "number") this.ajustes.master = Math.max(0, Math.min(1, datos.volumenMaster));
          if (typeof datos.volumenAmbiente === "number") this.ajustes.ambiente = Math.max(0, Math.min(1, datos.volumenAmbiente));
          if (typeof datos.volumenSfx === "number") this.ajustes.sfx = Math.max(0, Math.min(1, datos.volumenSfx));
          if (typeof datos.silenciado === "boolean") this.ajustes.silenciado = datos.silenciado;
        }
      } catch {
      }
    }
    guardarAjustes() {
      try {
        const actual = JSON.parse(localStorage.getItem("ajustes-condor") || "{}");
        actual.volumenMaster = this.ajustes.master;
        actual.volumenAmbiente = this.ajustes.ambiente;
        actual.volumenSfx = this.ajustes.sfx;
        actual.silenciado = this.ajustes.silenciado;
        localStorage.setItem("ajustes-condor", JSON.stringify(actual));
      } catch {
      }
    }
    fijarVolumen({ master, ambiente, sfx, silenciado }) {
      try {
        if (typeof master === "number") this.ajustes.master = Math.max(0, Math.min(1, master));
        if (typeof ambiente === "number") this.ajustes.ambiente = Math.max(0, Math.min(1, ambiente));
        if (typeof sfx === "number") this.ajustes.sfx = Math.max(0, Math.min(1, sfx));
        if (typeof silenciado === "boolean") this.ajustes.silenciado = silenciado;
        this.aplicarVolumenes();
        this.guardarAjustes();
      } catch {
      }
    }
    aplicarVolumenes() {
      try {
        if (!this.buses || !this.ctx) return;
        const t = this.ctx.currentTime, mute = this.ajustes.silenciado;
        this.buses.master.gain.setTargetAtTime(mute ? 0 : this.ajustes.master, t, 0.05);
        this.buses.ambiente.gain.setTargetAtTime(this.ajustes.ambiente, t, 0.05);
        this.buses.sfx.gain.setTargetAtTime(this.ajustes.sfx, t, 0.05);
      } catch {
      }
    }
    /* ---------- Síntesis del Viento Andino ---------- */
    _crearViento() {
      try {
        if (!this.ctx || !this.buses) return;
        const dur = 4, tasa = this.ctx.sampleRate, n = dur * tasa;
        const buf = this.ctx.createBuffer(1, n, tasa), data = buf.getChannelData(0);
        let ult = 0;
        for (let i = 0; i < n; i++) {
          const b = Math.random() * 2 - 1;
          data[i] = ult * 0.75 + b * 0.25;
          ult = data[i];
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filtro = this.ctx.createBiquadFilter();
        filtro.type = "bandpass";
        filtro.frequency.value = 380;
        filtro.Q.value = 1.4;
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.22;
        lfoGain.gain.value = 90;
        lfo.connect(filtro.frequency);
        const ganancia = this.ctx.createGain();
        ganancia.gain.value = 1e-3;
        src.connect(filtro);
        filtro.connect(ganancia);
        ganancia.connect(this.buses.ambiente);
        src.start();
        lfo.start();
        this.viento = { src, filtro, ganancia, lfo };
      } catch {
      }
    }
    /* Actualiza el tono e intensidad del viento durante el vuelo */
    actualizarVuelo({ pica = false, vy = 0, enTermica = false, dt = 0.016 }) {
      try {
        if (!this.viento || !this.ctx || this.ambienteEstado !== "juego") return;
        const t = this.ctx.currentTime;
        let freq = 380, vol = 0.28;
        if (pica) {
          freq = 850 + Math.min(500, Math.abs(vy) * 60);
          vol = 0.52;
        } else if (enTermica) {
          freq = 460;
          vol = 0.35;
        } else if (vy > 1) {
          freq = 480;
          vol = 0.32;
        }
        this.viento.filtro.frequency.setTargetAtTime(freq, t, 0.12);
        this.viento.ganancia.gain.setTargetAtTime(vol, t, 0.15);
      } catch {
      }
    }
    /* Cambia el estado ambiental según la pantalla */
    cambiarAmbiente(estado2) {
      try {
        this.ambienteEstado = estado2;
        if (!this.viento || !this.ctx) return;
        const t = this.ctx.currentTime;
        if (estado2 === "juego") {
          this.viento.filtro.frequency.setTargetAtTime(380, t, 0.2);
          this.viento.ganancia.gain.setTargetAtTime(0.28, t, 0.2);
        } else if (estado2 === "menu" || estado2 === "mapa") {
          this.viento.filtro.frequency.setTargetAtTime(280, t, 0.4);
          this.viento.ganancia.gain.setTargetAtTime(0.12, t, 0.4);
        } else if (estado2 === "pausa") {
          this.viento.filtro.frequency.setTargetAtTime(180, t, 0.1);
          this.viento.ganancia.gain.setTargetAtTime(0.08, t, 0.1);
        } else {
          this.viento.ganancia.gain.setTargetAtTime(0.02, t, 0.3);
        }
      } catch {
      }
    }
    /* ---------- Sonidos de Fauna y Aves ---------- */
    /* Aleteo de alas del cóndor */
    aleteo() {
      try {
        if (!this.ctx || !this.buses) return;
        this.reanudar();
        const t = this.ctx.currentTime;
        const dur = 0.22;
        const tasa = this.ctx.sampleRate, n = Math.floor(dur * tasa);
        const buf = this.ctx.createBuffer(1, n, tasa), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const f = this.ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.setValueAtTime(650, t);
        f.frequency.exponentialRampToValueAtTime(120, t + dur);
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.65, t);
        g2.gain.exponentialRampToValueAtTime(0.01, t + dur);
        src.connect(f);
        f.connect(g2);
        g2.connect(this.buses.sfx);
        src.start(t);
      } catch {
      }
    }
    /* Graznido / llamado del cóndor andino */
    graznido() {
      try {
        if (!this.ctx || !this.buses) return;
        this.reanudar();
        const t = this.ctx.currentTime, dur = 0.45;
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(420, t);
        osc.frequency.linearRampToValueAtTime(320, t + dur * 0.7);
        osc.frequency.linearRampToValueAtTime(260, t + dur);
        const vib = this.ctx.createOscillator();
        const vibG = this.ctx.createGain();
        vib.frequency.value = 28;
        vibG.gain.value = 45;
        vib.connect(osc.frequency);
        const f = this.ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.setValueAtTime(680, t);
        f.Q.value = 2.8;
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.01, t);
        g2.gain.linearRampToValueAtTime(0.4, t + 0.08);
        g2.gain.exponentialRampToValueAtTime(0.01, t + dur);
        osc.connect(f);
        f.connect(g2);
        g2.connect(this.buses.sfx);
        osc.start(t);
        vib.start(t);
        osc.stop(t + dur);
        vib.stop(t + dur);
      } catch {
      }
    }
    /* Trino y canto de aves silvestres del páramo */
    cantoAve() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime;
        if (t - this.ultimoCanto < 0.6) return;
        this.ultimoCanto = t;
        const dur = 0.28;
        const baseFreq = 2200 + Math.random() * 800;
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, t + 0.08);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, t + 0.18);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, t + dur);
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.01, t);
        g2.gain.linearRampToValueAtTime(0.22, t + 0.04);
        g2.gain.exponentialRampToValueAtTime(0.01, t + dur);
        osc.connect(g2);
        g2.connect(this.buses.ambiente);
        osc.start(t);
        osc.stop(t + dur);
      } catch {
      }
    }
    /* ---------- Efectos de Vuelo, Combate y Eventos ---------- */
    /* Corriente térmica ascendente */
    termica() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq * 0.8, t + idx * 0.06);
          osc.frequency.exponentialRampToValueAtTime(freq, t + idx * 0.06 + 0.3);
          const g2 = this.ctx.createGain();
          g2.gain.setValueAtTime(0.01, t + idx * 0.06);
          g2.gain.linearRampToValueAtTime(0.12, t + idx * 0.06 + 0.1);
          g2.gain.exponentialRampToValueAtTime(1e-3, t + idx * 0.06 + 0.45);
          osc.connect(g2);
          g2.connect(this.buses.sfx);
          osc.start(t + idx * 0.06);
          osc.stop(t + idx * 0.06 + 0.5);
        });
      } catch {
      }
    }
    /* Consumo de carroña sana */
    comida() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime;
        [440, 660, 880].forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, t + idx * 0.05);
          const g2 = this.ctx.createGain();
          g2.gain.setValueAtTime(0.2, t + idx * 0.05);
          g2.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.05 + 0.16);
          osc.connect(g2);
          g2.connect(this.buses.sfx);
          osc.start(t + idx * 0.05);
          osc.stop(t + idx * 0.05 + 0.18);
        });
      } catch {
      }
    }
    /* Daño / colisión / carroña envenenada */
    dano() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime, dur = 0.35;
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(45, t + dur);
        const f = this.ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.setValueAtTime(350, t);
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.55, t);
        g2.gain.exponentialRampToValueAtTime(0.01, t + dur);
        osc.connect(f);
        f.connect(g2);
        g2.connect(this.buses.sfx);
        osc.start(t);
        osc.stop(t + dur);
      } catch {
      }
    }
    /* Trueno de tormenta eléctrica */
    trueno() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime, dur = 1.6;
        const tasa = this.ctx.sampleRate, n = Math.floor(dur * tasa);
        const buf = this.ctx.createBuffer(1, n, tasa), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.8);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const f = this.ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.setValueAtTime(500, t);
        f.frequency.exponentialRampToValueAtTime(80, t + dur);
        const sub = this.ctx.createOscillator();
        sub.type = "sine";
        sub.frequency.setValueAtTime(90, t);
        sub.frequency.exponentialRampToValueAtTime(32, t + 0.9);
        const gSub = this.ctx.createGain();
        gSub.gain.setValueAtTime(0.6, t);
        gSub.gain.exponentialRampToValueAtTime(0.01, t + 0.9);
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.85, t);
        g2.gain.exponentialRampToValueAtTime(0.01, t + dur);
        src.connect(f);
        f.connect(g2);
        g2.connect(this.buses.sfx);
        sub.connect(gSub);
        gSub.connect(this.buses.sfx);
        src.start(t);
        sub.start(t);
        sub.stop(t + 0.9);
      } catch {
      }
    }
    /* Disparo de cazador */
    disparo() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime, dur = 0.38;
        const tasa = this.ctx.sampleRate, n = Math.floor(dur * tasa);
        const buf = this.ctx.createBuffer(1, n, tasa), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.5);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const f = this.ctx.createBiquadFilter();
        f.type = "highpass";
        f.frequency.setValueAtTime(1100, t);
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.9, t);
        g2.gain.exponentialRampToValueAtTime(0.01, t + dur);
        const pop = this.ctx.createOscillator();
        pop.type = "triangle";
        pop.frequency.setValueAtTime(260, t);
        pop.frequency.exponentialRampToValueAtTime(40, t + 0.08);
        const gPop = this.ctx.createGain();
        gPop.gain.setValueAtTime(0.7, t);
        gPop.gain.exponentialRampToValueAtTime(0.01, t + 0.09);
        src.connect(f);
        f.connect(g2);
        g2.connect(this.buses.sfx);
        pop.connect(gPop);
        gPop.connect(this.buses.sfx);
        src.start(t);
        pop.start(t);
        pop.stop(t + 0.09);
      } catch {
      }
    }
    /* Llegada triunfal al nido */
    nido() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime;
        const notas = [392, 523.25, 659.25, 783.99, 1046.5];
        notas.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, t + idx * 0.1);
          const g2 = this.ctx.createGain();
          g2.gain.setValueAtTime(0.28, t + idx * 0.1);
          g2.gain.exponentialRampToValueAtTime(1e-3, t + idx * 0.1 + 0.5);
          osc.connect(g2);
          g2.connect(this.buses.sfx);
          osc.start(t + idx * 0.1);
          osc.stop(t + idx * 0.1 + 0.55);
        });
      } catch {
      }
    }
    /* Acierto en pregunta */
    acierto() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime;
        [587.33, 880].forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, t + idx * 0.08);
          const g2 = this.ctx.createGain();
          g2.gain.setValueAtTime(0.25, t + idx * 0.08);
          g2.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.08 + 0.25);
          osc.connect(g2);
          g2.connect(this.buses.sfx);
          osc.start(t + idx * 0.08);
          osc.stop(t + idx * 0.08 + 0.28);
        });
      } catch {
      }
    }
    /* Fallo en pregunta */
    fallo() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime;
        [260, 220].forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(f, t + idx * 0.1);
          const g2 = this.ctx.createGain();
          g2.gain.setValueAtTime(0.2, t + idx * 0.1);
          g2.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.1 + 0.2);
          osc.connect(g2);
          g2.connect(this.buses.sfx);
          osc.start(t + idx * 0.1);
          osc.stop(t + idx * 0.1 + 0.22);
        });
      } catch {
      }
    }
    /* Clic sutil de UI */
    clic() {
      try {
        if (!this.ctx || !this.buses) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(900, t);
        osc.frequency.exponentialRampToValueAtTime(400, t + 0.03);
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.12, t);
        g2.gain.exponentialRampToValueAtTime(1e-3, t + 0.03);
        osc.connect(g2);
        g2.connect(this.buses.sfx);
        osc.start(t);
        osc.stop(t + 0.035);
      } catch {
      }
    }
  };
  var audio = new AudioJuego();

  // src/javascript/juego/clima.js
  var ALCANCE = 48;
  var BLOQUEO = 14;
  var T_FIJO = 0.6;
  var T_RAYO = 0.45;
  var ANCHO_RAYO = 2.2;
  function actualizarTormentas(m, dt, ev2) {
    const p = m.p;
    m.flash = Math.max(0, (m.flash || 0) - dt);
    for (const o of m.tormentas) {
      const dz = o.z - p.z;
      if (o.estado === "listo" || dz > ALCANCE || dz < -8) continue;
      o.t += dt;
      if (o.estado === "espera") {
        o.estado = "carga";
        o.t = 0;
        o.mx = p.x;
        descubrir(m, "tormenta", ev2);
      } else if (o.estado === "carga") {
        o.mx += (p.x - o.mx) * Math.min(1, 2.4 * dt);
        if (dz <= BLOQUEO) {
          o.estado = "fijo";
          o.t = 0;
          o.rx = o.mx;
        }
      } else if (o.estado === "fijo") {
        if (o.t >= T_FIJO) {
          o.estado = "rayo";
          o.t = 0;
          o.semilla = Math.random() * 100;
          m.flash = 0.3;
          audio.trueno();
        }
      } else if (o.estado === "rayo") {
        if (Math.abs(p.x - o.rx) < ANCHO_RAYO && Math.abs(dz) < 6 && p.y < o.y + 1.5) dano(m, "\xA1Te alcanz\xF3 un rayo de la tormenta!", ev2);
        if (o.t >= T_RAYO) o.estado = "listo";
      }
    }
  }

  // src/javascript/juego/enemigos.js
  var ALCANCE_Y = 20;
  var VISION = 46;
  var T_SIGUE = 0.5;
  var T_APUNTA = 1;
  var T_RECARGA = 2.6;
  var VEL_BALA = 26;
  var RADIO = { x: 1.3, y: 1.1, z: 1.5 };
  function disparar(m, o) {
    audio.disparo();
    const p = m.p, vz = m.cfg.vel, boca = { x: o.x, y: 1.5, z: o.z };
    let t = 0.5, ty = o.my;
    for (let k = 0; k < 4; k++) {
      ty = Math.max(0.5, Math.min(30, o.my + o.mvy * (t + 0.5)));
      const d2 = Math.hypot(o.mx - boca.x, ty - boca.y, p.z + vz * t - boca.z);
      t = d2 / VEL_BALA;
    }
    const dx = o.mx - boca.x, dy = ty - boca.y, dz = p.z + vz * t - boca.z, d = Math.hypot(dx, dy, dz);
    m.balas.push({ tipo: "bala", x: boca.x, y: boca.y, z: boca.z, vx: dx / d * VEL_BALA, vy: dy / d * VEL_BALA, vz: dz / d * VEL_BALA, vida: 2.2 });
  }
  function actualizarEnemigos(m, dt, ev2) {
    const p = m.p, antes = m.antes || (m.antes = { x: p.x, y: p.y, z: p.z });
    for (const o of m.cazadores) {
      const dz = o.z - p.z;
      if (dz < -6 || dz > VISION + 10) {
        o.estado = "espera";
        continue;
      }
      o.t += dt;
      if (o.estado === "espera") {
        if (dz < VISION && dz > 6 && p.y < ALCANCE_Y) {
          o.estado = "apunta";
          o.t = 0;
          o.mx = p.x;
          o.my = p.y;
          o.mvy = p.vy;
          descubrir(m, "caceria", ev2);
        }
      } else if (o.estado === "apunta") {
        if (p.y >= ALCANCE_Y + 0.5 || dz < 4) {
          o.estado = "espera";
          continue;
        }
        if (o.t < T_SIGUE) {
          o.mx = p.x;
          o.my = p.y;
          o.mvy = p.vy;
        }
        if (o.t >= T_APUNTA) {
          disparar(m, o);
          o.estado = "recarga";
          o.t = 0;
        }
      } else if (o.t >= T_RECARGA) {
        o.estado = "espera";
        o.t = 0;
      }
    }
    for (let i = m.balas.length - 1; i >= 0; i--) {
      const b = m.balas[i], r0 = { x: b.x - antes.x, y: b.y - antes.y, z: b.z - antes.z };
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      b.vida -= dt;
      const r1 = { x: b.x - p.x, y: b.y - p.y, z: b.z - p.z }, d = { x: r1.x - r0.x, y: r1.y - r0.y, z: r1.z - r0.z };
      const dd = d.x * d.x + d.y * d.y + d.z * d.z || 1e-9, k = Math.max(0, Math.min(1, -(r0.x * d.x + r0.y * d.y + r0.z * d.z) / dd));
      const cx = r0.x + d.x * k, cy = r0.y + d.y * k, cz = r0.z + d.z * k;
      if (Math.abs(cx) < RADIO.x && Math.abs(cy) < RADIO.y && Math.abs(cz) < RADIO.z) {
        dano(m, "\xA1Un cazador te dispar\xF3! Los c\xF3ndores son una especie protegida.", ev2);
        m.balas.splice(i, 1);
      } else if (b.vida <= 0 || b.y < 0 || b.z < p.z - 15) m.balas.splice(i, 1);
    }
    antes.x = p.x;
    antes.y = p.y;
    antes.z = p.z;
  }

  // src/javascript/juego/reglas.js
  function aletear(m, ev2) {
    const p = m.p, despega = p.suelo, costo = despega ? 18 : 6;
    if (p.energia < costo) return;
    audio.aleteo();
    p.energia -= costo;
    p.vy = despega ? 7 : 6;
    p.suelo = false;
    if (despega) p.y = 0.2;
    p.cd = 0.38;
    p.aleteo = 0.3;
    if (despega) descubrir(m, "despegue", ev2);
  }
  var INTERACCION = {
    carrona(m, o, ev2) {
      const p = m.p;
      if (Math.abs(o.x - p.x) >= 2.2 || p.y >= 2) return;
      o.hecho = true;
      if (o.veneno) {
        audio.dano();
        p.energia = Math.max(0, p.energia - 30);
        descubrir(m, "veneno", ev2);
        dano(m, "\xA1Carro\xF1a envenenada! Sigue a los gallinazos.", ev2);
      } else {
        audio.comida();
        p.energia = Math.min(100, p.energia + 35);
        m.puntos += 100;
        m.limpio++;
        m.comidas++;
        descubrir(m, m.comidas > 1 ? "patas" : "alimentacion", ev2);
        descubrir(m, "alimentacion", ev2);
      }
    },
    cable(m, o, ev2) {
      o.hecho = true;
      if (Math.abs(m.p.y - o.y) < 1.3) {
        audio.dano();
        descubrir(m, "cables", ev2);
        dano(m, "\xA1Chocaste con un cable el\xE9ctrico!", ev2);
      } else m.puntos += 25;
    }
  };
  function actualizarCompa(m, dt) {
    const c = m.compa, p = m.p;
    if (!c) return;
    const t = m.termicas.find((q) => q.z + q.len > p.z + 4 && q.z < p.z + 70);
    const objX = t ? t.x : Math.sin(m.tiempo * 0.5) * 6, antes = c.x;
    c.z += (Math.min(p.z + 18, m.cfg.largo - 8) - c.z) * Math.min(1, 3 * dt);
    c.x += (objX - c.x) * Math.min(1, 1.2 * dt);
    c.vx = (c.x - antes) / Math.max(dt, 1e-3);
    c.y += ((t ? 15 : 12) + Math.sin(m.tiempo) * 1.5 - c.y) * Math.min(1, 1.5 * dt);
  }
  function actualizar(m, dt, ev2) {
    const { p, cfg, entrada } = m, z0 = p.z;
    m.tiempo += dt;
    const dir = (entrada.der ? 1 : 0) - (entrada.izq ? 1 : 0);
    const obj = entrada.tx !== null ? clamp((entrada.tx - p.x) * 3, -9, 9) : dir * 9;
    p.vx += (obj - p.vx) * Math.min(1, 6 * dt);
    p.x = clamp(p.x + p.vx * dt, -ANCHO, ANCHO);
    p.cd -= dt;
    p.aleteo = Math.max(0, p.aleteo - dt);
    p.invul = Math.max(0, p.invul - dt);
    if (entrada.aleteo && p.cd <= 0) aletear(m, ev2);
    const t = m.termicas.find((q) => Math.abs(q.x - p.x) < q.r && p.z > q.z - 2 && p.z < q.z + q.len);
    if (!p.enTermica && t) audio.termica();
    p.enTermica = !!t;
    if (t) {
      p.vy += (4.5 - p.vy) * Math.min(1, 3 * dt);
      descubrir(m, "vuelo", ev2);
    } else {
      p.vy -= 7 * dt;
      const piso = entrada.pica ? -9 : -2.2;
      if (p.vy < piso) p.vy += (piso - p.vy) * Math.min(1, 5 * dt);
    }
    p.y += p.vy * dt;
    if (p.y >= TECHO) {
      p.y = TECHO;
      p.vy = Math.min(p.vy, 0);
    }
    p.suelo = p.y <= 0;
    if (p.suelo) {
      p.y = 0;
      p.vy = Math.max(p.vy, 0);
    }
    let v = cfg.vel * (entrada.pica && !p.suelo ? 1.4 : 1);
    if (p.suelo) v *= 0.35;
    p.z += v * dt;
    if (!t && !p.suelo) p.energia -= 0.9 * dt;
    p.energia = clamp(p.energia, 0, 100);
    if (p.suelo && p.energia < 1) {
      p.energia = 40;
      dano(m, "Sin energ\xEDa en el suelo. \xA1Busca t\xE9rmicas y carro\xF1a!", ev2);
    }
    if (m.tiempo > 4) descubrir(m, "tamano", ev2);
    if (m.tiempo > 6) descubrir(m, "hembra", ev2);
    actualizarCompa(m, dt);
    actualizarTormentas(m, dt, ev2);
    actualizarEnemigos(m, dt, ev2);
    const desde = primerIndice(m.ents, z0 - 0.4);
    for (let i = desde; i < m.ents.length && !m.fin; i++) {
      const o = m.ents[i];
      if (o.z > p.z + 28) break;
      if (o.hecho) continue;
      if (o.tipo === "carrona" && !o.veneno && !o.vista && o.z > p.z) {
        o.vista = true;
        descubrir(m, "busqueda", ev2);
      }
      if (o.clase === "frailejon" && !o.vista && o.z > p.z && Math.abs(o.x - p.x) < 16) {
        o.vista = true;
        descubrir(m, "paramo", ev2);
      }
      if (o.z <= p.z + 0.4) INTERACCION[o.tipo]?.(m, o, ev2);
    }
    if (m.fin) return;
    if (p.z >= cfg.largo) {
      if (p.y >= NIDO_ALTO - 1 && p.y <= NIDO_ALTO + 9) {
        if (p.tAterrizaje === void 0) p.tAterrizaje = 0;
        p.tAterrizaje += dt;
        p.vx *= 0.85;
        p.vy *= 0.85;
        p.z = Math.min(cfg.largo + 0.6, p.z);
        if (p.tAterrizaje >= 0.8) m.fin = "nido";
      } else {
        p.z = cfg.largo - TRAMO_ATERRIZAJE;
        p.energia = Math.max(5, p.energia - 10);
        ev2.aviso("Ajusta tu altura", p.y < NIDO_ALTO ? "Sube: el nido est\xE1 en la repisa del risco." : "Baja un poco: la repisa del nido est\xE1 m\xE1s abajo.");
      }
    }
  }

  // src/javascript/juego/puntajes.js
  var leerLocal = () => {
    try {
      const l = JSON.parse(localStorage.getItem("puntajes"));
      return Array.isArray(l) ? l : [];
    } catch {
      return [];
    }
  };
  function guardarLocal(reg) {
    const lista = leerLocal();
    if (reg.id && lista.some((r) => r.id === reg.id)) return;
    lista.push(reg);
    localStorage.setItem("puntajes", JSON.stringify(lista));
  }
  async function cargarPuntajes() {
    let lista;
    try {
      const r = await fetch("/api/puntajes");
      if (!r.ok) throw new Error();
      lista = await r.json();
    } catch {
      lista = leerLocal();
    }
    return lista.sort((a, b) => b.puntos - a.puntos).slice(0, 10);
  }
  async function enviarPuntaje(reg) {
    try {
      const r = await fetch("/api/puntajes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reg) });
      if (!r.ok) throw new Error();
    } catch {
      guardarLocal(reg);
    }
  }

  // src/javascript/juego/progreso.js
  var CLAVE = "condor-progreso-v1";
  var N = NIVELES.length;
  function crearRun(modo2, nombres) {
    const jugadores = modo2 === "duo" ? 2 : 1;
    return {
      id: uuid(),
      modo: modo2,
      nombres: nombres.slice(0, jugadores),
      desbloqueado: 1,
      completados: Array(N).fill(false),
      jug: Array.from({ length: jugadores }, () => ({ puntos: Array(N).fill(0), estrellas: Array(N).fill(0) })),
      datos: []
    };
  }
  var valido = (r) => r && typeof r.id === "string" && (r.modo === "solo" || r.modo === "duo") && Number.isInteger(r.desbloqueado) && r.desbloqueado >= 1 && r.desbloqueado <= N && Array.isArray(r.jug) && r.jug.length === r.nombres?.length && r.jug.every((j) => j.puntos?.length === N && j.estrellas?.length === N);
  function cargarProgreso() {
    try {
      const r = JSON.parse(localStorage.getItem(CLAVE));
      return valido(r) ? r : null;
    } catch {
      return null;
    }
  }
  var guardarProgreso = (run2) => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(run2));
    } catch {
    }
  };
  var borrarProgreso = () => {
    try {
      localStorage.removeItem(CLAVE);
    } catch {
    }
  };
  var sumar = (lista, sin = -1) => lista.reduce((a, v, i) => a + (i === sin ? 0 : v), 0);

  // src/javascript/entrada/navegacion.js
  var PASO = { arriba: -1, izquierda: -1, abajo: 1, derecha: 1 };
  var pantallaActiva = () => document.querySelector("dialog[open]") || document.querySelector(".pantalla:not([hidden])");
  var enfocables = (raiz) => [...raiz.querySelectorAll("button, input")].filter((el) => !el.disabled && el.offsetParent !== null);
  function focoInicial(raiz) {
    if (!raiz) return;
    const el = raiz.querySelector("[data-foco]:not([disabled])") || enfocables(raiz)[0];
    el?.focus({ preventScroll: true });
  }
  function navegar(accion) {
    const raiz = pantallaActiva();
    if (!raiz) return;
    if (accion === "atras") {
      if (raiz.localName === "dialog") raiz.close();
      else raiz.querySelector("[data-atras]")?.click();
      return;
    }
    const items = enfocables(raiz);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement);
    if (accion === "aceptar") {
      (i >= 0 ? items[i] : items[0]).click();
      return;
    }
    const paso = PASO[accion];
    if (!paso) return;
    items[(i + paso + items.length) % items.length].focus();
  }

  // src/javascript/ui/pantallas.js
  var PANTALLAS = ["menu", "nombres", "despedida", "mapa", "novela", "nivelIntro", "pausa", "pregunta", "derrota", "fin"];
  function mostrar(id) {
    for (const s of PANTALLAS) $(s).hidden = s !== id;
    if (id) focoInicial($(id));
    else document.activeElement?.blur();
  }
  function submenu(id) {
    for (const s of ["menuPrincipal", "menuModo"]) $(s).hidden = s !== id;
    focoInicial($(id));
  }
  function pedirNombres(dos) {
    $("campoJugador2").hidden = !dos;
    mostrar("nombres");
  }
  var avisoT = 0;
  function aviso(titulo, texto, fuente = "") {
    $("avisoTitulo").textContent = titulo;
    $("avisoTexto").textContent = texto;
    $("avisoFuente").textContent = fuente ? "Fuente: " + fuente : "";
    $("aviso").hidden = false;
    clearTimeout(avisoT);
    avisoT = setTimeout(() => {
      $("aviso").hidden = true;
    }, 9e3);
  }
  function corazones(el, vidas) {
    const v = Math.max(0, vidas);
    if (el.dataset.vidas === String(v)) return;
    el.dataset.vidas = v;
    el.replaceChildren();
    for (let i = 0; i < VIDAS; i++) {
      const c = document.createElement("i");
      c.className = i < v ? "corazon" : "corazon vacio";
      el.append(c);
    }
    el.setAttribute("aria-label", v + " de " + VIDAS + " vidas");
  }
  function hud(m) {
    const { p, cfg } = m;
    $("barEnergia").style.width = p.energia + "%";
    $("barEnergia").classList.toggle("baja", p.energia < 25);
    corazones($("vidas"), p.vidas);
    $("puntos").textContent = Math.round(m.puntos);
    $("nivel").textContent = m.nivel + 1 + "/" + NIVELES.length;
    $("altitud").textContent = Math.round((cfg.alt ?? 3800) + p.y * 40) + " m";
    $("datos").textContent = m.descubiertos.size + "/" + Object.keys(DATOS).length;
    $("barProgreso").style.width = clamp(p.z / cfg.largo * 100, 0, 100) + "%";
  }
  function nivelIntro(n) {
    $("nivelNumero").textContent = "Nivel " + (n + 1) + " de " + NIVELES.length;
    $("tNivel").textContent = NIVELES[n].nombre;
    $("nivelConsejo").textContent = NIVELES[n].consejo;
    mostrar("nivelIntro");
  }
  function pregunta(q, alResponder) {
    const c = $("opciones");
    $("pregTexto").textContent = q.q;
    c.replaceChildren();
    $("explicacion").hidden = true;
    $("btnSigue").hidden = true;
    q.ops.forEach((t, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t;
      b.addEventListener("click", () => alResponder(i));
      c.append(b);
    });
    mostrar("pregunta");
  }
  function respuesta(q, elegida, ok, estrellas) {
    [...$("opciones").children].forEach((b, j) => {
      b.disabled = true;
      b.className = j === q.ok ? "ok" : j === elegida ? "mal" : "";
    });
    $("explicacion").textContent = (ok ? "\xA1Correcto! " : "No exactamente. ") + q.expl + " \xB7 " + "\u2605".repeat(estrellas) + "\u2606".repeat(3 - estrellas);
    $("explicacion").hidden = false;
    $("btnSigue").hidden = false;
  }
  function derrota(texto) {
    $("derrotaTexto").textContent = texto;
    mostrar("derrota");
  }
  function pausa(texto) {
    $("turnoPausa").textContent = texto;
    mostrar("pausa");
  }
  function leerNombres() {
    return [$("nombreJ1").value.trim() || "Jugador 1", $("nombreJ2").value.trim() || "Jugador 2"];
  }
  function configurarModo(modo2, nombres) {
    $("duoHud").hidden = modo2 !== "duo";
    $("btnPica").hidden = modo2 === "duo";
    $("juego").classList.toggle("modo-duo", modo2 === "duo");
    $("duoNombre1").textContent = nombres[0];
    $("duoNombre2").textContent = nombres[1];
  }
  function marcadorDuo(mundos2) {
    $("duoPuntos1").textContent = Math.round(mundos2[0]?.puntos || 0) + " pts";
    $("duoPuntos2").textContent = Math.round(mundos2[1]?.puntos || 0) + " pts";
  }
  function pantallaFin({ titulo, subtitulo, puntos, estrellas, datos, mensaje, botonReiniciar }) {
    $("finTitulo").textContent = titulo;
    $("finSubtitulo").textContent = subtitulo;
    $("finPuntos").textContent = puntos;
    $("finEstrellas").textContent = estrellas;
    $("finDatos").textContent = datos;
    $("finMensaje").textContent = mensaje;
    $("btnReiniciar").textContent = botonReiniciar;
    mostrar("fin");
  }
  function restablecerMenu(hayProgreso = false) {
    $("juego").classList.remove("modo-duo");
    $("duoHud").hidden = true;
    $("btnPica").hidden = false;
    $("btnContinuar").disabled = !hayProgreso;
    if (hayProgreso) $("btnContinuar").dataset.foco = "";
    else delete $("btnContinuar").dataset.foco;
    mostrar("menu");
    submenu("menuPrincipal");
  }

  // src/javascript/datos/geografia.js
  var CONTORNO = [[-75.28, -0.11], [-75.48, -0.16], [-75.63, -0.12], [-75.63, -0.16], [-75.49, -0.25], [-75.42, -0.41], [-75.26, -0.59], [-75.28, -0.71], [-75.25, -0.95], [-75.35, -0.97], [-75.41, -0.92], [-75.57, -1.53], [-76.09, -2.13], [-76.68, -2.56], [-77.86, -2.98], [-78.18, -3.35], [-78.16, -3.47], [-78.23, -3.49], [-78.28, -3.4], [-78.35, -3.4], [-78.42, -3.78], [-78.55, -3.99], [-78.68, -4.33], [-78.65, -4.46], [-78.69, -4.56], [-78.91, -4.71], [-78.92, -4.86], [-78.98, -4.87], [-79.03, -4.97], [-79.27, -4.96], [-79.46, -4.77], [-79.52, -4.54], [-79.64, -4.45], [-79.8, -4.48], [-80.14, -4.3], [-80.38, -4.46], [-80.49, -4.39], [-80.35, -4.21], [-80.45, -4.21], [-80.49, -4.17], [-80.49, -4.01], [-80.44, -3.98], [-80.3, -4.01], [-80.18, -3.88], [-80.27, -3.42], [-80.32, -3.39], [-80.16, -3.32], [-79.96, -3.16], [-79.73, -2.58], [-79.82, -2.36], [-79.84, -2.07], [-79.89, -2.15], [-79.88, -2.42], [-79.93, -2.55], [-79.99, -2.58], [-80.03, -2.56], [-80.01, -2.35], [-80.28, -2.71], [-80.45, -2.63], [-80.68, -2.4], [-80.84, -2.35], [-80.96, -2.19], [-80.77, -2.08], [-80.76, -1.93], [-80.84, -1.63], [-80.8, -1.38], [-80.9, -1.08], [-80.84, -0.97], [-80.55, -0.85], [-80.46, -0.59], [-80.28, -0.62], [-80.38, -0.58], [-80.48, -0.37], [-80.13, -0.01], [-80.05, 0.16], [-80.03, 0.41], [-80.09, 0.78], [-79.74, 0.98], [-79.61, 0.97], [-79.47, 1.06], [-78.9, 1.21], [-78.83, 1.3], [-78.86, 1.46], [-78.68, 1.28], [-78.18, 0.97], [-77.83, 0.83], [-77.7, 0.84], [-77.65, 0.72], [-77.47, 0.64], [-77.4, 0.39], [-77.11, 0.36], [-76.83, 0.25], [-76.73, 0.27], [-76.49, 0.24], [-76.43, 0.26], [-76.41, 0.38], [-76.31, 0.45], [-76.07, 0.35], [-75.78, 0.09], [-75.62, 0.06], [-75.46, -0.04]];
  var ISLAS_COSTA = [[[-80.13, -2.97], [-80.15, -3.01], [-80.27, -3], [-80.25, -2.81], [-80.15, -2.7], [-80, -2.67], [-79.91, -2.73], [-80.01, -2.82], [-80.09, -2.85]], [[-78.91, 1.25], [-78.97, 1.25], [-78.99, 1.29], [-78.9, 1.36]]];
  var ISLAS = [[[-91.27, 0.03], [-91.21, -0.04], [-91.18, -0.22], [-90.98, -0.42], [-90.96, -0.6], [-90.8, -0.75], [-90.91, -0.94], [-91.13, -1.02], [-91.37, -1.02], [-91.48, -0.92], [-91.5, -0.86], [-91.46, -0.8], [-91.33, -0.71], [-91.14, -0.62], [-91.12, -0.56], [-91.2, -0.5], [-91.25, -0.37], [-91.37, -0.29], [-91.43, -0.02], [-91.47, -0.01], [-91.55, -0.05], [-91.6, 0], [-91.49, 0.11], [-91.36, 0.13], [-91.31, 0.09]], [[-89.42, -0.91], [-89.54, -0.95], [-89.61, -0.89], [-89.42, -0.72], [-89.32, -0.68], [-89.26, -0.73], [-89.36, -0.83]], [[-90.33, -0.77], [-90.39, -0.77], [-90.54, -0.68], [-90.53, -0.58], [-90.47, -0.52], [-90.27, -0.48], [-90.19, -0.54], [-90.19, -0.66], [-90.26, -0.74], [-90.32, -0.76]], [[-91.43, -0.46], [-91.53, -0.48], [-91.61, -0.44], [-91.65, -0.39], [-91.65, -0.28], [-91.46, -0.26], [-91.4, -0.32], [-91.4, -0.42]], [[-90.57, -0.33], [-90.62, -0.36], [-90.81, -0.33], [-90.87, -0.27], [-90.78, -0.16], [-90.67, -0.19], [-90.55, -0.28]], [[-90.42, -1.34], [-90.52, -1.3], [-90.48, -1.22], [-90.38, -1.29]]];
  var VECINOS = { "colombia": [[[-73.6, 2.7], [-73.6, -1.34], [-73.66, -1.25], [-74.25, -0.97], [-74.42, -0.58], [-74.8, -0.2], [-74.95, -0.19], [-75.14, -0.05], [-75.28, -0.11], [-75.78, 0.09], [-76.07, 0.35], [-76.27, 0.44], [-76.39, 0.4], [-76.43, 0.26], [-76.49, 0.24], [-76.83, 0.25], [-77.4, 0.39], [-77.47, 0.64], [-77.65, 0.72], [-77.7, 0.84], [-78.04, 0.9], [-78.68, 1.28], [-79.03, 1.62], [-78.96, 1.75], [-78.79, 1.85], [-78.58, 1.77], [-78.55, 1.92], [-78.63, 2.06], [-78.59, 2.36], [-78.42, 2.48], [-78.07, 2.51], [-77.9, 2.7]], [[-78.11, 2.54], [-78.11, 2.54]]], "peru": [[[-73.6, -6.3], [-80.78, -6.3], [-81.14, -6.06], [-81.16, -5.88], [-81.09, -5.81], [-80.93, -5.84], [-80.88, -5.64], [-81.17, -5.17], [-81.11, -5.03], [-81.34, -4.67], [-81.23, -4.23], [-80.8, -3.73], [-80.32, -3.39], [-80.18, -3.88], [-80.3, -4.01], [-80.49, -4.01], [-80.49, -4.17], [-80.35, -4.21], [-80.48, -4.43], [-80.38, -4.46], [-80.14, -4.3], [-79.8, -4.48], [-79.64, -4.45], [-79.52, -4.54], [-79.5, -4.67], [-79.33, -4.93], [-79.03, -4.97], [-78.92, -4.86], [-78.91, -4.71], [-78.69, -4.56], [-78.68, -4.33], [-78.42, -3.78], [-78.35, -3.4], [-78.23, -3.49], [-78.16, -3.47], [-78.18, -3.35], [-77.86, -2.98], [-76.68, -2.56], [-76.09, -2.13], [-75.57, -1.53], [-75.41, -0.92], [-75.25, -0.95], [-75.26, -0.59], [-75.63, -0.12], [-75.34, -0.14], [-75.18, -0.04], [-74.95, -0.19], [-74.8, -0.2], [-74.42, -0.58], [-74.25, -0.97], [-73.66, -1.25], [-73.6, -1.34]]] };

  // src/javascript/datos/provincias.js
  var LIMITES_PROVINCIALES = [[[-80.82, -1.68], [-80.58, -1.66], [-80.54, -1.73], [-80.56, -1.82], [-80.52, -1.84]], [[-80.54, -2.53], [-80.41, -2.42], [-80.28, -2.37], [-80.23, -2.3], [-80.22, -2.2], [-80.21, -2.11], [-80.25, -2.05], [-80.35, -1.98], [-80.48, -1.93], [-80.52, -1.84]], [[-80.52, -1.84], [-80.44, -1.84], [-80.4, -1.75], [-80.33, -1.69], [-80.22, -1.68], [-80.23, -1.62], [-80.28, -1.57], [-80.19, -1.54], [-80.19, -1.43], [-80.13, -1.4], [-80.12, -1.33], [-80.04, -1.27], [-79.99, -1.13], [-79.9, -1.13], [-79.84, -1.07], [-79.72, -0.88], [-79.62, -0.85]], [[-80.17, -3.88], [-80.01, -3.86], [-79.93, -3.83], [-79.74, -3.83], [-79.61, -3.75], [-79.56, -3.79], [-79.42, -3.79], [-79.37, -3.65], [-79.43, -3.59], [-79.49, -3.63], [-79.47, -3.51], [-79.42, -3.45], [-79.46, -3.42], [-79.46, -3.33]], [[-80, 0.35], [-79.96, 0.27], [-79.93, 0.26], [-79.89, 0.32], [-79.81, 0.32], [-79.74, 0.37], [-79.71, 0.36], [-79.71, 0.3], [-79.65, 0.26], [-79.7, 0.19], [-79.57, 0.12], [-79.62, 0.05], [-79.6, -0.01]], [[-79.9, -3.05], [-79.76, -3.06]], [[-79.76, -3.06], [-79.69, -2.96], [-79.69, -2.83], [-79.42, -2.56], [-79.44, -2.5]], [[-79.76, -3.06], [-79.6, -3.17], [-79.63, -3.28], [-79.67, -3.32], [-79.46, -3.33]], [[-79.62, -0.85], [-79.59, -0.74], [-79.54, -0.7], [-79.48, -0.54]], [[-79.62, -0.85], [-79.52, -0.85], [-79.53, -0.96], [-79.58, -1.05], [-79.74, -1.19], [-79.85, -1.4], [-79.87, -1.52], [-79.86, -1.63], [-79.76, -1.7], [-79.65, -1.91], [-79.48, -1.9], [-79.37, -1.97], [-79.24, -2.15]], [[-79.6, -0.01], [-79.6, -0.07], [-79.5, -0.16], [-79.41, -0.19], [-79.41, -0.38], [-79.48, -0.54]], [[-79.6, -0.01], [-79.43, -0.05], [-79.42, -0.03], [-79.45, -0], [-79.36, 0.05]], [[-79.48, -0.54], [-79.34, -0.55], [-79.36, -0.66], [-79.32, -0.7], [-79.13, -0.56], [-79.09, -0.55]], [[-79.46, -4.77], [-79.33, -4.61], [-79.32, -4.51], [-79.29, -4.48], [-79.21, -4.5], [-79.11, -4.41], [-79.1, -4.21], [-79.15, -4.14], [-79.12, -3.88], [-79.19, -3.73], [-79.1, -3.64]], [[-79.46, -3.33], [-79.32, -3.35], [-79.29, -3.44], [-79.26, -3.46], [-79.18, -3.44], [-79.1, -3.64]], [[-79.44, -2.5], [-79.49, -2.52], [-79.51, -2.5], [-79.43, -2.42], [-79.41, -2.34], [-79.35, -2.3], [-79.19, -2.27], [-79.13, -2.2]], [[-79.44, -2.5], [-79.39, -2.51], [-79.35, -2.57], [-79.29, -2.59], [-79.16, -2.73], [-79.07, -2.65], [-78.95, -2.76], [-78.93, -2.82], [-78.88, -2.83], [-78.82, -2.82], [-78.78, -2.69], [-78.73, -2.69], [-78.64, -2.64], [-78.6, -2.59], [-78.55, -2.56]], [[-79.36, 0.05], [-79.3, 0.17], [-79.35, 0.23], [-79.28, 0.28], [-79.22, 0.32], [-79.15, 0.32], [-79.04, 0.29], [-79.01, 0.27]], [[-79.36, 0.05], [-79.31, 0.01], [-79.11, 0], [-79.1, -0.08], [-78.92, -0.08], [-78.8, -0.16], [-78.75, -0.22], [-78.76, -0.28], [-78.89, -0.3], [-78.92, -0.35]], [[-79.28, -1.2], [-79.33, -1.23], [-79.39, -1.32], [-79.34, -1.29], [-79.29, -1.33], [-79.32, -1.36], [-79.32, -1.47], [-79.25, -1.54], [-79.27, -1.59], [-79.34, -1.64], [-79.3, -1.66], [-79.25, -1.74], [-79.23, -1.82], [-79.28, -1.94], [-79.21, -2.06], [-79.24, -2.15]], [[-79.28, -1.2], [-79.32, -1.12], [-79.3, -0.95], [-79.17, -0.76], [-79.09, -0.55]], [[-79.28, -1.2], [-79.11, -1.15], [-78.99, -1.21], [-78.91, -1.17], [-78.87, -1.18]], [[-79.24, -2.15], [-79.14, -2.15], [-79.13, -2.2]], [[-79.13, -2.2], [-79.03, -2.35], [-78.95, -2.4], [-78.86, -2.39], [-78.73, -2.32], [-78.58, -2.31]], [[-79.13, -2.2], [-79.08, -2.18], [-79.02, -2.1], [-79, -1.78], [-78.93, -1.75], [-78.86, -1.66], [-78.85, -1.54], [-78.88, -1.46]], [[-79.1, -3.64], [-79.06, -3.61], [-79.06, -3.41], [-78.94, -3.32]], [[-79.09, -0.55], [-79.05, -0.59], [-78.99, -0.53], [-79.03, -0.48], [-78.92, -0.35]], [[-79.01, 0.27], [-78.99, 0.23], [-78.95, 0.21], [-78.78, 0.24], [-78.63, 0.21], [-78.39, 0.24], [-78.36, 0.22], [-78.37, 0.17], [-78.32, 0.19], [-78.23, 0.13], [-78.08, 0.2], [-77.95, 0.16]], [[-79.01, 0.27], [-78.98, 0.27], [-78.86, 0.42], [-78.72, 0.4], [-78.67, 0.37], [-78.54, 0.52], [-78.43, 0.55], [-78.42, 0.59], [-78.51, 0.76], [-78.45, 0.79], [-78.44, 0.87]], [[-78.94, -3.32], [-78.94, -3.29], [-78.67, -3.09], [-78.66, -3.01], [-78.57, -2.84], [-78.6, -2.79], [-78.57, -2.72], [-78.43, -2.64], [-78.43, -2.6], [-78.47, -2.57], [-78.54, -2.62], [-78.55, -2.56]], [[-78.94, -3.32], [-78.85, -3.39], [-78.87, -3.45], [-78.82, -3.55], [-78.68, -3.58], [-78.65, -3.54], [-78.38, -3.53]], [[-78.92, -0.35], [-78.83, -0.52], [-78.75, -0.57], [-78.71, -0.65], [-78.62, -0.61], [-78.59, -0.62], [-78.49, -0.6], [-78.4, -0.68]], [[-78.88, -1.46], [-78.93, -1.38], [-78.87, -1.18]], [[-78.88, -1.46], [-78.8, -1.42], [-78.7, -1.48], [-78.62, -1.49], [-78.52, -1.48], [-78.48, -1.44], [-78.37, -1.49], [-78.35, -1.53]], [[-78.87, -1.18], [-78.77, -1.13], [-78.66, -1.14], [-78.58, -1.1], [-78.55, -1.06], [-78.47, -1.08], [-78.39, -0.96]], [[-78.58, -2.31], [-78.48, -2.38], [-78.49, -2.51], [-78.55, -2.56]], [[-78.58, -2.31], [-78.5, -2.21], [-78.5, -2.13], [-78.45, -2.08], [-78.49, -1.96], [-78.42, -1.85], [-78.45, -1.72], [-78.36, -1.62], [-78.35, -1.53]], [[-78.48, 1.19], [-78.53, 0.96], [-78.52, 0.93], [-78.44, 0.87]], [[-78.44, 0.87], [-78.36, 0.85], [-78.26, 0.78], [-78.17, 0.65], [-78.13, 0.51], [-78, 0.47], [-77.81, 0.35]], [[-78.4, -0.68], [-78.39, -0.83], [-78.44, -0.94], [-78.39, -0.96]], [[-78.4, -0.68], [-78.33, -0.66], [-78.26, -0.53], [-78.25, -0.4], [-78.19, -0.3], [-78.18, -0.19], [-78.13, -0.17], [-78.1, -0.18], [-78.06, -0.13], [-78.01, -0.14], [-77.97, -0.05], [-77.83, 0.03]], [[-78.39, -0.96], [-78.33, -1.06], [-78.35, -1.16], [-78.22, -1.14], [-78.18, -1.18], [-78.13, -1.19], [-78.12, -1.23]], [[-78.35, -1.53], [-78.31, -1.48], [-78.22, -1.48], [-78.17, -1.45]], [[-78.17, -1.45], [-78.12, -1.36], [-78.12, -1.23]], [[-78.17, -1.45], [-78.13, -1.46], [-78.08, -1.51], [-78.01, -1.67], [-77.91, -1.67], [-77.84, -1.91], [-77.75, -1.95], [-77.71, -2.02], [-77.38, -2.15], [-77.12, -2.31], [-77.02, -2.48], [-76.96, -2.53], [-76.83, -2.53], [-76.73, -2.58], [-76.67, -2.56]], [[-78.12, -1.23], [-77.9, -1.24], [-77.88, -1.21], [-77.83, -1.22], [-77.7, -1.15], [-77.55, -1.14], [-77.23, -1.02], [-77.05, -1.01]], [[-77.95, 0.16], [-77.97, 0.12], [-77.86, 0.07], [-77.83, 0.03]], [[-77.95, 0.16], [-77.84, 0.27], [-77.85, 0.29], [-77.81, 0.35]], [[-77.83, 0.03], [-77.78, 0.02], [-77.77, -0.07], [-77.74, -0.08], [-77.59, -0.1], [-77.46, -0.02], [-77.45, -0.12], [-77.39, -0.14], [-77.35, -0.13], [-77.3, -0.06]], [[-77.81, 0.35], [-77.78, 0.45], [-77.65, 0.58], [-77.67, 0.64], [-77.57, 0.62], [-77.51, 0.66]], [[-77.3, -0.06], [-77.3, -0.19], [-77.26, -0.25], [-77.27, -0.36], [-77.32, -0.39], [-77.33, -0.42], [-77.36, -0.43], [-77.4, -0.5], [-77.45, -0.51], [-77.55, -0.46], [-77.62, -0.54], [-77.5, -0.69], [-77.53, -0.78], [-77.53, -0.84], [-77.58, -0.94], [-77.5, -0.95], [-77.25, -0.83], [-77.21, -0.76], [-77.12, -0.71], [-77.12, -0.73], [-77.19, -0.8], [-77.19, -0.85], [-77.04, -0.93], [-77.06, -0.96], [-77.05, -1.01]], [[-77.3, -0.06], [-77.05, -0.1], [-76.93, -0.07], [-76.62, -0.42], [-76.58, -0.41], [-76.5, -0.47], [-76.43, -0.49], [-76.41, -0.51], [-76.27, -0.44], [-76.1, -0.44], [-76.08, -0.5], [-75.94, -0.56], [-75.95, -0.42], [-75.75, -0.42], [-75.7, -0.46], [-75.65, -0.46], [-75.57, -0.5], [-75.54, -0.54], [-75.4, -0.57], [-75.38, -0.6], [-75.29, -0.62], [-75.27, -0.64]], [[-77.05, -1.01], [-77.07, -1.04], [-77.06, -1.09], [-76.87, -1.16], [-76.81, -1.09], [-76.76, -1.1], [-76.59, -1.05], [-76.55, -1.05], [-76.52, -1.08], [-76.51, -1.19], [-76.46, -1.25], [-76.36, -1.26], [-76.35, -1.29], [-76.28, -1.31], [-76.25, -1.28], [-76.16, -1.29], [-76.11, -1.27], [-75.95, -1.34], [-75.88, -1.33], [-75.83, -1.38], [-75.75, -1.41], [-75.72, -1.46], [-75.6, -1.5], [-75.58, -1.55]]];

  // src/javascript/render/relieve.js
  var VISTA = { lon0: -81.6, lon1: -75, lat0: -5.3, lat1: 1.7 };
  var K = 80;
  var PASO2 = 0.03;
  var ALTURA_MAX_PX = 36;
  var ZESC = ALTURA_MAX_PX / 6300;
  var GROSOR = 12;
  var OCCIDENTAL = [[1, -78], [0.3, -78.4], [-0.2, -78.62], [-0.7, -78.75], [-1.47, -78.82], [-2.2, -79], [-2.8, -79.23], [-3.6, -79.4], [-4.2, -79.4], [-4.8, -79.6]];
  var ORIENTAL = [[0.9, -77.75], [0.03, -77.97], [-0.5, -78.15], [-0.68, -78.4], [-1.4, -78.4], [-2, -78.35], [-2.8, -78.55], [-3.5, -78.7], [-4.1, -78.95], [-4.8, -79]];
  var CUMBRES = [
    [0.03, -77.99, 1400, 0.1],
    // Cayambe
    [0.36, -78.35, 700, 0.09],
    // Cotacachi
    [-0.17, -78.6, 600, 0.09],
    // Pichincha
    [-0.48, -78.14, 1350, 0.11],
    // Antisana
    [-0.66, -78.71, 1e3, 0.08],
    // Illiniza
    [-0.68, -78.44, 1500, 0.11],
    // Cotopaxi
    [-1.47, -78.82, 1900, 0.14],
    // Chimborazo
    [-1.42, -78.75, 700, 0.08],
    // Carihuairazo
    [-1.47, -78.44, 800, 0.08],
    // Tungurahua
    [-1.68, -78.41, 900, 0.09],
    // Altar
    [-2, -78.34, 950, 0.09],
    // Sangay
    [-2.78, -79.23, 450, 0.2],
    // El Cajas
    [-4.1, -79.17, 650, 0.22],
    // Podocarpus
    [-1.5, -80.5, 500, 0.35],
    // cordillera costera (Colonche)
    [-2.1, -80, 280, 0.25]
    // Chongón
  ];
  var suave = (t) => t * t * (3 - 2 * t);
  var hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  function ruido(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = suave(x - ix), fy = suave(y - iy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  var fbm = (x, y) => ruido(x, y) * 0.6 + ruido(x * 2.1 + 7.3, y * 2.1 - 3.1) * 0.28 + ruido(x * 4.3 - 11, y * 4.3 + 5) * 0.12;
  function distanciaALinea(lat, lon, linea2) {
    let mejor = Infinity;
    for (let i = 0; i < linea2.length - 1; i++) {
      const [la1, lo1] = linea2[i], [la2, lo2] = linea2[i + 1], dx = lo2 - lo1, dy = la2 - la1;
      const t = Math.max(0, Math.min(1, ((lon - lo1) * dx + (lat - la1) * dy) / (dx * dx + dy * dy || 1)));
      mejor = Math.min(mejor, Math.hypot(lon - (lo1 + dx * t), lat - (la1 + dy * t)));
    }
    return mejor;
  }
  function alturaTerreno(lon, lat) {
    const lonSerpenteo = lon + (fbm(lon * 3.1, lat * 3.1) - 0.5) * 0.24;
    const dOcc = distanciaALinea(lat, lonSerpenteo, OCCIDENTAL), dOri = distanciaALinea(lat, lonSerpenteo, ORIENTAL), d = Math.min(dOcc, dOri);
    const sur = 1 - 0.25 * suave(Math.max(0, Math.min(1, (-3.6 - lat) / 1.2)));
    const llanura = 30 + 230 * suave(Math.max(0, Math.min(1, (lon + 79.5) / 3)));
    const cresta2 = Math.exp(-((d / 0.17) ** 2)) * (0.55 + 0.9 * fbm(lat * 5, lon * 2));
    let m = llanura + sur * (2500 * Math.exp(-((d / 0.55) ** 2)) + 1300 * cresta2);
    for (const [la, lo, extra, r] of CUMBRES) m += extra * Math.exp(-(((lat - la) ** 2 + (lon - lo) ** 2) / (r * r)));
    const rugoso = Math.min(1, m / 1200);
    m *= 1 - rugoso * 0.14 + rugoso * 0.28 * fbm(lon * 9, lat * 9);
    return Math.max(0, m);
  }
  var variacion = (lon, lat) => 0.94 + 0.12 * fbm(lon * 16 + 3, lat * 16 - 9);
  function dentro(poli, lon, lat) {
    let en = false;
    for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
      const [xi, yi] = poli[i], [xj, yj] = poli[j];
      if (yi > lat !== yj > lat && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) en = !en;
    }
    return en;
  }
  function crearTerreno(poligonos, vista2 = VISTA, paso = PASO2) {
    const nx = Math.round((vista2.lon1 - vista2.lon0) / paso), ny = Math.round((vista2.lat1 - vista2.lat0) / paso);
    const H = new Float32Array((nx + 1) * (ny + 1)), en = new Uint8Array(nx * ny);
    const lon = (i) => vista2.lon0 + i * paso, lat = (j) => vista2.lat1 - j * paso;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = alturaTerreno(lon(i), lat(j));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) en[j * nx + i] = poligonos.some((p) => dentro(p, lon(i + 0.5), lat(j + 0.5))) ? 1 : 0;
    return { nx, ny, paso, vista: vista2, H, en };
  }
  var RAMPA = [[0, [63, 125, 80]], [600, [88, 150, 88]], [1500, [127, 163, 90]], [2500, [163, 168, 103]], [3300, [185, 173, 122]], [4e3, [154, 139, 120]], [4600, [207, 200, 192]], [5100, [246, 249, 252]]];
  function colorAltura(m) {
    if (m <= RAMPA[0][0]) return RAMPA[0][1];
    for (let i = 1; i < RAMPA.length; i++) {
      if (m <= RAMPA[i][0]) {
        const [m0, c0] = RAMPA[i - 1], [m1, c1] = RAMPA[i], t = (m - m0) / (m1 - m0);
        return c0.map((v, k) => v + (c1[k] - v) * t);
      }
    }
    return RAMPA[RAMPA.length - 1][1];
  }
  function sombra(t, i, j) {
    const w = t.nx + 1, c = (ii, jj) => t.H[Math.max(0, Math.min(t.ny, jj)) * w + Math.max(0, Math.min(t.nx, ii))];
    const celda = t.paso * 111e3, gx = (c(i + 1, j) + c(i + 1, j + 1) - c(i, j) - c(i, j + 1)) / (2 * celda) * 6, gy = (c(i, j + 1) + c(i + 1, j + 1) - c(i, j) - c(i + 1, j)) / (2 * celda) * 6;
    const n = Math.hypot(gx, gy, 1), luz = (-gx * -0.5 + -gy * -0.6 + 0.62) / n;
    return Math.max(0.5, Math.min(1.35, 0.45 + 0.9 * luz));
  }
  function crearVista({ vista: vista2 = VISTA, inclinacion = 44, distancia = 1500, ancho = 1e3 } = {}) {
    const cx = (vista2.lon0 + vista2.lon1) / 2 * K, cy = -(vista2.lat0 + vista2.lat1) / 2 * K;
    const th = inclinacion * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    const crudo = (lon, lat, z) => {
      const X = lon * K - cx, Y = -lat * K - cy, f = distancia / (distancia - Y * s - z * c);
      return [X * f, (Y * c - z * s) * f];
    };
    const esq = [[vista2.lon0, vista2.lat0], [vista2.lon1, vista2.lat0], [vista2.lon0, vista2.lat1], [vista2.lon1, vista2.lat1]].map(([lo, la]) => crudo(lo, la, 0));
    const u0 = Math.min(...esq.map((p) => p[0])), u1 = Math.max(...esq.map((p) => p[0])), v0 = Math.min(...esq.map((p) => p[1])), v1 = Math.max(...esq.map((p) => p[1]));
    const esc = ancho / (u1 - u0);
    const proyectarZ = (lon, lat, z = 0) => {
      const [u, v] = crudo(lon, lat, z);
      return [(u - u0) * esc, (v - v0) * esc];
    };
    return { ancho, alto: Math.round((v1 - v0) * esc), proyectarZ, proyectar: (lon, lat, metros = 0, alzado = 0) => proyectarZ(lon, lat, metros * ZESC + alzado) };
  }

  // src/javascript/render/mapa3d.js
  var rgb = (c, f = 1) => `rgb(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0})`;
  function pintarMapa3D(canvas, cam, terreno, geo) {
    const { ancho, alto, proyectar, proyectarZ } = cam, esc = canvas.width / ancho;
    const g2 = canvas.getContext("2d");
    g2.setTransform(esc, 0, 0, esc, 0, 0);
    g2.clearRect(0, 0, ancho, alto);
    g2.lineJoin = "round";
    g2.lineCap = "round";
    const mar = g2.createLinearGradient(0, 0, 0, alto);
    mar.addColorStop(0, "#133f66");
    mar.addColorStop(1, "#0a2744");
    g2.fillStyle = mar;
    g2.fillRect(0, 0, ancho, alto);
    const trazo = (poli, alzado = 0, cierra = true) => {
      g2.beginPath();
      poli.forEach(([lo, la], k) => {
        const [x, y] = proyectar(lo, la, alturaTerreno(lo, la), alzado);
        k ? g2.lineTo(x, y) : g2.moveTo(x, y);
      });
      if (cierra) g2.closePath();
    };
    const vec = document.createElement("canvas");
    vec.width = canvas.width;
    vec.height = canvas.height;
    const gv = vec.getContext("2d");
    gv.setTransform(esc, 0, 0, esc, 0, 0);
    gv.lineJoin = "round";
    for (const poli of geo.vecinos) {
      gv.beginPath();
      poli.forEach(([lo, la], k) => {
        const [x, y] = proyectarZ(lo, la, 0);
        k ? gv.lineTo(x, y) : gv.moveTo(x, y);
      });
      gv.closePath();
      gv.fillStyle = "#2a4357";
      gv.fill();
      gv.strokeStyle = "#3d5a70";
      gv.lineWidth = 2;
      gv.stroke();
    }
    gv.globalCompositeOperation = "destination-in";
    const velo = gv.createRadialGradient(ancho * 0.5, alto * 0.55, ancho * 0.18, ancho * 0.5, alto * 0.55, ancho * 0.62);
    velo.addColorStop(0, "rgba(0,0,0,1)");
    velo.addColorStop(1, "rgba(0,0,0,0)");
    gv.fillStyle = velo;
    gv.fillRect(0, 0, ancho, alto);
    g2.drawImage(vec, 0, 0, ancho, alto);
    const bloque = [geo.contorno, ...geo.islas];
    g2.save();
    g2.shadowColor = "rgba(80,170,220,.5)";
    g2.shadowBlur = 22 * esc;
    g2.fillStyle = "#133f66";
    for (const p of bloque) {
      trazo(p);
      g2.fill();
    }
    g2.shadowColor = "rgba(0,0,0,.55)";
    g2.shadowBlur = 10 * esc;
    g2.shadowOffsetX = 5 * esc;
    g2.shadowOffsetY = 9 * esc;
    g2.fillStyle = "#0a1a2c";
    for (const p of bloque) {
      g2.beginPath();
      p.forEach(([lo, la], k) => {
        const [x, y] = proyectarZ(lo, la, -GROSOR);
        k ? g2.lineTo(x, y) : g2.moveTo(x, y);
      });
      g2.closePath();
      g2.fill();
    }
    g2.restore();
    const { nx, ny, paso, vista: vista2, H, en } = terreno, w = nx + 1;
    const lon = (i) => vista2.lon0 + i * paso, lat = (j) => vista2.lat1 - j * paso;
    const vx = new Float32Array(w * (ny + 1)), vy = new Float32Array(w * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const [x, y] = proyectar(lon(i), lat(j), H[j * w + i]);
      vx[j * w + i] = x;
      vy[j * w + i] = y;
    }
    g2.lineWidth = 0.6;
    const poligono2 = (puntos, color) => {
      g2.beginPath();
      puntos.forEach(([x, y], k) => k ? g2.lineTo(x, y) : g2.moveTo(x, y));
      g2.closePath();
      g2.fillStyle = color;
      g2.strokeStyle = color;
      g2.fill();
      g2.stroke();
    };
    const paredes = [];
    for (const p of bloque) {
      let area = 0;
      for (let k = 0; k < p.length; k++) {
        const [x0, y0] = p[k], [x1, y1] = p[(k + 1) % p.length];
        area += x0 * y1 - x1 * y0;
      }
      const horario = area < 0;
      for (let k = 0; k < p.length; k++) {
        const [lo0, la0] = p[k], [lo1, la1] = p[(k + 1) % p.length], sur = (horario ? lo1 - lo0 : lo0 - lo1) < 0;
        paredes.push({ lo0, la0, lo1, la1, lat: (la0 + la1) / 2, sur });
      }
    }
    paredes.sort((a, b) => b.lat - a.lat);
    for (const { lo0, la0, lo1, la1, sur } of paredes) {
      const a = proyectar(lo0, la0, alturaTerreno(lo0, la0)), b = proyectar(lo1, la1, alturaTerreno(lo1, la1));
      poligono2([a, b, proyectarZ(lo1, la1, -GROSOR), proyectarZ(lo0, la0, -GROSOR)], sur ? "#3d5047" : "#2b3933");
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (!en[j * nx + i]) continue;
      const a = j * w + i, m = (H[a] + H[a + 1] + H[a + w] + H[a + w + 1]) / 4;
      poligono2(
        [[vx[a], vy[a]], [vx[a + 1], vy[a + 1]], [vx[a + w + 1], vy[a + w + 1]], [vx[a + w], vy[a + w]]],
        rgb(colorAltura(m), sombra(terreno, i, j) * variacion(lon(i + 0.5), lat(j + 0.5)))
      );
    }
    g2.strokeStyle = "rgba(11,18,24,.42)";
    g2.lineWidth = 1.1;
    for (const l of geo.limites) {
      trazo(l, 0.6, false);
      g2.stroke();
    }
    g2.strokeStyle = "#0b1218";
    g2.lineWidth = 3;
    for (const p of bloque) {
      trazo(p);
      g2.stroke();
    }
  }

  // src/javascript/ui/mapa.js
  var CAM = crearVista();
  var ANCHO2 = CAM.ancho;
  var ALTO = CAM.alto;
  var RESOLUCION = 2;
  var ALZADO = 16;
  var PELIGROS = { cables: "Cables", venenos: "Veneno", cazadores: "Cazadores", tormentas: "Tormentas" };
  var LADO = ["der", "der", "izq", "der", "izq", "der"];
  var ROTULOS = [["Oc\xE9ano Pac\xEDfico", -80.95, -3.6], ["Colombia", -75.6, 1.35], ["Per\xFA", -76.6, -4.95]];
  var RADIO_CERCA = 3.2;
  var run = null;
  var seleccion = 0;
  var cercano = -1;
  var alElegir = () => {
  };
  var pintado = false;
  var pos = ([x, y]) => `left:${(x / ANCHO2 * 100).toFixed(2)}%;top:${(y / ALTO * 100).toFixed(2)}%`;
  var xy = ([x, y]) => x.toFixed(1) + " " + y.toFixed(1);
  var sitio = (n) => {
    const h = alturaTerreno(n.lon, n.lat);
    return { base: CAM.proyectar(n.lon, n.lat, h), punta: CAM.proyectar(n.lon, n.lat, h, ALZADO) };
  };
  function tramo(a, b) {
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16, lo = a.lon + (b.lon - a.lon) * t, la = a.lat + (b.lat - a.lat) * t;
      pts.push(CAM.proyectar(lo, la, alturaTerreno(lo, la), 6));
    }
    return "M" + pts.map(xy).join("L");
  }
  function capaSvg(sitios) {
    const postes = sitios.map(({ base, punta }) => `<ellipse class="sombra-poste" cx="${base[0].toFixed(1)}" cy="${base[1].toFixed(1)}" rx="8" ry="3.5"/><line class="poste" x1="${base[0].toFixed(1)}" y1="${base[1].toFixed(1)}" x2="${punta[0].toFixed(1)}" y2="${punta[1].toFixed(1)}"/>`).join("");
    const tramos = NIVELES.slice(0, -1).map((n, i) => `<path class="tramo" d="${tramo(n, NIVELES[i + 1])}"/>`).join("");
    return `<svg class="mapa-capa" viewBox="0 0 ${ANCHO2} ${ALTO}" aria-hidden="true">${postes}<g id="mapaRuta">${tramos}</g></svg>`;
  }
  function galapagos() {
    const islas = ISLAS.map((p) => "M" + p.map(([lo, la]) => xy([(lo + 91.9) * 80 + 18, (0.3 - la) * 80 + 14])).join("L") + "Z");
    return `<div class="mapa-gal"><svg viewBox="0 0 236 170" aria-hidden="true"><rect class="recuadro" x="2" y="2" width="232" height="166"/>${islas.map((d) => `<path class="tierra" d="${d}"/>`).join("")}</svg><span class="mapa-rotulo">Islas Gal\xE1pagos</span></div>`;
  }
  function pintar() {
    const canvas = document.querySelector(".mapa-relieve");
    if (pintado || !canvas) return;
    pintado = true;
    pintarMapa3D(
      canvas,
      CAM,
      crearTerreno([CONTORNO, ...ISLAS_COSTA]),
      { contorno: CONTORNO, islas: ISLAS_COSTA, vecinos: Object.values(VECINOS).flat(), limites: LIMITES_PROVINCIALES }
    );
  }
  function crearMapa(elegir) {
    alElegir = elegir;
    const lienzo2 = $("mapaLienzo"), sitios = NIVELES.map(sitio);
    lienzo2.style.aspectRatio = `${ANCHO2} / ${ALTO}`;
    lienzo2.style.setProperty("--mapa-prop", ANCHO2 / ALTO);
    lienzo2.innerHTML = `<canvas class="mapa-relieve" width="${ANCHO2 * RESOLUCION}" height="${ALTO * RESOLUCION}" aria-hidden="true"></canvas>${capaSvg(sitios)}${galapagos()}` + ROTULOS.map(([t, lo, la]) => `<span class="mapa-rotulo rotulo-mar" style="${pos(CAM.proyectar(lo, la))}">${t}</span>`).join("");
    const ol = document.createElement("div");
    ol.className = "mapa-nodos";
    ol.setAttribute("role", "group");
    ol.setAttribute("aria-label", "Niveles");
    NIVELES.forEach((n, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "nodo " + LADO[i];
      b.dataset.n = i;
      b.style.cssText = pos(sitios[i].punta);
      b.innerHTML = `<span class="pin"><b>${i + 1}</b></span><span class="nodo-nombre">${n.lugar}</span>`;
      b.addEventListener("click", () => {
        seleccionar(i);
        alElegir(i);
      });
      b.addEventListener("focus", () => seleccionar(i));
      b.addEventListener("mouseenter", () => acercar(i));
      ol.append(b);
    });
    lienzo2.append(ol);
    lienzo2.addEventListener("pointermove", (e) => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      let mejor = -1, dmin = RADIO_CERCA * rem;
      document.querySelectorAll(".nodo").forEach((b, i) => {
        const r = b.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        if (d < dmin) {
          dmin = d;
          mejor = i;
        }
      });
      acercar(mejor);
    });
    lienzo2.addEventListener("pointerleave", () => acercar(-1));
    lienzo2.addEventListener("click", (e) => {
      if (cercano >= 0 && !e.target.closest(".nodo")) {
        seleccionar(cercano);
        alElegir(cercano);
      }
    });
    (window.requestIdleCallback ?? ((f) => setTimeout(f, 300)))(pintar);
  }
  function acercar(i) {
    if (i === cercano) return;
    cercano = i;
    document.querySelectorAll(".nodo").forEach((b, k) => b.classList.toggle("cerca", k === i));
    if (i >= 0) seleccionar(i);
  }
  function actualizarMapa(r, elegido) {
    pintar();
    run = r;
    seleccion = elegido;
    document.querySelectorAll(".nodo").forEach((b, i) => {
      const libre = i < run.desbloqueado, hecho = run.completados[i];
      b.className = b.className.replace(/\b(libre|bloqueado|completo|siguiente)\b/g, "").trim() + " " + (hecho ? "completo" : libre ? "libre" : "bloqueado") + (libre && !hecho && i === run.desbloqueado - 1 ? " siguiente" : "");
      b.setAttribute("aria-label", `Nivel ${i + 1}: ${NIVELES[i].lugar}. ${hecho ? "Completado" : libre ? "Disponible" : "Bloqueado"}`);
    });
    document.querySelectorAll("#mapaRuta .tramo").forEach((t, i) => t.classList.toggle("abierto", i + 1 < run.desbloqueado));
    seleccionar(elegido);
  }
  var nodoSeleccionado = () => document.querySelector(`.nodo[data-n="${seleccion}"]`);
  function seleccionar(i) {
    if (!run) return;
    seleccion = i;
    const n = NIVELES[i], libre = i < run.desbloqueado;
    document.querySelectorAll(".nodo").forEach((b, k) => b.classList.toggle("sel", k === i));
    $("mapaProvincia").textContent = n.provincia;
    $("mapaNombre").textContent = i + 1 + ". " + n.lugar;
    $("mapaTexto").textContent = libre ? n.descripcion : "Bloqueado: completa antes \xAB" + NIVELES[i - 1].lugar + "\xBB.";
    const pel = Object.entries(PELIGROS).filter(([k]) => n[k] > 0).map(([, t]) => `<li>${t}</li>`).join("");
    $("mapaPeligros").innerHTML = libre ? pel : "";
    $("mapaRecord").replaceChildren();
    if (libre) run.jug.forEach((j, k) => {
      const p = document.createElement("p"), est = j.estrellas[i];
      p.textContent = (run.nombres.length > 1 ? run.nombres[k] + ": " : "R\xE9cord: ") + (run.completados[i] ? j.puntos[i] + " pts \xB7 " + "\u2605".repeat(Math.min(3, est)) + "\u2606".repeat(Math.max(0, 3 - est)) : "sin completar");
      $("mapaRecord").append(p);
    });
    const total = run.jug.map((j) => sumar(j.puntos));
    $("mapaTotal").textContent = run.nombres.length > 1 ? run.nombres.map((nm, k) => nm + " " + total[k]).join(" \xB7 ") : total[0] + " puntos";
  }

  // src/javascript/ui/dialogos.js
  var abrir = (id) => $(id).showModal();
  function dibujarEnciclopedia(descubiertos2) {
    const ul = $("listaEnc");
    ul.replaceChildren();
    for (const [id, d] of Object.entries(DATOS)) {
      const li = document.createElement("li");
      if (descubiertos2.has(id)) {
        li.innerHTML = "<strong></strong> <span></span><small></small>";
        li.querySelector("strong").textContent = d.titulo;
        li.querySelector("span").textContent = d.texto;
        li.querySelector("small").textContent = "Fuente: " + d.fuente;
      } else {
        li.className = "bloqueado";
        li.textContent = "??? Sigue jugando para descubrir este dato.";
      }
      ul.append(li);
    }
  }
  function dibujarLogros(descubiertos2) {
    const logros = [
      ["Explorador", "Descubre datos sobre el c\xF3ndor.", descubiertos2.size > 0],
      ["A las alturas", "Encuentra una corriente t\xE9rmica.", descubiertos2.has("vuelo")],
      ["Buen vuelo", "Llega al nido al final del recorrido.", descubiertos2.has("nido")],
      ["C\xF3ndor experto", "Descubre todos los datos de la enciclopedia.", descubiertos2.size === Object.keys(DATOS).length]
    ];
    const ul = $("listaLogros");
    ul.replaceChildren();
    for (const [titulo, detalle, logrado] of logros) {
      const li = document.createElement("li");
      li.className = logrado ? "logro logrado" : "logro";
      li.innerHTML = "<strong></strong><span></span><small></small>";
      li.querySelector("strong").textContent = (logrado ? "\u{1F3C5} " : "\u{1F512} ") + titulo;
      li.querySelector("span").textContent = detalle;
      li.querySelector("small").textContent = logrado ? "Conseguido" : "Por conseguir";
      ul.append(li);
    }
  }
  function dibujarPuntajes(lista) {
    for (const id of ["listaPuntajes", "puntajesGlobales"]) {
      const ol = $(id);
      ol.replaceChildren();
      for (const r of lista) {
        const li = document.createElement("li");
        li.textContent = r.nombre + " \u2014 " + r.puntos;
        ol.append(li);
      }
    }
  }
  function iniciarAjustes() {
    const aplicarVisuales = () => {
      document.body.classList.toggle("alto-contraste", $("ajusteContraste").checked);
      document.documentElement.classList.toggle("texto-grande", $("ajusteTexto").checked);
      guardar();
    };
    const aplicarAudio = () => {
      const master = parseInt($("ajusteVolMaster").value, 10) / 100;
      const ambiente = parseInt($("ajusteVolAmbiente").value, 10) / 100;
      const sfx = parseInt($("ajusteVolSfx").value, 10) / 100;
      const mute = $("ajusteMute").checked;
      $("valVolMaster").textContent = `${Math.round(master * 100)}%`;
      $("valVolAmbiente").textContent = `${Math.round(ambiente * 100)}%`;
      $("valVolSfx").textContent = `${Math.round(sfx * 100)}%`;
      audio.fijarVolumen({ master, ambiente, sfx, silenciado: mute });
      guardar();
    };
    const guardar = () => {
      try {
        const obj = {
          contraste: $("ajusteContraste").checked,
          texto: $("ajusteTexto").checked,
          volumenMaster: parseInt($("ajusteVolMaster").value, 10) / 100,
          volumenAmbiente: parseInt($("ajusteVolAmbiente").value, 10) / 100,
          volumenSfx: parseInt($("ajusteVolSfx").value, 10) / 100,
          silenciado: $("ajusteMute").checked
        };
        localStorage.setItem("ajustes-condor", JSON.stringify(obj));
      } catch {
      }
    };
    $("ajusteContraste").addEventListener("change", aplicarVisuales);
    $("ajusteTexto").addEventListener("change", aplicarVisuales);
    $("ajusteVolMaster").addEventListener("input", aplicarAudio);
    $("ajusteVolAmbiente").addEventListener("input", aplicarAudio);
    $("ajusteVolSfx").addEventListener("input", aplicarAudio);
    $("ajusteMute").addEventListener("change", aplicarAudio);
    try {
      const a = JSON.parse(localStorage.getItem("ajustes-condor") || "{}");
      $("ajusteContraste").checked = !!a.contraste;
      $("ajusteTexto").checked = !!a.texto;
      if (typeof a.volumenMaster === "number") $("ajusteVolMaster").value = Math.round(a.volumenMaster * 100);
      if (typeof a.volumenAmbiente === "number") $("ajusteVolAmbiente").value = Math.round(a.volumenAmbiente * 100);
      if (typeof a.volumenSfx === "number") $("ajusteVolSfx").value = Math.round(a.volumenSfx * 100);
      if (typeof a.silenciado === "boolean") $("ajusteMute").checked = a.silenciado;
      aplicarVisuales();
      aplicarAudio();
    } catch {
      aplicarVisuales();
      aplicarAudio();
    }
  }

  // src/javascript/juego/partida.js
  var S = {
    est: "menu",
    modo: "solo",
    run: null,
    mundos: [],
    resultados: [],
    nivel: 0,
    base: [],
    guardado: false,
    guardando: null,
    respondida: false,
    cerrada: false,
    datosFinal: /* @__PURE__ */ new Set()
  };
  var novela = null;
  var usarNovela = (n) => {
    novela = n;
  };
  var estado = () => S.est;
  var modo = () => S.modo;
  var mundos = () => S.mundos;
  var mundoPrincipal = () => S.mundos[0];
  var descubiertos = () => S.mundos[0].descubiertos;
  var ev = {
    aviso: (t, x, f) => aviso(t, x, f),
    dato: (id) => {
      const d = DATOS[id];
      aviso("\xBFSab\xEDas que\u2026? " + d.titulo, d.texto, d.fuente);
    }
  };
  function iniciar() {
    S.mundos = [crearMundo(0)];
    hud(S.mundos[0]);
    restablecerMenu(!!cargarProgreso());
    audio.cambiarAmbiente("menu");
  }
  function nuevoJuego(nuevoModo = "solo") {
    S.modo = nuevoModo;
    S.guardado = false;
    S.guardando = null;
    S.cerrada = false;
    S.resultados = [];
    S.run = crearRun(nuevoModo, leerNombres());
    guardarProgreso(S.run);
    configurarModo(S.modo, S.run.nombres);
    abrirMapa();
  }
  function continuar() {
    const run2 = cargarProgreso();
    if (!run2) return;
    S.run = run2;
    S.modo = run2.modo;
    S.guardado = false;
    S.guardando = null;
    S.cerrada = false;
    S.resultados = [];
    configurarModo(S.modo, run2.nombres);
    abrirMapa();
  }
  function abrirMapa(seleccion2) {
    S.est = "mapa";
    audio.cambiarAmbiente("mapa");
    actualizarMapa(S.run, seleccion2 ?? Math.min(S.run.desbloqueado - 1, NIVELES.length - 1));
    mostrar("mapa");
    nodoSeleccionado()?.focus();
  }
  function elegirNivel(n) {
    if (S.est === "mapa" && n < S.run.desbloqueado) iniciarNivel(n);
  }
  function iniciarNivel(n) {
    const { run: run2 } = S, datos = new Set(run2.datos);
    S.nivel = n;
    S.base = run2.jug.map((j) => ({ puntos: sumar(j.puntos, n), estrellas: sumar(j.estrellas, n) }));
    S.mundos = run2.jug.map((_, i) => crearMundo(n, {
      nombre: run2.nombres[i],
      descubiertos: datos,
      entrada: crearEntrada(),
      puntos: S.base[i].puntos,
      estrellas: S.base[i].estrellas,
      sexo: i === 0 ? "macho" : "hembra",
      compa: run2.modo === "solo"
    }));
    S.est = "nivel";
    nivelIntro(n);
    hud(S.mundos[0]);
    audio.cambiarAmbiente("juego");
    audio.graznido();
    if (S.modo === "duo") marcadorDuo(S.mundos);
  }
  function volar() {
    if (S.est !== "nivel") return;
    S.est = "juego";
    mostrar(null);
    audio.cambiarAmbiente("juego");
  }
  var reintentar = () => {
    if (S.est === "derrota") iniciarNivel(S.nivel);
  };
  function tick(dt) {
    if (S.est === "juego") {
      if (Math.random() < 5e-3) audio.cantoAve();
      for (let i = 0; i < S.mundos.length && S.est === "juego"; i++) {
        const m = S.mundos[i];
        if (m.terminado) continue;
        actualizar(m, dt, ev);
        if (m.fin) procesarFin(m, i);
      }
      if (S.modo === "duo") marcadorDuo(S.mundos);
      else hud(S.mundos[0]);
    } else if (S.est === "menu") S.mundos[0].tiempo += dt;
  }
  function procesarFin(m, i) {
    const fin = m.fin;
    m.fin = null;
    if (m.terminado) return;
    m.terminado = true;
    m.llego = fin === "nido";
    if (m.llego) {
      audio.nido();
      m.puntos += 300;
      descubrir(m, "nido", ev);
      if (m.nivel === 0) descubrir(m, "recorrido", ev);
      if (m.nivel === 1) descubrir(m, "reproduccion", ev);
    } else descubrir(m, "longevidad", ev);
    if (S.modo === "solo") {
      if (m.llego) preguntar(m);
      else derrota2();
      return;
    }
    if (S.mundos.every((x) => x.terminado)) cerrarNivel();
  }
  function preguntar(m) {
    S.est = "pregunta";
    S.respondida = false;
    pregunta(PREGUNTAS[m.nivel], (elegida) => responder(m, elegida));
  }
  function responder(m, elegida) {
    if (S.est !== "pregunta" || S.respondida) return;
    S.respondida = true;
    const q = PREGUNTAS[m.nivel], ok = elegida === q.ok, e = 1 + (m.p.vidas >= 2 ? 1 : 0) + (ok ? 1 : 0);
    if (ok) audio.acierto();
    else audio.fallo();
    m.estrellas += e;
    if (ok) m.puntos += 200;
    respuesta(q, elegida, ok, e);
    hud(m);
  }
  function siguiente() {
    if (S.est !== "pregunta" || !S.respondida) return;
    cerrarNivel();
  }
  function cerrarNivel() {
    const { run: run2 } = S, n = S.nivel, llegaron = S.mundos.filter((m) => m.llego);
    S.mundos.forEach((m, i) => {
      const j = run2.jug[i];
      if (!m.llego) return;
      j.puntos[n] = Math.max(j.puntos[n], Math.round(m.puntos - S.base[i].puntos));
      j.estrellas[n] = Math.max(j.estrellas[n], m.estrellas - S.base[i].estrellas);
    });
    run2.datos = [...S.mundos[0].descubiertos];
    if (!llegaron.length) {
      guardarProgreso(run2);
      derrota2();
      return;
    }
    run2.completados[n] = true;
    run2.desbloqueado = Math.max(run2.desbloqueado, Math.min(NIVELES.length, n + 2));
    guardarProgreso(run2);
    if (n === NIVELES.length - 1) finalizarRun(true);
    else abrirMapa(n + 1);
  }
  function derrota2() {
    S.est = "derrota";
    audio.dano();
    audio.cambiarAmbiente("derrota");
    derrota(S.modo === "duo" ? "Ninguno lleg\xF3 al nido. \xA1Int\xE9ntenlo otra vez!" : "Perdiste todas tus vidas. Aprende de lo que pas\xF3 e int\xE9ntalo otra vez.");
  }
  function terminarPartida() {
    if (S.est === "derrota") {
      S.run.datos = [...S.mundos[0].descubiertos];
      finalizarRun(false);
    }
  }
  function derrotaAlMapa() {
    if (S.est === "derrota") {
      S.run.datos = [...S.mundos[0].descubiertos];
      guardarProgreso(S.run);
      abrirMapa(S.nivel);
    }
  }
  function finalizarRun(gano) {
    if (S.cerrada) return;
    S.cerrada = true;
    const { run: run2 } = S, extra = gano ? ["poblacion", "simbolo"] : [];
    S.datosFinal = /* @__PURE__ */ new Set([...run2.datos, ...extra]);
    S.resultados = run2.jug.map((j, i) => ({ id: `${run2.id}-${i}`, nombre: run2.nombres[i], puntos: sumar(j.puntos), estrellas: sumar(j.estrellas), datos: S.datosFinal.size, gano }));
    borrarProgreso();
    guardarPuntaje();
    if (gano && novela) {
      S.est = "novela";
      audio.cambiarAmbiente("novela");
      mostrar("novela");
      novela.iniciar(mostrarFin);
    } else mostrarFin();
  }
  function mostrarFin() {
    S.est = "fin";
    audio.cambiarAmbiente("menu");
    const [a, b] = S.resultados, gano = a.gano, total = Object.keys(DATOS).length;
    pantallaFin(S.modo === "duo" ? {
      titulo: a.puntos === b.puntos ? "\xA1Empate!" : (a.puntos > b.puntos ? a.nombre : b.nombre) + " gana la partida",
      subtitulo: a.nombre + ": " + a.puntos + " puntos \xB7 " + b.nombre + ": " + b.puntos + " puntos",
      puntos: a.puntos + " / " + b.puntos,
      estrellas: a.estrellas + " / " + b.estrellas,
      datos: S.datosFinal.size + "/" + total,
      mensaje: "Cada jugador sum\xF3 sus propios puntos. \xA1Jueguen otra partida para desempatar!",
      botonReiniciar: "Volver a jugar"
    } : {
      titulo: gano ? "\xA1Los c\xF3ndores te lo agradecen!" : "Fin del juego",
      subtitulo: a.nombre + " consigui\xF3 " + a.puntos + " puntos.",
      puntos: a.puntos,
      estrellas: a.estrellas,
      datos: S.datosFinal.size + "/" + total,
      mensaje: DATOS.poblacion.texto + " Cada c\xF3ndor cuenta.",
      botonReiniciar: "Jugar otra partida"
    });
    mostrarPuntajes();
  }
  async function mostrarPuntajes() {
    dibujarPuntajes(await cargarPuntajes());
  }
  function guardarPuntaje() {
    if (S.guardado) return S.guardando;
    S.guardado = true;
    S.guardando = (async () => {
      for (const r of S.resultados) if (r) await enviarPuntaje({ id: r.id, nombre: r.nombre, puntos: r.puntos });
      await mostrarPuntajes();
    })();
    return S.guardando;
  }
  function alternarPausa() {
    if (S.est === "juego") {
      S.est = "pausa";
      audio.cambiarAmbiente("pausa");
      pausa(NIVELES[S.nivel].lugar + " \xB7 nivel " + (S.nivel + 1) + " de " + NIVELES.length);
    } else if (S.est === "pausa") {
      S.est = "juego";
      audio.cambiarAmbiente("juego");
      mostrar(null);
    }
  }
  function salirAlMenu() {
    S.est = "menu";
    S.modo = "solo";
    audio.cambiarAmbiente("menu");
    const e = S.mundos[0].entrada;
    e.izq = e.der = e.aleteo = e.pica = false;
    e.tx = null;
    S.mundos = [S.mundos[0]];
    restablecerMenu(!!cargarProgreso());
  }

  // src/javascript/render/base.js
  function proy(c, x, y, z) {
    const s = c.F / (z - c.cam.z);
    return { x: c.W / 2 + (x - c.cam.x) * s, y: c.HOR + (c.cam.y - y) * s, s };
  }
  function elipse(g2, x, y, rx, ry, color) {
    g2.fillStyle = color;
    g2.beginPath();
    g2.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 6.2832);
    g2.fill();
  }
  function poligono(g2, color, pts) {
    g2.fillStyle = color;
    g2.beginPath();
    pts.forEach(([x, y], i) => g2[i ? "lineTo" : "moveTo"](x, y));
    g2.closePath();
    g2.fill();
  }

  // src/javascript/render/montes.js
  function pico(g2, cx, base, ancho, alto, cuerpo, nieve) {
    g2.fillStyle = cuerpo;
    g2.beginPath();
    g2.moveTo(cx - ancho, base);
    g2.lineTo(cx, base - alto);
    g2.lineTo(cx + ancho, base);
    g2.fill();
    g2.fillStyle = nieve;
    g2.beginPath();
    g2.moveTo(cx - ancho * 0.28, base - alto * 0.7);
    g2.lineTo(cx, base - alto);
    g2.lineTo(cx + ancho * 0.28, base - alto * 0.7);
    g2.lineTo(cx + ancho * 0.1, base - alto * 0.63);
    g2.lineTo(cx - ancho * 0.07, base - alto * 0.67);
    g2.fill();
  }
  var MONTES = {
    cordillera({ g: g2, W, H, HOR }, m, cx) {
      pico(g2, cx - W * 0.3, HOR, W * 0.2, H * 0.19, m.cuerpo, m.nieve);
      pico(g2, cx, HOR, W * 0.3, H * 0.3, m.cuerpo, m.nieve);
    },
    cono({ g: g2, W, H, HOR, t }, m, cx) {
      const h = H * 0.34, w = W * 0.27;
      g2.fillStyle = m.cuerpo;
      g2.beginPath();
      g2.moveTo(cx - w, HOR);
      g2.quadraticCurveTo(cx - w * 0.25, HOR - h * 0.45, cx - w * 0.06, HOR - h);
      g2.lineTo(cx + w * 0.06, HOR - h);
      g2.quadraticCurveTo(cx + w * 0.25, HOR - h * 0.45, cx + w, HOR);
      g2.fill();
      g2.fillStyle = m.nieve;
      g2.beginPath();
      g2.moveTo(cx - w * 0.2, HOR - h * 0.6);
      g2.lineTo(cx - w * 0.06, HOR - h);
      g2.lineTo(cx + w * 0.06, HOR - h);
      g2.lineTo(cx + w * 0.2, HOR - h * 0.6);
      g2.lineTo(cx + w * 0.1, HOR - h * 0.66);
      g2.lineTo(cx, HOR - h * 0.58);
      g2.lineTo(cx - w * 0.1, HOR - h * 0.65);
      g2.fill();
      if (m.humo) for (let i = 0; i < 5; i++) {
        const k = (t * 0.07 + i * 0.2) % 1;
        elipse(g2, cx + k * w * 0.35 + Math.sin(i) * 6, HOR - h - k * H * 0.12, 10 + k * 28, 7 + k * 18, `rgba(235,235,240,${0.38 * (1 - k)})`);
      }
    },
    domo({ g: g2, W, H, HOR }, m, cx) {
      const h = H * 0.27, w = W * 0.42, gr = g2.createLinearGradient(0, HOR - h, 0, HOR);
      gr.addColorStop(0, m.nieve);
      gr.addColorStop(0.5, m.nieve);
      gr.addColorStop(0.62, m.cuerpo);
      gr.addColorStop(1, m.cuerpo);
      g2.fillStyle = gr;
      g2.beginPath();
      g2.moveTo(cx - w, HOR);
      g2.bezierCurveTo(cx - w * 0.55, HOR - h * 0.2, cx - w * 0.4, HOR - h, cx, HOR - h);
      g2.bezierCurveTo(cx + w * 0.4, HOR - h, cx + w * 0.55, HOR - h * 0.2, cx + w, HOR);
      g2.fill();
    },
    colinas({ g: g2, W, H, HOR }, m, cx) {
      for (const [dx, r, c] of [[-0.3, 0.26, m.cuerpo], [0.05, 0.34, "#76898f"], [0.34, 0.24, m.cuerpo]]) elipse(g2, cx + W * dx, HOR + H * 0.02, W * r, H * 0.2 * (r / 0.3), c);
    },
    selva({ g: g2, W, H, HOR }, m, cx) {
      g2.fillStyle = m.cuerpo;
      g2.beginPath();
      g2.moveTo(cx - W * 0.45, HOR);
      for (let i = 0; i <= 40; i++) {
        const x = cx - W * 0.45 + i / 40 * W * 0.9, k = Math.sin(i / 40 * Math.PI);
        g2.lineTo(x, HOR - H * 0.26 * Math.pow(k, 0.8) - (i % 2 ? 5 : 0));
      }
      g2.lineTo(cx + W * 0.45, HOR);
      g2.fill();
      g2.fillStyle = m.nieve;
      g2.globalAlpha = 0.35;
      for (let i = 0; i < 3; i++) g2.fillRect(cx - W * 0.3 + i * W * 0.22, HOR - H * (0.14 + 0.03 * i), W * 0.3, H * 0.015);
      g2.globalAlpha = 1;
    }
  };
  function dibMonte(c) {
    const m = c.pais.monte;
    MONTES[m.forma](c, m, c.W * m.x - c.cam.x * 4);
  }

  // src/javascript/render/laderas.js
  function contorno(g2, margen, base, alto, ancho) {
    g2.beginPath();
    g2.moveTo(-margen, base);
    g2.lineTo(-margen, base - alto);
    g2.bezierCurveTo(ancho * 0.35, base - alto * 1.05, ancho * 0.7, base - alto * 0.3, ancho, base);
    g2.closePath();
  }
  function parches(g2, colores, margen, base, alto, ancho) {
    const grosor = alto * 0.17;
    for (let j = -1; j < 8; j++) {
      const y = base - alto * 1.05 + j * grosor * 1.25, caida = alto * 0.8;
      g2.fillStyle = colores[(j + 8) % colores.length];
      g2.beginPath();
      g2.moveTo(-margen, y);
      g2.lineTo(ancho, y + caida);
      g2.lineTo(ancho, y + caida + grosor);
      g2.lineTo(-margen, y + grosor);
      g2.fill();
    }
  }
  function dibLaderas(c) {
    const { g: g2, W, H, HOR, cam, pais } = c, base = HOR + 2, margen = 220;
    const [lejana, cercana] = pais.colinas, [suelo, claro, oscuro] = pais.suelo;
    for (const lado of [-1, 1]) {
      g2.save();
      if (lado > 0) {
        g2.translate(W, 0);
        g2.scale(-1, 1);
      }
      g2.translate(-cam.x * 9 * lado, 0);
      g2.fillStyle = lejana;
      contorno(g2, margen, base, H * 0.19, W * 0.36);
      g2.fill();
      contorno(g2, margen, base, H * 0.14, W * 0.27);
      g2.fillStyle = cercana;
      g2.fill();
      g2.save();
      g2.clip();
      g2.globalAlpha = 0.6;
      parches(g2, [claro, suelo, oscuro, cercana], margen, base, H * 0.14, W * 0.27);
      g2.restore();
      g2.restore();
    }
  }

  // src/javascript/render/fondo.js
  function dibFondo(c) {
    const { g: g2, W, H, HOR, cam, pais, t } = c;
    const cielo = g2.createLinearGradient(0, 0, 0, HOR);
    for (const [p, col] of pais.cielo) cielo.addColorStop(p, col);
    g2.fillStyle = cielo;
    g2.fillRect(0, 0, W, HOR + 2);
    const sol = pais.sol;
    elipse(g2, W * sol.x, HOR - H * sol.y, H * sol.r, H * sol.r, sol.color);
    dibMonte(c);
    const colinas = (color, amp, k, f) => {
      g2.fillStyle = color;
      g2.beginPath();
      g2.moveTo(0, HOR + 2);
      for (let i = 0; i <= W; i += 16) g2.lineTo(i, HOR - amp * H * (0.55 + 0.45 * Math.sin((i + cam.x * k) * f) * Math.cos((i + cam.x * k) * f * 0.37)));
      g2.lineTo(W, HOR + 2);
      g2.fill();
    };
    colinas(pais.colinas[0], 0.07, 10, 6e-3);
    colinas(pais.colinas[1], 0.035, 22, 0.011);
    dibLaderas(c);
    const n = Math.min(7, pais.nubes), ancho = W * 1.5;
    for (let i = 0; i < n; i++) {
      const f = i * 0.618 % 1, x = ((i * 0.37 * ancho + t * (2 + i) - cam.x * 3) % ancho + ancho) % ancho - W * 0.25, y = HOR * (0.1 + 0.5 * f), w = W * (0.06 + 0.05 * (i * 0.37 % 1));
      elipse(g2, x, y + w * 0.12, w, w * 0.2, `rgba(${pais.nube},.22)`);
      elipse(g2, x, y, w * 0.9, w * 0.18, `rgba(${pais.nube},.5)`);
      elipse(g2, x - w * 0.25, y - w * 0.1, w * 0.5, w * 0.13, `rgba(${pais.nube},.6)`);
    }
  }
  function dibSuelo(c) {
    const { g: g2, W, H, F, HOR, cam, pais } = c, [base, claro, oscuro] = pais.suelo;
    g2.fillStyle = base;
    g2.fillRect(0, HOR, W, H - HOR);
    const paso = 14, z0 = Math.ceil(cam.z / paso) * paso;
    for (let k = 26; k >= 0; k--) {
      const z = z0 + k * paso, y = HOR + cam.y * F / (z - cam.z);
      g2.fillStyle = Math.floor(z / paso) % 2 ? claro : oscuro;
      g2.fillRect(0, y, W, H - y);
    }
    const bruma = g2.createLinearGradient(0, HOR, 0, HOR + H * 0.18);
    bruma.addColorStop(0, pais.bruma);
    bruma.addColorStop(1, pais.bruma.replace(/[\d.]+\)$/, "0)"));
    g2.fillStyle = bruma;
    g2.fillRect(0, HOR, W, H * 0.18);
  }

  // src/javascript/render/entidades/termica.js
  function dibTermica(c, t) {
    const { g: g2 } = c, zc = t.z + t.len / 2;
    if (zc - c.cam.z < 2) return;
    const a = proy(c, t.x - t.r, 0, zc), b = proy(c, t.x + t.r, 0, zc), cc = proy(c, t.x - t.r * 0.8, TECHO, zc), d = proy(c, t.x + t.r * 0.8, TECHO, zc);
    const gr = g2.createLinearGradient(0, a.y, 0, cc.y);
    gr.addColorStop(0, "rgba(255,214,130,.38)");
    gr.addColorStop(1, "rgba(255,214,130,0)");
    g2.fillStyle = gr;
    g2.beginPath();
    g2.moveTo(a.x, a.y);
    g2.lineTo(b.x, b.y);
    g2.lineTo(d.x, d.y);
    g2.lineTo(cc.x, cc.y);
    g2.fill();
    const m = proy(c, t.x, 0, zc);
    g2.strokeStyle = "rgba(255,226,150,.85)";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.ellipse(m.x, m.y, t.r * m.s, t.r * m.s * 0.28, 0, 0, 6.2832);
    g2.stroke();
    for (let i = 0; i < 6; i++) {
      const yy = (c.t * 4 + i * 5) % TECHO, q = proy(c, t.x + Math.sin(i * 2.1 + yy) * t.r * 0.6, yy, zc);
      elipse(g2, q.x, q.y, Math.max(1, 0.12 * q.s), Math.max(1, 0.12 * q.s), "rgba(255,238,175,.85)");
    }
  }

  // src/javascript/render/entidades/gallinazo.js
  function dibGallinazo(g2, x, y, w, fase) {
    const a = Math.sin(fase * 4) * w * 0.22;
    g2.fillStyle = "#121214";
    for (const d of [-1, 1]) {
      g2.beginPath();
      g2.moveTo(x, y);
      g2.quadraticCurveTo(x + d * w * 0.55, y - w * 0.42 + a, x + d * w * 1.25, y - w * 0.05 + a * 1.5);
      g2.quadraticCurveTo(x + d * w * 0.7, y + w * 0.1, x, y + w * 0.22);
      g2.fill();
    }
    elipse(g2, x, y + w * 0.08, w * 0.17, w * 0.24, "#0b0b0d");
    elipse(g2, x, y - w * 0.12, w * 0.08, w * 0.08, "#4a3a38");
  }

  // src/javascript/render/entidades/carrona.js
  var PIELES = [["#6a4a35", "#4a3223"], ["#3a2e28", "#241c18"], ["#8b6a4a", "#5e442d"], ["#c9bfa6", "#968c76"]];
  function dibCarrona(c, o) {
    if (o.hecho || o.z - c.cam.z < 1.5) return;
    const { g: g2 } = c, q = proy(c, o.x, 0, o.z), u = q.s, x = q.x, y = q.y, [piel, sombra2] = PIELES[Math.floor((o.v || 0) * PIELES.length) % PIELES.length];
    const carne = o.veneno ? ["#6e3b32", "#8c5a48", "#a77c62"] : ["#6f1a1a", "#a02b2a", "#cf564d"];
    elipse(g2, x, y, 1.65 * u, 0.4 * u, "rgba(0,0,0,.3)");
    g2.strokeStyle = "#d9d0b8";
    g2.lineCap = "round";
    for (const [dx, dy, ex, ey] of [[0.55, 0.45, 0.85, 1.2], [0.85, 0.42, 1.25, 1.05], [-0.7, 0.45, -1.05, 1.15]]) {
      g2.lineWidth = Math.max(1, 0.09 * u);
      g2.beginPath();
      g2.moveTo(x + dx * u, y - dy * u);
      g2.lineTo(x + ex * u, y - ey * u);
      g2.stroke();
      elipse(g2, x + ex * u, y - ey * u, 0.07 * u, 0.06 * u, "#2a2118");
    }
    const poli = (pts, color, dx = 0, dy = 0, k = 1) => {
      g2.fillStyle = color;
      g2.beginPath();
      pts.forEach(([a, b], n) => g2[n ? "lineTo" : "moveTo"](x + (dx + a * k) * u, y + (dy + b * k) * u));
      g2.closePath();
      g2.fill();
    };
    poli([[-1.35, -0.18], [-1.15, -0.8], [-0.5, -1.02], [0.3, -1], [1.1, -0.85], [1.4, -0.35], [1.2, -0.1], [-0.2, -0.05]], sombra2);
    poli([[-1.3, -0.3], [-1.1, -0.85], [-0.45, -1.06], [0.35, -1.04], [1.05, -0.9], [1.32, -0.4], [0.9, -0.22], [-0.3, -0.2]], piel);
    poli([[0.78, -0.5], [1.05, -0.72], [1.25, -0.42], [1, -0.3]], "#dcc2a6");
    elipse(g2, x - 1.42 * u, y - 0.42 * u, 0.38 * u, 0.25 * u, piel);
    elipse(g2, x - 1.65 * u, y - 0.64 * u, 0.1 * u, 0.15 * u, sombra2);
    elipse(g2, x - 1.62 * u, y - 0.44 * u, 0.05 * u, 0.05 * u, "#1a1210");
    const hueco = [[-0.8, -0.68], [-0.62, -0.93], [-0.15, -1], [0.42, -0.96], [0.82, -0.78], [0.7, -0.55], [0.2, -0.47], [-0.4, -0.5]];
    poli(hueco, carne[0], 0, 0);
    poli(hueco, carne[1], 0, -0.02, 0.82);
    poli(hueco, carne[2], -0.12, -0.06, 0.5);
    g2.strokeStyle = o.veneno ? "rgba(200,170,150,.35)" : "rgba(255,170,160,.45)";
    g2.lineWidth = Math.max(1, 0.03 * u);
    for (const [a, b] of [[-0.4, -0.86], [0, -0.9], [0.4, -0.84], [0.1, -0.72]]) {
      g2.beginPath();
      g2.moveTo(x + a * u, y + b * u);
      g2.quadraticCurveTo(x + (a + 0.15) * u, y + (b - 0.05) * u, x + (a + 0.3) * u, y + (b + 0.04) * u);
      g2.stroke();
    }
    for (const [dx, dy] of [[0.5, -0.9], [0.7, -0.74], [-0.6, -0.9]]) elipse(g2, x + dx * u, y + dy * u, 0.1 * u, 0.035 * u, "#eadcb6");
    for (let i = 0; i < 5; i++) {
      const rx = -0.55 + i * 0.3;
      g2.strokeStyle = "rgba(70,15,15,.8)";
      g2.lineWidth = Math.max(1, 0.1 * u);
      g2.beginPath();
      g2.moveTo(x + (rx + 0.04) * u, y - 0.5 * u);
      g2.quadraticCurveTo(x + (rx + 0.18) * u, y - 1.28 * u, x + (rx + 0.36) * u, y - 0.58 * u);
      g2.stroke();
      g2.strokeStyle = "#f1e8cf";
      g2.lineWidth = Math.max(1, 0.075 * u);
      g2.beginPath();
      g2.moveTo(x + rx * u, y - 0.52 * u);
      g2.quadraticCurveTo(x + (rx + 0.14) * u, y - 1.26 * u, x + (rx + 0.32) * u, y - 0.6 * u);
      g2.stroke();
    }
    if (!o.veneno) elipse(g2, x - 0.45 * u, y - 0.8 * u, 0.2 * u, 0.04 * u, "rgba(255,215,205,.6)");
    if (o.veneno) return;
    for (let i = 0; i < 6; i++) {
      const a = c.t * 6 + i * 1.1, r = Math.max(0.8, 0.028 * u);
      elipse(g2, x + Math.cos(a) * 0.95 * u, y - 1 * u + Math.sin(a * 1.3) * 0.3 * u, r, r, "#111");
    }
    for (let i = 0; i < 3; i++) {
      const a = c.t * 1.5 + i * 2.1, bz = o.z + Math.sin(a) * 2.2;
      if (bz - c.cam.z < 2) continue;
      const b = proy(c, o.x + Math.cos(a) * 2.2, 6 + i * 1.2, bz);
      dibGallinazo(g2, b.x, b.y, Math.max(4, 0.5 * b.s), c.t + i);
    }
  }

  // src/javascript/render/entidades/cable.js
  function dibCable(c, o) {
    if (o.z - c.cam.z < 1.5) return;
    const { g: g2 } = c, a = proy(c, -17, o.y, o.z), b = proy(c, 17, o.y, o.z), m = proy(c, 0, o.y - 1.5, o.z);
    g2.strokeStyle = "#2a2f33";
    g2.lineWidth = Math.max(2, 0.5 * a.s);
    for (const x of [-17, 17]) {
      const s0 = proy(c, x, 0, o.z), s1 = proy(c, x, o.y + 2.5, o.z);
      g2.beginPath();
      g2.moveTo(s0.x, s0.y);
      g2.lineTo(s1.x, s1.y);
      g2.stroke();
    }
    g2.strokeStyle = "#0d0d0d";
    g2.lineWidth = Math.max(1.5, 0.07 * a.s);
    g2.beginPath();
    g2.moveTo(a.x, a.y);
    g2.quadraticCurveTo(m.x, m.y, b.x, b.y);
    g2.stroke();
    for (const x of [-6, 0, 6]) {
      const q = proy(c, x, o.y - 0.75, o.z);
      elipse(g2, q.x, q.y, Math.max(2, 0.3 * q.s), Math.max(2, 0.3 * q.s), "#ff7a1a");
    }
  }

  // src/javascript/render/entidades/condorSprites.js
  var FOT = 256;
  var COLS = 4;
  var N2 = 16;
  var A_MAX = 0.55;
  var PX_POR_U = 229 / (2 * 0.98 * 1.45);
  function indiceFotograma(A2) {
    const s = Math.max(-1, Math.min(1, A2 / A_MAX));
    return (Math.round(Math.asin(s) * N2 / (2 * Math.PI)) % N2 + N2) % N2;
  }
  var SIN_SPRITES = typeof location !== "undefined" && new URLSearchParams(location.search).has("sinsprites");
  function cargar(tipo, sexo) {
    if (typeof Image === "undefined" || SIN_SPRITES) return null;
    const h = { img: new Image(), listo: false };
    h.img.onload = () => {
      h.listo = true;
    };
    const prefijo = tipo ? `condor_${tipo}_${sexo}` : `condor_${sexo}`;
    h.img.src = `img/sprites/${prefijo}.png`;
    return h;
  }
  var hojas = {
    vuelo: { macho: cargar(null, "macho"), hembra: cargar(null, "hembra") },
    aterrizaje: { macho: cargar("aterrizaje", "macho"), hembra: cargar("aterrizaje", "hembra") },
    caminar: { macho: cargar("caminar", "macho"), hembra: cargar("caminar", "hembra") }
  };
  function dibujarSprite(g2, sexo, A2, u) {
    const h = hojas.vuelo[sexo];
    if (!h || !h.listo) return false;
    const f = indiceFotograma(A2), w = FOT * (u / PX_POR_U);
    g2.imageSmoothingEnabled = true;
    g2.imageSmoothingQuality = "high";
    g2.drawImage(h.img, f % COLS * FOT, Math.floor(f / COLS) * FOT, FOT, FOT, -w / 2, -w / 2, w, w);
    return true;
  }
  function dibujarSpriteAterrizaje(g2, sexo, progreso, u) {
    if (progreso >= 0.5) return dibujarSpritePosado(g2, sexo, u);
    const h = hojas.aterrizaje[sexo];
    if (!h || !h.listo) return false;
    const f = Math.max(0, Math.min(5, Math.floor(progreso / 0.5 * 5 + 0.5)));
    const w = FOT * (u / PX_POR_U);
    g2.imageSmoothingEnabled = true;
    g2.imageSmoothingQuality = "high";
    g2.drawImage(h.img, f % COLS * FOT, Math.floor(f / COLS) * FOT, FOT, FOT, -w / 2, -w / 2, w, w);
    return true;
  }
  function dibujarSpritePosado(g2, sexo, u) {
    return dibujarSpriteCaminar(g2, sexo, 0, u);
  }
  function dibujarSpriteCaminar(g2, sexo, fase, u) {
    const h = hojas.caminar[sexo];
    if (!h || !h.listo) return false;
    const f = (Math.floor(fase * N2) % N2 + N2) % N2;
    const w = FOT * (u / PX_POR_U);
    g2.imageSmoothingEnabled = true;
    g2.imageSmoothingQuality = "high";
    g2.drawImage(h.img, f % COLS * FOT, Math.floor(f / COLS) * FOT, FOT, FOT, -w / 2, -w / 2, w, w);
    return true;
  }

  // src/javascript/render/entidades/condor.js
  var PAL = {
    macho: { cuerpo: "#1b1b20", ala: "#14141a", parche: "#f0eee7", parcheDe: 0.3, parcheA: 0.8, cabeza: "#b24a3a", escala: 1 },
    hembra: { cuerpo: "#2b2427", ala: "#231d20", parche: "#d6cec2", parcheDe: 0.42, parcheA: 0.7, cabeza: "#a23c32", escala: 0.88 }
  };
  function ala(g2, d, u, L, A2, pal) {
    const y = (k) => -A2 * L * k;
    g2.fillStyle = pal.ala;
    g2.beginPath();
    g2.moveTo(d * 0.16 * u, -0.1 * u);
    g2.lineTo(d * 0.55 * L, y(0.55) - 0.16 * u);
    g2.lineTo(d * 0.98 * L, y(0.98) - 0.05 * u);
    for (let i = 0; i <= 5; i++) {
      const k = 0.98 - 0.085 * i, base = (0.1 + 0.05 * i) * u;
      g2.lineTo(d * L * k, y(k) + base);
      g2.lineTo(d * L * (k - 0.045), y(k - 0.045) + base - 0.1 * u);
    }
    g2.lineTo(d * 0.42 * L, y(0.42) + 0.33 * u);
    g2.lineTo(d * 0.2 * u, 0.38 * u);
    g2.closePath();
    g2.fill();
    g2.fillStyle = pal.parche;
    g2.beginPath();
    const a = pal.parcheDe, b = pal.parcheA;
    g2.moveTo(d * a * L, y(a) + 0.1 * u);
    g2.lineTo(d * b * L, y(b) + 0.03 * u);
    g2.lineTo(d * (b + 0.02) * L, y(b) + 0.17 * u);
    g2.lineTo(d * (a + 0.04) * L, y(a) + 0.27 * u);
    g2.fill();
    g2.strokeStyle = "rgba(255,255,255,.12)";
    g2.lineWidth = Math.max(1, 0.012 * L);
    for (let i = 1; i <= 5; i++) {
      const k = 0.98 - 0.085 * i;
      g2.beginPath();
      g2.moveTo(d * L * (k + 0.05), y(k + 0.05) + 0.02 * u);
      g2.lineTo(d * L * (k - 0.02), y(k) + (0.12 + 0.05 * i) * u);
      g2.stroke();
    }
  }
  function dibujarCondor(g2, x, y, u, { sexo = "macho", A: A2 = 0.05, inclinacion = 0, plegado = false, aterrizando = null, caminando = null } = {}) {
    const pal = PAL[sexo];
    u *= pal.escala;
    g2.save();
    g2.translate(x, y);
    g2.rotate(inclinacion);
    if (aterrizando !== null && dibujarSpriteAterrizaje(g2, sexo, aterrizando, u)) {
      g2.restore();
      return;
    }
    if (caminando !== null && dibujarSpriteCaminar(g2, sexo, caminando, u)) {
      g2.restore();
      return;
    }
    if (plegado && dibujarSpritePosado(g2, sexo, u)) {
      g2.restore();
      return;
    }
    if (!plegado && dibujarSprite(g2, sexo, A2, u)) {
      g2.restore();
      return;
    }
    if (plegado || aterrizando !== null) {
      elipse(g2, 0, 0.18 * u, 0.34 * u, 0.5 * u, pal.cuerpo);
      for (const d of [-1, 1]) {
        elipse(g2, d * 0.2 * u, 0.2 * u, 0.13 * u, 0.44 * u, pal.ala);
        elipse(g2, d * 0.2 * u, 0.1 * u, 0.04 * u, 0.2 * u, pal.parche);
      }
    } else {
      const L = 1.45 * u;
      ala(g2, -1, u, L, A2, pal);
      ala(g2, 1, u, L, A2, pal);
      g2.fillStyle = "#101014";
      g2.beginPath();
      g2.moveTo(-0.14 * u, 0.4 * u);
      g2.lineTo(0.14 * u, 0.4 * u);
      g2.lineTo(0.22 * u, 0.82 * u);
      g2.lineTo(-0.22 * u, 0.82 * u);
      g2.fill();
      elipse(g2, 0, 0.1 * u, 0.22 * u, 0.4 * u, pal.cuerpo);
    }
    const cy = plegado ? -0.36 * u : -0.28 * u;
    elipse(g2, 0, cy, 0.21 * u, 0.09 * u, "#f3f0e6");
    elipse(g2, 0, cy + 0.03 * u, 0.17 * u, 0.05 * u, "#fff");
    elipse(g2, 0, cy - 0.12 * u, 0.07 * u, 0.1 * u, pal.cabeza);
    const r = sexo === "macho" ? 0.115 : 0.095;
    elipse(g2, 0, cy - 0.22 * u, r * u, r * u, pal.cabeza);
    elipse(g2, -r * 0.3 * u, cy - 0.25 * u, r * 0.35 * u, r * 0.3 * u, "rgba(255,255,255,.18)");
    if (sexo === "macho") {
      elipse(g2, 0, cy - 0.34 * u, 0.045 * u, 0.085 * u, "#6e2b27");
      elipse(g2, -0.012 * u, cy - 0.37 * u, 0.015 * u, 0.04 * u, "#a24a42");
    }
    g2.restore();
  }
  function dibCondor(c, p) {
    const { g: g2 } = c, q = proy(c, p.x, p.y, p.z), sh = proy(c, p.x, 0, p.z), tiempo = c.t;
    elipse(g2, sh.x, sh.y, 1.3 * sh.s, 0.3 * sh.s, "rgba(0,0,0," + clamp(0.35 - p.y * 0.01, 0.1, 0.35) + ")");
    if (p.invul > 0 && Math.floor(tiempo * 12) % 2 === 0) return;
    const A2 = p.aleteo > 0 ? Math.sin(tiempo * 22) * 0.55 : p.enTermica ? 0.12 : 0.04 + Math.sin(tiempo * 2) * 0.03;
    const ater = p.tAterrizaje !== void 0 ? clamp(p.tAterrizaje / 0.8, 0, 1) : null;
    const cam = p.suelo && p.tAterrizaje === void 0 ? tiempo * 2.5 : p.tCaminar !== void 0 ? p.tCaminar : null;
    dibujarCondor(g2, q.x, q.y, q.s, {
      sexo: p.sexo,
      A: A2,
      inclinacion: clamp(p.vx * 0.035, -0.35, 0.35),
      aterrizando: ater,
      caminando: cam
    });
  }
  function dibCompa(c, o) {
    const dz = o.z - c.cam.z;
    if (dz < 2.5) return;
    const q = proy(c, o.x, o.y, o.z), sh = proy(c, o.x, 0, o.z);
    elipse(c.g, sh.x, sh.y, 1.1 * sh.s, 0.25 * sh.s, "rgba(0,0,0,.2)");
    dibujarCondor(c.g, q.x, q.y, q.s, { sexo: "hembra", A: 0.08 + Math.sin(c.t * 1.8) * 0.03, inclinacion: clamp(o.vx * 0.04, -0.3, 0.3) });
  }

  // src/javascript/render/entidades/nido.js
  var ANCHO_RISCO = 36;
  var ALTO_RISCO = 38;
  var GRIETAS = [-23, -15, -6, 8, 17, 27];
  var PIEDRAS = [-31, -24, -19, 17, 22, 29, 34];
  var MATAS = [-28, -20, 14, 25, 32];
  var perfil = (x) => Math.max(0.5, ALTO_RISCO * (1 - (Math.abs(x) / ANCHO_RISCO) ** 1.5) + 3 * Math.sin(x * 1.7) + 2 * Math.sin(x * 0.55 + 1));
  function risco(c, z) {
    const { g: g2 } = c, P2 = (x, y) => proy(c, x, y, z), pt = (x, y) => {
      const p = P2(x, y);
      return [p.x, p.y];
    };
    const xs = Array.from({ length: 49 }, (_, i) => -ANCHO_RISCO + i * 1.5);
    const silueta = [pt(-ANCHO_RISCO, 0), ...xs.map((x) => pt(x, perfil(x))), pt(ANCHO_RISCO, 0)];
    const izq = P2(-ANCHO_RISCO, 0), der = P2(ANCHO_RISCO, 0), luz = g2.createLinearGradient(izq.x, 0, der.x, 0);
    luz.addColorStop(0, "#7d6d5e");
    luz.addColorStop(0.5, "#6a5b50");
    luz.addColorStop(1, "#4b3f37");
    g2.save();
    g2.beginPath();
    silueta.forEach(([x, y], i) => g2[i ? "lineTo" : "moveTo"](x, y));
    g2.closePath();
    g2.fillStyle = luz;
    g2.fill();
    g2.clip();
    [5, 11, 17, 24, 31].forEach((h, i) => poligono(g2, i % 2 ? "rgba(255,235,210,.08)" : "rgba(0,0,0,.15)", [pt(-ANCHO_RISCO, h), pt(ANCHO_RISCO, h + 2.5), pt(ANCHO_RISCO, h + 4.5), pt(-ANCHO_RISCO, h + 2)]));
    g2.strokeStyle = "rgba(0,0,0,.28)";
    g2.lineWidth = Math.max(1, 0.12 * P2(0, 0).s);
    GRIETAS.forEach((x, i) => {
      const a = P2(x, 4 + i * 2), b = P2(x + 1.1, 15 + i * 3);
      g2.beginPath();
      g2.moveTo(a.x, a.y);
      g2.lineTo(b.x, b.y);
      g2.stroke();
    });
    g2.restore();
    for (const x of PIEDRAS) {
      const p = P2(x, 0.3);
      elipse(g2, p.x, p.y, 1.3 * p.s, 0.6 * p.s, "#6f655c");
    }
    for (const x of MATAS) {
      const p = P2(x, 0.6);
      elipse(g2, p.x, p.y, 1.8 * p.s, 0.9 * p.s, "#55703f");
      elipse(g2, p.x - 0.4 * p.s, p.y - 0.4 * p.s, 1.1 * p.s, 0.6 * p.s, "#7a9a58");
    }
  }
  function repisa(c, z) {
    const { g: g2 } = c, P2 = (x, y2) => proy(c, x, y2, z), pt = (x, y2) => {
      const p = P2(x, y2);
      return [p.x, p.y];
    }, y = NIDO_ALTO - 1;
    poligono(g2, "#5a4a3c", [pt(-9, y), pt(9, y), pt(7, y - 2.4), pt(-7, y - 2.4)]);
    poligono(g2, "#a08a6c", [pt(-9.6, y + 0.1), pt(9.6, y + 0.1), pt(9, y - 0.35), pt(-9, y - 0.35)]);
    g2.strokeStyle = "#8a9a4a";
    g2.lineWidth = Math.max(1, 0.1 * P2(0, 0).s);
    g2.lineCap = "round";
    for (const x of [-9, -8.2, 8.3, 9.1]) for (const d of [-0.3, 0, 0.3]) {
      const a = P2(x, y + 0.1), b = P2(x + d, y + 1);
      g2.beginPath();
      g2.moveTo(a.x, a.y);
      g2.lineTo(b.x, b.y);
      g2.stroke();
    }
  }
  function dibNido(c, o) {
    if (o.z - c.cam.z < 1.5) return;
    const { g: g2 } = c;
    risco(c, o.z);
    repisa(c, o.z);
    const n = proy(c, 0, NIDO_ALTO + 0.4, o.z);
    elipse(g2, n.x, n.y - 0.6 * n.s, 4.5 * n.s, 2.2 * n.s, "rgba(0,0,0,.22)");
    elipse(g2, n.x, n.y, 2.2 * n.s, 0.7 * n.s, "#a58b5a");
    elipse(g2, n.x, n.y + 0.1 * n.s, 1.7 * n.s, 0.45 * n.s, "#8a7248");
    elipse(g2, n.x - 0.5 * n.s, n.y - 0.2 * n.s, 0.25 * n.s, 0.35 * n.s, "#f5f1e6");
    elipse(g2, n.x - 0.57 * n.s, n.y - 0.3 * n.s, 0.07 * n.s, 0.1 * n.s, "rgba(255,255,255,.7)");
    const h = proy(c, 1.2, NIDO_ALTO + 1.5, o.z);
    dibujarCondor(g2, h.x, h.y, h.s * 0.9, { sexo: "hembra", plegado: true });
  }

  // src/javascript/render/entidades/decorPueblo.js
  var CLASES_PUEBLO = {
    casa(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s, v = o.v, P2 = (x, y) => [q.x + x * u, q.y - y * u];
      const [pared, sombra2, techo] = v < 0.34 ? ["#efe4cc", "#c9bc9f", "#a8452b"] : v < 0.67 ? ["#cfa874", "#a8855a", "#9c3f2a"] : ["#b8654a", "#94513b", "#7f8b93"];
      elipse(g2, q.x, q.y, 2.1 * u, 0.35 * u, "rgba(0,0,0,.25)");
      poligono(g2, pared, [P2(-1.6, 0), P2(1.6, 0), P2(1.6, 1.7), P2(-1.6, 1.7)]);
      poligono(g2, sombra2, [P2(0.8, 0), P2(1.6, 0), P2(1.6, 1.7), P2(0.8, 1.7)]);
      if (v > 0.5) poligono(g2, "#6b5a4c", [P2(0.9, 2.4), P2(1.25, 2.4), P2(1.25, 3.4), P2(0.9, 3.4)]);
      poligono(g2, techo, [P2(-2, 1.55), P2(2, 1.55), P2(1.35, 3), P2(-1.35, 3)]);
      poligono(g2, "rgba(255,255,255,.14)", [P2(-1.35, 3), P2(1.35, 3), P2(1.2, 2.75), P2(-1.2, 2.75)]);
      poligono(g2, "rgba(0,0,0,.2)", [P2(-1.6, 1.55), P2(1.6, 1.55), P2(1.6, 1.35), P2(-1.6, 1.35)]);
      poligono(g2, "#3b2a1c", [P2(-0.95, 0), P2(-0.3, 0), P2(-0.3, 1.15), P2(-0.95, 1.15)]);
      poligono(g2, "#2f4256", [P2(0.05, 0.75), P2(0.6, 0.75), P2(0.6, 1.25), P2(0.05, 1.25)]);
      poligono(g2, "#9ec3d6", [P2(0.1, 0.8), P2(0.55, 0.8), P2(0.55, 1.2), P2(0.1, 1.2)]);
    },
    persona(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s, v = o.v, i = Math.floor(v * 6), mujer = i > 2, k = i % 3, P2 = (x, y) => [q.x + x * u, q.y - y * u];
      const color = ["#b83a2e", "#2f5d8a", "#4a7a3a"][k];
      elipse(g2, q.x, q.y, 0.5 * u, 0.12 * u, "rgba(0,0,0,.25)");
      if (mujer) {
        poligono(g2, "#26364f", [P2(-0.28, 0.75), P2(0.28, 0.75), P2(0.5, 0.1), P2(-0.5, 0.1)]);
        poligono(g2, "#c2417a", [P2(-0.5, 0.1), P2(0.5, 0.1), P2(0.52, 0), P2(-0.52, 0)]);
        poligono(g2, "#f3efe6", [P2(-0.24, 1.2), P2(0.24, 1.2), P2(0.28, 0.75), P2(-0.28, 0.75)]);
        poligono(g2, color, [P2(-0.34, 1.2), P2(0.34, 1.2), P2(0.3, 0.92), P2(-0.3, 0.92)]);
        if (k === 0) poligono(g2, "#d9c28a", [P2(-0.3, 1.3), P2(0.3, 1.3), P2(0.34, 1), P2(-0.34, 1)]);
      } else {
        poligono(g2, "#3a3a4a", [P2(-0.2, 0.7), P2(-0.03, 0.7), P2(-0.03, 0), P2(-0.2, 0)]);
        poligono(g2, "#3a3a4a", [P2(0.03, 0.7), P2(0.2, 0.7), P2(0.2, 0), P2(0.03, 0)]);
        poligono(g2, color, [P2(-0.26, 1.2), P2(0.26, 1.2), P2(0.44, 0.55), P2(-0.44, 0.55)]);
        poligono(g2, "rgba(255,255,255,.35)", [P2(-0.4, 0.66), P2(0.4, 0.66), P2(0.44, 0.55), P2(-0.44, 0.55)]);
      }
      elipse(g2, q.x, q.y - 1.36 * u, 0.15 * u, 0.17 * u, "#c98b5e");
      const sombrero = mujer ? "#efe6cf" : "#3b332c";
      elipse(g2, q.x, q.y - 1.48 * u, 0.36 * u, 0.07 * u, sombrero);
      poligono(g2, sombrero, [P2(-0.17, 1.48), P2(0.17, 1.48), P2(0.13, 1.72), P2(-0.13, 1.72)]);
    },
    oveja(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s * 0.9, d = o.dir;
      elipse(g2, q.x, q.y, 0.9 * u, 0.16 * u, "rgba(0,0,0,.22)");
      g2.strokeStyle = "#3d332b";
      g2.lineWidth = Math.max(1, 0.1 * u);
      g2.lineCap = "round";
      for (const dx of [-0.4, -0.2, 0.25, 0.45]) {
        g2.beginPath();
        g2.moveTo(q.x + dx * u, q.y - 0.5 * u);
        g2.lineTo(q.x + dx * u, q.y);
        g2.stroke();
      }
      for (const [dx, dy, r] of [[-0.35, 0.8, 0.42], [0.35, 0.8, 0.42], [0, 0.95, 0.45], [0, 0.7, 0.45]]) elipse(g2, q.x + dx * u, q.y - dy * u, r * u, r * 0.8 * u, "#ece6d6");
      elipse(g2, q.x, q.y - 0.62 * u, 0.7 * u, 0.2 * u, "rgba(0,0,0,.08)");
      elipse(g2, q.x + d * 0.65 * u, q.y - 0.82 * u, 0.2 * u, 0.17 * u, "#3d332b");
    },
    vaca(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s * 0.95, d = o.dir, blanca = o.v < 0.5, cuerpo = blanca ? "#f1ede4" : "#3a3532", mancha = blanca ? "#2b2724" : "#e9e3d6";
      elipse(g2, q.x, q.y, 1.2 * u, 0.2 * u, "rgba(0,0,0,.22)");
      g2.strokeStyle = "#2b2724";
      g2.lineWidth = Math.max(1, 0.14 * u);
      g2.lineCap = "round";
      for (const dx of [-0.65, -0.4, 0.45, 0.7]) {
        g2.beginPath();
        g2.moveTo(q.x + dx * u, q.y - 0.7 * u);
        g2.lineTo(q.x + dx * u, q.y);
        g2.stroke();
      }
      g2.lineWidth = Math.max(1, 0.06 * u);
      g2.beginPath();
      g2.moveTo(q.x - d * 0.95 * u, q.y - 1.15 * u);
      g2.lineTo(q.x - d * 1.05 * u, q.y - 0.5 * u);
      g2.stroke();
      elipse(g2, q.x, q.y - 1.05 * u, 1 * u, 0.52 * u, cuerpo);
      elipse(g2, q.x - 0.3 * u, q.y - 1.15 * u, 0.32 * u, 0.22 * u, mancha);
      elipse(g2, q.x + 0.35 * u, q.y - 0.9 * u, 0.26 * u, 0.2 * u, mancha);
      elipse(g2, q.x + d * 1.05 * u, q.y - 1.25 * u, 0.3 * u, 0.24 * u, cuerpo);
      elipse(g2, q.x + d * 1.25 * u, q.y - 1.15 * u, 0.14 * u, 0.1 * u, "#d9a0a0");
    },
    muro(c, o) {
      const { g: g2 } = c, d = 3.2, cerca = o.z - d, lejos = o.z + d;
      if (cerca - c.cam.z < 2) return;
      const pt = (h, z) => {
        const p = proy(c, o.x, h, z);
        return [p.x, p.y];
      };
      poligono(g2, "#857f73", [pt(0, cerca), pt(0, lejos), pt(0.9, lejos), pt(0.9, cerca)]);
      g2.strokeStyle = "rgba(0,0,0,.22)";
      g2.lineWidth = Math.max(1, 0.05 * proy(c, o.x, 0, o.z).s);
      for (const h of [0.3, 0.6]) {
        const [ax, ay] = pt(h, cerca), [bx, by] = pt(h, lejos);
        g2.beginPath();
        g2.moveTo(ax, ay);
        g2.lineTo(bx, by);
        g2.stroke();
      }
      poligono(g2, "#a39d90", [pt(0.9, cerca), pt(0.9, lejos), pt(1, lejos), pt(1, cerca)]);
    }
  };

  // src/javascript/render/entidades/decor.js
  function elipseSuelo(c, x, z, rx, rz) {
    if (z - rz - c.cam.z < 2) return null;
    const i = proy(c, x - rx, 0, z), d = proy(c, x + rx, 0, z), cerca = proy(c, x, 0, z - rz), lejos = proy(c, x, 0, z + rz);
    return { x: (i.x + d.x) / 2, y: (cerca.y + lejos.y) / 2, rx: (d.x - i.x) / 2, ry: (cerca.y - lejos.y) / 2 };
  }
  var CLASES = {
    ...CLASES_PUEBLO,
    frailejon(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s, h = 1.9 * u;
      elipse(g2, q.x, q.y, 0.7 * u, 0.15 * u, "rgba(0,0,0,.2)");
      g2.strokeStyle = "#6b5a3a";
      g2.lineWidth = Math.max(1, 0.3 * u);
      g2.beginPath();
      g2.moveTo(q.x, q.y);
      g2.lineTo(q.x, q.y - h);
      g2.stroke();
      elipse(g2, q.x, q.y - h * 0.55, 0.36 * u, h * 0.4, "#8a7a4c");
      elipse(g2, q.x, q.y - h, 0.85 * u, 0.5 * u, "#7f9a72");
      elipse(g2, q.x, q.y - h - 0.1 * u, 0.6 * u, 0.35 * u, "#b9cc9a");
      elipse(g2, q.x, q.y - h - 0.15 * u, 0.25 * u, 0.15 * u, "#e9f0c8");
    },
    pajonal(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s;
      g2.lineWidth = Math.max(1, 0.1 * u);
      g2.lineCap = "round";
      for (let i = -2; i <= 2; i++) {
        g2.strokeStyle = ["#8a8f4a", "#b0a55a", "#6f7a3c"][(i + 2) % 3];
        g2.beginPath();
        g2.moveTo(q.x + i * 0.12 * u, q.y);
        g2.quadraticCurveTo(q.x + i * 0.22 * u, q.y - 0.45 * u, q.x + i * 0.38 * u, q.y - (0.7 + (i & 1 ? 0.22 : 0)) * u);
        g2.stroke();
      }
    },
    roca(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s * 0.9;
      elipse(g2, q.x, q.y, 1.1 * u, 0.2 * u, "rgba(0,0,0,.25)");
      const P2 = [[-1, 0], [-0.8, -0.7], [-0.2, -1], [0.6, -0.8], [1, 0]];
      g2.fillStyle = "#6f6c68";
      g2.beginPath();
      P2.forEach(([a, b], i) => g2[i ? "lineTo" : "moveTo"](q.x + a * u, q.y + b * u));
      g2.fill();
      g2.fillStyle = "#928e86";
      g2.beginPath();
      g2.moveTo(q.x - u, q.y);
      g2.lineTo(q.x - 0.8 * u, q.y - 0.7 * u);
      g2.lineTo(q.x - 0.2 * u, q.y - u);
      g2.lineTo(q.x - 0.1 * u, q.y - 0.3 * u);
      g2.fill();
    },
    quenua(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s;
      elipse(g2, q.x, q.y, 1.1 * u, 0.2 * u, "rgba(0,0,0,.22)");
      g2.strokeStyle = "#7a4a33";
      g2.lineCap = "round";
      g2.lineWidth = Math.max(1.5, 0.3 * u);
      g2.beginPath();
      g2.moveTo(q.x, q.y);
      g2.quadraticCurveTo(q.x - 0.3 * u, q.y - 1.2 * u, q.x + 0.1 * u, q.y - 2 * u);
      g2.stroke();
      g2.lineWidth = Math.max(1, 0.16 * u);
      g2.beginPath();
      g2.moveTo(q.x - 0.1 * u, q.y - 1.2 * u);
      g2.lineTo(q.x - 0.7 * u, q.y - 1.9 * u);
      g2.stroke();
      elipse(g2, q.x - 0.5 * u, q.y - 2.1 * u, 0.7 * u, 0.5 * u, "#3b5a30");
      elipse(g2, q.x + 0.4 * u, q.y - 2.4 * u, 0.85 * u, 0.55 * u, "#4d6b3a");
      elipse(g2, q.x - 0.1 * u, q.y - 2.7 * u, 0.7 * u, 0.4 * u, "#6f8e4a");
    },
    arbol(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s;
      elipse(g2, q.x, q.y, 1.3 * u, 0.25 * u, "rgba(0,0,0,.25)");
      g2.strokeStyle = "#4a3a2a";
      g2.lineWidth = Math.max(1.5, 0.35 * u);
      g2.beginPath();
      g2.moveTo(q.x, q.y);
      g2.lineTo(q.x, q.y - 3.2 * u);
      g2.stroke();
      elipse(g2, q.x, q.y - 3.3 * u, 1.6 * u, 1 * u, "#2a5233");
      elipse(g2, q.x - 0.6 * u, q.y - 3.8 * u, 1.1 * u, 0.8 * u, "#357042");
      elipse(g2, q.x + 0.6 * u, q.y - 3.7 * u, 1 * u, 0.7 * u, "#418a50");
      elipse(g2, q.x, q.y - 4.2 * u, 0.7 * u, 0.35 * u, "rgba(210,235,215,.35)");
    },
    eucalipto(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s;
      elipse(g2, q.x, q.y, 0.9 * u, 0.18 * u, "rgba(0,0,0,.22)");
      g2.strokeStyle = "#a39580";
      g2.lineCap = "round";
      g2.lineWidth = Math.max(1.5, 0.26 * u);
      g2.beginPath();
      g2.moveTo(q.x, q.y);
      g2.quadraticCurveTo(q.x + 0.15 * u, q.y - 2.2 * u, q.x - 0.05 * u, q.y - 3.4 * u);
      g2.stroke();
      elipse(g2, q.x - 0.35 * u, q.y - 3.4 * u, 0.55 * u, 0.85 * u, "#5b8068");
      elipse(g2, q.x + 0.4 * u, q.y - 3.6 * u, 0.5 * u, 0.85 * u, "#6d927a");
      elipse(g2, q.x, q.y - 3.7 * u, 0.6 * u, 0.75 * u, "#7fa58b");
      elipse(g2, q.x + 0.1 * u, q.y - 3.95 * u, 0.25 * u, 0.3 * u, "rgba(200,225,205,.45)");
    },
    arbusto(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s;
      elipse(g2, q.x, q.y, 1 * u, 0.17 * u, "rgba(0,0,0,.2)");
      elipse(g2, q.x - 0.45 * u, q.y - 0.4 * u, 0.55 * u, 0.42 * u, "#46623a");
      elipse(g2, q.x + 0.4 * u, q.y - 0.45 * u, 0.6 * u, 0.48 * u, "#587a44");
      elipse(g2, q.x, q.y - 0.8 * u, 0.6 * u, 0.42 * u, "#7a9a58");
    },
    flor(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s, col = ["#e8c040", "#c0447a", "#f4f1e8", "#e0792c"][Math.floor(o.v * 4)];
      g2.strokeStyle = "#5f7a3a";
      g2.lineWidth = Math.max(1, 0.08 * u);
      g2.lineCap = "round";
      for (const dx of [-0.28, 0, 0.28]) {
        g2.beginPath();
        g2.moveTo(q.x + dx * 0.4 * u, q.y);
        g2.lineTo(q.x + dx * u, q.y - (0.55 + (dx ? 0 : 0.2)) * u);
        g2.stroke();
      }
      for (const dx of [-0.28, 0, 0.28]) elipse(g2, q.x + dx * u, q.y - (0.6 + (dx ? 0 : 0.2)) * u, 0.15 * u, 0.15 * u, col);
    },
    laguna(c, o) {
      const { g: g2 } = c, e = elipseSuelo(c, o.x, o.z, o.r, o.r * 0.9);
      if (!e) return;
      g2.fillStyle = "#4f6e48";
      g2.beginPath();
      g2.ellipse(e.x, e.y, e.rx * 1.08, e.ry * 1.12, 0, 0, 6.2832);
      g2.fill();
      const gr = g2.createLinearGradient(0, e.y - e.ry, 0, e.y + e.ry);
      gr.addColorStop(0, "#9cc9dc");
      gr.addColorStop(1, "#2f6584");
      g2.fillStyle = gr;
      g2.beginPath();
      g2.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, 6.2832);
      g2.fill();
      elipse(g2, e.x - e.rx * 0.3, e.y - e.ry * 0.3, e.rx * 0.35, e.ry * 0.12, "rgba(255,255,255,.35)");
    },
    choza(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s * 1.2;
      elipse(g2, q.x, q.y, 1.7 * u, 0.3 * u, "rgba(0,0,0,.25)");
      g2.fillStyle = "#b99a6b";
      g2.fillRect(q.x - 1.1 * u, q.y - 1.3 * u, 2.2 * u, 1.3 * u);
      g2.fillStyle = "rgba(0,0,0,.14)";
      g2.fillRect(q.x + 0.4 * u, q.y - 1.3 * u, 0.7 * u, 1.3 * u);
      g2.fillStyle = "#c9a64a";
      g2.beginPath();
      g2.moveTo(q.x - 1.6 * u, q.y - 1.2 * u);
      g2.lineTo(q.x, q.y - 2.6 * u);
      g2.lineTo(q.x + 1.6 * u, q.y - 1.2 * u);
      g2.fill();
      g2.fillStyle = "#9c7f33";
      g2.beginPath();
      g2.moveTo(q.x - 1.6 * u, q.y - 1.2 * u);
      g2.lineTo(q.x + 1.6 * u, q.y - 1.2 * u);
      g2.lineTo(q.x + 1.4 * u, q.y - 1 * u);
      g2.lineTo(q.x - 1.4 * u, q.y - 1 * u);
      g2.fill();
      g2.fillStyle = "#3b2a1c";
      g2.fillRect(q.x - 0.25 * u, q.y - 0.9 * u, 0.5 * u, 0.9 * u);
    },
    llama(c, o, q) {
      const { g: g2 } = c, u = q.s * o.s * 0.9, d = o.dir, col = o.v < 0.33 ? "#e8dcc0" : o.v < 0.66 ? "#8a6a4a" : "#c9a06a";
      const baja = Math.sin(c.t * 0.6 + o.v * 9) > 0.3;
      elipse(g2, q.x, q.y, 1.1 * u, 0.2 * u, "rgba(0,0,0,.22)");
      g2.strokeStyle = "#4a3a2c";
      g2.lineWidth = Math.max(1, 0.1 * u);
      g2.lineCap = "round";
      for (const dx of [-0.5, -0.3, 0.35, 0.55]) {
        g2.beginPath();
        g2.moveTo(q.x + dx * u, q.y - 0.85 * u);
        g2.lineTo(q.x + dx * u, q.y);
        g2.stroke();
      }
      elipse(g2, q.x, q.y - 1.05 * u, 0.8 * u, 0.4 * u, col);
      elipse(g2, q.x - d * 0.1 * u, q.y - 0.95 * u, 0.45 * u, 0.22 * u, "rgba(255,255,255,.28)");
      const hx = q.x + d * 0.75 * u, hy = baja ? q.y - 0.7 * u : q.y - 2.2 * u;
      g2.strokeStyle = col;
      g2.lineWidth = Math.max(1.5, 0.24 * u);
      g2.beginPath();
      g2.moveTo(q.x + d * 0.55 * u, q.y - 1.2 * u);
      g2.lineTo(hx, hy);
      g2.stroke();
      elipse(g2, hx + d * 0.12 * u, hy, 0.2 * u, 0.14 * u, col);
      g2.strokeStyle = "#4a3a2c";
      g2.lineWidth = Math.max(1, 0.06 * u);
      g2.beginPath();
      g2.moveTo(hx, hy - 0.1 * u);
      g2.lineTo(hx - d * 0.05 * u, hy - 0.32 * u);
      g2.stroke();
    },
    cultivo(c, o) {
      const { g: g2 } = c, w = o.s * 5, d = 7, cerca = o.z - d - c.cam.z;
      if (cerca < 2) return;
      const A2 = proy(c, o.x - w, 0, o.z - d), B = proy(c, o.x + w, 0, o.z - d), C = proy(c, o.x + w, 0, o.z + d), D = proy(c, o.x - w, 0, o.z + d);
      g2.fillStyle = ["#7a9a3a", "#b0a24a", "#6e5236"][Math.floor(o.v * 3)];
      g2.beginPath();
      g2.moveTo(A2.x, A2.y);
      g2.lineTo(B.x, B.y);
      g2.lineTo(C.x, C.y);
      g2.lineTo(D.x, D.y);
      g2.fill();
      g2.strokeStyle = "rgba(0,0,0,.18)";
      g2.lineWidth = Math.max(1, 0.12 * A2.s);
      for (let i = 1; i < 6; i++) {
        const t = i / 6, n = proy(c, o.x - w + 2 * w * t, 0, o.z - d), f = proy(c, o.x - w + 2 * w * t, 0, o.z + d);
        g2.beginPath();
        g2.moveTo(n.x, n.y);
        g2.lineTo(f.x, f.y);
        g2.stroke();
      }
    },
    ave(c, o) {
      const { g: g2 } = c, q = proy(c, o.x + Math.sin(c.t * 0.3 + o.v * 5) * 6, o.y + Math.sin(c.t * 0.8 + o.v * 7) * 1.2, o.z), w = Math.max(3, 0.8 * q.s), a = Math.sin(c.t * 5 + o.v * 9) * w * 0.3;
      g2.strokeStyle = "#1b1b20";
      g2.lineWidth = Math.max(1.2, 0.12 * q.s);
      g2.lineCap = "round";
      g2.beginPath();
      g2.moveTo(q.x - w, q.y - a);
      g2.quadraticCurveTo(q.x - w * 0.4, q.y - w * 0.35, q.x, q.y);
      g2.quadraticCurveTo(q.x + w * 0.4, q.y - w * 0.35, q.x + w, q.y - a);
      g2.stroke();
    },
    mancha(c, o) {
      const e = elipseSuelo(c, o.x, o.z, 3 + o.s * 5, 4 + o.s * 6);
      if (!e) return;
      c.g.fillStyle = o.v < 0.5 ? "rgba(0,0,0,.09)" : "rgba(255,255,210,.07)";
      c.g.beginPath();
      c.g.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, 6.2832);
      c.g.fill();
    }
  };
  var ESTATICAS = /* @__PURE__ */ new Set(["frailejon", "pajonal", "roca", "quenua", "arbol", "choza", "eucalipto", "arbusto", "flor", "casa", "persona", "oveja", "vaca"]);
  var USAR_CACHE = typeof location === "undefined" || !new URLSearchParams(location.search).has("sincache");
  var PASOS_OCTAVA = 3;
  var U_MIN = 0.5;
  var U_MAX = 96;
  var ANCHO_U = 4.6;
  var ALTO_U = 5.2;
  var BAJO_U = 0.5;
  var cache = /* @__PURE__ */ new Map();
  var lienzoAux = (w, h) => typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h });
  var VARIANTES = { casa: 3, persona: 6, flor: 4, vaca: 2 };
  var variante = (o) => Math.min(Math.floor(o.v * (VARIANTES[o.clase] ?? 1)), (VARIANTES[o.clase] ?? 1) - 1);
  function sprite(clase, base, vi, dir) {
    const k = Math.round(Math.log2(Math.max(base, U_MIN)) * PASOS_OCTAVA), id = `${clase}${k}_${vi}_${dir}`;
    let s = cache.get(id);
    if (!s) {
      const ub = 2 ** (k / PASOS_OCTAVA), w = Math.ceil(ANCHO_U * ub) + 2, h = Math.ceil(ALTO_U * ub) + 2, cx = w / 2, cy = h - Math.ceil(BAJO_U * ub) - 1;
      const img = lienzoAux(w, h);
      CLASES[clase]({ g: img.getContext("2d") }, { s: 1, v: (vi + 0.5) / (VARIANTES[clase] ?? 1), dir }, { x: cx, y: cy, s: ub });
      s = { img, ub, cx, cy };
      cache.set(id, s);
    }
    return s;
  }
  function pegar(g2, o, base, q) {
    const s = sprite(o.clase, base, variante(o), o.dir), r = base / s.ub;
    g2.drawImage(s.img, q.x - s.cx * r, q.y - s.cy * r, s.img.width * r, s.img.height * r);
  }
  function dibDecor(c, o) {
    const dz = o.z - c.cam.z;
    if (dz < 2 || dz > 235) return;
    c.g.globalAlpha = dz > 140 ? Math.max(0.3, 1 - (dz - 140) / 110) : 1;
    const q = proy(c, o.x, 0, o.z), base = q.s * o.s;
    if (USAR_CACHE && ESTATICAS.has(o.clase) && base <= U_MAX) pegar(c.g, o, base, q);
    else CLASES[o.clase](c, o, q);
    c.g.globalAlpha = 1;
  }

  // src/javascript/render/entidades/nube.js
  function dibNube(c, o) {
    const dz = o.z - c.cam.z;
    if (dz < 4 || dz > 280) return;
    const { g: g2 } = c, q = proy(c, o.x, o.y, o.z), u = q.s, rgb2 = c.pais.nube;
    g2.globalAlpha = Math.min(1, (280 - dz) / 90);
    for (const p of o.puffs) elipse(g2, q.x + p.dx * u, q.y + (p.dy + p.r * 0.35) * u, p.r * u * 1.1, p.r * u * 0.5, "rgba(60,70,100,.28)");
    for (const p of o.puffs) elipse(g2, q.x + p.dx * u, q.y + p.dy * u, p.r * u, p.r * u * 0.62, `rgba(${rgb2},.8)`);
    for (const p of o.puffs) elipse(g2, q.x + p.dx * u - p.r * u * 0.2, q.y + (p.dy - p.r * 0.2) * u, p.r * u * 0.6, p.r * u * 0.3, "rgba(255,255,255,.5)");
    g2.globalAlpha = 1;
  }

  // src/javascript/render/entidades/tormenta.js
  function rayo(c, o) {
    const { g: g2 } = c, pts = [];
    for (let i = 0; i <= 8; i++) {
      const y = o.y * (1 - i / 8), j = i === 0 || i === 8 ? 0 : Math.sin(o.semilla * 7 + i * 12.9) * 1.6;
      pts.push(proy(c, o.rx + j, y, o.z));
    }
    g2.lineJoin = "round";
    g2.lineCap = "round";
    for (const [ancho, color] of [[0.9, "rgba(160,190,255,.3)"], [0.4, "rgba(210,225,255,.7)"], [0.14, "#fff"]]) {
      g2.strokeStyle = color;
      g2.lineWidth = Math.max(1.5, ancho * pts[8].s);
      g2.beginPath();
      pts.forEach((q, i) => g2[i ? "lineTo" : "moveTo"](q.x, q.y));
      g2.stroke();
    }
    const r = proy(c, o.rx + 2.6, o.y * 0.5, o.z), m = pts[4];
    g2.lineWidth = Math.max(1, 0.1 * m.s);
    g2.beginPath();
    g2.moveTo(m.x, m.y);
    g2.lineTo(r.x, r.y);
    g2.stroke();
    elipse(g2, pts[8].x, pts[8].y, 1.6 * pts[8].s, 0.4 * pts[8].s, "rgba(255,255,255,.55)");
  }
  function marca(c, o) {
    const { g: g2 } = c, x = o.estado === "carga" ? o.mx : o.rx, i = proy(c, x - 2.2, 0, o.z), d = proy(c, x + 2.2, 0, o.z);
    const cerca = proy(c, x, 0, o.z - 2), lejos = proy(c, x, 0, o.z + 2), cx = (i.x + d.x) / 2, cy = (cerca.y + lejos.y) / 2, rx = (d.x - i.x) / 2, ry = Math.max(2, (cerca.y - lejos.y) / 2);
    if (o.estado === "carga") {
      g2.strokeStyle = "rgba(255,230,160,.6)";
      g2.lineWidth = 2;
      g2.setLineDash([6, 6]);
      g2.beginPath();
      g2.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
      g2.stroke();
      g2.setLineDash([]);
      return;
    }
    const parpadeo = Math.floor(c.t * 14) % 2 ? 0.55 : 0.3;
    g2.fillStyle = `rgba(255,50,35,${parpadeo})`;
    g2.beginPath();
    g2.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
    g2.fill();
    g2.strokeStyle = "#ff3b2a";
    g2.lineWidth = 4;
    g2.beginPath();
    g2.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
    g2.stroke();
    g2.lineWidth = 3;
    g2.beginPath();
    g2.moveTo(cx - rx * 0.6, cy);
    g2.lineTo(cx + rx * 0.6, cy);
    g2.moveTo(cx, cy - ry * 0.6);
    g2.lineTo(cx, cy + ry * 0.6);
    g2.stroke();
  }
  function dibTormenta(c, o) {
    const dz = o.z - c.cam.z;
    if (dz < 3 || dz > 280) return;
    const { g: g2 } = c, q = proy(c, o.x, o.y, o.z), u = q.s, activa = o.estado === "carga" || o.estado === "fijo" || o.estado === "rayo";
    if (activa) marca(c, o);
    g2.globalAlpha = Math.min(1, (280 - dz) / 90);
    if (o.estado !== "listo") {
      g2.strokeStyle = "rgba(190,205,230,.25)";
      g2.lineWidth = Math.max(1, 0.07 * u);
      for (let k = 0; k < 12; k++) {
        const a = o.x + (k - 5.5) * o.r * 0.13, f = (c.t * 2 + k * 0.37) % 1, base = proy(c, a - 1.5, 0, o.z), top = proy(c, a, o.y - 2, o.z);
        g2.beginPath();
        g2.moveTo(top.x, top.y + (base.y - top.y) * f * 0.2);
        g2.lineTo(base.x, base.y);
        g2.stroke();
      }
    }
    for (const p of o.puffs) elipse(g2, q.x + p.dx * u, q.y + (p.dy + p.r * 0.4) * u, p.r * u * 1.1, p.r * u * 0.55, "#1b1f30");
    for (const p of o.puffs) elipse(g2, q.x + p.dx * u, q.y + p.dy * u, p.r * u, p.r * u * 0.62, "rgba(56,61,86,.96)");
    for (const p of o.puffs) elipse(g2, q.x + p.dx * u - p.r * u * 0.2, q.y + (p.dy - p.r * 0.22) * u, p.r * u * 0.6, p.r * u * 0.3, "rgba(112,122,152,.6)");
    if ((o.estado === "carga" || o.estado === "fijo") && Math.sin(c.t * 38 + o.x) > 0.2) {
      elipse(g2, q.x, q.y, o.r * u * 0.5, o.r * u * 0.3, "rgba(190,210,255,.5)");
    }
    g2.globalAlpha = 1;
    if (o.estado === "rayo" && dz > 1.5) rayo(c, o);
  }

  // src/javascript/render/entidades/cazador.js
  function dibCazador(c, o) {
    const dz = o.z - c.cam.z;
    if (dz < 3 || dz > 200) return;
    const { g: g2 } = c, q = proy(c, o.x, 0, o.z), u = q.s * 1.35, x = q.x, y = q.y, p = c.m.p;
    g2.globalAlpha = dz > 120 ? Math.max(0.3, 1 - (dz - 120) / 80) : 1;
    elipse(g2, x, y, 0.7 * u, 0.15 * u, "rgba(0,0,0,.28)");
    g2.fillStyle = "#2c3a4a";
    g2.fillRect(x - 0.3 * u, y - 0.9 * u, 0.25 * u, 0.9 * u);
    g2.fillRect(x + 0.05 * u, y - 0.9 * u, 0.25 * u, 0.9 * u);
    g2.fillStyle = "#3f5a3a";
    g2.fillRect(x - 0.38 * u, y - 1.55 * u, 0.76 * u, 0.7 * u);
    elipse(g2, x, y - 1.75 * u, 0.2 * u, 0.22 * u, "#d9a47a");
    elipse(g2, x, y - 1.93 * u, 0.42 * u, 0.1 * u, "#4a3a24");
    elipse(g2, x, y - 2.02 * u, 0.24 * u, 0.16 * u, "#5a452b");
    const apunta = o.estado === "apunta", mira = proy(c, p.x, p.y, p.z), hx = x, hy = y - 1.25 * u;
    const ang = apunta ? Math.atan2(mira.y - hy, mira.x - hx) : -1 + (o.x > 0 ? 0.9 : 0);
    const fx = hx + Math.cos(ang) * 1.15 * u, fy = hy + Math.sin(ang) * 1.15 * u;
    g2.lineCap = "round";
    g2.strokeStyle = "#2a1d14";
    g2.lineWidth = Math.max(1.5, 0.14 * u);
    g2.beginPath();
    g2.moveTo(hx - Math.cos(ang) * 0.3 * u, hy - Math.sin(ang) * 0.3 * u);
    g2.lineTo(hx + Math.cos(ang) * 0.5 * u, hy + Math.sin(ang) * 0.5 * u);
    g2.stroke();
    g2.strokeStyle = "#111";
    g2.lineWidth = Math.max(1, 0.08 * u);
    g2.beginPath();
    g2.moveTo(hx + Math.cos(ang) * 0.5 * u, hy + Math.sin(ang) * 0.5 * u);
    g2.lineTo(fx, fy);
    g2.stroke();
    if (apunta) {
      const bloqueada = o.t >= 0.5, objetivo = bloqueada ? proy(c, o.mx, o.my, p.z) : mira;
      g2.strokeStyle = bloqueada ? Math.floor(c.t * 16) % 2 ? "#ff2a1a" : "#ff8a7a" : "rgba(255,225,120,.8)";
      g2.lineWidth = bloqueada ? 3 : 2;
      g2.setLineDash(bloqueada ? [] : [8, 6]);
      g2.beginPath();
      g2.moveTo(fx, fy);
      g2.lineTo(objetivo.x, objetivo.y);
      g2.stroke();
      g2.setLineDash([]);
      g2.fillStyle = bloqueada ? "#ff2a1a" : "#ffd24a";
      g2.beginPath();
      g2.moveTo(x, y - 2.9 * u);
      g2.lineTo(x - 0.28 * u, y - 2.4 * u);
      g2.lineTo(x + 0.28 * u, y - 2.4 * u);
      g2.fill();
      g2.fillStyle = "#111";
      g2.fillRect(x - 0.03 * u, y - 2.78 * u, 0.06 * u, 0.2 * u);
      g2.fillRect(x - 0.03 * u, y - 2.52 * u, 0.06 * u, 0.06 * u);
    } else if (o.estado === "recarga" && o.t < 0.15) {
      elipse(g2, fx, fy, 0.35 * u, 0.35 * u, "rgba(255,230,140,.9)");
      elipse(g2, fx, fy, 0.15 * u, 0.15 * u, "#fff");
    }
    g2.globalAlpha = 1;
  }
  function dibBala(c, b) {
    if (b.z - c.cam.z < 1.2) return;
    const { g: g2 } = c, a = proy(c, b.x, b.y, b.z), z = proy(c, b.x - b.vx * 0.06, b.y - b.vy * 0.06, b.z - b.vz * 0.06);
    g2.lineCap = "round";
    for (const [ancho, color] of [[0.5, "rgba(255,200,90,.35)"], [0.18, "#fff3b0"]]) {
      g2.strokeStyle = color;
      g2.lineWidth = Math.max(2, ancho * a.s);
      g2.beginPath();
      g2.moveTo(z.x, z.y);
      g2.lineTo(a.x, a.y);
      g2.stroke();
    }
  }

  // src/javascript/render/clima.js
  function dibClima(c, m) {
    const { g: g2, W, H, t } = c;
    if (m.cfg.lluvia) {
      g2.fillStyle = "rgba(10,16,32,.2)";
      g2.fillRect(0, 0, W, H);
      g2.strokeStyle = "rgba(200,215,240,.38)";
      g2.lineWidth = Math.max(1, H * 25e-4);
      g2.beginPath();
      const n = Math.round(W / 9), largo = H * 0.035;
      for (let i = 0; i < n; i++) {
        const x = (i * 97.3 + t * 140) % (W + 60) - 30, y = (i * 53.7 + t * H * 1.5 * (0.8 + i % 5 * 0.1)) % (H + 40) - 20;
        g2.moveTo(x, y);
        g2.lineTo(x - largo * 0.28, y + largo);
      }
      g2.stroke();
      const lejano = Math.sin(t * 0.9) * Math.sin(t * 2.3 + 1);
      if (lejano > 0.96) {
        g2.fillStyle = "rgba(220,230,255,.14)";
        g2.fillRect(0, 0, W, H);
      }
    }
    if (m.flash > 0) {
      g2.fillStyle = `rgba(255,255,255,${Math.min(0.55, m.flash * 1.6)})`;
      g2.fillRect(0, 0, W, H);
    }
  }

  // src/javascript/render/escena.js
  var DIBUJO = { decor: dibDecor, nube: dibNube, tormenta: dibTormenta, cazador: dibCazador, bala: dibBala, compa: dibCompa, termica: dibTermica, carrona: dibCarrona, cable: dibCable, nido: dibNido, jugador: dibCondor };
  function actualizarCamara(m) {
    const { cam, p } = m;
    cam.z = p.z - CAM_ATRAS;
    cam.x += (p.x * 0.75 - cam.x) * 0.08;
    cam.y += (p.y * 0.85 + 3 - cam.y) * 0.1;
  }
  var foco = (W, H) => Math.min(H * 0.9, W * 0.85);
  function dibujarMundo(g2, m, vista2) {
    actualizarCamara(m);
    const c = { g: g2, ...vista2, F: foco(vista2.W, vista2.H), cam: m.cam, t: m.tiempo, m, pais: PAISAJES[m.cfg.id] };
    dibFondo(c);
    dibSuelo(c);
    const lo = primerIndice(m.ents, m.cam.z - 25), hi = primerIndice(m.ents, m.cam.z + 235);
    const dinamicas = [m.p, ...m.compa ? [m.compa] : [], ...m.balas].sort((a, b) => b.z - a.z);
    for (let i = hi - 1; i >= lo; i--) {
      const o = m.ents[i];
      while (dinamicas.length && dinamicas[0].z >= o.z) {
        const d = dinamicas.shift();
        DIBUJO[d.tipo](c, d);
      }
      DIBUJO[o.tipo](c, o);
    }
    for (const d of dinamicas) DIBUJO[d.tipo](c, d);
    dibClima(c, m);
    if (m.p.invul > 1.4) {
      g2.fillStyle = "rgba(217,83,79,.25)";
      g2.fillRect(0, 0, c.W, c.H);
    }
  }
  function dibujarDuo(g2, mundos2, vista2) {
    const mitad = vista2.W / 2;
    mundos2.forEach((m, i) => {
      g2.save();
      g2.beginPath();
      g2.rect(i * mitad, 0, mitad, vista2.H);
      g2.clip();
      g2.translate(i * mitad, 0);
      dibujarMundo(g2, m, { ...vista2, W: mitad });
      g2.restore();
    });
    g2.fillStyle = "rgba(243,239,227,.72)";
    g2.fillRect(mitad - 1, 0, 2, vista2.H);
  }

  // src/javascript/entrada/teclado.js
  var A = (accion) => [0, accion];
  var SOLO = {
    ArrowLeft: A("izq"),
    a: A("izq"),
    A: A("izq"),
    ArrowRight: A("der"),
    d: A("der"),
    D: A("der"),
    ArrowUp: A("aleteo"),
    w: A("aleteo"),
    W: A("aleteo"),
    " ": A("aleteo"),
    ArrowDown: A("pica"),
    s: A("pica"),
    S: A("pica")
  };
  var DUO = {
    a: [0, "izq"],
    A: [0, "izq"],
    d: [0, "der"],
    D: [0, "der"],
    w: [0, "aleteo"],
    W: [0, "aleteo"],
    s: [0, "pica"],
    S: [0, "pica"],
    ArrowLeft: [1, "izq"],
    ArrowRight: [1, "der"],
    ArrowUp: [1, "aleteo"],
    " ": [1, "aleteo"],
    ArrowDown: [1, "pica"]
  };
  var TECLAS = { solo: SOLO, duo: DUO };
  var PAUSA = /* @__PURE__ */ new Set(["Escape", "p", "P"]);
  var NAV = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izquierda", ArrowRight: "derecha" };
  function instalarTeclado(api) {
    const aplicar = (e, activa) => {
      const destino = TECLAS[api.modo()][e.key];
      if (!destino) return;
      api.accion(destino[0], destino[1], activa);
      if (activa && api.estado() === "juego") e.preventDefault();
    };
    window.addEventListener("keydown", (e) => {
      const enVuelo = api.estado() === "juego" || api.estado() === "pausa";
      if (PAUSA.has(e.key)) {
        if (enVuelo) api.pausa();
        else if (e.key === "Escape") navegar("atras");
        return;
      }
      if (!enVuelo || document.querySelector("dialog[open]")) {
        const accion = NAV[e.key];
        if (accion && !(e.target.localName === "input" && (accion === "izquierda" || accion === "derecha"))) {
          e.preventDefault();
          navegar(accion);
        }
        return;
      }
      aplicar(e, true);
    });
    window.addEventListener("keyup", (e) => aplicar(e, false));
  }

  // src/javascript/entrada/tactil.js
  function instalarTactil(lienzo2, botonPica, api) {
    const posX = (e) => {
      const r = lienzo2.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width - 0.5) * 2 * ANCHO;
    };
    const ent = () => api.mundo().entrada;
    lienzo2.addEventListener("pointerdown", (e) => {
      ent().tx = posX(e);
      ent().aleteo = true;
    });
    lienzo2.addEventListener("pointermove", (e) => {
      if (ent().tx !== null) ent().tx = posX(e);
    });
    for (const ev2 of ["pointerup", "pointercancel", "pointerleave"]) lienzo2.addEventListener(ev2, () => {
      ent().tx = null;
      ent().aleteo = false;
    });
    botonPica.addEventListener("pointerdown", () => {
      ent().pica = true;
    });
    for (const ev2 of ["pointerup", "pointerleave"]) botonPica.addEventListener(ev2, () => {
      ent().pica = false;
    });
  }

  // src/javascript/entrada/acciones.js
  var NAV_MENU = { izq: "arriba", der: "abajo", aleteo: "aceptar", pica: "atras" };
  function crearDespachador(api) {
    return {
      accion(jugador, tipo, activa) {
        const m = api.mundos()[jugador];
        if (!activa) {
          if (m) m.entrada[tipo] = false;
          return;
        }
        if (api.estado() === "juego") {
          if (m) m.entrada[tipo] = true;
          return;
        }
        navegar(NAV_MENU[tipo]);
      },
      pausa(activa) {
        if (!activa) return;
        if (api.estado() === "juego" || api.estado() === "pausa") api.pausa();
        else navegar("atras");
      }
    };
  }

  // src/javascript/entrada/protocolo.js
  var BOTONES = { I: "izq", D: "der", A: "aleteo", P: "pica" };
  function interpretarLinea(linea2) {
    const t = String(linea2).trim().toUpperCase();
    const pausa2 = /^S([01])$/.exec(t);
    if (pausa2) return { pausa: true, activa: pausa2[1] === "1" };
    const m = /^([12])([IDAP])([01])$/.exec(t);
    return m ? { jugador: Number(m[1]) - 1, tipo: BOTONES[m[2]], activa: m[3] === "1" } : null;
  }

  // src/javascript/entrada/arduino.js
  var soportaSerie = () => "serial" in navigator;
  function crearArduino(despachador2, alEstado) {
    let puerto = null, lector = null;
    function procesar(linea2) {
      const e = interpretarLinea(linea2);
      if (!e) return;
      if (e.pausa) despachador2.pausa(e.activa);
      else despachador2.accion(e.jugador, e.tipo, e.activa);
    }
    async function leer() {
      const decodificador = new TextDecoderStream(), cierre = puerto.readable.pipeTo(decodificador.writable).catch(() => {
      });
      lector = decodificador.readable.getReader();
      let resto = "";
      try {
        for (; ; ) {
          const { value, done } = await lector.read();
          if (done) break;
          resto += value;
          const lineas = resto.split(/\r?\n/);
          resto = lineas.pop();
          lineas.forEach(procesar);
        }
      } catch {
      }
      await cierre;
      desconectarEstado();
    }
    function desconectarEstado() {
      lector = null;
      puerto = null;
      alEstado("Arduino desconectado", false);
    }
    async function abrir2(p) {
      puerto = p;
      await puerto.open({ baudRate: 115200 });
      alEstado("Arduino conectado", true);
      leer();
    }
    return {
      soportado: soportaSerie(),
      /** Pide al usuario elegir el puerto (necesita un clic). */
      async conectar() {
        if (!soportaSerie()) {
          alEstado("Este navegador no permite Arduino: usa Chrome o Edge", false);
          return;
        }
        try {
          await abrir2(await navigator.serial.requestPort());
        } catch (e) {
          alEstado(e?.name === "NotFoundError" ? "No se eligi\xF3 ning\xFAn puerto" : "No se pudo conectar", false);
        }
      },
      /** Reconecta solo con un puerto ya autorizado antes (útil en el quiosco). */
      async autoconectar() {
        if (!soportaSerie()) return;
        try {
          const [p] = await navigator.serial.getPorts();
          if (p) await abrir2(p);
        } catch {
        }
      },
      async desconectar() {
        try {
          await lector?.cancel();
          await puerto?.close();
        } catch {
        }
      }
    };
  }

  // src/javascript/render/pixel.js
  var mulberry = (a) => () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  var rect = (g2, x, y, w, h, c) => {
    g2.fillStyle = c;
    g2.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function disco(g2, cx, cy, rx, ry, c) {
    g2.fillStyle = c;
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry))));
      g2.fillRect(Math.round(cx - w), Math.round(cy + y), 2 * w + 1, 1);
    }
  }
  function linea(g2, x0, y0, x1, y1, c, grosor = 1) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    g2.fillStyle = c;
    for (; ; ) {
      g2.fillRect(x0, y0, grosor, grosor);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) {
        e += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        e += dx;
        y0 += sy;
      }
    }
  }
  function frailejon(g2, x, y, h, rnd2) {
    rect(g2, x, y - h, 2, h, "#2a2518");
    rect(g2, x - 1, y - h * 0.8, 4, h * 0.6, "#3a3320");
    const cy = y - h;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + i / 8 * Math.PI, l = 5 + i % 2 * 2;
      linea(g2, x + 1, cy, x + 1 + Math.cos(a) * l, cy + Math.sin(a) * l * 0.7, i % 3 ? "#4f8a6a" : "#a9d3a4");
    }
    rect(g2, x, cy - 1, 3, 2, "#c9e6b8");
  }
  function pajonal(g2, x, y, rnd2, c1, c2) {
    for (let i = 0; i < 5; i++) {
      const a = -1.2 + i * 0.6, l = 4 + rnd2() * 5;
      linea(g2, x, y, x + Math.sin(a) * l, y - Math.cos(a) * l, i % 2 ? c1 : c2);
    }
  }
  function volcan(g2, cx, base, w, h, rnd2, pal = {}) {
    const ruido2 = [];
    for (let i = 0; i <= w * 2; i++) ruido2.push((rnd2() - 0.5) * 1.6);
    for (let dx = -w; dx <= w; dx++) {
      const t = 1 - Math.abs(dx) / w, top = base - h * Math.pow(t, 1.25) - (ruido2[dx + w] || 0) * (t < 0.35 ? 2 : 1);
      const nieveY = base - h * 0.62 - (ruido2[dx + w] || 0) * 3;
      for (let y = Math.round(top); y < base; y++) {
        const lado = dx > 0 ? 0 : 1;
        const P2 = { luz: "#3d4a86", sombra: "#2a3466", nieveLuz: "#e8eefb", nieveSombra: "#a8b9e0", bordeLuz: "#b7c5e8", bordeSombra: "#7f8fc4", ...pal };
        let c = lado ? P2.luz : P2.sombra;
        if (y < nieveY) c = lado ? P2.nieveLuz : P2.nieveSombra;
        else if (y < nieveY + 3 && y + dx & 1) c = lado ? P2.bordeLuz : P2.bordeSombra;
        g2.fillStyle = c;
        g2.fillRect(cx + dx, y, 1, 1);
      }
    }
  }
  function cresta(g2, W, base, amp, f, ph, c, rnd2) {
    g2.fillStyle = c;
    for (let x = 0; x < W; x++) {
      const h = amp * (0.55 + 0.3 * Math.sin(x * f + ph) + 0.15 * Math.sin(x * f * 2.7 + ph * 2));
      g2.fillRect(x, Math.round(base - h), 1, Math.ceil(h) + 40);
    }
  }
  function condorPosado(g2, x, y, hembra, ala2 = 0) {
    const s = hembra ? 0.86 : 1, E2 = (cx, cy, rx, ry, c) => disco(g2, x + cx * s, y + cy * s, Math.max(1, rx * s), Math.max(1, ry * s), c);
    rect(g2, x - 2 * s, y - 3, 2, 3, "#6b6a72");
    rect(g2, x + 2 * s, y - 3, 2, 3, "#6b6a72");
    E2(3, -3, 3, 4, "#0d0e14");
    E2(0, -11, 5, 9, "#10121c");
    E2(1, -10 + ala2, 3, 7, "#1b1f33");
    rect(g2, x + 1 * s, y - 14 * s + ala2, 1, 8 * s, hembra ? "#cfc9bd" : "#f1eee3");
    E2(-3, -19, 4, 2, "#f4f1e6");
    E2(-4, -22, 2, 3, "#b8553f");
    E2(-5, -25, 3, 3, "#d9694e");
    if (!hembra) {
      E2(-4, -29, 2, 2, "#7a2f2a");
      rect(g2, x - 5 * s, y - 30 * s, 2, 1, "#9c3d34");
    }
    rect(g2, x - 7 * s, y - 25 * s, 1, 1, hembra ? "#ff3b2e" : "#2a1410");
    rect(g2, x - 9 * s, y - 25 * s, 2, 1, "#e8e2c0");
    rect(g2, x - 9 * s, y - 24 * s, 1, 1, "#e8e2c0");
  }
  function condorVolando(g2, x, y, fase, c) {
    const a = Math.sin(fase) * 2;
    linea(g2, x, y, x - 7, y - 2 + a, c);
    linea(g2, x - 7, y - 2 + a, x - 13, y + 1 + a * 1.6, c);
    linea(g2, x, y, x + 7, y - 2 + a, c);
    linea(g2, x + 7, y - 2 + a, x + 13, y + 1 + a * 1.6, c);
    rect(g2, x - 1, y, 2, 2, c);
  }

  // src/javascript/render/escena_menu.js
  var ALTO2 = 180;
  var CIELO = ["#0a1030", "#10194a", "#1a2160", "#2b2a6e", "#463478", "#6e4682", "#a35a86", "#d66f80", "#f08f6e", "#fbb872", "#ffdc9a"];
  function crearEscenaMenu(lienzo2) {
    const g2 = lienzo2.getContext("2d");
    let W = 0, estatico, luces = [], estrellas = [], nubes = [];
    const g22 = () => estatico.getContext("2d");
    function construir() {
      estatico = document.createElement("canvas");
      estatico.width = W;
      estatico.height = ALTO2;
      const s = g22(), r = mulberry(7), hor = Math.round(ALTO2 * 0.62);
      const bandas2 = CIELO.length;
      for (let i = 0; i < bandas2; i++) rect(s, 0, i * hor / bandas2, W, Math.ceil(hor / bandas2) + 1, CIELO[i]);
      for (let i = 0; i < bandas2 - 1; i++) for (let x = i & 1; x < W; x += 2) rect(s, x, Math.round((i + 1) * hor / bandas2) - 1, 1, 1, CIELO[i + 1]);
      estrellas = Array.from({ length: Math.round(W / 5) }, () => ({ x: Math.floor(r() * W), y: Math.floor(r() * hor * 0.5), f: r() * 6 }));
      const sx = Math.round(W * 0.3);
      disco(s, sx, hor - 2, 22, 22, "rgba(255,200,140,.18)");
      disco(s, sx, hor - 2, 15, 15, "rgba(255,215,150,.3)");
      disco(s, sx, hor - 2, 9, 9, "#ffe9b0");
      volcan(s, Math.round(W * 0.64), hor + 6, Math.round(W * 0.3), Math.round(ALTO2 * 0.5), r);
      cresta(s, W, hor + 2, 20, 0.035, 1, "#2a2a63", r);
      cresta(s, W, hor + 14, 17, 0.05, 4, "#1c2250", r);
      cresta(s, W, hor + 24, 14, 0.07, 2, "#141c40", r);
      cresta(s, W, ALTO2 * 0.78, 10, 0.045, 5, "#0f2a36", r);
      for (let i = 0; i < W / 3; i++) pajonal(s, Math.floor(r() * W), Math.round(ALTO2 * 0.78 + r() * 18), r, "#1f5a52", "#2f7b62");
      for (let i = 0; i < 9; i++) frailejon(s, Math.floor(r() * W * 0.55), Math.round(ALTO2 * 0.76 + r() * 10), 7 + Math.floor(r() * 5), r);
      const rx = Math.round(W * 0.76), ry = Math.round(ALTO2 * 0.8);
      for (let dx = -28; dx <= 30; dx++) {
        const t = 1 - Math.abs(dx) / 30, top = ry - 34 * Math.pow(t, 0.55) + dx * 7 % 3;
        for (let y = Math.round(top); y < ALTO2; y++) {
          const c = dx < -4 ? "#3c3f5a" : dx < 12 ? "#2a2c44" : "#1b1d33";
          rect(s, rx + dx, y, 1, 1, (y + dx) % 7 === 0 ? "#4d5272" : c);
        }
      }
      for (let dx = -14; dx <= 10; dx++) rect(s, rx + dx, ry - 33 + dx * 5 % 2, 1, 2, "#4a7b4e");
      rect(s, rx - 10, ry - 35, 20, 2, "#6f5a3a");
      rect(s, rx - 8, ry - 37, 16, 2, "#8a7248");
      condorPosado(s, rx + 8, ry - 35, true);
      condorPosado(s, rx - 4, ry - 36, false);
      cresta(s, W, ALTO2 * 0.9, 9, 0.06, 8, "#09161e", r);
      for (let i = 0; i < 6; i++) frailejon(s, Math.floor(r() * W), Math.round(ALTO2 * 0.93 + r() * 6), 12 + Math.floor(r() * 8), r);
      for (let i = 0; i < W / 4; i++) pajonal(s, Math.floor(r() * W), ALTO2 - Math.floor(r() * 12), r, "#0e2a2e", "#17404a");
      luces = Array.from({ length: 34 }, () => ({ x: r() * W, y: ALTO2 * 0.55 + r() * ALTO2 * 0.42, f: r() * 6, v: 0.4 + r() * 0.9 }));
      nubes = Array.from({ length: 5 }, (_, i) => ({ x: r() * W, y: 8 + r() * hor * 0.5, w: 24 + r() * 30, v: 1.5 + r() * 2 }));
    }
    function ajustar2(aspecto) {
      const r = lienzo2.getBoundingClientRect(), nuevo = Math.max(160, Math.round(ALTO2 * (aspecto || (r.width || 1280) / (r.height || 720))));
      if (nuevo === W) return;
      W = nuevo;
      lienzo2.width = W;
      lienzo2.height = ALTO2;
      construir();
    }
    function dibujar(t) {
      if (!lienzo2.width) return;
      g2.drawImage(estatico, 0, 0);
      for (const e of estrellas) if (Math.sin(t * 1.5 + e.f) > -0.2) rect(g2, e.x, e.y, 1, 1, "#dfe8ff");
      for (const n of nubes) {
        const x = (n.x + t * n.v) % (W + n.w * 2) - n.w;
        disco(g2, x, n.y, n.w / 2, 3, "#7b5a8c");
        disco(g2, x + n.w * 0.2, n.y - 2, n.w / 3, 3, "#a56e8e");
        rect(g2, x - n.w / 2, n.y + 2, n.w, 1, "#e08a72");
      }
      for (let i = 0; i < 2; i++) {
        const x = (t * (5 + i * 2) + i * 140) % (W + 60) - 30, y = 30 + i * 22 + Math.sin(t * 0.6 + i) * 4;
        condorVolando(g2, x, y, t * (i ? 1.6 : 2.2) + i, "#0c0f24");
      }
      rect(g2, 0, Math.round(ALTO2 * 0.66), W, 3, "rgba(255,190,140,.12)");
      for (const l of luces) {
        const a = (Math.sin(t * l.v * 2 + l.f) + 1) / 2, x = l.x + Math.sin(t * 0.5 * l.v + l.f) * 6, y = l.y + Math.cos(t * 0.4 * l.v + l.f) * 4;
        if (a > 0.35) {
          rect(g2, x, y, 1, 1, "#ffe98a");
          if (a > 0.8) {
            rect(g2, x - 1, y, 3, 1, "rgba(255,233,138,.35)");
            rect(g2, x, y - 1, 1, 3, "rgba(255,233,138,.35)");
          }
        }
      }
    }
    return { ajustar: ajustar2, dibujar };
  }

  // src/javascript/render/novela_fondos.js
  var ALTO3 = 180;
  var bandas = (g2, W, hor, colores) => colores.forEach((c, i) => rect(g2, 0, Math.round(i * hor / colores.length), W, Math.ceil(hor / colores.length) + 1, c));
  function fabrica(lienzo2, construir, animar) {
    let W = 0, estatico;
    return {
      ajustar(aspecto) {
        const n = Math.max(160, Math.round(ALTO3 * aspecto));
        if (n === W) return;
        W = n;
        lienzo2.width = W;
        lienzo2.height = ALTO3;
        estatico = document.createElement("canvas");
        estatico.width = W;
        estatico.height = ALTO3;
        construir(estatico.getContext("2d"), W, mulberry(11));
      },
      dibujar(t) {
        const g2 = lienzo2.getContext("2d");
        g2.drawImage(estatico, 0, 0);
        animar?.(g2, W, t);
      }
    };
  }
  function valle(lienzo2) {
    const nubes = [];
    return fabrica(lienzo2, (s, W, r) => {
      const hor = Math.round(ALTO3 * 0.6);
      bandas(s, W, hor, ["#3d86d6", "#4f98e0", "#6aaee8", "#86c0ee", "#a4d2f2", "#c3e0f4", "#e0eef4"]);
      disco(s, Math.round(W * 0.16), 26, 12, 12, "#fff3c4");
      disco(s, Math.round(W * 0.16), 26, 8, 8, "#fffbe0");
      volcan(
        s,
        Math.round(W * 0.7),
        hor + 4,
        Math.round(W * 0.28),
        Math.round(ALTO3 * 0.46),
        r,
        { luz: "#6f86b8", sombra: "#566ca0", nieveLuz: "#ffffff", nieveSombra: "#cfd9ee", bordeLuz: "#dbe4f4", bordeSombra: "#a9b8d8" }
      );
      cresta(s, W, hor + 4, 16, 0.04, 2, "#6d8f9a", r);
      cresta(s, W, hor + 14, 14, 0.06, 5, "#4f7a58", r);
      cresta(s, W, hor + 24, 10, 0.08, 1, "#3f6d3f", r);
      for (let i = 0; i < W / 3; i++) pajonal(s, Math.floor(r() * W), Math.round(ALTO3 * 0.78 + r() * ALTO3 * 0.2), r, "#2f6a3a", "#4c8a45");
      for (let i = 0; i < 5; i++) frailejon(s, Math.floor(r() * W), Math.round(ALTO3 * 0.76 + r() * 8), 7 + Math.floor(r() * 4), r);
      rect(s, 0, Math.round(ALTO3 * 0.88), W, ALTO3, "#4a7d3a");
      cresta(s, W, ALTO3 * 0.88, 3, 0.08, 3, "#5a9244", r);
      for (let y = Math.round(ALTO3 * 0.8); y < ALTO3; y++) rect(s, Math.round(W * 0.5 - (y - ALTO3 * 0.8) * 0.5 - 4), y, 9 + Math.round((y - ALTO3 * 0.8) * 1), 1, "#c9a874");
      const cx = Math.round(W * 0.14), cy = Math.round(ALTO3 * 0.86);
      rect(s, cx - 24, cy - 24, 48, 24, "#c9a06a");
      rect(s, cx + 6, cy - 24, 18, 24, "#b08850");
      rect(s, cx - 6, cy - 14, 10, 14, "#4a3220");
      rect(s, cx - 16, cy - 18, 8, 7, "#6f5a3a");
      for (let k = 0; k < 14; k++) rect(s, cx - 30 + k, cy - 24 - k, 60 - 2 * k, 1, k % 2 ? "#d9b94c" : "#c9a63e");
      for (let i = 0; i < 9; i++) {
        rect(s, cx + 40 + i * 9, cy - 8, 2, 10, "#6f5a3a");
      }
      rect(s, cx + 40, cy - 7, 82, 1, "#8a7248");
      rect(s, cx + 40, cy - 3, 82, 1, "#8a7248");
      for (let i = 0; i < 4; i++) {
        disco(s, cx + 52 + i * 18, cy - 3, 5, 3, "#f2efe6");
        rect(s, cx + 55 + i * 18, cy - 5, 3, 3, "#3a3a3a");
      }
      for (let i = 0; i < 40; i++) rect(s, Math.floor(r() * W), Math.round(ALTO3 * 0.9 + r() * ALTO3 * 0.1), 1, 1, "#e8d86a");
      for (let i = 0; i < 4; i++) nubes.push({ x: r() * W, y: 10 + r() * hor * 0.45, w: 24 + r() * 26, v: 1 + r() * 2 });
    }, (g2, W, t) => {
      for (const n of nubes) {
        const x = (n.x + t * n.v) % (W + n.w * 2) - n.w;
        disco(g2, x, n.y, n.w / 2, 4, "#ffffff");
        disco(g2, x + n.w * 0.2, n.y - 3, n.w / 3, 4, "#f3f8fc");
        rect(g2, x - n.w / 2, n.y + 3, n.w, 1, "#cfdcea");
      }
    });
  }
  function noche(lienzo2) {
    const estrellas = [];
    return fabrica(lienzo2, (s, W, r) => {
      const hor = Math.round(ALTO3 * 0.62);
      bandas(s, W, hor, ["#050818", "#080d26", "#0c1434", "#111b44", "#182552", "#20305f"]);
      const mx = Math.round(W * 0.28);
      disco(s, mx, 36, 20, 20, "rgba(220,230,255,.12)");
      disco(s, mx, 36, 14, 14, "#eef2ff");
      disco(s, mx - 4, 33, 3, 3, "#cfd7ee");
      disco(s, mx + 5, 40, 2, 2, "#cfd7ee");
      disco(s, mx + 3, 30, 2, 2, "#d9e0f3");
      volcan(
        s,
        Math.round(W * 0.68),
        hor + 4,
        Math.round(W * 0.28),
        Math.round(ALTO3 * 0.44),
        r,
        { luz: "#26346a", sombra: "#1a2450", nieveLuz: "#b8c6ee", nieveSombra: "#7f90c8", bordeLuz: "#8fa0d8", bordeSombra: "#5b6aa8" }
      );
      cresta(s, W, hor + 6, 16, 0.04, 2, "#141c44", r);
      cresta(s, W, hor + 18, 14, 0.06, 5, "#0f1636", r);
      cresta(s, W, hor + 28, 10, 0.08, 1, "#0a1028", r);
      for (let i = 0; i < W / 3; i++) pajonal(s, Math.floor(r() * W), Math.round(ALTO3 * 0.8 + r() * ALTO3 * 0.18), r, "#0b1d2a", "#12303a");
      for (let i = 0; i < 7; i++) frailejon(s, Math.floor(r() * W), Math.round(ALTO3 * 0.8 + r() * 10), 8 + Math.floor(r() * 6), r);
      const rx = Math.round(W * 0.74), ry = Math.round(ALTO3 * 0.84);
      for (let dx = -26; dx <= 28; dx++) {
        const t = 1 - Math.abs(dx) / 28, top = ry - 30 * Math.pow(t, 0.55);
        for (let y = Math.round(top); y < ALTO3; y++) rect(s, rx + dx, y, 1, 1, dx < 0 ? "#2a3050" : "#171c36");
      }
      rect(s, rx - 10, ry - 32, 20, 2, "#5a4a30");
      rect(s, rx - 8, ry - 34, 16, 2, "#6f5a3a");
      disco(s, rx, ry - 36, 3, 4, "#f5f1e6");
      for (let i = 0; i < 70; i++) estrellas.push({ x: Math.floor(r() * W), y: Math.floor(r() * hor * 0.8), f: r() * 6 });
    }, (g2, W, t) => {
      for (const e of estrellas) if (Math.sin(t * 1.4 + e.f) > -0.3) rect(g2, e.x, e.y, 1, 1, "#e8eeff");
    });
  }
  function crearFondo(id, lienzo2) {
    const FABRICAS = { nido: (lienzo3) => ({ ...crearEscenaMenu(lienzo3) }), valle, noche };
    return FABRICAS[id](lienzo2);
  }

  // src/javascript/render/retratos.js
  var E = (g2, x, y, rx, ry, c) => {
    g2.fillStyle = c;
    g2.beginPath();
    g2.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 6.2832);
    g2.fill();
  };
  var P = (g2, pts, c) => {
    g2.fillStyle = c;
    g2.beginPath();
    pts.forEach(([a, b], i) => g2[i ? "lineTo" : "moveTo"](a, b));
    g2.closePath();
    g2.fill();
  };
  var T = (g2, x0, y0, x1, y1, c, w) => {
    g2.strokeStyle = c;
    g2.lineWidth = w;
    g2.lineCap = "round";
    g2.beginPath();
    g2.moveTo(x0, y0);
    g2.lineTo(x1, y1);
    g2.stroke();
  };
  function condor(g2, x, y, h, expr, hembra) {
    const k = hembra ? 0.93 : 1, u = h * k, cuerpo = hembra ? "#2b2427" : "#1b1b20", ala2 = hembra ? "#231d20" : "#14141a";
    E(g2, x, y - 0.18 * u, 0.42 * u, 0.3 * u, cuerpo);
    E(g2, x - 0.34 * u, y - 0.36 * u, 0.17 * u, 0.34 * u, ala2);
    E(g2, x + 0.34 * u, y - 0.36 * u, 0.17 * u, 0.34 * u, ala2);
    for (const d of [-1, 1]) T(g2, x + d * 0.36 * u, y - 0.55 * u, x + d * 0.34 * u, y - 0.2 * u, hembra ? "#d6cec2" : "#f0eee7", 0.05 * u);
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.05 + i * 0.09);
      E(g2, x + Math.cos(a) * 0.27 * u * (i < 5 ? -1 : 1) * 0 + (i - 5) * 0.045 * u, y - 0.6 * u + Math.abs(i - 5) * 0.012 * u, 0.1 * u, 0.075 * u, i % 2 ? "#f3f0e6" : "#ffffff");
    }
    E(g2, x, y - 0.69 * u, 0.12 * u, 0.12 * u, "#c25a46");
    E(g2, x, y - 0.84 * u, hembra ? 0.135 * u : 0.15 * u, 0.155 * u, hembra ? "#c8604c" : "#d0654f");
    if (!hembra) {
      E(g2, x, y - 1 * u, 0.055 * u, 0.09 * u, "#7a2f2a");
      E(g2, x - 0.012 * u, y - 1.03 * u, 0.018 * u, 0.04 * u, "#b0544a");
    }
    for (const d of [-1, 1]) T(g2, x + d * 0.07 * u, y - 0.93 * u, x + d * 0.1 * u, y - 0.8 * u, "rgba(90,25,20,.35)", 0.012 * u);
    const ojo = hembra ? "#c8332a" : "#5a3418";
    for (const d of [-1, 1]) {
      const ex = x + d * 0.075 * u, ey = y - 0.86 * u;
      if (expr === "feliz") {
        g2.strokeStyle = "#2a1410";
        g2.lineWidth = 0.014 * u;
        g2.beginPath();
        g2.arc(ex, ey + 8e-3 * u, 0.026 * u, Math.PI * 1.1, Math.PI * 1.9);
        g2.stroke();
      } else {
        E(g2, ex, ey, 0.03 * u, 0.026 * u, "#f6efe0");
        E(g2, ex, ey, 0.021 * u, 0.021 * u, ojo);
        E(g2, ex, ey, 0.01 * u, 0.01 * u, "#120a08");
        E(g2, ex - 6e-3 * u, ey - 7e-3 * u, 4e-3 * u, 4e-3 * u, "#fff");
      }
      if (expr === "triste") T(g2, ex - d * 0.035 * u, ey - 0.038 * u + (d < 0 ? 0 : 0), ex + d * 0.03 * u, ey - 0.02 * u, "#7a2f2a", 0.014 * u);
    }
    P(g2, [[x - 0.045 * u, y - 0.84 * u], [x + 0.045 * u, y - 0.84 * u], [x + 0.04 * u, y - 0.76 * u], [x, y - 0.7 * u], [x - 0.01 * u, y - 0.75 * u]], "#e8e1bd");
    T(g2, x - 0.045 * u, y - 0.8 * u, x, y - 0.775 * u, "#b9b08a", 0.01 * u);
    if (expr === "feliz") {
      g2.strokeStyle = "#7a2f2a";
      g2.lineWidth = 0.012 * u;
      g2.beginPath();
      g2.arc(x, y - 0.775 * u, 0.04 * u, 0.15 * Math.PI, 0.85 * Math.PI);
      g2.stroke();
    }
  }
  function sami(g2, x, y, h, expr) {
    E(g2, x, y - 0.14 * h, 0.28 * h, 0.2 * h, "#e0702f");
    for (const [dy, c] of [[0.12, "#f2c14e"], [0.17, "#2e9aa0"], [0.22, "#f2c14e"]]) {
      g2.fillStyle = c;
      g2.fillRect(x - 0.26 * h, y - dy * h, 0.52 * h, 0.02 * h);
    }
    E(g2, x - 0.28 * h, y - 0.12 * h, 0.07 * h, 0.14 * h, "#e0702f");
    E(g2, x + 0.28 * h, y - 0.12 * h, 0.07 * h, 0.14 * h, "#e0702f");
    g2.fillStyle = "#c98f63";
    g2.fillRect(x - 0.05 * h, y - 0.36 * h, 0.1 * h, 0.1 * h);
    for (const d of [-1, 1]) {
      E(g2, x + d * 0.2 * h, y - 0.46 * h, 0.06 * h, 0.2 * h, "#14100e");
      E(g2, x + d * 0.2 * h, y - 0.27 * h, 0.035 * h, 0.04 * h, "#d83a2d");
    }
    E(g2, x, y - 0.58 * h, 0.21 * h, 0.23 * h, "#14100e");
    E(g2, x, y - 0.55 * h, 0.17 * h, 0.2 * h, "#c98f63");
    P(g2, [[x - 0.18 * h, y - 0.62 * h], [x, y - 0.74 * h], [x + 0.18 * h, y - 0.62 * h], [x + 0.1 * h, y - 0.66 * h], [x - 0.1 * h, y - 0.66 * h]], "#14100e");
    E(g2, x - 0.09 * h, y - 0.52 * h, 0.03 * h, 0.032 * h, "#e8957a");
    E(g2, x + 0.09 * h, y - 0.52 * h, 0.03 * h, 0.032 * h, "#e8957a");
    const inc = { preocupada: 0.025, triste: 0.03 }[expr] || 0;
    for (const d of [-1, 1]) {
      const ex = x + d * 0.075 * h, ey = y - 0.57 * h;
      E(g2, ex, ey, 0.028 * h, 0.036 * h, "#fff");
      E(g2, ex, ey + 4e-3 * h, 0.02 * h, 0.028 * h, "#2a1810");
      E(g2, ex - 7e-3 * h, ey - 6e-3 * h, 7e-3 * h, 7e-3 * h, "#fff");
      T(g2, ex - d * 0.03 * h, ey - 0.05 * h - (d < 0 ? inc : -inc) * 0 + inc * 0, ex + d * 0.03 * h, ey - 0.05 * h - inc * 0.6 * (d < 0 ? -1 : 1) * 0 - inc, "#14100e", 0.012 * h);
    }
    g2.strokeStyle = "#7a3a2a";
    g2.lineWidth = 0.012 * h;
    g2.beginPath();
    if (expr === "feliz") {
      g2.arc(x, y - 0.5 * h, 0.05 * h, 0.1 * Math.PI, 0.9 * Math.PI);
    } else if (expr === "triste" || expr === "preocupada") {
      g2.arc(x, y - 0.455 * h, 0.035 * h, 1.15 * Math.PI, 1.85 * Math.PI);
    } else {
      g2.arc(x, y - 0.5 * h, 0.035 * h, 0.15 * Math.PI, 0.85 * Math.PI);
    }
    g2.stroke();
  }
  function luis(g2, x, y, h, expr) {
    P(g2, [[x - 0.34 * h, y], [x - 0.3 * h, y - 0.3 * h], [x - 0.1 * h, y - 0.38 * h], [x + 0.1 * h, y - 0.38 * h], [x + 0.3 * h, y - 0.3 * h], [x + 0.34 * h, y]], "#4b6b3a");
    P(g2, [[x - 0.1 * h, y - 0.38 * h], [x, y - 0.28 * h], [x + 0.1 * h, y - 0.38 * h], [x + 0.06 * h, y - 0.4 * h], [x, y - 0.33 * h], [x - 0.06 * h, y - 0.4 * h]], "#e7e2cf");
    E(g2, x + 0.2 * h, y - 0.24 * h, 0.04 * h, 0.04 * h, "#f2c14e");
    E(g2, x + 0.2 * h, y - 0.24 * h, 0.022 * h, 0.022 * h, "#2e5a2a");
    g2.fillStyle = "#d1a07a";
    g2.fillRect(x - 0.06 * h, y - 0.44 * h, 0.12 * h, 0.08 * h);
    E(g2, x, y - 0.58 * h, 0.15 * h, 0.17 * h, "#d1a07a");
    E(g2, x - 0.15 * h, y - 0.58 * h, 0.025 * h, 0.04 * h, "#c28f6a");
    E(g2, x + 0.15 * h, y - 0.58 * h, 0.025 * h, 0.04 * h, "#c28f6a");
    E(g2, x, y - 0.72 * h, 0.27 * h, 0.04 * h, "#3d4a2c");
    E(g2, x, y - 0.77 * h, 0.15 * h, 0.07 * h, "#4a5a36");
    g2.fillStyle = "#2a3320";
    g2.fillRect(x - 0.15 * h, y - 0.73 * h, 0.3 * h, 0.02 * h);
    E(g2, x, y - 0.775 * h, 0.03 * h, 0.03 * h, "#f2c14e");
    const frunce = expr === "serio" ? 0.018 : 0;
    for (const d of [-1, 1]) {
      const ex = x + d * 0.065 * h, ey = y - 0.6 * h;
      if (expr === "sonrie") {
        g2.strokeStyle = "#2a1810";
        g2.lineWidth = 0.012 * h;
        g2.beginPath();
        g2.arc(ex, ey + 6e-3 * h, 0.022 * h, Math.PI * 1.1, Math.PI * 1.9);
        g2.stroke();
      } else {
        E(g2, ex, ey, 0.024 * h, 0.02 * h, "#fff");
        E(g2, ex, ey, 0.014 * h, 0.014 * h, "#2a1810");
      }
      T(g2, ex - d * 0.03 * h, ey - 0.035 * h - (d < 0 ? 0 : 0) + frunce * h * (d < 0 ? -1 : 1) * -1, ex + d * 0.03 * h, ey - 0.04 * h + frunce * h, "#2a1a10", 0.014 * h);
    }
    E(g2, x, y - 0.545 * h, 0.07 * h, 0.022 * h, "#2a1a10");
    g2.strokeStyle = "#6a3a2a";
    g2.lineWidth = 0.011 * h;
    g2.beginPath();
    if (expr === "sonrie") g2.arc(x, y - 0.51 * h, 0.04 * h, 0.15 * Math.PI, 0.85 * Math.PI);
    else g2.arc(x, y - 0.5 * h, 0.025 * h, 0.2 * Math.PI, 0.8 * Math.PI);
    g2.stroke();
  }
  var RETRATOS = {
    kuntur: (g2, x, y, h, e) => condor(g2, x, y, h, e, false),
    killa: (g2, x, y, h, e) => condor(g2, x, y, h, e, true),
    sami,
    luis
  };
  var NOMBRES = { kuntur: "Kuntur", killa: "Killa", sami: "Sami", luis: "Don Luis" };

  // src/javascript/render/escena_novela.js
  function crearEscenaNovela(lienzo2) {
    const g2 = lienzo2.getContext("2d"), baja = document.createElement("canvas");
    const fondos = /* @__PURE__ */ new Map();
    let fondoId = null, aspecto = 1.6;
    const lado = { izq: { id: null, expr: "normal", alfa: 0 }, der: { id: null, expr: "normal", alfa: 0 } };
    let habla = null, ultimo2 = 0;
    function ajustar2() {
      const r = lienzo2.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      lienzo2.width = Math.max(1, r.width * d);
      lienzo2.height = Math.max(1, r.height * d);
      aspecto = lienzo2.width / lienzo2.height;
      for (const f of fondos.values()) f.ajustar(aspecto);
    }
    const fondo = (id) => {
      if (!fondos.has(id)) {
        const f = crearFondo(id, baja);
        fondos.set(id, f);
        f.ajustar(aspecto);
      }
      return fondos.get(id);
    };
    function mostrar2({ fondo: f, izq, der, habla: quien }) {
      if (f !== fondoId) {
        fondoId = f;
        const fb = fondo(f);
        fb.ajustar(aspecto);
      }
      for (const [clave, valor] of [["izq", izq], ["der", der]]) {
        const [id, expr = "normal"] = (valor || "").split(":"), l = lado[clave];
        if (id !== l.id) {
          l.alfa = 0;
          l.id = id || null;
        }
        l.expr = expr;
      }
      habla = quien || null;
    }
    function dibujar(t) {
      const W = lienzo2.width, H = lienzo2.height, dt = Math.min(0.1, t - ultimo2);
      ultimo2 = t;
      if (!fondoId) return;
      const fb = fondo(fondoId);
      fb.ajustar(aspecto);
      fb.dibujar(t);
      g2.imageSmoothingEnabled = false;
      g2.drawImage(baja, 0, 0, W, H);
      const h = Math.min(H * 0.64, W * 0.34), base = H * 0.78;
      for (const [clave, cx] of [["izq", W * 0.27], ["der", W * 0.73]]) {
        const l = lado[clave];
        if (!l.id) continue;
        l.alfa = Math.min(1, l.alfa + dt * 4);
        const activo = habla === clave || !habla, sube = habla === clave ? -H * 0.012 + Math.sin(t * 6) * H * 2e-3 : 0;
        g2.save();
        g2.globalAlpha = l.alfa;
        g2.filter = activo ? "none" : "brightness(.62)";
        g2.translate(0, sube + (1 - l.alfa) * H * 0.03);
        g2.fillStyle = "rgba(0,0,0,.25)";
        g2.beginPath();
        g2.ellipse(cx, base + 4, h * 0.3, h * 0.04, 0, 0, 6.2832);
        g2.fill();
        RETRATOS[l.id](g2, cx, base, h, l.expr);
        g2.restore();
      }
    }
    return { ajustar: ajustar2, mostrar: mostrar2, dibujar };
  }

  // src/javascript/ui/novela.js
  var MS_POR_LETRA = 28;
  var sinMovimiento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function crearNovela({ escena, guion }) {
    let cola = [], i = 0, escribiendo = false, timer = 0, alTerminar = () => {
    }, vista2 = {}, terminada = true;
    function escribir(texto) {
      clearInterval(timer);
      $("vnTexto").textContent = "";
      $("vnFlecha").hidden = true;
      if (sinMovimiento()) {
        $("vnTexto").textContent = texto;
        escribiendo = false;
        $("vnFlecha").hidden = false;
        return;
      }
      escribiendo = true;
      let n = 0;
      timer = setInterval(() => {
        n++;
        $("vnTexto").textContent = texto.slice(0, n);
        if (n >= texto.length) {
          clearInterval(timer);
          escribiendo = false;
          $("vnFlecha").hidden = false;
          if (cola[i]?.eleccion) mostrarOpciones(cola[i].eleccion);
        }
      }, MS_POR_LETRA);
    }
    const completar = () => {
      clearInterval(timer);
      const l = cola[i];
      $("vnTexto").textContent = l.eleccion ? l.eleccion.pregunta : l.texto;
      escribiendo = false;
      $("vnFlecha").hidden = false;
      if (l.eleccion) mostrarOpciones(l.eleccion);
    };
    function mostrarOpciones(eleccion) {
      const cont = $("vnOpciones");
      cont.replaceChildren();
      cont.hidden = false;
      $("vnCaja").disabled = true;
      eleccion.opciones.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = o.texto;
        b.addEventListener("click", () => {
          cont.hidden = true;
          $("vnCaja").disabled = false;
          cola.splice(i + 1, 0, ...o.respuesta);
          avanzar();
        });
        cont.append(b);
      });
      focoInicial(cont);
    }
    function mostrarLinea() {
      const l = cola[i];
      if (!l) {
        terminar();
        return;
      }
      vista2 = { ...vista2, ...l, habla: l.habla };
      escena.mostrar(vista2);
      $("vnOpciones").hidden = true;
      if (l.moraleja) {
        $("vnCaja").hidden = true;
        $("vnMoralejaTexto").textContent = l.moraleja;
        $("vnMoraleja").hidden = false;
        focoInicial($("vnMoraleja"));
        return;
      }
      $("vnCaja").hidden = false;
      const quien = l.quien === "Narrador" || !l.quien ? "" : l.quien;
      $("vnNombre").textContent = quien;
      $("vnNombre").hidden = !quien;
      $("vnCaja").classList.toggle("narrador", !quien);
      escribir(l.eleccion ? l.eleccion.pregunta : l.texto);
      focoInicial($("novela"));
    }
    function avanzar() {
      if (terminada) return;
      if (escribiendo) {
        completar();
        return;
      }
      if (cola[i]?.eleccion && !$("vnOpciones").hidden) return;
      i++;
      mostrarLinea();
    }
    function terminar() {
      if (terminada) return;
      terminada = true;
      clearInterval(timer);
      $("vnMoraleja").hidden = true;
      $("vnOpciones").hidden = true;
      alTerminar();
    }
    $("vnCaja").addEventListener("click", avanzar);
    $("novelaLienzo").addEventListener("click", avanzar);
    $("btnSaltarNovela").addEventListener("click", terminar);
    $("btnVnFin").addEventListener("click", terminar);
    return {
      iniciar(fin) {
        alTerminar = fin;
        cola = [...guion];
        i = 0;
        vista2 = {};
        terminada = false;
        escena.ajustar();
        $("vnMoraleja").hidden = true;
        $("vnCaja").disabled = false;
        mostrarLinea();
      },
      nombre: (id) => NOMBRES[id]
    };
  }

  // src/javascript/datos/historia.js
  var HISTORIA = [
    { fondo: "nido", izq: "kuntur", der: "killa:feliz", quien: "Narrador", texto: "Despu\xE9s de cruzar los Andes de norte a sur, Kuntur lleg\xF3 por fin a su nido." },
    { fondo: "nido", izq: "kuntur", der: "killa:feliz", habla: "der", quien: "Killa", texto: "\xA1Kuntur, volviste! Tem\xED que los cables o el veneno te detuvieran." },
    { fondo: "nido", izq: "kuntur:triste", der: "killa", habla: "izq", quien: "Kuntur", texto: "Casi, Killa. En el camino vi carne envenenada, cables sin se\xF1ales y cazadores en el suelo." },
    { fondo: "nido", izq: "kuntur:triste", der: "killa:triste", habla: "der", quien: "Killa", texto: "Por eso ponemos un solo huevo cada dos a\xF1os. Cada c\xF3ndor cuenta." },
    { fondo: "nido", izq: "kuntur", der: "killa", habla: "izq", quien: "Kuntur", texto: "Pero no todo fue malo: muchas personas cuidan el p\xE1ramo. Te cuento lo que vi en el valle." },
    { fondo: "valle", izq: "sami", der: "luis", quien: "Narrador", texto: "En el valle, una ni\xF1a llamada Sami paseaba con su perro por el campo de su t\xEDo." },
    { fondo: "valle", izq: "sami:preocupada", der: "luis", habla: "izq", quien: "Sami", texto: "Don Luis, \xA1mire! Mi t\xEDo dej\xF3 carne en el campo para espantar al zorro, pero huele raro." },
    { fondo: "valle", izq: "sami:preocupada", der: "luis:serio", habla: "der", quien: "Don Luis", texto: "Hiciste bien en avisarme, Sami. Esa carne tiene veneno." },
    { fondo: "valle", izq: "sami:preocupada", der: "luis:serio", habla: "izq", quien: "Sami", texto: "\xBFVeneno? \xBFSolo para el zorro?" },
    { fondo: "valle", izq: "sami:preocupada", der: "luis:serio", habla: "der", quien: "Don Luis", texto: "Para el zorro, para tu perro\u2026 y para los c\xF3ndores que comen carro\xF1a. Un solo cebo puede enfermar a muchos animales." },
    { fondo: "valle", izq: "sami:triste", der: "luis", habla: "izq", quien: "Sami", texto: "Mi t\xEDo no quer\xEDa hacer da\xF1o. Solo quiere proteger a sus ovejas." },
    { fondo: "valle", izq: "sami:triste", der: "luis:sonrie", habla: "der", quien: "Don Luis", texto: "Lo s\xE9. Hay otras formas: corrales seguros, perros pastores y vigilar de noche. Vamos a hablar con \xE9l." },
    { fondo: "valle", izq: "sami:feliz", der: "luis:sonrie", quien: "Narrador", texto: "Esa tarde, el t\xEDo de Sami retir\xF3 la carne. Entendi\xF3 que cuidar a las ovejas y cuidar a los c\xF3ndores no son cosas opuestas." },
    { fondo: "valle", izq: "sami:feliz", der: "luis", habla: "der", quien: "Don Luis", texto: "Y si ves a alguien cazar c\xF3ndores o poner veneno, avisa a un guardaparque o a las autoridades." },
    {
      fondo: "valle",
      izq: "sami",
      der: "luis",
      quien: "Narrador",
      eleccion: {
        pregunta: "Sami se pregunta: \xBFqu\xE9 puedo hacer yo por los c\xF3ndores?",
        opciones: [
          { texto: "Contarle a mi familia lo que s\xE9 del c\xF3ndor", respuesta: [{ habla: "izq", izq: "sami:feliz", quien: "Sami", texto: "Cuando todos saben c\xF3mo es el c\xF3ndor, todos lo cuidan mejor." }] },
          { texto: "Avisar a un guardaparque si veo veneno o cacer\xEDa", respuesta: [{ habla: "der", der: "luis:sonrie", quien: "Don Luis", texto: "Eso salva vidas. Avisar a tiempo lo cambia todo." }] },
          { texto: "Cuidar el p\xE1ramo: no botar basura ni quemar los pastizales", respuesta: [{ habla: "der", der: "luis:sonrie", quien: "Don Luis", texto: "El p\xE1ramo es la casa del c\xF3ndor y tambi\xE9n guarda el agua que tomamos todos." }] }
        ]
      }
    },
    { fondo: "valle", izq: "sami:feliz", der: "luis:sonrie", habla: "der", quien: "Don Luis", texto: "Todas las respuestas ayudan. Lo importante es empezar." },
    { fondo: "noche", izq: "kuntur", der: "killa", quien: "Narrador", texto: "Pasaron casi dos meses. Kuntur y Killa cuidaron el huevo de d\xEDa y de noche." },
    { fondo: "noche", izq: "kuntur", der: "killa:feliz", quien: "Narrador", texto: "Una madrugada se oy\xF3 un golpecito dentro del huevo\u2026 y luego otro." },
    { fondo: "noche", izq: "kuntur:feliz", der: "killa:feliz", habla: "der", quien: "Killa", texto: "\xA1Kuntur, mira! \xA1Ya est\xE1 saliendo!" },
    { fondo: "noche", izq: "kuntur:feliz", der: "killa:feliz", habla: "izq", quien: "Kuntur", texto: "Qu\xE9 peque\xF1o es\u2026 Se llamar\xE1 Wayra, que significa viento." },
    { fondo: "noche", izq: "kuntur", der: "killa:feliz", habla: "der", quien: "Killa", texto: "Aprender\xE1 a planear casi sin aletear, como nosotros." },
    { fondo: "noche", izq: "kuntur", der: "killa", habla: "izq", quien: "Kuntur", texto: "Si cuidamos su cielo, volar\xE1 libre. Y para eso necesitamos a las personas que nos cuidan desde abajo." },
    { fondo: "nido", izq: "kuntur:feliz", der: "killa:feliz", quien: "Narrador", texto: "Cuando sali\xF3 el sol, los Andes brillaron. Un nuevo c\xF3ndor hab\xEDa nacido." },
    { fondo: "nido", izq: "kuntur:feliz", der: "killa:feliz", moraleja: "Cada c\xF3ndor cuenta. El cielo es de todos, y cuidarlo empieza con peque\xF1as decisiones: no usar veneno, no cazar, avisar a un guardaparque y compartir lo que sabes." }
  ];

  // src/javascript/render/rendimiento.js
  var VENTANA = 0.5;
  var LENTO_MS = 20;
  function crearMedidor() {
    const caja = document.createElement("div");
    caja.id = "medidor";
    caja.hidden = true;
    caja.setAttribute("aria-hidden", "true");
    document.body.append(caja);
    let n = 0, suma = 0, peor = 0, lentos = 0, desde = 0;
    return {
      alternar() {
        caja.hidden = !caja.hidden;
        n = suma = peor = lentos = 0;
        desde = 0;
      },
      /** Se llama una vez por fotograma con la marca de tiempo (ms) y lo que tardó el dibujo (ms). */
      marcar(t, ms) {
        if (caja.hidden) return;
        if (!desde) desde = t;
        n++;
        suma += ms;
        peor = Math.max(peor, ms);
        if (ms > LENTO_MS) lentos++;
        const seg = (t - desde) / 1e3;
        if (seg < VENTANA) return;
        caja.textContent = `${Math.round(n / seg)} fps \xB7 l\xF3gica+dibujo ${(suma / n).toFixed(1)} ms (m\xE1x ${peor.toFixed(1)}) \xB7 lentos ${lentos}/${n}`;
        n = suma = peor = lentos = 0;
        desde = t;
      }
    };
  }

  // src/javascript/main.js
  var lienzo = $("lienzo");
  var g = lienzo.getContext("2d");
  var menu = crearEscenaMenu($("escenaMenu"));
  var escenaNovela = crearEscenaNovela($("novelaLienzo"));
  usarNovela(crearNovela({ escena: escenaNovela, guion: HISTORIA }));
  var vista = { W: 1, H: 1, HOR: 1 };
  function ajustar() {
    const r = lienzo.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    lienzo.width = Math.max(1, r.width * d);
    lienzo.height = Math.max(1, r.height * d);
    vista.W = lienzo.width;
    vista.H = lienzo.height;
    vista.HOR = vista.H * 0.36;
    menu.ajustar();
    escenaNovela.ajustar();
  }
  window.addEventListener("resize", ajustar);
  var despachador = crearDespachador({ estado, mundos, pausa: alternarPausa });
  instalarTeclado({ modo, estado, accion: despachador.accion, pausa: alternarPausa });
  var arduino = crearArduino(despachador, (texto, conectado) => {
    $("estadoArduino").textContent = texto;
    $("estadoArduino").dataset.conectado = conectado;
  });
  arduino.autoconectar();
  instalarTactil(lienzo, $("btnPica"), { mundo: mundoPrincipal });
  var clic = (id, f) => $(id).addEventListener("click", f);
  var abrirEnciclopedia = () => {
    if (estado() === "juego") alternarPausa();
    dibujarEnciclopedia(descubiertos());
    abrir("enciclopedia");
  };
  var abrirPuntajes = async () => {
    await mostrarPuntajes();
    abrir("panelPuntajes");
  };
  var abrirLogros = () => {
    dibujarLogros(descubiertos());
    abrir("panelLogros");
  };
  var modoElegido = "solo";
  clic("btnNuevo", () => submenu("menuModo"));
  clic("btnContinuar", continuar);
  crearMapa(elegirNivel);
  clic("btnMapaAtras", salirAlMenu);
  clic("btnReintentar", reintentar);
  clic("btnDerrotaMapa", derrotaAlMapa);
  clic("btnTerminar", terminarPartida);
  clic("btnVolverModo", () => submenu("menuPrincipal"));
  clic("btnUn", () => {
    modoElegido = "solo";
    pedirNombres(false);
  });
  clic("btnDos", () => {
    modoElegido = "duo";
    pedirNombres(true);
  });
  clic("btnEmpezar", () => nuevoJuego(modoElegido));
  clic("btnVolverNombres", () => {
    mostrar("menu");
    submenu("menuModo");
  });
  clic("btnAjustesMenu", () => abrir("panelAjustes"));
  clic("btnArduino", arduino.conectar);
  if (!arduino.soportado) {
    $("btnArduino").disabled = true;
    $("estadoArduino").textContent = "Arduino: usa Chrome o Edge";
  }
  clic("btnSalir", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    window.close();
    mostrar("despedida");
  });
  clic("btnRegresar", () => {
    mostrar("menu");
    submenu("menuPrincipal");
  });
  clic("btnPantallaCompleta", () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  $("nombres").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.localName === "input") $("btnEmpezar").click();
  });
  clic("btnEncicloPausa", abrirEnciclopedia);
  clic("btnVolar", volar);
  clic("btnReanudar", alternarPausa);
  clic("btnPausa", alternarPausa);
  clic("btnSigue", siguiente);
  clic("btnReiniciar", () => nuevoJuego(modo()));
  clic("btnPuntajesMenu", abrirPuntajes);
  clic("btnPuntajesPausa", abrirPuntajes);
  clic("btnLogrosPausa", abrirLogros);
  clic("btnAjustes", () => abrir("panelAjustes"));
  clic("btnMenuPausa", salirAlMenu);
  iniciarAjustes();
  var desbloquearAudio = () => audio.reanudar();
  window.addEventListener("pointerdown", desbloquearAudio, { once: true });
  window.addEventListener("keydown", desbloquearAudio, { once: true });
  window.addEventListener("touchstart", desbloquearAudio, { once: true });
  document.addEventListener("click", (e) => {
    if (e.target.closest("button")) audio.clic();
  });
  var medidor = crearMedidor();
  addEventListener("keydown", (e) => {
    if (e.key === "F3") {
      e.preventDefault();
      medidor.alternar();
    }
  });
  var ultimo = 0;
  function bucle(t) {
    const t0 = performance.now();
    const dt = Math.min(0.05, (t - ultimo) / 1e3 || 0);
    ultimo = t;
    try {
      tick(dt);
      const est = estado();
      if (est === "menu") menu.dibujar(t / 1e3);
      else if (est === "novela") escenaNovela.dibujar(t / 1e3);
      else if (est === "juego" && modo() === "duo") {
        dibujarDuo(g, mundos(), vista);
        const mp = mundoPrincipal();
        if (mp) audio.actualizarVuelo({ pica: mp.entrada.pica, vy: mp.p.vy, enTermica: mp.p.enTermica, dt });
      } else {
        dibujarMundo(g, mundoPrincipal(), vista);
        if (est === "juego") {
          const mp = mundoPrincipal();
          if (mp) audio.actualizarVuelo({ pica: mp.entrada.pica, vy: mp.p.vy, enTermica: mp.p.enTermica, dt });
        }
      }
    } catch (err) {
      console.error("Error en bucle:", err);
    } finally {
      medidor.marcar(t, performance.now() - t0);
      requestAnimationFrame(bucle);
    }
  }
  ajustar();
  iniciar();
  requestAnimationFrame(bucle);
})();
