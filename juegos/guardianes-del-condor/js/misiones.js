// Fases por sectores y desafíos opcionales. La meta nunca exige recoger todos los aros.
const MisionesCondor = (() => {
  "use strict";
  const crear = (cfg) => ({ fase: 0, objetivo: 0, sinSugerencia: false, terminada: false,
    recorrido: {}, planeo: {}, rutas: [], recogidos: [], completados: 0, avance: 180, eventos: [], fases: cfg.fases });
  const fase = (m) => m.mision.fases[m.mision.fase];
  const actual = (m) => m.mision.terminada || m.mision.sinSugerencia ? null : fase(m).objetivos[m.mision.objetivo];
  const opciones = (o) => o.alternativas ?? [o];
  const todos = (m) => m.mision.fases.flatMap((f, fi) => f.objetivos.map((o, i) => ({ ...o, id: `${fi}:${i}`, fase: fi, indice: i })));
  function cerca(j, o, radio = o.radio ?? 95) {
    return Math.hypot((j.x - o.x) / radio, (j.y - o.y) / (o.tipo === "aro" ? radio : 68)) < 1;
  }
  function objetivo(m, j) {
    const o = actual(m);
    if (!o) return null;
    const meta = opciones(o).reduce((a, b) => Math.hypot(a.x - j.x, a.y - j.y) < Math.hypot(b.x - j.x, b.y - j.y) ? a : b);
    return { ...meta, nombre: o.nombre, texto: "Opcional · " + o.nombre };
  }
  function actualizar(m, jugadores, dt) {
    const s = m.mision, vivos = jugadores.filter((p) => p.activo);
    if (!vivos.length) return;
    const lider = vivos.reduce((a, b) => a.x > b.x ? a : b);
    s.avance = Math.max(s.avance, lider.x);
    for (const j of vivos) {
      const k = j.i;
      s.planeo[k] = !j.enSuelo && !j.aleteo && j.y < 400 && Math.abs(j.vx) > 70 ? (s.planeo[k] ?? 0) + dt : 0;
      s.recorrido[k] ??= {};
    }
    for (const o of todos(m)) {
      if (s.recogidos.includes(o.id)) continue;
      for (const j of vivos) {
        const ruta = opciones(o).find((p) => cerca(j, { ...o, ...p }));
        const suelo = j.enSuelo && Math.abs(j.x - o.x) < 115;
        let listo = false;
        switch (o.tipo) {
          case "paso": case "aro": listo = !!ruta; break;
          case "aterrizar": case "abrigo": listo = suelo; break;
          case "despegar": listo = !!ruta && !j.enSuelo; break;
          case "termica": listo = Math.abs(j.x - o.x) < 100 && j.y <= o.y + 35 && !j.enSuelo
            && m.termicas.some((t) => Math.abs(j.x - t.x) < t.ancho / 2) && j.vy < 5; break;
          case "caminar": {
            const estado = s.recorrido[j.i][o.id] ??= { x: j.x, total: 0 };
            if (j.enSuelo) estado.total += Math.abs(j.x - estado.x);
            estado.x = j.x;
            listo = suelo && estado.total >= o.distancia;
            break;
          }
          case "planeo": listo = Math.abs(j.x - o.x) < (o.radio ?? 160) && j.y < o.y + 68 && s.planeo[j.i] >= o.segundos; break;
          case "alerta": listo = !!ruta && m.cazador?.detectado; break;
          case "ocultarse": listo = !!ruta && !CazadorCondor.visible(m, m.cazador, j); break;
          case "comer": listo = !!m.carronas.find((c) => c.x === o.x && c.comida); break;
          case "decision": listo = !!m.carronas.find((c) => c.x === o.x && c.decisionCorrecta); break;
          case "puesto": listo = !!m.puestos.find((p) => p.x === o.x && p.registrado); break;
        }
        if (!listo) continue;
        s.recogidos.push(o.id); s.completados++;
        if (o.tipo === "aro") m.totalAros++;
        if (o.alternativas) s.rutas.push(ruta.nombre);
        s.eventos.push({ tipo: "objetivo", nombre: o.nombre, x: j.x, y: j.y, valor: o.tipo === "aro" ? 80 : 65 });
        break;
      }
    }
    while (s.fase < s.fases.length - 1 && s.avance >= fase(m).finX) {
      s.fase++;
      s.eventos.push({ tipo: "fase", nombre: fase(m).nombre, texto: "Sigue al refugio · Retos opcionales",
        x: lider.x, y: lider.y });
    }
    const siguiente = fase(m).objetivos.findIndex((o, i) => o.x >= lider.x - 105 && !s.recogidos.includes(`${s.fase}:${i}`));
    s.objetivo = Math.max(0, siguiente);
    s.sinSugerencia = siguiente < 0;
    s.terminada = s.avance >= m.riscoX - 77;
  }
  function retosVisibles(m) {
    const ubicaciones = new Set();
    return todos(m).filter((o) => {
      if (m.mision.recogidos.includes(o.id) || o.fase < m.mision.fase || o.fase > m.mision.fase + 1) return false;
      const clave = `${o.x}:${o.y}`;
      if (ubicaciones.has(clave)) return false;
      ubicaciones.add(clave); return true;
    });
  }
  const progreso = (m) => Math.max(0, Math.min(1, (m.mision.avance - 180) / (m.riscoX - 180)));
  return { crear, actual, fase, objetivo, actualizar, progreso, cerca, retosVisibles };
})();
