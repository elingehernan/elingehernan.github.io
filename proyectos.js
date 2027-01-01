/* ═══════════════════════════════════════════════════════════
   TU CATÁLOGO. Este es el único archivo que necesitas editar.
   Para agregar un proyecto: copia un bloque { ... }, pégalo
   arriba de todo y cambia los textos. Lo primero sale primero.

   tipo:   "juego", "aplicacion" o "estudiantes"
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
