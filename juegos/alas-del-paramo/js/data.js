'use strict';
/* =========================================================
   DATOS: rutas del Ecuador, preguntas, logros, consejos y cuento
   Textos cortos y claros para niños desde 7 años.
   ========================================================= */
const LEVELS = [
  {
    id: 0, name: 'Cotopaxi', sub: 'Volcán nevado', alt: 3800, seed: 11, lon: -78.44, lat: -0.68,
    peak: 'cotopaxi', snowLine: 330, biome: 'paramo', sun: [.2, .16],
    pal: {
      sky: ['#2f6db5', '#5d9ad8', '#a9d2ef', '#f3e5c8'], haze: '#b9d3e6', cloud: '#ffffff',
      far: ['#5f5a5e', '#4a4448', '#7c7a6e'], mid: ['#6f7258', '#5d6148', '#80865c'], near: ['#7f8550', '#6d7444', '#8f9655'],
      ground: ['#8d9450', '#a39a58', '#6f7a3c'], soil: '#5a4a36', paja: '#c4ae64', cliff: '#7a7266'
    },
    plan: ['thermal', 'good', 'feathers', 'bad', 'good', 'lines', 'CHECK', 'thermal', 'good', 'hunter', 'feathers', 'bad', 'CHECK', 'storm', 'good', 'thermal', 'bad', 'good'],
    hunterLock: 2.1, stormEvery: 3.4,
    quiz: { q: '¿Cómo sube el cóndor sin cansarse?', img: 'thermal', a: ['Con el aire caliente que sube', 'Aleteando sin parar', 'Saltando de las rocas'], ok: 0, why: 'Usa corrientes térmicas: ¡puede volar horas sin aletear!' }
  },
  {
    id: 1, name: 'Antisana', sub: 'Glaciares y lagunas', alt: 4100, seed: 23, lon: -78.14, lat: -0.48,
    peak: 'antisana', snowLine: 360, biome: 'paramo', sun: [.82, .14],
    pal: {
      sky: ['#24609f', '#4f8ccc', '#a3cdec', '#eef0e6'], haze: '#c3d6e4', cloud: '#ffffff',
      far: ['#55565e', '#45464e', '#6e7064'], mid: ['#677055', '#5a6248', '#7d8558'], near: ['#7a8350', '#687244', '#8a9455'],
      ground: ['#86904d', '#9d9a5a', '#69763b'], soil: '#4f4434', paja: '#bfae6a', cliff: '#6d6a64'
    },
    plan: ['good', 'thermal', 'bad', 'lines', 'good', 'CHECK', 'hunter', 'feathers', 'good', 'bad', 'thermal', 'CHECK', 'lines', 'good', 'hunter', 'bad', 'good'],
    hunterLock: 1.9, stormEvery: 3.2,
    quiz: { q: '¿Qué come el cóndor?', img: 'good', a: ['Animales que ya murieron', 'Frutas y semillas', 'Peces del río'], ok: 0, why: 'Come carroña. ¡Así limpia el páramo y evita enfermedades!' }
  },
  {
    id: 2, name: 'Chimborazo', sub: 'El punto más cercano al Sol', alt: 4400, seed: 37, lon: -78.82, lat: -1.47,
    peak: 'chimborazo', snowLine: 300, biome: 'arenal', sun: [.5, .12],
    pal: {
      sky: ['#1e4f8f', '#4a86c8', '#9fc8e8', '#f1e2c6'], haze: '#c9d2dc', cloud: '#ffffff',
      far: ['#6a6058', '#57504a', '#8a7d68'], mid: ['#8a7b62', '#766a55', '#9b8c6a'], near: ['#9a8a64', '#857657', '#a99a70'],
      ground: ['#a9976a', '#b8a679', '#8f8a58'], soil: '#6b5a44', paja: '#c9b77a', cliff: '#7b6e60'
    },
    plan: ['thermal', 'good', 'storm', 'bad', 'CHECK', 'lines', 'good', 'hunter', 'thermal', 'feathers', 'CHECK', 'bad', 'storm', 'good', 'lines', 'bad', 'good'],
    hunterLock: 1.8, stormEvery: 3.0,
    quiz: { q: '¿Cómo reconoces al cóndor MACHO?', img: 'male', a: ['Tiene una cresta en la cabeza', 'Es de color rojo', 'Tiene la cola larga'], ok: 0, why: 'El macho tiene cresta y ojos cafés. La hembra, ojos rojos.' }
  },
  {
    id: 3, name: 'El Ángel', sub: 'Bosque de frailejones', alt: 3700, seed: 41, lon: -77.95, lat: .65, lakes: true,
    peak: 'none', biome: 'frailejones', sun: [.15, .2], snowLine: null,
    pal: {
      sky: ['#56739a', '#8aa7c8', '#c8d8e6', '#f0ece2'], haze: '#d2dce4', cloud: '#f4f6f8',
      far: ['#5d6a63', '#4e5a54', '#6c7a64'], mid: ['#6a7c5c', '#5c6d50', '#788a62'], near: ['#768a58', '#64774b', '#84965f'],
      ground: ['#7f9156', '#94a064', '#677a43'], soil: '#4a4234', paja: '#b7ad74', cliff: '#6e6a60'
    },
    plan: ['good', 'lines', 'thermal', 'bad', 'good', 'CHECK', 'hunter', 'lines', 'feathers', 'bad', 'CHECK', 'storm', 'good', 'thermal', 'hunter', 'bad', 'good'],
    hunterLock: 1.7, stormEvery: 2.9,
    quiz: { q: '¿Por qué son peligrosos los cables eléctricos?', img: 'lines', a: ['Las aves chocan y se electrocutan', 'Asustan a las nubes', 'No son peligrosos'], ok: 0, why: 'Por eso se ponen bolas naranjas: ¡ayudan a las aves a verlos!' }
  },
  {
    id: 4, name: 'Podocarpus', sub: 'Bosque de neblina', alt: 3200, seed: 53, lon: -79.1, lat: -4.15,
    peak: 'none', biome: 'bosque', sun: [.7, .22], fog: true, snowLine: null,
    pal: {
      sky: ['#4b6c86', '#7f9fb6', '#bfd2dc', '#e6ebe8'], haze: '#c9d6d8', cloud: '#f2f4f4',
      far: ['#3f5a4c', '#344d41', '#4f6b52'], mid: ['#3e6646', '#35583c', '#4c7650'], near: ['#3f6b3c', '#355d33', '#4b7a44'],
      ground: ['#4f7a3a', '#5f8a46', '#3f6630'], soil: '#3e3428', paja: '#8fa35a', cliff: '#605c52'
    },
    plan: ['thermal', 'good', 'bad', 'hunter', 'CHECK', 'storm', 'good', 'lines', 'bad', 'thermal', 'CHECK', 'hunter', 'feathers', 'good', 'storm', 'bad', 'good'],
    hunterLock: 1.6, stormEvery: 2.7,
    quiz: { q: '¿Qué le pasa a un cóndor que come carroña envenenada?', img: 'bad', a: ['Se enferma y puede morir', 'Vuela más rápido', 'No le pasa nada'], ok: 0, why: 'El veneno es la mayor amenaza del cóndor. ¡Nunca uses veneno!' }
  },
  {
    id: 5, name: 'Cajas', sub: 'Mil lagunas al atardecer', alt: 3900, seed: 67, lon: -79.25, lat: -2.8, lakes: true,
    peak: 'none', biome: 'cajas', sun: [.84, .3], snowLine: null,
    pal: {
      sky: ['#2b2f5e', '#7a5a8a', '#e08a6a', '#f6c98a'], haze: '#d9a98e', cloud: '#ffd9c0',
      far: ['#4d4352', '#3f3746', '#5f5258'], mid: ['#5b5450', '#4c4644', '#6b6356'], near: ['#6b6a4c', '#5b5a40', '#7a7a54'],
      ground: ['#7d7f4a', '#8f8a54', '#5f6a38'], soil: '#4a3e30', paja: '#c9a86a', cliff: '#6a5e58'
    },
    plan: ['good', 'thermal', 'lines', 'bad', 'hunter', 'CHECK', 'storm', 'good', 'feathers', 'lines', 'bad', 'CHECK', 'hunter', 'thermal', 'storm', 'bad', 'good', 'good'],
    hunterLock: 1.5, stormEvery: 2.6,
    quiz: { q: '¿Cuántos huevos pone la hembra?', img: 'nest', a: ['Uno cada dos años', 'Diez cada año', 'Cinco cada mes'], ok: 0, why: 'Por eso cada cóndor es tan valioso. ¡Debemos cuidarlos!' }
  }
];

