// Datos del cóndor andino (Vultur gryphus) usados en el juego.
// Cada dato tiene su fuente; los estudiantes deben verificarlos y ampliarlos.

const FUENTES = {
  wiki: "Wikipedia, «Andean condor» (con citas a estudios científicos)",
  pnas: "Williams et al. (2020), PNAS: registradores de vuelo en cóndores",
  carrona: "Méndez et al. (2024), Royal Society Open Science",
  plos: "Restrepo-Cardona et al. (2022), PLOS ONE: amenazas al cóndor en el norte de Sudamérica",
  primicias: "Primicias (2019), Día del Cóndor Andino en Ecuador",
  nido: "Restrepo-Cardona et al. (2024), Life History of the Andean Condor in Ecuador",
};

const ENLACES_FUENTES = {
  [FUENTES.pnas]: "https://doi.org/10.1073/pnas.1907360117",
  [FUENTES.carrona]: "https://doi.org/10.1098/rsos.240409",
  [FUENTES.plos]: "https://doi.org/10.1371/journal.pone.0278331",
  [FUENTES.nido]: "https://doi.org/10.1177/19400829241238005",
};

const DATOS_CONDOR = [
  { id: "carronero", titulo: "El limpiador de los Andes",
    texto: "El cóndor se alimenta de animales que ya murieron. En un estudio en los Andes tropicales, la carroña desapareció más rápido cuando se alimentaron más cóndores.",
    fuente: FUENTES.carrona },
  { id: "vuelo", titulo: "Vuela casi sin aletear",
    texto: "Los cóndores de un estudio aletearon cerca del 1 % del tiempo de vuelo. Aprovecharon corrientes ascendentes, como las térmicas, para ganar altura antes de planear.",
    fuente: FUENTES.pnas },
  { id: "clima", titulo: "El aire cambia la ruta",
    texto: "En días con corrientes de aire ascendentes débiles, se observó que los cóndores aleteaban más al pasar de una térmica a otra. Una corriente fuerte les permite ganar más altura para el siguiente planeo.",
    fuente: FUENTES.pnas },
  { id: "caza", titulo: "Un refugio para el cóndor",
    texto: "La caza y el envenenamiento han herido a cóndores silvestres en Ecuador y otros países del norte de los Andes. Si ves a un cóndor herido, avisa a una persona adulta o a guardaparques.",
    fuente: FUENTES.plos },
  { id: "despegue", titulo: "Despegar es lo más difícil",
    texto: "Alrededor del 75 % de su aleteo ocurre al despegar. Por eso prefiere lanzarse desde riscos y no desde el suelo.",
    fuente: FUENTES.pnas },
  { id: "vista", titulo: "Ojos de cóndor",
    texto: "Encuentra la comida sobre todo con la vista y siguiendo a otras aves carroñeras, como los gallinazos.",
    fuente: FUENTES.wiki },
  { id: "envergadura", titulo: "Alas de más de 3 metros",
    texto: "Sus alas abiertas miden en promedio unos 2,8 m y pueden llegar a 3,3 m. Es una de las aves voladoras más grandes del mundo.",
    fuente: FUENTES.wiki },
  { id: "peso", titulo: "Un peso pesado del aire",
    texto: "Pesa entre 10 y 15 kg. A diferencia de otras aves rapaces, el macho es más grande que la hembra.",
    fuente: FUENTES.wiki },
  { id: "distancia", titulo: "Grandes viajeros",
    texto: "Un cóndor silvestre puede recorrer más de 200 km en un solo día buscando alimento.",
    fuente: FUENTES.wiki },
  { id: "patas", titulo: "Patas para caminar, no para cazar",
    texto: "Sus patas no sirven para agarrar presas como las de un águila. Por eso come en el suelo.",
    fuente: FUENTES.wiki },
  { id: "anidacion", titulo: "Nidos en los riscos",
    texto: "En Ecuador se han observado nidos en repisas de roca. Los dos adultos participan en el cuidado de su cría. Mantener distancia ayuda a que la familia tenga un lugar tranquilo.",
    fuente: FUENTES.nido },
  { id: "huevo", titulo: "Un solo huevo",
    texto: "La hembra pone un solo huevo y ambos adultos se turnan para incubarlo durante unos 60 días.",
    fuente: FUENTES.nido },
  { id: "pichon", titulo: "Una crianza muy larga",
    texto: "El pichón empieza a volar a los 6 meses y se queda con sus padres hasta cerca de los 2 años.",
    fuente: FUENTES.wiki },
  { id: "longevidad", titulo: "Vive más de 50 años",
    texto: "En la naturaleza puede vivir más de 50 años. Por reproducirse tan lento, cada cóndor que muere es una gran pérdida.",
    fuente: FUENTES.wiki },
  { id: "dimorfismo", titulo: "Macho o hembra",
    texto: "El macho tiene una cresta roja (carúncula) y ojos cafés. La hembra no tiene cresta y sus ojos son rojos.",
    fuente: FUENTES.wiki },
  { id: "collar", titulo: "Su collar blanco",
    texto: "Los adultos tienen plumaje negro, un collar de plumas blancas en el cuello y grandes manchas blancas en las alas.",
    fuente: FUENTES.wiki },
  { id: "veneno", titulo: "La mayor amenaza: el veneno",
    texto: "El envenenamiento causó el 63 % de los casos de cóndores heridos o muertos registrados en el norte de Sudamérica (1979–2021). El veneno puede estar oculto en la carroña.",
    fuente: FUENTES.plos },
  { id: "cables", titulo: "Peligro en los cables",
    texto: "Los choques y la electrocución en tendidos eléctricos también hieren y matan cóndores.",
    fuente: FUENTES.plos },
  { id: "poblacion", titulo: "Quedan muy pocos",
    texto: "Los censos de 2015 y 2018 estimaron entre 94 y 150 cóndores en Ecuador. Está en peligro en el país y es Vulnerable a nivel mundial (UICN).",
    fuente: FUENTES.plos },
  { id: "simbolo", titulo: "Símbolo del Ecuador",
    texto: "Es el ave nacional del Ecuador y aparece en su escudo. Cada 7 de julio se celebra el Día del Cóndor Andino.",
    fuente: FUENTES.primicias },
];

