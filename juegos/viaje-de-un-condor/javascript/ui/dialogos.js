/* Diálogos modales: enciclopedia, logros, puntajes y ajustes. */
import { $ } from '../util.js';
import { DATOS } from '../datos/datos.js';
import { audio } from '../audio.js';

export const abrir = id => $(id).showModal();

export function dibujarEnciclopedia(descubiertos) {
  const ul = $('listaEnc'); ul.replaceChildren();
  for (const [id, d] of Object.entries(DATOS)) {
    const li = document.createElement('li');
    if (descubiertos.has(id)) {
      li.innerHTML = '<strong></strong> <span></span><small></small>';
      li.querySelector('strong').textContent = d.titulo;
      li.querySelector('span').textContent = d.texto;
      li.querySelector('small').textContent = 'Fuente: ' + d.fuente;
    } else { li.className = 'bloqueado'; li.textContent = '??? Sigue jugando para descubrir este dato.'; }
    ul.append(li);
  }
}

export function dibujarLogros(descubiertos) {
  const logros = [
    ['Explorador', 'Descubre datos sobre el cóndor.', descubiertos.size > 0],
    ['A las alturas', 'Encuentra una corriente térmica.', descubiertos.has('vuelo')],
    ['Buen vuelo', 'Llega al nido al final del recorrido.', descubiertos.has('nido')],
    ['Cóndor experto', 'Descubre todos los datos de la enciclopedia.', descubiertos.size === Object.keys(DATOS).length]
  ];
  const ul = $('listaLogros'); ul.replaceChildren();
  for (const [titulo, detalle, logrado] of logros) {
    const li = document.createElement('li'); li.className = logrado ? 'logro logrado' : 'logro';
    li.innerHTML = '<strong></strong><span></span><small></small>';
    li.querySelector('strong').textContent = (logrado ? '🏅 ' : '🔒 ') + titulo;
    li.querySelector('span').textContent = detalle;
    li.querySelector('small').textContent = logrado ? 'Conseguido' : 'Por conseguir'; ul.append(li);
  }
}

export function dibujarPuntajes(lista) {
  for (const id of ['listaPuntajes', 'puntajesGlobales']) {
    const ol = $(id); ol.replaceChildren();
    for (const r of lista) { const li = document.createElement('li'); li.textContent = r.nombre + ' — ' + r.puntos; ol.append(li); }
  }
}

/* Ajustes de accesibilidad y sonido (se recuerdan en este dispositivo). */
export function iniciarAjustes() {
  const aplicarVisuales = () => {
    document.body.classList.toggle('alto-contraste', $('ajusteContraste').checked);
    document.documentElement.classList.toggle('texto-grande', $('ajusteTexto').checked);
    guardar();
  };

  const aplicarAudio = () => {
    const master = parseInt($('ajusteVolMaster').value, 10) / 100;
    const ambiente = parseInt($('ajusteVolAmbiente').value, 10) / 100;
    const sfx = parseInt($('ajusteVolSfx').value, 10) / 100;
    const mute = $('ajusteMute').checked;

    $('valVolMaster').textContent = `${Math.round(master * 100)}%`;
    $('valVolAmbiente').textContent = `${Math.round(ambiente * 100)}%`;
    $('valVolSfx').textContent = `${Math.round(sfx * 100)}%`;

    audio.fijarVolumen({ master, ambiente, sfx, silenciado: mute });
    guardar();
  };

  const guardar = () => {
    try {
      const obj = {
        contraste: $('ajusteContraste').checked,
        texto: $('ajusteTexto').checked,
        volumenMaster: parseInt($('ajusteVolMaster').value, 10) / 100,
        volumenAmbiente: parseInt($('ajusteVolAmbiente').value, 10) / 100,
        volumenSfx: parseInt($('ajusteVolSfx').value, 10) / 100,
        silenciado: $('ajusteMute').checked
      };
      localStorage.setItem('ajustes-condor', JSON.stringify(obj));
    } catch { /* sin almacenamiento */ }
  };

  $('ajusteContraste').addEventListener('change', aplicarVisuales);
  $('ajusteTexto').addEventListener('change', aplicarVisuales);

  $('ajusteVolMaster').addEventListener('input', aplicarAudio);
  $('ajusteVolAmbiente').addEventListener('input', aplicarAudio);
  $('ajusteVolSfx').addEventListener('input', aplicarAudio);
  $('ajusteMute').addEventListener('change', aplicarAudio);

  try {
    const a = JSON.parse(localStorage.getItem('ajustes-condor') || '{}');
    $('ajusteContraste').checked = !!a.contraste;
    $('ajusteTexto').checked = !!a.texto;
    if (typeof a.volumenMaster === 'number') $('ajusteVolMaster').value = Math.round(a.volumenMaster * 100);
    if (typeof a.volumenAmbiente === 'number') $('ajusteVolAmbiente').value = Math.round(a.volumenAmbiente * 100);
    if (typeof a.volumenSfx === 'number') $('ajusteVolSfx').value = Math.round(a.volumenSfx * 100);
    if (typeof a.silenciado === 'boolean') $('ajusteMute').checked = a.silenciado;
    aplicarVisuales();
    aplicarAudio();
  } catch {
    aplicarVisuales();
    aplicarAudio();
  }
}
