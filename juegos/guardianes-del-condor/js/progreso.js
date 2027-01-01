// Almacenamiento compartido por el mapa, la enciclopedia y los puntajes.
const AlmacenCondor = {
  leer(clave, porDefecto) {
    try {
      const valor = localStorage.getItem(clave);
      return valor === null ? porDefecto : JSON.parse(valor);
    } catch { return porDefecto; }
  },
  guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* Almacenamiento deshabilitado. */ }
  },
  async pedir(url, opciones) {
    if (!["http:", "https:"].includes(location.protocol)) throw new Error("Modo local");
    const control = new AbortController();
    const limite = setTimeout(() => control.abort(), 2000);
    try {
      const respuesta = await fetch(url, { ...opciones, signal: control.signal });
      if (!respuesta.ok) throw new Error(String(respuesta.status));
      return await respuesta.json();
    } finally {
      clearTimeout(limite);
    }
  },
};

const ProgresoCondor = (() => {
  const CLAVE = "condor_aventura";
  const CLAVE_ESTRELLAS = "condor_estrellas";
  const eventos = new EventTarget();

  function normalizar(ids) {
    const solicitados = new Set(Array.isArray(ids) ? ids : []);
    const validos = new Set();
    for (const destino of DESTINOS) {
      if (solicitados.has(destino.id) && requisitos(destino, validos)) validos.add(destino.id);
    }
    return validos;
  }

  function requisitos(destino, conjunto) {
    return destino.rutas.length === 0 || destino.rutas.some(({ desde }) => conjunto.has(desde));
  }

  let completados = normalizar(AlmacenCondor.leer(CLAVE, []));
  let mejoresEstrellas = normalizarEstrellas(AlmacenCondor.leer(CLAVE_ESTRELLAS, {}));
  let sincronizacion = Promise.resolve();

  function normalizarEstrellas(registro) {
    return Object.fromEntries(NIVELES.flatMap(({ id }) => {
      const valor = registro?.[id];
      return Number.isInteger(valor) && valor >= 1 && valor <= 3 ? [[id, valor]] : [];
    }));
  }

  function estado(destino) {
    if (completados.has(destino.id)) return "completado";
    return requisitos(destino, completados) ? "disponible" : "bloqueado";
  }

  function incorporar(ids, estrellas) {
    const locales = normalizar(AlmacenCondor.leer(CLAVE, []));
    const unidos = normalizar([...completados, ...locales, ...(Array.isArray(ids) ? ids : [])]);
    const nuevoDestino = unidos.size !== completados.size;
    const guardadas = normalizarEstrellas(AlmacenCondor.leer(CLAVE_ESTRELLAS, {}));
    const nuevas = normalizarEstrellas(estrellas);
    let nuevaMarca = false, guardarMarca = false;
    for (const { id } of NIVELES) {
      const anterior = mejoresEstrellas[id] ?? 0, local = guardadas[id] ?? 0;
      const valor = Math.max(anterior, local, nuevas[id] ?? 0);
      if (valor) mejoresEstrellas[id] = valor;
      nuevaMarca ||= valor > anterior;
      guardarMarca ||= valor > local;
    }
    completados = unidos;
    if (unidos.size > locales.size) AlmacenCondor.guardar(CLAVE, [...completados]);
    if (guardarMarca) AlmacenCondor.guardar(CLAVE_ESTRELLAS, mejoresEstrellas);
    if (nuevoDestino || nuevaMarca) eventos.dispatchEvent(new Event("cambio"));
    return nuevoDestino;
  }

  function sincronizar() {
    if (!["http:", "https:"].includes(location.protocol)) return;
    // Cada envío toma el conjunto más reciente. Flask conserva la unión.
    sincronizacion = sincronizacion.then(async () => {
      const opciones = completados.size ? {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completados: [...completados] }),
      } : undefined;
      const datos = await AlmacenCondor.pedir("api/progreso", opciones);
      incorporar(datos.completados);
    }).catch(() => { /* Se sincroniza al volver a tener conexión o completar otro vuelo. */ });
  }

  function completar(destino, estrellas) {
    if (estado(destino) === "bloqueado") return;
    if (incorporar([destino.id], { [destino.id]: estrellas })) sincronizar();
  }

  function siguiente() {
    // Al completar una rama, El Ángel pasa a ser la siguiente etapa de la historia.
    const ramaSuperada = NIVELES.some((nivel) => nivel.etapa === "subadulto" && completados.has(nivel.id));
    return NIVELES.find((nivel) => estado(nivel) === "disponible" &&
      (!ramaSuperada || nivel.etapa !== "subadulto")) ?? NIDO;
  }

  window.addEventListener("storage", (evento) => {
    if (![CLAVE, CLAVE_ESTRELLAS].includes(evento.key) || evento.newValue === null) return;
    let registro;
    try { registro = JSON.parse(evento.newValue); } catch { return; }
    if (evento.key === CLAVE) incorporar(registro);
    else incorporar([], registro);
  });
  window.addEventListener("online", sincronizar);

  return {
    estado, completar, siguiente, sincronizar, estrellas: (nivel) => mejoresEstrellas[nivel.id] ?? 0,
    escuchar: (actualizar) => eventos.addEventListener("cambio", actualizar),
  };
})();
