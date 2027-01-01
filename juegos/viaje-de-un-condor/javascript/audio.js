/* Sistema de audio y síntesis Web Audio para El Viaje de un Cóndor.
   Genera sonido ambiental dinámico (viento andino), fauna (aleteo, graznido, aves silvestres),
   efectos de vuelo y combate (truenos, disparos, térmicas, impactos) y gestiona los buses de volumen.
   100% procedural: sin dependencias externas ni descargas de archivos. */

class AudioJuego {
  constructor() {
    this.ctx = null;
    this.iniciado = false;
    this.buses = null;
    this.viento = null;
    this.ambienteEstado = 'silencio';
    this.ajustes = { master: 0.8, ambiente: 0.7, sfx: 0.8, silenciado: false };
    this.ultimoCanto = 0;
  }

  /* Inicialización bajo demanda tras la primera interacción del usuario */
  iniciar() {
    if (this.iniciado) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      this.ctx = new AudioContextClass();
      const master = this.ctx.createGain();
      const ambiente = this.ctx.createGain();
      const sfx = this.ctx.createGain();

      ambiente.connect(master);
      sfx.connect(master);
      master.connect(this.ctx.destination);

      // Soportar tanto 'ambiente' como 'ambient' para total seguridad
      this.buses = { master, ambiente, ambient: ambiente, sfx };
      this.iniciado = true;

      this.cargarAjustes();
      this.aplicarVolumenes();
      this._crearViento();
    } catch (e) {
      /* Sin soporte de Web Audio */
    }
  }

  reanudar() {
    try {
      if (!this.iniciado) this.iniciar();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    } catch { /* error silencioso */ }
  }

  cargarAjustes() {
    try {
      const raw = localStorage.getItem('ajustes-condor');
      if (raw) {
        const datos = JSON.parse(raw);
        if (typeof datos.volumenMaster === 'number') this.ajustes.master = Math.max(0, Math.min(1, datos.volumenMaster));
        if (typeof datos.volumenAmbiente === 'number') this.ajustes.ambiente = Math.max(0, Math.min(1, datos.volumenAmbiente));
        if (typeof datos.volumenSfx === 'number') this.ajustes.sfx = Math.max(0, Math.min(1, datos.volumenSfx));
        if (typeof datos.silenciado === 'boolean') this.ajustes.silenciado = datos.silenciado;
      }
    } catch { /* usa predeterminados */ }
  }

  guardarAjustes() {
    try {
      const actual = JSON.parse(localStorage.getItem('ajustes-condor') || '{}');
      actual.volumenMaster = this.ajustes.master;
      actual.volumenAmbiente = this.ajustes.ambiente;
      actual.volumenSfx = this.ajustes.sfx;
      actual.silenciado = this.ajustes.silenciado;
      localStorage.setItem('ajustes-condor', JSON.stringify(actual));
    } catch { /* sin almacenamiento */ }
  }

  fijarVolumen({ master, ambiente, sfx, silenciado }) {
    try {
      if (typeof master === 'number') this.ajustes.master = Math.max(0, Math.min(1, master));
      if (typeof ambiente === 'number') this.ajustes.ambiente = Math.max(0, Math.min(1, ambiente));
      if (typeof sfx === 'number') this.ajustes.sfx = Math.max(0, Math.min(1, sfx));
      if (typeof silenciado === 'boolean') this.ajustes.silenciado = silenciado;
      this.aplicarVolumenes();
      this.guardarAjustes();
    } catch { /* error silencioso */ }
  }

  aplicarVolumenes() {
    try {
      if (!this.buses || !this.ctx) return;
      const t = this.ctx.currentTime, mute = this.ajustes.silenciado;
      this.buses.master.gain.setTargetAtTime(mute ? 0 : this.ajustes.master, t, 0.05);
      this.buses.ambiente.gain.setTargetAtTime(this.ajustes.ambiente, t, 0.05);
      this.buses.sfx.gain.setTargetAtTime(this.ajustes.sfx, t, 0.05);
    } catch { /* error silencioso */ }
  }

  /* ---------- Síntesis del Viento Andino ---------- */
  _crearViento() {
    try {
      if (!this.ctx || !this.buses) return;
      const dur = 4, tasa = this.ctx.sampleRate, n = dur * tasa;
      const buf = this.ctx.createBuffer(1, n, tasa), data = buf.getChannelData(0);
      let ult = 0;
      for (let i = 0; i < n; i++) {
        const b = (Math.random() * 2 - 1);
        data[i] = (ult * 0.75 + b * 0.25);
        ult = data[i];
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filtro = this.ctx.createBiquadFilter();
      filtro.type = 'bandpass';
      filtro.frequency.value = 380;
      filtro.Q.value = 1.4;

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.22;
      lfoGain.gain.value = 90;
      lfo.connect(filtro.frequency);

      const ganancia = this.ctx.createGain();
      ganancia.gain.value = 0.001;

      src.connect(filtro);
      filtro.connect(ganancia);
      ganancia.connect(this.buses.ambiente);

      src.start();
      lfo.start();

      this.viento = { src, filtro, ganancia, lfo };
    } catch { /* error silencioso */ }
  }

  /* Actualiza el tono e intensidad del viento durante el vuelo */
  actualizarVuelo({ pica = false, vy = 0, enTermica = false, dt = 0.016 }) {
    try {
      if (!this.viento || !this.ctx || this.ambienteEstado !== 'juego') return;
      const t = this.ctx.currentTime;
      let freq = 380, vol = 0.28;
      if (pica) {
        freq = 850 + Math.min(500, Math.abs(vy) * 60);
        vol = 0.52;
      } else if (enTermica) {
        freq = 460;
        vol = 0.35;
      } else if (vy > 1) {
        freq = 480;
        vol = 0.32;
      }
      this.viento.filtro.frequency.setTargetAtTime(freq, t, 0.12);
      this.viento.ganancia.gain.setTargetAtTime(vol, t, 0.15);
    } catch { /* error silencioso */ }
  }

  /* Cambia el estado ambiental según la pantalla */
  cambiarAmbiente(estado) {
    try {
      this.ambienteEstado = estado;
      if (!this.viento || !this.ctx) return;
      const t = this.ctx.currentTime;
      if (estado === 'juego') {
        this.viento.filtro.frequency.setTargetAtTime(380, t, 0.2);
        this.viento.ganancia.gain.setTargetAtTime(0.28, t, 0.2);
      } else if (estado === 'menu' || estado === 'mapa') {
        this.viento.filtro.frequency.setTargetAtTime(280, t, 0.4);
        this.viento.ganancia.gain.setTargetAtTime(0.12, t, 0.4);
      } else if (estado === 'pausa') {
        this.viento.filtro.frequency.setTargetAtTime(180, t, 0.1);
        this.viento.ganancia.gain.setTargetAtTime(0.08, t, 0.1);
      } else {
        this.viento.ganancia.gain.setTargetAtTime(0.02, t, 0.3);
      }
    } catch { /* error silencioso */ }
  }

  /* ---------- Sonidos de Fauna y Aves ---------- */

  /* Aleteo de alas del cóndor */
  aleteo() {
    try {
      if (!this.ctx || !this.buses) return;
      this.reanudar();
      const t = this.ctx.currentTime;
      const dur = 0.22;
      const tasa = this.ctx.sampleRate, n = Math.floor(dur * tasa);
      const buf = this.ctx.createBuffer(1, n, tasa), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(650, t);
      f.frequency.exponentialRampToValueAtTime(120, t + dur);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.65, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + dur);

      src.connect(f);
      f.connect(g);
      g.connect(this.buses.sfx);
      src.start(t);
    } catch { /* error silencioso */ }
  }

  /* Graznido / llamado del cóndor andino */
  graznido() {
    try {
      if (!this.ctx || !this.buses) return;
      this.reanudar();
      const t = this.ctx.currentTime, dur = 0.45;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.linearRampToValueAtTime(320, t + dur * 0.7);
      osc.frequency.linearRampToValueAtTime(260, t + dur);

      const vib = this.ctx.createOscillator();
      const vibG = this.ctx.createGain();
      vib.frequency.value = 28;
      vibG.gain.value = 45;
      vib.connect(osc.frequency);

      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(680, t);
      f.Q.value = 2.8;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, t);
      g.gain.linearRampToValueAtTime(0.4, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.01, t + dur);

      osc.connect(f);
      f.connect(g);
      g.connect(this.buses.sfx);

      osc.start(t);
      vib.start(t);
      osc.stop(t + dur);
      vib.stop(t + dur);
    } catch { /* error silencioso */ }
  }

  /* Trino y canto de aves silvestres del páramo */
  cantoAve() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime;
      if (t - this.ultimoCanto < 0.6) return;
      this.ultimoCanto = t;

      const dur = 0.28;
      const baseFreq = 2200 + Math.random() * 800;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';

      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, t + 0.18);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, t + dur);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.01, t + dur);

      osc.connect(g);
      g.connect(this.buses.ambiente);
      osc.start(t);
      osc.stop(t + dur);
    } catch { /* error silencioso */ }
  }

  /* ---------- Efectos de Vuelo, Combate y Eventos ---------- */

  /* Corriente térmica ascendente */
  termica() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 0.8, t + idx * 0.06);
        osc.frequency.exponentialRampToValueAtTime(freq, t + idx * 0.06 + 0.3);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t + idx * 0.06);
        g.gain.linearRampToValueAtTime(0.12, t + idx * 0.06 + 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.45);

        osc.connect(g);
        g.connect(this.buses.sfx);
        osc.start(t + idx * 0.06);
        osc.stop(t + idx * 0.06 + 0.5);
      });
    } catch { /* error silencioso */ }
  }

  /* Consumo de carroña sana */
  comida() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime;
      [440, 660, 880].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + idx * 0.05);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.2, t + idx * 0.05);
        g.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.05 + 0.16);

        osc.connect(g);
        g.connect(this.buses.sfx);
        osc.start(t + idx * 0.05);
        osc.stop(t + idx * 0.05 + 0.18);
      });
    } catch { /* error silencioso */ }
  }

  /* Daño / colisión / carroña envenenada */
  dano() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime, dur = 0.35;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + dur);

      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(350, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.55, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + dur);

      osc.connect(f);
      f.connect(g);
      g.connect(this.buses.sfx);
      osc.start(t);
      osc.stop(t + dur);
    } catch { /* error silencioso */ }
  }

  /* Trueno de tormenta eléctrica */
  trueno() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime, dur = 1.6;
      const tasa = this.ctx.sampleRate, n = Math.floor(dur * tasa);
      const buf = this.ctx.createBuffer(1, n, tasa), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.8);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(500, t);
      f.frequency.exponentialRampToValueAtTime(80, t + dur);

      const sub = this.ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(90, t);
      sub.frequency.exponentialRampToValueAtTime(32, t + 0.9);

      const gSub = this.ctx.createGain();
      gSub.gain.setValueAtTime(0.6, t);
      gSub.gain.exponentialRampToValueAtTime(0.01, t + 0.9);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.85, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + dur);

      src.connect(f);
      f.connect(g);
      g.connect(this.buses.sfx);

      sub.connect(gSub);
      gSub.connect(this.buses.sfx);

      src.start(t);
      sub.start(t);
      sub.stop(t + 0.9);
    } catch { /* error silencioso */ }
  }

  /* Disparo de cazador */
  disparo() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime, dur = 0.38;
      const tasa = this.ctx.sampleRate, n = Math.floor(dur * tasa);
      const buf = this.ctx.createBuffer(1, n, tasa), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.5);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const f = this.ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.setValueAtTime(1100, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + dur);

      const pop = this.ctx.createOscillator();
      pop.type = 'triangle';
      pop.frequency.setValueAtTime(260, t);
      pop.frequency.exponentialRampToValueAtTime(40, t + 0.08);

      const gPop = this.ctx.createGain();
      gPop.gain.setValueAtTime(0.7, t);
      gPop.gain.exponentialRampToValueAtTime(0.01, t + 0.09);

      src.connect(f);
      f.connect(g);
      g.connect(this.buses.sfx);

      pop.connect(gPop);
      gPop.connect(this.buses.sfx);

      src.start(t);
      pop.start(t);
      pop.stop(t + 0.09);
    } catch { /* error silencioso */ }
  }

  /* Llegada triunfal al nido */
  nido() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime;
      const notas = [392, 523.25, 659.25, 783.99, 1046.5];
      notas.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + idx * 0.1);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.28, t + idx * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.1 + 0.5);

        osc.connect(g);
        g.connect(this.buses.sfx);
        osc.start(t + idx * 0.1);
        osc.stop(t + idx * 0.1 + 0.55);
      });
    } catch { /* error silencioso */ }
  }

  /* Acierto en pregunta */
  acierto() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime;
      [587.33, 880].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + idx * 0.08);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.25, t + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.08 + 0.25);

        osc.connect(g);
        g.connect(this.buses.sfx);
        osc.start(t + idx * 0.08);
        osc.stop(t + idx * 0.08 + 0.28);
      });
    } catch { /* error silencioso */ }
  }

  /* Fallo en pregunta */
  fallo() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime;
      [260, 220].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t + idx * 0.1);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.2, t + idx * 0.1);
        g.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.1 + 0.2);

        osc.connect(g);
        g.connect(this.buses.sfx);
        osc.start(t + idx * 0.1);
        osc.stop(t + idx * 0.1 + 0.22);
      });
    } catch { /* error silencioso */ }
  }

  /* Clic sutil de UI */
  clic() {
    try {
      if (!this.ctx || !this.buses) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, t);
      osc.frequency.exponentialRampToValueAtTime(400, t + 0.03);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

      osc.connect(g);
      g.connect(this.buses.sfx);
      osc.start(t);
      osc.stop(t + 0.035);
    } catch { /* error silencioso */ }
  }
}

export const audio = new AudioJuego();
