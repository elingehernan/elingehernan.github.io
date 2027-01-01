/* ═══════════════════════════════════════════════════════════
   TU CATÁLOGO. Este es el único archivo que necesitas editar.
   Para agregar un proyecto: copia un bloque { ... }, pégalo
   arriba de todo y cambia los textos. Lo primero sale primero.

   tipo:   "juego", "aplicacion" o "estudiantes"
   imagen: guárdala en la carpeta img (horizontal, 800 x 500)
   enlace: una carpeta de aquí ("juegos/cacao/") o una web (https://...)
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
    nombre: "AutoServiceProEC",
    tipo: "aplicacion",
    texto: "La página web de mi taller mecánico a domicilio.",
    hechoCon: "WordPress",
    imagen: "img/taller.jpg",
    enlace: "https://proscientists.com/autoserviceproec/"
  },
  {
    nombre: "Tarjetas navideñas con IA",
    tipo: "estudiantes",
    texto: "Mis estudiantes de Aplicaciones Web crearon estas tarjetas con inteligencia artificial.",
    hechoCon: "HTML, CSS y JavaScript",
    imagen: "img/navidad.jpg",
    enlace: "https://knitaz.github.io/navidad-aplicaciones-web/"
  }
];
