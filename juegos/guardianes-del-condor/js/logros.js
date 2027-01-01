const LogrosCondor = (() => {
  "use strict";

  const CATALOGO = {
    "primer-vuelo": { nombre: "Primer vuelo", texto: "Alcanza el risco de tu primer nivel.", icono: "vuelo" },
    planeo: { nombre: "Maestro del planeo", texto: "Planea seis segundos seguidos y aprovecha una térmica en ese tramo.", icono: "termica" },
    carrona: { nombre: "Guardián del páramo", texto: "Encuentra las tres zonas de alimento seguro de Cotopaxi.", icono: "paramo" },
    aros: { nombre: "Alas precisas", texto: "Cruza cuatro aros de práctica en Chimborazo.", icono: "vuelo" },
    mirador: { nombre: "Pluma escondida", texto: "Encuentra una pluma secreta sobre el páramo.", icono: "libro" },
    tormentas: { nombre: "Entre relámpagos", texto: "Completa un nivel con tormentas sin perder una vida por rayos.", icono: "tormenta" },
    cobijo: { nombre: "Pausa bajo la roca", texto: "Espera a que pase la lluvia en un abrigo de Antisana.", icono: "refugio" },
    superviviente: { nombre: "Superviviente del páramo", texto: "Escapa del cazador y alcanza el refugio de Cayambe-Coca.", icono: "refugio" },
    conservacion: { nombre: "Amigo de los guardaparques", texto: "Registra los dos avisos de conservación de El Ángel.", icono: "paramo" },
    explorador: { nombre: "Explorador del páramo", texto: "Completa los cinco vuelos, incluidas ambas rutas de montaña.", icono: "rutas" },
    guardian: { nombre: "Guardián del cóndor", texto: "Descubre al menos diez datos de la enciclopedia.", icono: "libro" },
    nido: { nombre: "Protector del nido", texto: "Acompaña a la pareja de cóndores hasta el nacimiento del polluelo.", icono: "nido" },
  };
  const registro = AlmacenCondor.leer("condor_logros", []);
  const estado = new Set(Array.isArray(registro) ? registro.filter((id) => Object.hasOwn(CATALOGO, id)) : []);

  function otorgar(...ids) {
    const nuevos = [];
    for (const id of ids) {
      if (!Object.hasOwn(CATALOGO, id) || estado.has(id)) continue;
      estado.add(id);
      nuevos.push(id);
    }
    if (nuevos.length) AlmacenCondor.guardar("condor_logros", [...estado]);
    return nuevos;
  }

  const icono = (id) => `<svg class="medalla" viewBox="0 0 64 64" aria-hidden="true"><use href="#medalla-base"/><use href="#medalla-${CATALOGO[id].icono}"/></svg>`;

  function tarjetas(ids = Object.keys(CATALOGO), revelar = false) {
    return `<ul class="lista-logros">${ids.map((id) => {
      const logro = CATALOGO[id], obtenido = estado.has(id);
      return `<li class="logro ${obtenido ? (revelar ? "logro-revelado" : "") : "logro-pendiente"}">
        ${icono(id)}
        <div><strong>${logro.nombre}</strong>
        ${obtenido ? "" : '<span class="solo-lector"> · Pendiente</span>'}
        <span>${logro.texto}</span></div>
      </li>`;
    }).join("")}</ul>`;
  }

  function notificacion(id) {
    const logro = CATALOGO[id];
    return `${icono(id)}<div><span>Logro desbloqueado</span><strong>${logro.nombre}</strong><small>${logro.texto}</small></div>`;
  }

  return { otorgar, tarjetas, notificacion, tiene: (id) => estado.has(id) };
})();