/* Logros */
const ACHIEVEMENTS = [
  { id: 'vuelo', icon: '🪶', name: 'Primer vuelo', desc: 'Termina tu primera ruta' },
  { id: 'termica', icon: '🌀', name: 'Rey del viento', desc: 'Sube alto en una térmica sin aletear' },
  { id: 'limpia', icon: '🍖', name: 'Limpiador del páramo', desc: 'Come 5 carroñas sanas' },
  { id: 'ojo', icon: '👁️', name: 'Ojo de cóndor', desc: 'Pasa junto a 4 carroñas envenenadas sin comerlas' },
  { id: 'esquiva', icon: '💨', name: 'Esquiva maestra', desc: 'Esquiva un disparo del cazador' },
  { id: 'tormenta', icon: '⚡', name: 'Más rápido que el rayo', desc: 'Cruza una tormenta sin recibir un rayo' },
  { id: 'perfecto', icon: '❤️', name: 'Vuelo perfecto', desc: 'Termina una ruta sin perder vidas' },
  { id: 'pareja', icon: '👥', name: 'Vuelo en pareja', desc: 'Termina una ruta con 2 jugadores' },
  { id: 'corredor', icon: '🏃', name: 'Despegue andino', desc: 'Corre y despega desde el suelo' },
  { id: 'guardian', icon: '🏔️', name: 'Guardián de los Andes', desc: 'Completa las 6 rutas' }
];

