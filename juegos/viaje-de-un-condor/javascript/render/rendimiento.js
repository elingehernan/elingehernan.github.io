/* Medidor de rendimiento (tecla F3): fps, tiempo de lógica + dibujo (JS) y fotogramas lentos.
   Sirve para decidir con datos reales, en el equipo del quiosco, si hace falta optimizar el dibujo. */
const VENTANA = 0.5;      // segundos por muestra
const LENTO_MS = 20;      // un fotograma > 20 ms (≈ 50 fps) cuenta como lento

export function crearMedidor() {
  const caja = document.createElement('div');
  caja.id = 'medidor'; caja.hidden = true; caja.setAttribute('aria-hidden', 'true');
  document.body.append(caja);
  let n = 0, suma = 0, peor = 0, lentos = 0, desde = 0;

  return {
    alternar() { caja.hidden = !caja.hidden; n = suma = peor = lentos = 0; desde = 0; },
    /** Se llama una vez por fotograma con la marca de tiempo (ms) y lo que tardó el dibujo (ms). */
    marcar(t, ms) {
      if (caja.hidden) return;
      if (!desde) desde = t;
      n++; suma += ms; peor = Math.max(peor, ms); if (ms > LENTO_MS) lentos++;
      const seg = (t - desde) / 1000;
      if (seg < VENTANA) return;
      caja.textContent = `${Math.round(n / seg)} fps · lógica+dibujo ${(suma / n).toFixed(1)} ms (máx ${peor.toFixed(1)}) · lentos ${lentos}/${n}`;
      n = suma = peor = lentos = 0; desde = t;
    }
  };
}
