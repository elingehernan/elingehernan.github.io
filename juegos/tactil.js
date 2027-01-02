/* Controles táctiles para celular y tableta. El Inge Hernán.
   window.__teclas: lista de teclas que usa el juego.
   window.__tactil (opcional): { enviar(tecla, presionada), sobre: true, nombres: {tecla:'texto'}, relayout() } */
(() => {
  const T = window.__teclas || [], O = window.__tactil || {};
  if (!T.length || window.__tactilListo) return;
  const F = ['up arrow', 'left arrow', 'right arrow', 'down arrow'], L = ['w', 'a', 'd', 's'];
  const hayF = F.some(k => T.includes(k)), hayL = L.some(k => T.includes(k));
  const cruz = hayF ? F : hayL ? L : [], letras = hayF && hayL ? L : [];
  const resto = T.filter(k => !cruz.includes(k) && !letras.includes(k));
  const JS = { 'up arrow': 'ArrowUp', 'left arrow': 'ArrowLeft', 'right arrow': 'ArrowRight', 'down arrow': 'ArrowDown', space: ' ' };
  const DIB = ['▲', '◀', '▶', '▼'], VOZ = ['Arriba', 'Izquierda', 'Derecha', 'Abajo'], AREA = ['n', 'o', 'e', 's'];
  const enviar = O.enviar || ((k, v) => window.vm && vm.postIOData('keyboard', { key: JS[k] || k, isDown: v }));
  const css = `.tctl{--b:clamp(46px,min(15vw,16vh),66px);position:fixed;z-index:9999;display:flex;gap:8px;align-items:center;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none}
.tctl-i{left:max(8px,env(safe-area-inset-left))}.tctl-d{right:max(8px,env(safe-area-inset-right));flex-direction:column;justify-content:center}
.tctl-c{display:grid;grid-template-areas:". n ." "o . e" ". s .";grid-template-columns:repeat(3,var(--b));grid-auto-rows:var(--b);touch-action:none}
.tctl-c.fila{grid-template-areas:"o e";grid-template-columns:repeat(2,calc(var(--b)*1.12));grid-auto-rows:calc(var(--b)*1.12);gap:10px}
.tctl-c.col{grid-template-areas:"n" "s";grid-template-columns:calc(var(--b)*1.1);grid-auto-rows:calc(var(--b)*1.1);gap:10px}
.tctl b{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-width:var(--b);min-height:var(--b);border-radius:16px;border:2px solid #ffffffd9;background:#ff7a0fe0;color:#1a0d02;font:800 24px/1 system-ui,sans-serif;touch-action:none;-webkit-tap-highlight-color:transparent}
.tctl b.ok{background:#ffd23f;transform:scale(.93)}.tctl b.txt{font-size:15px;letter-spacing:.02em;padding:0 14px;min-width:calc(var(--b)*1.5);border-radius:99px}
.tctl b.chico{font-size:13px;min-height:40px;min-width:40px;padding:0 12px;border-radius:99px;background:#fff3e0e0}
.tctl.sobre b{background:#ff7a0fa6;border-color:#ffffffa6}
@media(orientation:portrait){.tctl{bottom:max(16px,calc(env(safe-area-inset-bottom) + 8px));height:calc(var(--b)*3)}}
@media(orientation:landscape){.tctl{--b:clamp(42px,min(8vw,17vh),62px);bottom:max(8px,env(safe-area-inset-bottom))}}`;
  const montar = () => {
    if (window.__tactilListo) return; window.__tactilListo = true;
    const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    const caja = c => { const d = document.createElement('div'); d.className = 'tctl ' + c + (O.sobre ? ' sobre' : ''); return d };
    const I = caja('tctl-i'), D = caja('tctl-d');
    const boton = (k, t, v, cl) => { const e = document.createElement('b'); e.textContent = t; e.dataset.tecla = k; e.setAttribute('role', 'button'); e.setAttribute('aria-label', v || t); if (cl) e.className = cl; return e };
    const rosa = (G, dib) => {
      const g = document.createElement('div'), s = G.map(k => T.includes(k));
      g.className = 'tctl-c' + (!s[0] && !s[3] ? ' fila' : !s[1] && !s[2] ? ' col' : '');
      G.forEach((k, i) => { if (!s[i]) return; const e = boton(k, dib ? DIB[i] : k.toUpperCase(), dib ? VOZ[i] : 'Letra ' + k.toUpperCase()); e.style.gridArea = AREA[i]; g.append(e) });
      return g };
    if (cruz.length) I.append(rosa(cruz, true));
    const NOM = Object.assign({ space: 'ESPACIO', r: 'R' }, O.nombres);
    for (const k of resto) D.append(boton(k, NOM[k] || k.toUpperCase(), '', (O.chicos || []).includes(k) ? 'chico' : 'txt'));
    if (letras.length) D.append(rosa(letras, false));
    for (const d of [I, D]) if (d.childNodes.length) document.body.append(d);
    // varios dedos a la vez; también se puede deslizar el dedo de una flecha a otra
    const dedos = new Map(), cuenta = {};
    const poner = (id, e) => { const a = dedos.get(id); if (a === e) return;
      if (a) { const k = a.dataset.tecla; if (!--cuenta[k]) { enviar(k, false); a.classList.remove('ok') } }
      if (e) { const k = e.dataset.tecla; cuenta[k] = (cuenta[k] || 0) + 1; if (cuenta[k] === 1) enviar(k, true); e.classList.add('ok') }
      dedos.set(id, e || null) };
    const bajo = ev => { const e = document.elementFromPoint(ev.clientX, ev.clientY); return e && e.closest ? e.closest('.tctl b') : null };
    for (const d of [I, D]) {
      d.addEventListener('pointerdown', ev => { ev.preventDefault(); const e = ev.target.closest('b'); if (e) poner(ev.pointerId, e) });
      d.addEventListener('touchstart', ev => ev.preventDefault(), { passive: false });
      d.addEventListener('contextmenu', ev => ev.preventDefault()) }
    addEventListener('pointermove', ev => { if (dedos.has(ev.pointerId)) { const e = bajo(ev); if (e) poner(ev.pointerId, e) } });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, ev => { if (dedos.has(ev.pointerId)) { poner(ev.pointerId, null); dedos.delete(ev.pointerId) } });
    addEventListener('blur', () => { for (const id of [...dedos.keys()]) { poner(id, null); dedos.delete(id) } });
    // deja sitio a los botones para que no tapen el juego
    const app = document.getElementById('app');
    const acomodar = () => {
      if (O.acomodar) return O.acomodar(I, D);
      if (!app) return;
      const v = innerHeight > innerWidth, r = e => e.isConnected ? e.getBoundingClientRect() : { width: 0, height: 0 };
      const a = r(I), b = r(D);
      Object.assign(app.style, v ? { left: 0, width: '100%', height: `calc(100% - ${Math.max(a.height, b.height) + 28}px)` }
        : { left: (a.width ? a.width + 16 : 0) + 'px', width: `calc(100% - ${(a.width ? a.width + 16 : 0) + (b.width ? b.width + 16 : 0)}px)`, height: '100%' });
      if (window.scaffolding) scaffolding.relayout() };
    acomodar(); addEventListener('resize', () => setTimeout(acomodar, 60)) };
  const forzar = /[?&]tactil=1/.test(location.search);
  if (forzar || matchMedia('(pointer:coarse)').matches) montar();
  else addEventListener('touchstart', montar, { once: true, passive: true });
})();