/* Consejos en pantalla (aparecen la primera vez que ves algo) */
const TIPS = {
  thermal: { img: 'thermal', text: '¡Torbellino de aire caliente! Entra y subirás sin cansarte.' },
  good: { img: 'good', text: 'Carroña SANA: aterriza y come para recuperar energía.' },
  bad: { img: 'bad', text: '¡Humo verde y calavera! Está ENVENENADA. No la comas.' },
  lines: { img: 'lines', text: 'Cables eléctricos: pasa por ENCIMA o camina por DEBAJO.' },
  hunter: { img: 'hunter', text: 'Cuando la mira se ponga ROJA, presiona B para esquivar.' },
  storm: { img: 'storm', text: 'Si ves una columna amarilla, ¡aléjate! Ahí caerá un rayo.' },
  ground: { img: 'walk', text: 'Estás caminando. Mantén B para correr y A para despegar.' },
  tired: { img: 'thermal', text: 'Poca energía: busca una térmica o carroña sana.' },
  high: { img: 'thermal', text: 'Muy alto: el aire es muy frío. ¡Baja un poco!' },
  check: { img: 'check', text: '¡Refugio! Si pierdes, seguirás desde aquí.' }
};

/* Cuento final ilustrado */
const STORY = [
  { scene: 'gliding', text: 'En lo alto de los Andes del Ecuador vive el cóndor andino. Sus alas miden ¡más de 3 metros!' },
  { scene: 'thermal', text: 'Casi no aletea. Sube con el aire caliente y planea durante horas.' },
  { scene: 'eating', text: 'Come animales que ya murieron. Así limpia el páramo y lo mantiene sano.' },
  { scene: 'danger', text: 'Pero corre peligro: el veneno, los cables y la caza lo amenazan.' },
  { scene: 'nest', text: 'Cada dos años, la pareja cuida un solo huevo en un risco muy alto.' },
  { scene: 'flock', text: 'Tú ayudaste a cuidar sus alas. ¡Gracias, guardián del páramo!' }
];