// Los hallazgos y las comidas seguras revelan estos datos en orden.
const DATOS_EXPLORACION = ["envergadura", "patas", "peso", "distancia", "collar", "dimorfismo",
  "longevidad", "pichon", "poblacion", "simbolo"];

// Guiones originales, separados del sintetizador y de la lógica del juego.
// Los enlaces científicos de cada dato también aparecen en la enciclopedia.
const NARRACIONES = {
  chimborazo: { resumen: "¡El aire caliente nos ayuda a planear!", frases: [
    "¡Buen vuelo! Los cóndores aprovechan las corrientes de aire caliente para subir.",
    "Después planean con las alas abiertas y ahorran energía.",
  ] },
  cotopaxi: { resumen: "Comemos carroña y ayudamos al ecosistema.", frases: [
    "El cóndor come animales que ya murieron y ayuda a retirar la carroña del ecosistema.",
    "Si encuentras un cebo sospechoso, no lo toques: avisa a un adulto.",
  ] },
  antisana: { resumen: "Elegimos la ruta según las corrientes de aire.", frases: [
    "El aire cambia durante el vuelo. Las corrientes ascendentes ayudan al cóndor a ganar altura.",
    "Cuando son débiles, puede necesitar más aleteos.",
  ] },
  "cayambe-coca": { resumen: "La caza y el veneno amenazan al cóndor.", frases: [
    "La caza y el veneno amenazan a los cóndores.",
    "Proteger su hábitat y avisar a los guardaparques ayuda a conservar esta especie.",
  ] },
  "el-angel": { resumen: "Un nido tranquilo protege una nueva vida.", frases: [
    "Los cóndores anidan en repisas de roca, y los dos adultos cuidan a su cría.",
    "Observar el nido desde lejos ayuda a mantenerlo tranquilo.",
  ] },
};

