// Diseño de los recorridos. Las distancias son unidades de juego, no metros reales.
// Vuelo libre de unos 30–35 s: los retos son bonificaciones, la meta siempre está abierta.
const MISIONES = (() => {
  const paso = (x, y, nombre, extra = {}) => ({ tipo: "paso", x, y, nombre, ...extra });
  const aro = (x, y, nombre = "Cruza el aro", extra = {}) => paso(x, y, nombre, { tipo: "aro", ...extra });
  const tierra = (x, nombre) => paso(x, 446, nombre, { tipo: "aterrizar" });
  const termica = (x, nombre = "Sube con la térmica") => paso(x, 120, nombre, { tipo: "termica" });
  const accion = (tipo, x, y, nombre, extra = {}) => paso(x, y, nombre, { tipo, ...extra });
  const ruta = (x, alta = 110, baja = 365) => paso(x, alta, "Elige un paso", {
    alternativas: [{ x, y: alta, nombre: "Paso alto" }, { x: x + 450, y: baja, nombre: "Paso de roca" }],
  });
  const fase = (nombre, objetivos, consejo, extra = {}) => ({ nombre, objetivos, consejo, ...extra });
  const planes = {
    chimborazo: {
      largo: 30000, riscoY: 142, meta: 6,
      mision: "Domina el despegue, explora corrientes y supera el planeo final en tres etapas.",
      intro: "Tres etapas · Despega, aterriza y sigue los aros hasta el risco alto. Explora los desvíos para ganar plumas.",
      fases: [
        fase("Escuela de alas", [
          accion("despegar", 420, 180, "Despega"), aro(1700, 245), tierra(2900, "Aterriza en el claro"),
          accion("caminar", 3500, 446, "Camina por el claro", { distancia: 360 }),
          accion("despegar", 4300, 175, "Vuelve al vuelo"), termica(5700), aro(7200, 170),
        ], "Espacio · Aletear / ↓ · Aterrizar"),
        fase("El circuito del viento", [
          aro(9000, 280), ruta(10800), aro(12600, 195),
          aro(13300, 325, "Aro bajo de la ladera"), termica(13500),
          aro(15800, 245), aro(18000, 145, "Aro de precisión", { radio: 42 }),
        ], "Alterna pasos altos y bajos", { viento: .35 }),
        fase("El gran planeo", [
          termica(20100), aro(22000, 180),
          accion("planeo", 23800, 255, "Planea sin aletear", { segundos: 5, radio: 160 }),
          ruta(25700, 95, 285), aro(28000, 120, "Precisión del risco", { radio: 43 }),
          aro(29600, 115, "Último aro del risco"),
        ], "Reto final · Gana altura y planea", { viento: .6 }),
      ],
      rocas: [{ x: 10500, ancho: 150, alto: 160 }, { x: 24600, ancho: 170, alto: 170 }],
    },
    cotopaxi: {
      largo: 30000, riscoY: 205, meta: 3,
      mision: "Explora tres áreas, investiga cinco pistas y come solo tras una revisión del guardaparque.",
      intro: "Tres etapas · Explora el páramo, consulta las pistas y decide con E. El aspecto de una carroña no demuestra que sea segura.",
      carronas: [
        { x: 12500, nombre: "La ladera", pista: "Informe del guardaparque: esta carroña fue revisada. Los gallinazos son una pista de alimento, no una prueba de seguridad." },
        { x: 15100, nombre: "El corral", veneno: true, senal: "saco", pista: "Aviso del guardaparque: se encontró un cebo colocado junto al corral. No está autorizado acercarse ni alimentarse." },
        { x: 17500, nombre: "El mirador", pista: "Registro del guardaparque: carroña revisada. Zona habilitada para alimentarse en esta misión." },
        { x: 19800, nombre: "El sendero", veneno: true, senal: "huellas", pista: "Registro del guardaparque: posible cebo, pendiente de revisión. Las huellas por sí solas no permiten saber si hay veneno." },
        { x: 24200, nombre: "La quebrada", pista: "Informe del guardaparque: esta carroña fue revisada. Puedes alimentarte en esta zona del juego." },
      ],
      fases: [
        fase("Exploradores del páramo", [
          aro(2100, 220, "Paso de la ladera"), tierra(4200, "Explora el pajonal"),
          accion("caminar", 5100, 446, "Sigue el sendero", { distancia: 650 }),
          termica(6800), aro(8900, 140, "Paso alto del mirador"), aro(9800, 290, "Paso bajo de la quebrada"),
          aro(10900, 230, "Entrada al área de investigación"),
        ], "Las aves ayudan a buscar; no verifican el alimento"),
        fase("Detectives del alimento", [
          accion("decision", 12500, 446, "Investiga la ladera"),
          accion("comer", 12500, 446, "Come en la zona revisada"),
          accion("decision", 15100, 446, "Investiga el corral"),
          accion("decision", 17500, 446, "Investiga el mirador"),
          accion("comer", 17500, 446, "Recupera energía"),
          accion("decision", 19800, 446, "Investiga el sendero"),
        ], "E · Leer pistas y elegir / Comer"),
        fase("De la tierra al cielo", [
          accion("caminar", 20800, 446, "Camina fuera del área de cebos", { distancia: 450 }),
          accion("despegar", 21800, 165, "Despegue rápido"), termica(22900),
          accion("decision", 24200, 446, "Verifica la quebrada"),
          accion("comer", 24200, 446, "Última comida segura"),
          accion("despegar", 25400, 170, "Vuelve al vuelo"), ruta(27400), aro(29600, 175, "Paso final al risco"),
        ], "Reto final · Alimentarte y volver a volar", { viento: .3 }),
      ],
      rocas: [{ x: 27100, ancho: 140, alto: 155 }],
    },
    antisana: {
      largo: 31000, riscoY: 188,
      mision: "Cruza lluvia, vientos y tormentas con pasos altos y abrigos de roca.",
      intro: "Tres etapas · La lluvia y el viento aumentan. Puedes cruzar por arriba o buscar el paso bajo; siempre hay una ruta abierta.",
      tormentas: [
        { x: 2600, ancho: 1500, altura: 205, fase: 0, viento: -1, intensidad: .25 },
        { x: 5900, ancho: 1500, altura: 185, fase: 3, viento: 1, intensidad: .35 },
        { x: 11200, ancho: 2100, altura: 155, fase: 5, viento: -1, intensidad: .65 },
        { x: 15900, ancho: 2200, altura: 140, fase: 8, viento: 1, intensidad: .8 },
        { x: 21800, ancho: 2300, altura: 125, fase: 2, viento: -1, intensidad: 1 },
        { x: 26600, ancho: 2400, altura: 115, fase: 6, viento: 1, intensidad: 1 },
      ],
      refugios: [3650, 7000, 12200, 17100, 23200, 28100],
      fases: [
        fase("Primeras gotas", [
          termica(1800), aro(3900, 165), tierra(4800, "Prueba un aterrizaje con lluvia"),
          termica(5600), ruta(7200, 125, 370), aro(9200, 200, "Sal del chubasco"),
        ], "Lluvia ligera · Aprende a leer el cielo"),
        fase("Vientos cruzados", [
          termica(10600), ruta(12500), aro(14500, 240, "Corrige el rumbo"),
          aro(14900, 300, "Esquiva la ráfaga"), termica(15300),
          ruta(17500, 85, 355), aro(19700, 185, "Sal del banco de nubes"),
        ], "Viento lateral · Ajusta tu dirección", { viento: .6 }),
        fase("Rumbo al refugio", [
          termica(21100), ruta(23300, 80, 360),
          accion("abrigo", 24800, 446, "Recupera el aliento en el abrigo"),
          termica(26000), ruta(28000, 75, 350),
          aro(29600, 155, "Último paso de precisión"), aro(30600, 160, "Paso del refugio"),
        ], "Reto final · Tormenta intensa y ruta alternativa", { viento: 1 }),
      ],
    },
    "cayambe-coca": {
      largo: 33000, riscoY: 160,
      mision: "Explora, evita la detección y escapa de varias patrullas hasta el risco protegido.",
      intro: "Cinco fases · Tres vidas y puntos de control. Observa la alerta: el cazador apunta antes de disparar. Sube o usa las rocas para perderlo de vista.",
      patrullas: [
        { desde: 0, hasta: 7000, inicio: 4100, min: 3700, max: 5900 },
        { desde: 7000, hasta: 14000, inicio: 8400, min: 8400, max: 13300 },
        { desde: 14000, hasta: 21500, inicio: 15800, min: 15000, max: 20800, descanso: true },
        { desde: 21500, hasta: 28000, inicio: 23000, min: 22200, max: 27000 },
        { desde: 28000, hasta: 32500, inicio: 29500, min: 28800, max: 32100 },
      ],
      rocas: [
        { x: 3600, ancho: 170, alto: 150 }, { x: 6200, ancho: 175, alto: 165 },
        { x: 10400, ancho: 190, alto: 145 }, { x: 12900, ancho: 180, alto: 160 },
        { x: 16500, ancho: 180, alto: 155 }, { x: 19300, ancho: 190, alto: 135 },
        { x: 22500, ancho: 175, alto: 165 }, { x: 26000, ancho: 190, alto: 165 },
        { x: 29000, ancho: 180, alto: 150 }, { x: 31500, ancho: 160, alto: 165 },
      ],
      zonasSeguras: [17800, 21000, 32700],
      fases: [
        fase("Primera detección", [
          tierra(1400, "Explora a pie"), accion("caminar", 2300, 446, "Acércate por el pajonal", { distancia: 450 }),
          accion("ocultarse", 3300, 395, "Escóndete tras la roca"), termica(5500),
          accion("ocultarse", 6500, 245, "Llega al claro protegido"),
        ], "Explora el terreno y observa la patrulla"),
        fase("Persecución en la quebrada", [
          accion("alerta", 9000, 390, "Observa la señal de detección"),
          accion("despegar", 10100, 180, "Despega y gana altura"),
          accion("ocultarse", 11600, 260, "Haz que pierda tu rastro"),
          accion("ocultarse", 13700, 200, "Cruza al siguiente cobijo"),
        ], "¡Alerta! La línea discontinua anuncia el disparo", { viento: .25 }),
        fase("Claro de descanso", [
          ruta(15600, 105, 390), aro(17300, 225, "Paso de la quebrada"),
          termica(18300), aro(18700, 160, "Paso del peñón"),
          ruta(19500, 95, 390), accion("ocultarse", 21100, 230, "Alcanza el corredor seguro"),
        ], "Punto de control · Recupera energía sin disparos", { viento: .2 }),
        fase("Otra patrulla", [
          aro(22800, 260, "Cruza la zona vigilada"), ruta(24100, 95, 395),
          accion("ocultarse", 25800, 190, "Rompe la línea de visión"),
          aro(26600, 130, "Paso de la cumbre"), accion("ocultarse", 27600, 220, "Sal del sector vigilado"),
        ], "Elige altura o cobijo entre las rocas", { viento: .65 }),
        fase("El risco protegido", [
          termica(28500), ruta(30000, 95, 390), termica(30500, "Toma altura para el escape"),
          accion("planeo", 31500, 210, "Planea hacia la salida", { segundos: 4, radio: 180 }),
          accion("ocultarse", 32700, 150, "Entra en la zona protegida"),
        ], "Reto final · Solo el refugio termina la misión", { viento: .7 }),
      ],
    },
    "el-angel": {
      largo: 33000, riscoY: 155,
      mision: "Explora el hábitat, registra avisos y protege la zona de anidación antes del nacimiento.",
      intro: "Cinco fases · Combina vuelo y conservación. Al llegar al risco, acompañarás automáticamente a la pareja hasta el nacimiento del polluelo.",
      puestos: [
        { x: 11400, y: 350, nombre: "Cebo sospechoso", pista: "No toques posibles cebos. Aléjate y avisa a una persona adulta o a guardaparques.", dato: "veneno" },
        { x: 24000, y: 215, nombre: "Zona de anidación", pista: "Observa desde el mirador y mantén distancia del nido.", dato: "anidacion" },
      ],
      tormentas: [
        { x: 14400, ancho: 2000, altura: 160, fase: 3, viento: -1, intensidad: .6 },
        { x: 27900, ancho: 2100, altura: 135, fase: 6, viento: 1, intensidad: .85 },
      ],
      refugios: [15300, 29000],
      cables: [{ x1: 17900, x2: 18700, yA: 265, yB: 240, comba: 55 }],
      carronas: [{ x: 20300, nombre: "Orilla de la laguna", pista: "Registro del guardaparque: zona de alimentación revisada." }],
      fases: [
        fase("El hogar del cóndor", [
          aro(2200, 200, "Vuela entre los frailejones"), tierra(4200, "Conoce el pajonal"),
          accion("caminar", 5000, 446, "Sigue la orilla", { distancia: 550 }),
          termica(6400), aro(8500, 130, "Paso de la laguna"), aro(9700, 290, "Rodea la laguna"),
        ], "Explora sin molestar a la fauna"),
        fase("Guardianes en acción", [
          accion("puesto", 11400, 350, "Avisa del cebo sospechoso"),
          termica(13600), ruta(15600), aro(17500, 170),
          aro(19100, 150, "Evita el tendido eléctrico"),
          accion("comer", 20300, 446, "Recupera energía"),
        ], "E · Avisar / Comer", { viento: .5 }),
        fase("La zona de anidación", [
          termica(21500), aro(23100, 145, "Paso del mirador"),
          accion("puesto", 24000, 215, "Protege el área del nido"),
          aro(25000, 310, "Paso exterior del nido"), aro(26100, 160),
        ], "Mantén distancia del nido", { viento: .4 }),
        fase("El último vuelo", [
          termica(27200), ruta(29000, 85, 350), termica(30200, "Recupera altura tras la tormenta"),
          accion("planeo", 31500, 210, "Planea con precisión", { segundos: 5, radio: 180 }),
          aro(31900, 125, "Aro del risco", { radio: 43 }), aro(32700, 125, "Encuentro con tu pareja"),
        ], "Reto final · Un vuelo para una nueva vida", { viento: .8 }),
        // La quinta fase se representa con la escena animada existente, tras el narrador.
      ],
    },
  };
  for (const cfg of NIVELES) {
    const plan = planes[cfg.id];
    Object.assign(cfg, plan);
    // Un trayecto directo de 32 s a la velocidad de cada cóndor, sin reloj obligatorio.
    const escala = cfg.velocidad * 32 / cfg.largo;
    const escalar = (n) => 180 + Math.round(n * escala);
    cfg.largo = escalar(cfg.largo);
    for (const f of cfg.fases) for (const o of f.objetivos) {
      o.x = escalar(o.x);
      for (const a of o.alternativas ?? []) a.x = escalar(a.x);
      if (o.distancia) o.distancia = Math.max(120, Math.round(o.distancia * escala));
      if (o.tipo === "planeo") { o.segundos = 2; o.radio = 220; }
    }
    for (const nombre of ["rocas", "carronas", "puestos", "tormentas"]) for (const objeto of cfg[nombre] ?? []) {
      objeto.x = escalar(objeto.x);
      if (nombre === "tormentas") objeto.ancho = Math.round(objeto.ancho * escala);
    }
    for (const cable of cfg.cables ?? []) { cable.x1 = escalar(cable.x1); cable.x2 = escalar(cable.x2); }
    cfg.refugios = (cfg.refugios ?? []).map(escalar);
    if (cfg.zonasSeguras) cfg.zonasSeguras = cfg.zonasSeguras.map(escalar);
    for (const p of cfg.patrullas ?? []) for (const campo of ["desde", "hasta", "inicio", "min", "max"]) p[campo] = escalar(p[campo]);
    cfg.duracionObjetivo = [30, 35];
    cfg.retosOpcionales = true;
    cfg.versionRecorrido = "vuelo-libre-35s-1";
    cfg.mision = "Llega al refugio · 30–35 s de vuelo. Los retos del camino dan puntos extra.";
    cfg.intro = "Llega al círculo del refugio. Puedes esquivar o dejar pasar los aros y retos: son opcionales y dan puntos extra.";
    cfg.fases.forEach((f, i) => {
      f.finX = i === cfg.fases.length - 1 ? cfg.largo : cfg.supervivencia ? cfg.patrullas[i].hasta
        : Math.round((f.objetivos.at(-1).x + cfg.fases[i + 1].objetivos[0].x) / 2);
    });
    // Corrientes regulares más las de cada reto: nunca es necesario quedarse sin energía.
    const corrientes = new Set(Array.from({ length: Math.ceil(cfg.largo / 900) }, (_, i) => 650 + i * 900));
    for (const f of plan.fases) for (const o of f.objetivos) if (o.tipo === "termica") corrientes.add(o.x);
    cfg.termicas = [...corrientes].sort((a, b) => a - b).map((x) => [x, 240]);
    cfg.aros = []; // Los aros obligatorios pertenecen a la fase, sin contadores de la versión corta.
    cfg.secreto = [Math.round(cfg.largo * .57), 78];
    cfg.exploracion = [.24, .43, .72, .86].map((f, i) => ({ x: Math.round(cfg.largo * f), y: i % 2 ? 385 : 80 }));
    cfg.refugios = [...(cfg.refugios ?? []), ...plan.fases.flatMap((f) => f.objetivos.filter((o) => o.tipo === "abrigo").map((o) => o.x))];
  }
  return planes;
})();