/* Mapa del Ecuador (contorno aproximado lon/lat) */
const ECUADOR = [
  [-78.85, 1.43], [-78.4, 1.18], [-78.0, .95], [-77.4, .82], [-76.9, .3], [-76.3, .12], [-75.6, .02], [-75.25, -.1],
  [-75.55, -.95], [-75.6, -1.55], [-76.6, -2.6], [-77.9, -3.0], [-78.35, -3.4], [-78.7, -4.6], [-79.3, -4.95],
  [-79.95, -4.4], [-80.45, -4.45], [-80.3, -3.45], [-79.85, -2.95], [-79.75, -2.4], [-80.25, -2.65], [-80.9, -2.25],
  [-80.85, -1.6], [-80.9, -1.05], [-80.45, -.6], [-80.05, -.05], [-80.0, .55], [-79.6, .95], [-79.1, 1.2]
];

/* ---------- Rutas nuevas ---------- */
LEVELS.push(
  {
    name: 'Quilotoa', sub: 'Laguna en el cráter', alt: 3900, seed: 79, lon: -78.9, lat: -.86,
    peak: 'quilotoa', snowLine: null, biome: 'paramo', sun: [.75, .14], water: '#2fb6a6',
    pal: {
      sky: ['#2c6cb6', '#5b9bd9', '#a6d1f0', '#efe6cf'], haze: '#c6d8e2', cloud: '#ffffff',
      far: ['#8a7a62', '#73654f', '#9b8c68'], mid: ['#8c8a5e', '#77764f', '#9a9a66'], near: ['#8f9152', '#7a7d45', '#9ea25c'],
      ground: ['#97954f', '#ab9f5c', '#77793f'], soil: '#6a5640', paja: '#cdb46a', cliff: '#857a68'
    },
    plan: ['thermal', 'good', 'lake', 'bad', 'feathers', 'CHECK', 'lines', 'good', 'hunter', 'lake', 'CHECK', 'thermal', 'bad', 'storm', 'good'],
    hunterLock: 2.0, stormEvery: 3.3, fauna: ['lobo', 'curiquingue', 'venado'],
    quiz: { q: '¿Qué es la laguna del Quilotoa?', img: 'lake', a: ['Un volcán con un lago en su cráter', 'Un río muy largo', 'Un mar de agua salada'], ok: 0, why: 'Hace siglos el volcán explotó y su cráter se llenó de agua verde turquesa.' }
  },
  {
    name: 'Cayambe', sub: 'Nieve en la línea ecuatorial', alt: 4200, seed: 83, lon: -77.99, lat: .03,
    peak: 'cayambe', snowLine: 400, midSnow: 300, biome: 'paramo', sun: [.3, .18], snowfall: true,
    pal: {
      sky: ['#46699a', '#7ca0c8', '#c4d6e7', '#eef2f4'], haze: '#d4dee8', cloud: '#f6f8fa',
      far: ['#5d5e66', '#4b4c54', '#77786e'], mid: ['#6c7361', '#5c6352', '#7e866a'], near: ['#78835a', '#66704c', '#86905f'],
      ground: ['#86905a', '#9aa068', '#6b7748'], soil: '#4e4537', paja: '#c2b47e', cliff: '#6f6d6a'
    },
    plan: ['good', 'thermal', 'bad', 'lines', 'CHECK', 'EQUATOR', 'good', 'hunter', 'feathers', 'bad', 'CHECK', 'storm', 'thermal', 'good', 'lines', 'bad', 'good'],
    hunterLock: 1.8, stormEvery: 3.0, fauna: ['oso', 'curiquingue', 'venado'],
    quiz: { q: '¿Qué tiene de especial el volcán Cayambe?', img: 'snow', a: ['Tiene nieve en la línea ecuatorial', 'Está en medio del mar', 'Es el volcán más pequeño'], ok: 0, why: 'Es el único lugar de la línea ecuatorial con nieve y hielo.' }
  },
  {
    name: 'Sangay', sub: '¡Volcán en erupción!', alt: 3600, seed: 97, lon: -78.34, lat: -2.0,
    peak: 'sangay', snowLine: 260, biome: 'paramo', sun: [.18, .22], eruption: true,
    pal: {
      sky: ['#3a3c47', '#66605d', '#a88a72', '#dcb48c'], haze: '#b69b86', cloud: '#c9bcb0',
      far: ['#45403d', '#36322f', '#5a5249'], mid: ['#5b5a4a', '#4d4c3f', '#6b6a54'], near: ['#6b704a', '#5b603f', '#7a8052'],
      ground: ['#737a48', '#857f52', '#5d6a3a'], soil: '#3f362c', paja: '#b39f62', cliff: '#5e5750'
    },
    plan: ['thermal', 'good', 'volcano', 'bad', 'CHECK', 'lines', 'good', 'volcano', 'hunter', 'CHECK', 'thermal', 'bad', 'volcano', 'good', 'feathers', 'good'],
    hunterLock: 1.7, stormEvery: 2.8, fauna: ['venado', 'oso'],
    quiz: { q: '¿Qué lanza un volcán en erupción?', img: 'volcano', a: ['Ceniza y rocas ardientes', 'Agua dulce y peces', 'Nieve y caramelos'], ok: 0, why: 'El Sangay es uno de los volcanes más activos del mundo.' }
  },
  {
    name: 'El Altar', sub: 'La gran tormenta final', alt: 4000, seed: 101, lon: -78.41, lat: -1.68,
    peak: 'altar', snowLine: 330, biome: 'paramo', sun: [.8, .3], finale: true,
    pal: {
      sky: ['#04060c', '#0f1726', '#202c43', '#36425c'], dawn: ['#2b3566', '#7d5c8c', '#ef9a6c', '#ffd79a'], haze: '#3c475c', cloud: '#9aa4b4',
      far: ['#3c3c44', '#2f2f36', '#4a4c4a'], mid: ['#3f4a3c', '#343e33', '#4b5744'], near: ['#4b5a3c', '#3f4c33', '#566845'],
      ground: ['#5a6a3e', '#6a7448', '#47563a'], soil: '#35302a', paja: '#9d9060', cliff: '#5a5550'
    },
    plan: ['good', 'bigstorm', 'thermal', 'bad', 'gust', 'good', 'CHECK', 'lines', 'bigstorm', 'good', 'gust', 'hunter', 'CHECK', 'bigstorm', 'bad', 'gust', 'thermal', 'good', 'lines', 'good', 'CALM'],
    hunterLock: 1.6, stormEvery: 1.9, fauna: ['venado', 'lobo'],
    quiz: { q: '¿Cómo podemos ayudar al cóndor?', img: 'good', a: ['No usar veneno y cuidar el páramo', 'Darle comida chatarra', 'Tenerlo en casa como mascota'], ok: 0, why: 'Los cóndores necesitan un páramo sano y libre de veneno. ¡Tú puedes ayudar!' }
  }
);
// fauna y lagunas de las rutas originales
const FAUNA_BY = { Cotopaxi: ['venado', 'lobo', 'curiquingue'], Antisana: ['curiquingue', 'venado', 'colibri'], Chimborazo: ['vicuna', 'colibri', 'lobo'], 'El Ángel': ['venado', 'colibri', 'lobo'], Podocarpus: ['oso', 'colibri'], Cajas: ['venado', 'curiquingue', 'colibri'] };
LEVELS.forEach(l => { if (!l.fauna) l.fauna = FAUNA_BY[l.name] || ['venado']; });
LEVELS.find(l => l.name === 'El Ángel').plan.splice(4, 0, 'lake');
LEVELS.find(l => l.name === 'Cajas').plan.splice(7, 0, 'lake');
LEVELS.find(l => l.name === 'El Ángel').water = '#5d86a0';
LEVELS.find(l => l.name === 'Cajas').water = '#4d6f93';
// orden de norte a sur… y la tormenta al final
(() => {
  const ORDER = ['Cotopaxi', 'Antisana', 'Quilotoa', 'Chimborazo', 'El Ángel', 'Cayambe', 'Podocarpus', 'Sangay', 'Cajas', 'El Altar'];
  const sorted = ORDER.map(n => LEVELS.find(l => l.name === n));
  LEVELS.length = 0; sorted.forEach((l, i) => { l.id = i; LEVELS.push(l); });
})();