const PERSONAJES = {
  macho: { nombre: "Macho", descripcion: "Al crecer, el macho desarrolla una cresta carnosa sobre la cabeza." },
  hembra: { nombre: "Hembra", descripcion: "La hembra adulta tiene los ojos rojizos y la cabeza lisa, sin cresta." },
};

const ETAPAS = {
  volanton: { nombre: "Volantón", detalle: "Primeros vuelos" },
  juvenil: { nombre: "Juvenil", detalle: "Plumaje pardo" },
  subadulto: { nombre: "Subadulto", detalle: "Aparecen plumas claras" },
  adulto: { nombre: "Adulto", detalle: "Collar blanco" },
  nido: { nombre: "Nido y huevo", detalle: "Una nueva vida" },
};

// Identidad, mapa y biomas originales. misiones-datos.js amplía los recorridos
// antes de cargar el progreso y el motor; allí se ajustan las fases actuales.
const NIVELES = [
  {
    id: "chimborazo", nombre: "Chimborazo", etapa: "volanton", mapa: [42, 82], rutas: [],
    mision: "Aprende a aletear, sube con una térmica y cruza dos aros antes de llegar al risco.",
    titulo: "Aprende a volar",
    cielo: ["#f3c788", "#83b9c0", "#396d86"], terreno: ["#597764", "#aaa35d", "#665d36"], cumbre: "macizo",
    intro: "Aletea, gana altura con una <strong>térmica</strong> y cruza dos aros de práctica. La primera persona te ayuda a alinear los aros durante el planeo al risco.",
    largo: 3100, velocidad: 276, riscoY: 222,
    termicas: [[475, 190], [1200, 210], [1960, 185], [2620, 230]],
    aros: [[790, 188], [1070, 225], [1490, 177], [1840, 247], [2250, 150]],
    secreto: [1630, 85], meta: 2, datoLlegada: "vuelo", pregunta: 0,
    cierre: "Las alas sobre el Chimborazo",
  },
  {
    id: "cotopaxi", nombre: "Cotopaxi", etapa: "juvenil", mapa: [51, 61],
    rutas: [{ desde: "chimborazo", d: "M42 82 C42 72 52 72 51 61" }],
    mision: "Examina las pistas de cinco zonas y elige dos lugares seguros para comer.",
    titulo: "Busca alimento seguro",
    cielo: ["#efceae", "#9bbdd4", "#426b90"], terreno: ["#607b76", "#849656", "#60613d"], cumbre: "cono",
    intro: "Busca huellas, gallinazos y carteles del guardaparque. Usa <strong>Inspección</strong> para leer las pistas. Aterriza y pulsa <strong>Actuar</strong> para comer en dos zonas seguras.",
    largo: 3670, velocidad: 296, riscoY: 242,
    termicas: [[890, 210], [1620, 185], [2250, 190], [2850, 190], [3340, 220]],
    carronas: [
      { x: 620, nombre: "La ladera", pista: "El guardaparque revisó esta carroña. Dos gallinazos planean sobre la ladera." },
      { x: 1220, nombre: "El corral", veneno: true, senal: "saco", pista: "Hay un saco junto a un cebo y un cartel de alerta del guardaparque. Busca otro lugar." },
      { x: 1830, nombre: "El mirador", pista: "El cartel del guardaparque indica que esta carroña fue revisada. Puedes bajar." },
      { x: 2450, nombre: "El sendero", veneno: true, senal: "huellas", pista: "Hay huellas de perro. El guardaparque marcó el lugar como pendiente de revisar." },
      { x: 3090, nombre: "La quebrada", pista: "Los gallinazos bajan hacia una carroña que el guardaparque ya revisó." },
    ],
    secreto: [2100, 104], meta: 2, datoLlegada: "carronero", pregunta: 3,
    cierre: "El descanso del carroñero",
  },
  {
    id: "antisana", nombre: "Antisana", etapa: "subadulto", mapa: [41, 40],
    rutas: [{ desde: "cotopaxi", d: "M51 61 C52 54 41 52 41 40" }],
    mision: "Lee el cielo y cruza tres frentes de tormenta por arriba o entre chubascos.",
    titulo: "Cruza la tormenta",
    cielo: ["#bfdacf", "#87aebb", "#476975"], terreno: ["#54727b", "#7f926d", "#5b654f"], cumbre: "macizo",
    intro: "Sube con las <strong>térmicas</strong> para pasar sobre las nubes, o baja a un <strong>abrigo de roca</strong> y espera a que se despeje el paso.",
    largo: 4100, velocidad: 300, riscoY: 212,
    termicas: [[550, 225], [1410, 230], [2450, 240], [3570, 220]],
    tormentas: [
      { x: 850, ancho: 365, altura: 145, fase: 2, viento: -1 },
      { x: 1740, ancho: 440, altura: 128, fase: 5, viento: 1 },
      { x: 2810, ancho: 500, altura: 112, fase: 8, viento: -1 },
    ],
    refugios: [920, 1830, 2920], secreto: [2280, 75], datoLlegada: "clima",
    cierre: "La calma después de la lluvia",
  },
  {
    id: "cayambe-coca", nombre: "Cayambe-Coca", etapa: "subadulto", mapa: [72, 40],
    rutas: [{ desde: "cotopaxi", d: "M51 61 C61 60 72 55 72 40" }],
    mision: "Observa la patrulla. Pasa por lo alto o usa las rocas para alcanzar el refugio.",
    titulo: "Sobrevive al cazador",
    cielo: ["#dae1a1", "#82b6a9", "#3b6b6b"], terreno: ["#527a67", "#79a462", "#4e673c"], cumbre: "macizo",
    intro: "Explora el terreno y observa por dónde camina el cazador. Si te ve, <strong>gana altura</strong> o escóndete junto a una roca. Vuela al refugio al otro lado del valle.",
    supervivencia: true, largo: 2710, velocidad: 310, riscoY: 224,
    termicas: [[500, 180], [1160, 185], [1875, 215], [2460, 225]],
    rocas: [{ x: 655, ancho: 115, alto: 123 }, { x: 1490, ancho: 130, alto: 136 }, { x: 1900, ancho: 103, alto: 112 }],
    secreto: [1690, 88], datoLlegada: "caza", pregunta: 1,
    cierre: "Un risco lejos del peligro",
  },
  {
    id: "el-angel", nombre: "El Ángel", etapa: "adulto", mapa: [53, 20],
    rutas: [
      { desde: "antisana", d: "M41 40 C41 29 52 33 53 20" },
      { desde: "cayambe-coca", d: "M72 40 C71 31 61 29 53 20" },
    ],
    mision: "Registra dos avisos para los guardaparques y llega al risco de la pareja.",
    titulo: "Protege el páramo",
    cielo: ["#ffc88c", "#999bb6", "#50628c"], terreno: ["#5e796e", "#9b9856", "#625d3f"], cumbre: "paramo",
    intro: "Aprovecha las térmicas y elige cómo cruzar el frente de lluvia. Acércate a los <strong>dos puestos</strong> de observación y pulsa <strong>Actuar</strong> para dejar avisos antes de visitar el nido.",
    largo: 4760, velocidad: 310, riscoY: 218,
    termicas: [[520, 205], [1390, 240], [2510, 210], [3310, 220], [4300, 220]],
    tormentas: [{ x: 1700, ancho: 485, altura: 125, fase: 4, viento: -1 }],
    refugios: [1790],
    cables: [{ x1: 2670, x2: 2940, yA: 229, yB: 258, comba: 49 }],
    carronas: [{ x: 2300, nombre: "Orilla de la laguna", pista: "El guardaparque revisó esta carroña. Puedes hacer una pausa para comer." }],
    puestos: [
      { x: 1060, y: 257, nombre: "Cebo sospechoso", pista: "Si encuentras un cebo sospechoso, aléjate y avisa a un guardaparque.", dato: "veneno" },
      { x: 3860, y: 188, nombre: "Zona de anidación", pista: "Observa desde el mirador. Así das espacio a la pareja de cóndores.", dato: "anidacion" },
    ],
    secreto: [3170, 80], datoLlegada: "anidacion", pregunta: 2,
    cierre: "Dos cóndores sobre El Ángel",
  },
];

