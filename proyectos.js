/* ═══════════════════════════════════════════════════════════
   TU CATÁLOGO. Este es el único archivo que necesitas editar.
   Para agregar un proyecto: copia un bloque { ... }, pégalo
   arriba de todo y cambia los textos. Lo primero sale primero.

   tipo:   "juego", "animales", "aplicacion" o "estudiantes"
           (puede tener dos: ["juego", "estudiantes"])
   imagen: guárdala en la carpeta img (horizontal, 800 x 500)
   enlace: una carpeta de aquí ("juegos/cacao/") o una web (https://...)
   autores: opcional; para dar crédito a quien lo hizo
   video:  opcional; bórralo si no hay video
   ═══════════════════════════════════════════════════════════ */
const PROYECTOS = [
  {
    nombre: "Cosecha de cacao",
    tipo: "juego",
    texto: "Atrapa solo las mazorcas maduras. Dos niveles y tres vidas.",
    hechoCon: "ChatGPT y HTML",
    imagen: "img/cacao.jpg",
    enlace: "juegos/cacao/",
    video: "https://youtube.com/shorts/szBHHYhmHfs"
  },
  {
    nombre: "¿Cómo salta un personaje?",
    tipo: "juego",
    texto: "Haz saltar al osito y mira cómo está programado por dentro.",
    hechoCon: "Scratch",
    imagen: "img/osito.jpg",
    enlace: "https://scratch.mit.edu/projects/1454293339"
  },
  {
    nombre: "Alas del Páramo",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Vuela como un cóndor andino, solo o con un amigo.",
    autores: "Estudiantes de Aplicaciones Web, EPN",
    hechoCon: "HTML y JavaScript. Mejor en computadora",
    imagen: "img/alas-del-paramo.jpg",
    enlace: "juegos/alas-del-paramo/",
    video: "https://youtu.be/rUer3_FM80M"
  },
  {
    nombre: "El Viaje de un Cóndor",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Cruza el Ecuador en pixel art y vive la historia de un cóndor.",
    autores: "Estudiantes de Aplicaciones Web, EPN",
    hechoCon: "HTML y JavaScript",
    imagen: "img/viaje-de-un-condor.jpg",
    enlace: "juegos/viaje-de-un-condor/",
    video: "https://youtu.be/H8pPFqqK-Q0"
  },
  {
    nombre: "Kuntur, Alas del Ande",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Planea en las térmicas, limpia el páramo y lleva comida a tu nido.",
    autores: "Estudiantes de Aplicaciones Web, EPN",
    hechoCon: "HTML y JavaScript",
    imagen: "img/kuntur.jpg",
    enlace: "juegos/kuntur/",
    video: "https://youtu.be/NjgmrW_N28g"
  },
  {
    nombre: "Guardianes del Cóndor: la aventura",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Haz crecer a tu cóndor volando del Chimborazo a El Ángel.",
    autores: "Estudiantes de Aplicaciones Web, EPN",
    hechoCon: "HTML y JavaScript",
    imagen: "img/guardianes-del-condor.jpg",
    enlace: "juegos/guardianes-del-condor/",
    video: "https://youtu.be/DYrida41MQM"
  },
  {
    nombre: "Guardianes del Cóndor: low poly",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Elige tu cóndor y vuela sobre un Cotopaxi en 3D.",
    autores: "Estudiantes de Aplicaciones Web, EPN",
    hechoCon: "HTML y JavaScript",
    imagen: "img/guardianes-low-poly.jpg",
    enlace: "juegos/guardianes-low-poly/",
    video: "https://youtu.be/SVxbsa7vlRA"
  },
  {
    nombre: "El oso de anteojos y el bosque",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Recoge frutos y siembra árboles como el único oso de Sudamérica.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-oso.jpg",
    enlace: "juegos/museo-oso/",
    video: "https://youtu.be/veR-aII1I9U"
  },
  {
    nombre: "El ascenso de la rana picturata",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Salta de hoja en hoja por el bosque, de día y de noche.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-rana.jpg",
    enlace: "juegos/museo-rana/",
    video: "https://youtu.be/Bs9M_2yZBus"
  },
  {
    nombre: "Preñadilla Rush",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Nada entre la basura y ayuda a limpiar el río.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-prenadilla.jpg",
    enlace: "juegos/museo-prenadilla/",
    video: "https://youtu.be/Qyl3LUIvcj4"
  },
  {
    nombre: "El guardián de la selva",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Guía al murciélago de flor en flor y poliniza el bosque.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-murcielago.jpg",
    enlace: "juegos/museo-murcielago/",
    video: "https://youtu.be/A_ayH1Qhu5g"
  },
  {
    nombre: "Colibrí: flores y energía",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Busca el néctar antes de que se acabe tu energía.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-colibri.jpg",
    enlace: "juegos/museo-colibri/",
    video: "https://youtu.be/S-2pxAf3NMY"
  },
  {
    nombre: "Camino al río",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Lleva a la tortuga charapa al agua antes de que llegue el gavilán.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-tortuga.jpg",
    enlace: "juegos/museo-tortuga/",
    video: "https://youtu.be/LXe5lRNRq4Q"
  },
  {
    nombre: "Lagartija pinocho en peligro",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Camúflate a tiempo para que no te descubran.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-lagartija.jpg",
    enlace: "juegos/museo-lagartija/",
    video: "https://youtu.be/BxEVugGkmvc"
  },
  {
    nombre: "El cazador nocturno",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Caza de noche con el búho de anteojos.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-buho.jpg",
    enlace: "juegos/museo-buho/",
    video: "https://youtu.be/ORcqYqcT80E"
  },
  {
    nombre: "En busca de hormigas",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Ayuda al oso hormiguero a encontrar su comida.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-hormiguero.jpg",
    enlace: "juegos/museo-hormiguero/",
    video: "https://youtu.be/uxOuxMjUes8"
  },
  {
    nombre: "El jardinero de la selva",
    tipo: ["juego", "animales", "estudiantes"],
    texto: "Come frutos, siembra semillas y haz crecer el bosque.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/museo-tapir.jpg",
    enlace: "juegos/museo-tapir/",
    video: "https://youtu.be/6dO9M6MqR8I"
  },
  {
    nombre: "Survive EPN",
    tipo: ["juego", "estudiantes"],
    texto: "Ayuda al búho de la Poli a recoger poliburguers y aprobar el semestre.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch. Mejor en computadora",
    imagen: "img/survive-epn.jpg",
    enlace: "https://scratch.mit.edu/projects/1362683443",
    video: "https://www.youtube.com/watch?v=NPi_jUD2stg"
  },
  {
    nombre: "Little Explorers",
    tipo: ["juego", "estudiantes"],
    texto: "Aprende palabras en inglés con dragones y misiones.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/little-explorers.jpg",
    enlace: "https://scratch.mit.edu/projects/1362942454",
    video: "https://www.youtube.com/watch?v=_kqqVcuV9bw"
  },
  {
    nombre: "A Dragon's Tale",
    tipo: ["juego", "estudiantes"],
    texto: "Vuela, dispara y supera tu récord en el espacio.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "MakeCode Arcade",
    imagen: "img/dragons-tale.jpg",
    enlace: "https://makecode.com/_WvCbyo6wp4EY",
    video: "https://www.youtube.com/watch?v=LXIDsfnuZHw"
  },
  {
    nombre: "Time Traveler",
    tipo: ["juego", "estudiantes"],
    texto: "Viaja entre el pasado y el futuro con el guardián de la eternidad.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch. Mejor en computadora",
    imagen: "img/time-traveler.jpg",
    enlace: "https://scratch.mit.edu/projects/1363633118",
    video: "https://www.youtube.com/watch?v=K-8s5oM6lxQ"
  },
  {
    nombre: "Misión Espacial",
    tipo: ["juego", "estudiantes"],
    texto: "Explora los planetas y ayuda al robot a volver a casa.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch. Mejor en computadora",
    imagen: "img/mision-espacial.jpg",
    enlace: "https://scratch.mit.edu/projects/1363556517",
    video: "https://www.youtube.com/watch?v=ll5MJngeZ9g"
  },
  {
    nombre: "Apple Hunters",
    tipo: ["juego", "estudiantes"],
    texto: "Atrapa las manzanas rojas y evita las marrones. Pura agilidad mental.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch. Mejor en computadora",
    imagen: "img/apple-hunters.jpg",
    enlace: "https://scratch.mit.edu/projects/1363590410",
    video: "https://www.youtube.com/watch?v=9njfc9vUqkw"
  },
  {
    nombre: "Recordari",
    tipo: ["juego", "estudiantes"],
    texto: "Abre una caja de recuerdos y juega cada uno de ellos.",
    autores: "Estudiantes de Programación I, EPN",
    hechoCon: "Scratch",
    imagen: "img/recordari.jpg",
    enlace: "https://scratch.mit.edu/projects/1363724409",
    video: "https://www.youtube.com/watch?v=Wl4IMfVz2c0"
  },
  {
    nombre: "Tarjetas navideñas con IA",
    tipo: "estudiantes",
    texto: "Dieciséis tarjetas interactivas creadas con inteligencia artificial.",
    autores: "Estudiantes de Aplicaciones Web, EPN",
    hechoCon: "HTML, CSS y JavaScript",
    imagen: "img/navidad.jpg",
    enlace: "https://knitaz.github.io/navidad-aplicaciones-web/"
  }
];