/* ---------- Fauna andina (álbum) ---------- */
const FAUNA = [
  { id: 'vicuna', name: 'Vicuña', fact: 'Vive en el Chimborazo. Su lana es de las más finas del mundo.' },
  { id: 'venado', name: 'Venado de cola blanca', fact: 'Cuando huye, levanta su cola blanca como una bandera.' },
  { id: 'oso', name: 'Oso de anteojos', fact: 'El único oso de Sudamérica. ¡Le encantan las bromelias!' },
  { id: 'lobo', name: 'Lobo de páramo', fact: 'En realidad es un zorro andino. Caza ratones en el pajonal.' },
  { id: 'curiquingue', name: 'Curiquingue', fact: 'Ave sagrada de los Andes. Camina mucho buscando insectos.' },
  { id: 'colibri', name: 'Estrella de Chimborazo', fact: 'Colibrí que vive a casi 5.000 metros de altura.' }
];

ACHIEVEMENTS.find(a => a.id === 'guardian').desc = 'Completa las 10 rutas';
ACHIEVEMENTS.push(
  { id: 'ecuador', icon: '🌎', name: 'Mitad del Mundo', desc: 'Cruza la línea ecuatorial volando' },
  { id: 'volcan', icon: '🌋', name: 'Corazón de fuego', desc: 'Cruza la erupción del Sangay' },
  { id: 'leyenda', icon: '🌈', name: 'Leyenda de los Andes', desc: 'Vence la gran tormenta de El Altar' },
  { id: 'naturalista', icon: '📸', name: 'Naturalista', desc: 'Descubre 6 especies para tu álbum' },
  { id: 'reflejo', icon: '💧', name: 'Vuelo rasante', desc: 'Vuela pegado al agua de una laguna' }
);
Object.assign(TIPS, {
  lake: { img: 'lake', text: 'Laguna: ¡mira tu reflejo! Pero no toques el agua.' },
  splash: { img: 'lake', text: '¡Splash! Los cóndores no nadan: aletea para subir.' },
  volcano: { img: 'volcano', text: '¡Erupción! Mira los círculos rojos: ahí caerán rocas.' },
  gust: { img: 'gust', text: '¡Ráfaga de viento! Aletea fuerte para no perder altura.' },
  equator: { img: 'equator', text: 'Vas a cruzar la línea ecuatorial: ¡latitud 0°!' },
  wild: { img: 'thermal', text: 'Un cóndor silvestre comparte la térmica contigo.' },
  nest: { img: 'nest', text: 'Los cóndores no hacen nido con ramas: ponen su huevo en cuevas de los riscos.' }
});