const NIDO = {
  id: "nido", nombre: "Nido y huevo", etapa: "nido", mapa: [81, 8],
  rutas: [{ desde: "el-angel", d: "M53 20 C63 19 70 9 81 8" }],
  mision: "Acompaña a la pareja de cóndores desde la incubación hasta el nacimiento de su polluelo.",
  fuente: { titulo: FUENTES.nido, url: "https://doi.org/10.1177/19400829241238005" },
  conservacion: "Cuidar el páramo y evitar los cebos envenenados ayuda a que más polluelos crezcan y puedan volar.",
};

const DESTINOS = [...NIVELES, NIDO];

const PREGUNTAS = [
  { pregunta: "¿Cómo logra el cóndor recorrer grandes distancias sin cansarse?",
    opciones: ["Aleteando sin parar", "Planeando en corrientes de aire caliente (térmicas)", "Caminando por el páramo"],
    correcta: 1,
    explicacion: "Aletea solo cerca del 1 % del tiempo de vuelo; el resto lo pasa planeando en térmicas." },
  { pregunta: "¿Cuál fue la amenaza más común para los cóndores del norte de Sudamérica en el estudio?",
    opciones: ["El frío del páramo", "El envenenamiento", "La falta de agua"],
    correcta: 1,
    explicacion: "El 63 % de los casos registrados se debió a veneno, muchas veces en cebos puestos contra perros o pumas." },
  { pregunta: "¿Cuántos huevos pone normalmente una hembra de cóndor en una puesta?",
    opciones: ["Un huevo", "Cinco huevos", "Diez huevos"],
    correcta: 0,
    explicacion: "La pareja cuida un huevo por puesta y sigue atendiendo a su cría después de que nace." },
  { pregunta: "¿Qué come principalmente un cóndor andino?",
    opciones: ["Semillas de pajonal", "Peces que atrapa en la laguna", "Restos de animales que ya murieron"],
    correcta: 2,
    explicacion: "La carroña alimenta al cóndor. Al consumirla, ayuda a retirarla del ecosistema." },
];

