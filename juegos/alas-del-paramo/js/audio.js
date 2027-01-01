'use strict';
/* =========================================================
   AUDIO — todo sintetizado con Web Audio (funciona sin internet)
   Realismo: el cóndor NO canta (no tiene siringe): solo sisea y
   gruñe. Sus aleteos son lentos y graves; el viento domina.
   ========================================================= */
const Sfx = (() => {
  let ctx = null, master, sfxBus, musicBus, ambBus, verbSend, noiseBuf;
  let soundOn = Store.get('sonido', true), musicOn = Store.get('musica', true);
  let wind = null, rain = null, ksCache = {};
  let musicStyleInit = null;
  let musicTimer = null, musicStep = 0, musicNext = 0, musicMode = null;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = soundOn ? 0.9 : 0;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = 0.55; ambBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? 0.32 : 0; musicBus.connect(master);
    // Reverberación de montaña (eco largo)
    const conv = ctx.createConvolver();
    const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // eco temprano (pared del cerro) + cola difusa
        const early = (Math.abs(i - ctx.sampleRate * (0.32 + ch * .05)) < 900) ? .6 : 0;
        d[i] = ((Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * .5 + early * (Math.random() * 2 - 1)) ;
      }
    }
    conv.buffer = ir;
    verbSend = ctx.createGain(); verbSend.gain.value = .35;
    verbSend.connect(conv); conv.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    startAmbient();
  }
  const now = () => ctx.currentTime;
  function out(pan = 0, verb = 0) {
    const g = ctx.createGain();
    let node = g;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); node = p; }
    node.connect(sfxBus);
    if (verb > 0) { const v = ctx.createGain(); v.gain.value = verb; node.connect(v); v.connect(verbSend); }
    return g;
  }
  function env(g, t0, a, peak, d, sustainEnd) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  }
  function noise({ dur = .3, type = 'lowpass', f = 800, f2 = null, q = 1, gain = .5, a = .01, pan = 0, verb = 0, t = 0, rate = 1 }) {
    if (!ctx || !soundOn) return;
    const t0 = now() + t;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = rate;
    src.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    const g = ctx.createGain(); env(g, t0, a, gain, dur);
    src.connect(fl); fl.connect(g); g.connect(out(pan, verb));
    src.start(t0, Math.random() * 1.5); src.stop(t0 + a + dur + .05);
  }
  function tone({ f = 440, f2 = null, dur = .3, type = 'sine', gain = .3, a = .01, pan = 0, verb = 0, t = 0, vib = 0 }) {
    if (!ctx || !soundOn) return;
    const t0 = now() + t;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.value = f * vib; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + a + dur + .05); }
    const g = ctx.createGain(); env(g, t0, a, gain, dur);
    o.connect(g); g.connect(out(pan, verb));
    o.start(t0); o.stop(t0 + a + dur + .05);
  }
  /* Karplus-Strong: cuerda pulsada (charango) */
  function ksBuffer(freq) {
    const key = Math.round(freq);
    if (ksCache[key]) return ksCache[key];
    const sr = ctx.sampleRate, len = Math.floor(sr * 1.6), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const N = Math.max(2, Math.round(sr / freq)), ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const nx = (idx + 1) % N;
      const v = (ring[idx] + ring[nx]) * 0.5 * 0.996;
      d[i] = ring[idx]; ring[idx] = v; idx = nx;
    }
    ksCache[key] = buf; return buf;
  }
  function pluck(freq, { gain = .25, t = 0, pan = 0, bus = null } = {}) {
    if (!ctx || !soundOn) return;
    const src = ctx.createBufferSource(); src.buffer = ksBuffer(freq);
    const g = ctx.createGain(); g.gain.value = gain;
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 3200;
    src.connect(fl); fl.connect(g);
    if (bus) g.connect(bus); else g.connect(out(pan, .15));
    src.start(now() + t);
  }
  /* Quena: soplo + tono con vibrato */
  function quena(freq, dur, { gain = .16, t = 0, bus = null } = {}) {
    if (!ctx || !soundOn) return;
    const t0 = now() + t;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
    const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5; lg.gain.setValueAtTime(0, t0); lg.gain.linearRampToValueAtTime(freq * .012, t0 + dur * .6); l.connect(lg); lg.connect(o.frequency);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + .07); g.gain.setValueAtTime(gain, t0 + dur * .8); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = freq * 2; bf.Q.value = 6;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(gain * .5, t0 + .05); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(bf); bf.connect(ng);
    o.connect(g);
    const dest = bus || out(0, .3);
    g.connect(dest); ng.connect(dest);
    o.start(t0); l.start(t0); s.start(t0, Math.random());
    o.stop(t0 + dur + .05); l.stop(t0 + dur + .05); s.stop(t0 + dur + .05);
  }

  /* ---------- Ambiente: viento y lluvia continuos ---------- */
  function loopNoise(type, f, q) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(fl); fl.connect(g); g.connect(ambBus); src.start();
    return { fl, g };
  }
  function startAmbient() {
    wind = loopNoise('lowpass', 400, .7);
    wind.hi = loopNoise('bandpass', 1400, 3);   // silbido del viento entre las plumas
    rain = loopNoise('highpass', 2500, .3);
  }
  function setAmbient(windAmt, speed, rainAmt) {
    if (!ctx || !wind) return;
    const t = now();
    wind.g.gain.setTargetAtTime(soundOn ? .10 + windAmt * .22 : 0, t, .4);
    wind.fl.frequency.setTargetAtTime(250 + speed * 900 + Math.sin(t * .7) * 90, t, .3);
    wind.hi.g.gain.setTargetAtTime(soundOn ? speed * .05 : 0, t, .3);
    wind.hi.fl.frequency.setTargetAtTime(900 + speed * 1600, t, .3);
    rain.g.gain.setTargetAtTime(soundOn ? rainAmt * .16 : 0, t, .5);
  }

  /* ---------- Efectos del juego ---------- */
  const S = {
    init,
    get ready() { return !!ctx; },
    setAmbient,
    wingbeat(p = 0, strong = 1) {          // aleteo grave, lento, "fuuum"
      noise({ dur: .32, f: 380 * strong, f2: 120, q: .8, gain: .35 * strong, a: .05, pan: p });
      noise({ dur: .16, type: 'bandpass', f: 2600, q: 1.2, gain: .05, a: .02, pan: p, t: .05 });   // roce de plumas
    },
    hiss(p = 0) {                           // siseo real del cóndor
      noise({ dur: .55, type: 'highpass', f: 2600, f2: 3600, q: .5, gain: .22, a: .06, pan: p, verb: .2 });
      noise({ dur: .45, type: 'bandpass', f: 5200, q: 1.5, gain: .1, a: .05, pan: p });
    },
    grunt(p = 0, n = 3) {                   // gruñidos cortos
      for (let i = 0; i < n; i++) noise({ dur: .07, type: 'bandpass', f: 230 + Math.random() * 60, q: 4, gain: .4, a: .01, pan: p, t: i * .13 });
    },
    peck(p = 0) {
      for (let i = 0; i < 3; i++) noise({ dur: .04, type: 'bandpass', f: 1600 + Math.random() * 600, q: 3, gain: .25, a: .003, pan: p, t: i * .16 });
      S.grunt(p, 2);
    },
    land(p = 0) { noise({ dur: .25, f: 300, f2: 90, gain: .35, a: .01, pan: p }); noise({ dur: .12, type: 'bandpass', f: 1800, q: 1, gain: .08, pan: p }); },
    step(p = 0) { noise({ dur: .05, type: 'bandpass', f: 900 + Math.random() * 300, q: 2, gain: .07, a: .004, pan: p }); },
    whoosh(p = 0) { noise({ dur: .35, type: 'bandpass', f: 600, f2: 2400, q: 1.2, gain: .35, a: .03, pan: p }); },
    pickup(p = 0, combo = 0) {
      const sc = [659, 784, 880, 988, 1175, 1319];
      tone({ f: sc[combo % 6], dur: .18, type: 'triangle', gain: .14, pan: p });
      tone({ f: sc[combo % 6] * 2, dur: .25, type: 'sine', gain: .06, pan: p, t: .05 });
    },
    eatGood(p = 0) { S.peck(p); [523, 659, 784].forEach((f, i) => tone({ f, dur: .2, type: 'triangle', gain: .12, pan: p, t: .3 + i * .08 })); },
    sick(p = 0) {
      tone({ f: 420, f2: 120, dur: .9, type: 'sawtooth', gain: .08, pan: p, vib: .08 });
      for (let i = 0; i < 6; i++) S.bubble(p, i * .1);
      S.hiss(p);
    },
    bubble(p = 0, t = 0) { const f = 300 + Math.random() * 500; tone({ f, f2: f * 2.2, dur: .06, gain: .06, pan: p, t }); },
    zap(p = 0) {                            // electrocución en el cable
      if (!ctx || !soundOn) return;
      const t0 = now(), o = ctx.createOscillator(), o2 = ctx.createOscillator();
      o.type = 'sawtooth'; o.frequency.value = 60; o2.type = 'square'; o2.frequency.value = 121;
      const ws = ctx.createWaveShaper(); const cv = new Float32Array(256);
      for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 6); } ws.curve = cv;
      const g = ctx.createGain(); env(g, t0, .01, .22, .6);
      o.connect(ws); o2.connect(ws); ws.connect(g); g.connect(out(p, .1));
      o.start(t0); o2.start(t0); o.stop(t0 + .7); o2.stop(t0 + .7);
      for (let i = 0; i < 7; i++) noise({ dur: .03, type: 'highpass', f: 3000, gain: .3, a: .002, pan: p, t: Math.random() * .5 });
    },
    thunder(dist = 0, p = 0) {              // trueno: chasquido + retumbo largo
      const near = 1 - clamp(dist, 0, 1);
      if (near > .5) noise({ dur: .18, type: 'highpass', f: 1500, gain: .45 * near, a: .002, pan: p, verb: .4 });
      noise({ dur: 2.8, f: 200, f2: 50, q: .7, gain: .5 * (.5 + near * .5), a: .08, pan: p, verb: .6, t: .08 + dist * .4, rate: .6 });
      noise({ dur: 1.4, f: 120, gain: .3, a: .3, pan: -p, t: .7 + dist * .4, rate: .5 });
    },
    charge(p = 0) { tone({ f: 180, f2: 900, dur: 1.0, type: 'sine', gain: .05, a: .3, pan: p }); noise({ dur: 1, type: 'bandpass', f: 4000, q: 4, gain: .03, a: .5, pan: p }); },
    gunshot(p = 0) {                        // disparo con eco en la montaña
      noise({ dur: .12, type: 'bandpass', f: 1200, q: .5, gain: .9, a: .001, pan: p, verb: .9 });
      tone({ f: 120, f2: 40, dur: .2, gain: .5, a: .002, pan: p });
      noise({ dur: .3, f: 700, gain: .18, a: .01, pan: -p * .5, t: .45, verb: .5 });
      noise({ dur: .3, f: 500, gain: .09, a: .01, pan: p * .5, t: .9, verb: .5 });
    },
    beep(p = 0, hi = false) { tone({ f: hi ? 1480 : 990, dur: .06, type: 'square', gain: .05, pan: p }); },
    ricochet(p = 0) { tone({ f: 2400, f2: 600, dur: .25, type: 'sine', gain: .08, pan: p }); },
    hurt(p = 0) { S.hiss(p); noise({ dur: .4, f: 600, f2: 100, gain: .4, pan: p }); },
    checkpoint() { [392, 494, 587, 784].forEach((f, i) => pluck(f, { gain: .3, t: i * .06 })); quena(784, .7, { t: .3 }); },
    achievement() { [659, 784, 988, 1319].forEach((f, i) => tone({ f, dur: .3, type: 'triangle', gain: .12, t: i * .09 })); quena(1319, .8, { t: .4, gain: .12 }); },
    ui() { tone({ f: 880, dur: .05, type: 'triangle', gain: .07 }); },
    select() { pluck(587, { gain: .25 }); pluck(880, { gain: .2, t: .05 }); },
    back() { tone({ f: 500, f2: 330, dur: .12, type: 'triangle', gain: .08 }); },
    right() { [523, 659, 784, 1047].forEach((f, i) => pluck(f, { gain: .28, t: i * .07 })); },
    wrong() { tone({ f: 260, f2: 180, dur: .4, type: 'triangle', gain: .14 }); },
    countdown(final) { tone({ f: final ? 1047 : 523, dur: final ? .45 : .15, type: 'triangle', gain: .16 }); },
    fanfare() { const m = [523, 659, 784, 1047, 784, 1047, 1319]; m.forEach((f, i) => { pluck(f, { gain: .3, t: i * .12 }); }); quena(1047, 1.2, { t: .85, gain: .14 }); },
    gameover() { [440, 392, 330, 262].forEach((f, i) => quena(f, .45, { t: i * .32, gain: .13 })); },
    splash(p = 0) {
      noise({ dur: .45, type: 'bandpass', f: 900, f2: 300, q: .7, gain: .45, a: .01, pan: p });
      for (let i = 0; i < 6; i++) tone({ f: 600 + Math.random() * 900, f2: 1600 + Math.random() * 800, dur: .05, gain: .05, pan: p, t: .05 + i * .05 });
    },
    boom(p = 0, near = 1) {               // explosión de roca volcánica
      noise({ dur: 1.2, f: 260, f2: 40, q: .6, gain: .7 * near, a: .005, pan: p, verb: .6 });
      tone({ f: 70, f2: 28, dur: .8, gain: .5 * near, a: .005, pan: p });
      noise({ dur: .25, type: 'highpass', f: 1800, gain: .2 * near, a: .002, pan: p });
    },
    whistle(p = 0) { tone({ f: 1500, f2: 380, dur: 1.4, type: 'sine', gain: .045, a: .2, pan: p }); },
    rumble(p = 0) { noise({ dur: 3.5, f: 90, f2: 40, q: .5, gain: .45, a: .6, pan: p, verb: .5, rate: .5 }); },
    gust(p = 0) { noise({ dur: 2.2, type: 'bandpass', f: 500, f2: 1400, q: .8, gain: .3, a: .5, pan: p }); noise({ dur: 2.2, f: 220, gain: .25, a: .4, pan: p }); },
    species() { [784, 988, 1175, 1568].forEach((f, i) => tone({ f, dur: .18, type: 'triangle', gain: .1, t: i * .07 })); noise({ dur: .08, type: 'highpass', f: 3000, gain: .2, t: .0 }); },
    equator() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { pluck(f, { gain: .3, t: i * .09 }); }); quena(1568, 1.4, { t: .6, gain: .14 }); },
    bark(p = 0) {   // ladrido: dos golpes graves con formante
      for (let i = 0; i < 2; i++) { noise({ dur: .09, type: 'bandpass', f: 520 + Math.random() * 120, q: 2.5, gain: .5, a: .005, pan: p, t: i * .16 }); tone({ f: 280, f2: 180, dur: .08, type: 'sawtooth', gain: .08, pan: p, t: i * .16 }); }
    },
    crackle(p = 0) { for (let i = 0; i < 5; i++) noise({ dur: .02, type: 'highpass', f: 2200, gain: .18, a: .002, pan: p, t: Math.random() * .4 }); noise({ dur: .5, f: 400, gain: .08, a: .1, pan: p }); },
    horn(p = 0) { [0, .35].forEach(t => { tone({ f: 330, dur: .28, type: 'sawtooth', gain: .08, pan: p, t }); tone({ f: 415, dur: .28, type: 'sawtooth', gain: .07, pan: p, t }); }); },
    swish(p = 0) { noise({ dur: .6, type: 'bandpass', f: 300, f2: 700, q: 1.5, gain: .14, a: .25, pan: p }); },
    tick(p = 0) { noise({ dur: .03, type: 'highpass', f: 3500, gain: .35, a: .001, pan: p }); tone({ f: 2400, dur: .03, gain: .05, pan: p }); },
    chick(p = 0) { for (let i = 0; i < 3; i++) tone({ f: 1800, f2: 2600, dur: .07, gain: .05, pan: p, t: i * .14 }); },
    page() { noise({ dur: .35, type: 'bandpass', f: 1200, f2: 3000, q: .8, gain: .12, a: .05 }); },
    setSound(v) { soundOn = v; Store.set('sonido', v); if (master) master.gain.value = v ? .9 : 0; },
    setMusic(v) { musicOn = v; Store.set('musica', v); if (musicBus) musicBus.gain.setTargetAtTime(v ? .32 : 0, now(), .2); if (fileEl) fileEl.volume = v ? .6 : 0; },
    get soundOn() { return soundOn; }, get musicOn() { return musicOn; },
    /* mode: 'menu' | 'story' | 'game' | 'epic' | 'over' | null ; style: género para 'game' */
    music(mode, style) {
      if (!ctx) return;
      const key = mode + ':' + (style || '');
      if (key === musicKey) return;
      musicKey = key; musicMode = mode;
      if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
      stopFile();
      if (!mode) return;
      musicStyle = STYLE_OF[mode] || style || 'albazo';
      const file = FILE_OF(mode, style);
      // si existe un archivo de música real en la carpeta musica/, se usa; si no, se sintetiza
      tryFile(file, ok => {
        if (musicKey !== key) return;
        if (ok) return;
        const vol = mode === 'game' ? .2 : mode === 'epic' ? .34 : .32;
        musicBus.gain.setTargetAtTime(musicOn ? vol : 0, now(), .3);
        musicStep = 0; musicNext = now() + .1;
        musicTimer = setInterval(scheduleMusic, 60);
      });
    }
  };

  /* ================= MÚSICA TÍPICA DEL ECUADOR =================
     Géneros: sanjuanito, albazo, capishca, tonada, danzante, pasillo, yaraví.
     Instrumentos: charango (rasgueo), guitarra/bajo, quena, rondador y bombo. */
  let musicKey = null, musicStyle = 'albazo', fileEl = null;
  const failed = new Set();
  const STYLE_OF = { menu: 'albazo', story: 'pasillo', epic: 'epico', over: 'yaravi' };
  const FILE_OF = (mode, style) => mode === 'game' ? 'musica/' + style + '.mp3' : mode === 'story' ? 'musica/cuento.mp3' : 'musica/' + mode + '.mp3';
  function stopFile() { if (fileEl) { try { fileEl.pause(); } catch (e) { } fileEl = null; } }
  function tryFile(src, cb) {
    if (failed.has(src) || location.protocol === 'about:' || typeof Audio === 'undefined') return cb(false);
    const el = new Audio(); let done = false;
    const fin = ok => { if (done) return; done = true; if (!ok) failed.add(src); cb(ok); };
    el.loop = true; el.volume = musicOn ? (musicMode === 'game' ? .35 : .7) : 0;
    el.addEventListener('canplaythrough', () => { if (done) return; fileEl = el; el.play().then(() => fin(true)).catch(() => fin(false)); }, { once: true });
    el.addEventListener('error', () => fin(false), { once: true });
    setTimeout(() => fin(false), 1500);
    el.src = src;
  }
  const NT = { E3: 164.8, A3: 220, B3: 246.9, C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, Gs4: 415.3, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, A5: 880 };
  const CH = { Am: ['A3', 'C4', 'E4'], C: ['C4', 'E4', 'G4'], Dm: ['D4', 'F4', 'A4'], E: ['E3', 'Gs4', 'B3'], G: ['G4', 'B3', 'D4'], F: ['F4', 'A4', 'C4'] };
  const m = str => str.split(' ').map(x => x === '.' ? 0 : x);
  // n: pasos por compás; d: duración del paso; strum: patrón de rasgueo (1 fuerte, .5 suave)
  const STYLES = {
    sanjuanito: { n: 4, d: .17, lead: 'quena', strum: [1, .5, .8, .5], bass: [1, 0, 0, 0], drum: [1, 0, .6, 0],
      chords: ['Am', 'Am', 'C', 'Am', 'Dm', 'E', 'Am', 'Am'],
      mel: m('A4 A4 C5 B4 A4 E4 A4 . C5 C5 E5 D5 C5 A4 C5 . D5 D5 F5 E5 D5 B4 Gs4 . E5 D5 C5 B4 A4 . . .') },
    albazo: { n: 6, d: .15, lead: 'quena', strum: [1, 0, .6, .8, 0, .6], bass: [1, 0, 0, .7, 0, 0], drum: [1, 0, 0, .5, 0, 0],
      chords: ['Am', 'Am', 'Dm', 'E', 'Am', 'Am', 'E', 'Am'],
      mel: m('E5 . E5 D5 C5 B4 A4 . . C5 . . D5 . D5 C5 B4 A4 Gs4 . . E4 . . A4 . C5 E5 . D5 C5 . B4 A4 . . B4 . Gs4 E4 . Gs4 A4 . . . . .') },
    capishca: { n: 6, d: .13, lead: 'rondador', strum: [1, .5, .7, 1, .5, .7], bass: [1, 0, 0, 1, 0, 0], drum: [1, 0, .4, .8, 0, .4],
      chords: ['Am', 'G', 'Am', 'E', 'Am', 'G', 'E', 'Am'],
      mel: m('A4 C5 E5 E5 D5 C5 G4 B4 D5 D5 C5 B4 A4 C5 E5 A5 G5 E5 Gs4 B4 E5 E5 D5 B4 A4 C5 E5 E5 D5 C5 G4 B4 D5 D5 C5 B4 B4 . Gs4 E4 . Gs4 A4 . . . . .') },
    tonada: { n: 6, d: .19, lead: 'quena', strum: [1, 0, .5, .8, 0, .5], bass: [1, 0, 0, .6, 0, 0], drum: [.7, 0, 0, .4, 0, 0],
      chords: ['Am', 'Am', 'C', 'G', 'Dm', 'Am', 'E', 'Am'],
      mel: m('A4 . C5 B4 . A4 E5 . . D5 . . C5 . D5 E5 . C5 D5 . . B4 . . F5 . E5 D5 . C5 C5 . B4 A4 . . B4 . C5 Gs4 . B4 A4 . . . . .') },
    danzante: { n: 6, d: .24, lead: 'rondador', strum: [.6, 0, 0, .4, 0, 0], bass: [1, 0, 0, 0, 0, 0], drum: [1, 0, .5, 1, 0, .5],
      chords: ['Am', 'Am', 'G', 'Am', 'C', 'G', 'Am', 'Am'],
      mel: m('A4 . . C5 . . B4 . . A4 . . G4 . . A4 . . E4 . . . . . C5 . . D5 . . E5 . . D5 . . C5 . . A4 . . A4 . . . . .') },
    pasillo: { n: 6, d: .26, lead: 'quena', strum: [0, 0, .7, 0, .7, 0], bass: [1, 0, 0, 0, 0, 0], drum: [0, 0, 0, 0, 0, 0],
      chords: ['Am', 'Am', 'Dm', 'E', 'Am', 'Dm', 'E', 'Am'],
      mel: m('E5 . . D5 C5 B4 C5 . . A4 . . F5 . . E5 D5 C5 B4 . . Gs4 . . A4 . B4 C5 D5 E5 F5 . E5 D5 . C5 B4 . . E4 . Gs4 A4 . . . . .') },
    yaravi: { n: 6, d: .3, lead: 'quena', strum: [.6, 0, 0, .4, 0, 0], bass: [1, 0, 0, 0, 0, 0], drum: [0, 0, 0, 0, 0, 0],
      chords: ['Am', 'Dm', 'E', 'Am'],
      mel: m('E5 . . . D5 C5 B4 . . A4 . . C5 . B4 A4 . Gs4 A4 . . . . .') },
    epico: { n: 4, d: .15, lead: 'rondador', strum: [1, .6, .9, .6], bass: [1, 0, .8, 0], drum: [1, .5, 1, .5], roll: true,
      chords: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'E', 'E'],
      mel: m('A4 . E5 . D5 C5 D5 E5 A4 . E5 . G5 F5 E5 D5 C5 . F5 . E5 D5 C5 B4 Gs4 . B4 . E5 . . .') }
  };
  function drum(t, g) {
    const t0 = now() + t, o = ctx.createOscillator(), gg = ctx.createGain();
    o.frequency.setValueAtTime(120, t0); o.frequency.exponentialRampToValueAtTime(45, t0 + .25);
    gg.gain.setValueAtTime(g, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + .35);
    o.connect(gg); gg.connect(musicBus); o.start(t0); o.stop(t0 + .4);
    // parche del bombo (golpe de mazo)
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(g * .35, t0); g2.gain.exponentialRampToValueAtTime(.0001, t0 + .06);
    s.connect(f); f.connect(g2); g2.connect(musicBus); s.start(t0, Math.random()); s.stop(t0 + .08);
  }
  // rondador: flauta de pan ecuatoriana (dos tubos ligeramente desafinados = sonido característico)
  function rondador(freq, dur, t) {
    const t0 = now() + t;
    [1, 1.006].forEach((k, i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq * k;
      const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + .03); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(g); g.connect(musicBus); o.start(t0); o.stop(t0 + dur + .05);
    });
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = freq * 3; bf.Q.value = 3;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(.05, t0); ng.gain.exponentialRampToValueAtTime(.0001, t0 + .12);
    s.connect(bf); bf.connect(ng); ng.connect(musicBus); s.start(t0, Math.random()); s.stop(t0 + .15);
  }
  function scheduleMusic() {
    if (!ctx || !musicMode) return;
    const st = STYLES[musicStyle] || STYLES.albazo;
    const quiet = musicMode === 'game';
    while (musicNext < now() + .25) {
      const t = Math.max(0, musicNext - now());
      const bars = st.chords.length, steps = st.n * bars;
      const s = musicStep % steps, b = Math.floor(s / st.n), k = s % st.n;
      const ch = CH[st.chords[b]];
      if (soundOn) {
        if (st.strum[k]) ch.forEach((n, i) => pluck(NT[n] * 2, { gain: .11 * st.strum[k], t: t + i * .013, bus: musicBus }));
        if (st.bass[k]) pluck(NT[ch[0]] / 2, { gain: .22 * st.bass[k], t, bus: musicBus });
        if (st.drum[k]) drum(t, .45 * st.drum[k]);
        if (st.roll && b === bars - 1 && k >= 2) drum(t + st.d / 2, .25);
        const mel = st.mel[s % st.mel.length];
        if (mel) {
          let len = 1; while (len < 4 && !st.mel[(s + len) % st.mel.length]) len++;
          const dur = st.d * len * .95;
          if (st.lead === 'rondador') rondador(NT[mel], dur, t);
          else quena(NT[mel], dur, { gain: quiet ? .07 : .1, t, bus: musicBus });
        }
      }
      musicNext += st.d; musicStep++;
    }
  }
  return S;
})();