/* ---------- Versión 3 ---------- */
(() => {
  // Música típica del Ecuador para cada ruta
  const MUSIC = { Cotopaxi: 'albazo', Antisana: 'sanjuanito', Quilotoa: 'tonada', Chimborazo: 'capishca', 'El Ángel': 'sanjuanito',
    Cayambe: 'sanjuanito', Podocarpus: 'tonada', Sangay: 'danzante', Cajas: 'pasillo', 'El Altar': 'epico' };
  LEVELS.forEach((l, i) => {
    l.music = MUSIC[l.name] || 'albazo';
    // sin plumas doradas: el realismo primero
    // ráfagas de viento en contra en todas las rutas (más en las últimas)
    if (!l.plan.includes('gust')) {
      const n = i < 3 ? 1 : 2;
      const checks = l.plan.map((k, j) => k === 'CHECK' ? j : -1).filter(j => j >= 0);
      for (let k = n - 1; k >= 0; k--) l.plan.splice(checks[k] + 2, 0, 'gust');
    }
  });
  // Las dos últimas rutas: llenar el buche y llevar comida al pichón
  LEVELS[LEVELS.length - 2].carryFood = true;
  LEVELS[LEVELS.length - 1].carryFood = true;
})();
TIPS.food = { img: 'nest', text: 'Come carroña sana: guardas comida en tu buche para tu pichón.' };
TIPS.exhausted = { img: 'thermal', text: '¡Sin energía! El cóndor cae. Come o busca una térmica antes.' };
TIPS.gust = { img: 'gust', text: '¡Viento en contra! Aletea y sigue avanzando.' };
ACHIEVEMENTS.push({ id: 'padre', icon: '🍼', name: 'Gran padre', desc: 'Lleva 6 porciones de comida al pichón' });