const RELATO_NIDO = {
  huevo: {
    momento: "Día 1",
    titulo: "Un huevo en el risco",
    texto: "En una repisa protegida de la montaña, la pareja se turna para darle calor a su huevo.",
    escena: "Dos cóndores adultos acompañan un huevo sobre un risco andino.",
    boton: "Ver pasar los días",
  },
  transicion: {
    momento: "Pasan los días y las noches",
    titulo: "La incubación",
    texto: "Mientras un cóndor cuida el huevo, el otro puede salir a buscar alimento.",
    escena: "Cae la noche y vuelve la luz sobre los cóndores en el risco.",
    boton: "Incubando…",
  },
  incubado: {
    momento: "Unos 60 días después",
    titulo: "El huevo se mueve",
    texto: "Después de varias semanas de incubación, se oye un golpecito dentro del huevo.",
    escena: "La luz vuelve al risco donde la pareja espera la eclosión.",
    boton: "Ver la eclosión",
  },
  eclosion: {
    momento: "Eclosión",
    titulo: "El cascarón se agrieta",
    texto: "El polluelo empuja el cascarón desde dentro.",
    escena: "Aparece una grieta en el huevo de cóndor.",
    boton: "Abriendo el cascarón…",
  },
  polluelo: {
    momento: "Una nueva vida",
    titulo: "¡Nació un polluelo!",
    texto: "Sus padres lo mantendrán abrigado y le llevarán alimento mientras crece.",
    escena: "Un polluelo gris acaba de salir del cascarón junto a los dos cóndores adultos.",
  },
};