/* ---------- Versión 5: peligros distintos en cada ruta ---------- */
(() => {
  const HAZ = {
    Cotopaxi: ['dogs', 'fire'], Antisana: ['hail', 'dogs'], Quilotoa: ['road', 'rocks'], Chimborazo: ['hail', 'road'],
    'El Ángel': ['fire', 'dogs'], Cayambe: ['hail', 'rocks'], Podocarpus: ['turbines', 'fire'], Sangay: ['rocks', 'dogs'],
    Cajas: ['road', 'fire'], 'El Altar': ['hail', 'rocks']
  };
  LEVELS.forEach(l => {
    const hz = HAZ[l.name]; if (!hz) return;
    const checks = l.plan.map((k, j) => k === 'CHECK' ? j : -1).filter(j => j >= 0);
    l.plan.splice(checks[1] != null ? checks[1] + 1 : l.plan.length - 2, 0, hz[1]);
    l.plan.splice(checks[0] != null ? checks[0] - 1 : 3, 0, hz[0]);
    l.hazards = hz;
    // menos repetición: solo un cazador, un tendido y una tormenta por ruta
    for (const k of ['hunter', 'lines', 'storm']) { const first = l.plan.indexOf(k); l.plan = l.plan.filter((q, j) => q !== k || j === first); }
  });
  LEVELS.find(l => l.name === 'Podocarpus').sub = 'Neblina y viento de Villonaco';
})();
Object.assign(TIPS, {
  dogs: { img: 'dogs', text: '¡Perros ferales! En el suelo eres presa fácil: ¡despega!' },
  fire: { img: 'fire', text: '¡Incendio en el páramo! No vueles bajo y cruza rápido el humo.' },
  road: { img: 'road', text: '¡Viene un bus! Sal de la carretera volando.' },
  turbines: { img: 'turbines', text: 'Aerogeneradores de Villonaco: pasa entre las aspas con cuidado.' },
  hail: { img: 'hail', text: '¡Granizada! Cada golpe te quita energía: cruza rápido.' },
  rocks: { img: 'rocks', text: '¡Derrumbe! Esquiva las sombras que crecen en el suelo.' }
});
