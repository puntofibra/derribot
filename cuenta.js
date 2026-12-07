/* DERRIBOT · cuentas, guardado en la nube, ranking y panel de admin.
 * Sin cuenta: el progreso vive solo en el localStorage de este dispositivo.
 * Con cuenta (correo o Google): se une con el de la nube (lo mejor de cada nivel) y se recupera en cualquier dispositivo.
 */
export const CFG = {
  API: 'https://script.google.com/macros/s/AKfycbxWjjXcgUheZK3Wiw0jiywfb-Hsmse-_jJaaqAcULOOOEs7woi0zbg9ryDnceuDAewh/exec',   // URL /exec del Apps Script "derribot"
  GOOGLE: '454055120059-nuhaop4r62urc3u036cc3grpqo71ulg7.apps.googleusercontent.com',
};

const K = 'derribot_';
const ls = {
  get(k, d) { try { const v = localStorage.getItem(K + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(K + k); } catch (e) {} },
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(Number(n) || 0).toLocaleString('es-ES');
const disp = () => matchMedia('(pointer:coarse)').matches ? 'movil' : 'pc';
const anonId = () => { let a = ls.get('anon'); if (!a) { a = 'sin-cuenta-' + Math.random().toString(36).slice(2, 8); ls.set('anon', a); } return a; };

let ses = ls.get('sesion', null);   // { token, email, nombre, admin }
let alCambiar = () => {};
let gIni = false;

export function api(accion, datos) {
  if (!CFG.API) return Promise.resolve({ ok: false, error: 'El servidor de cuentas aún no está listo', red: true });
  return fetch(CFG.API, { method: 'POST', body: JSON.stringify(Object.assign({ accion }, datos || {})) })
    .then(r => r.json()).catch(() => ({ ok: false, error: 'Sin conexión. Inténtalo otra vez.', red: true }));
}

/* ---------- progreso ---------- */
function unir(a, b) {
  const out = {};
  for (const p of [a || {}, b || {}]) for (const k in p) {
    const x = p[k]; if (!x || typeof x !== 'object') continue;
    const y = out[k] || { record: 0, estrellas: 0 };
    out[k] = { record: Math.max(y.record, x.record || 0), estrellas: Math.max(y.estrellas, x.estrellas || 0) };
  }
  return out;
}
function ponerProgreso(p) { ls.set('progreso', p || {}); alCambiar(); }

function entrar(r) {
  if (!r.ok) return false;
  if (!ses) ls.set('progresoLibre', ls.get('progreso', {}));   // para devolverlo al cerrar sesión
  ses = { token: r.token, email: r.email, nombre: r.nombre, admin: !!r.admin };
  if (r.nombreRanking) { if (ls.get('nombreRanking')) api('nombreRanking', { token: r.token, nombre: r.nombreRanking, anon: anonId() }); ls.set('nombreRanking', r.nombreRanking); }
  else if (ls.get('nombreRanking')) api('nombreRanking', { token: r.token, nombre: ls.get('nombreRanking'), anon: anonId() });
  ls.set('sesion', ses);
  ponerProgreso(unir(ls.get('progreso', {}), r.progreso));
  pintarChip();
  enviarCola();
  return true;
}
function salir() {
  ses = null; ls.del('sesion');
  ponerProgreso(ls.get('progresoLibre', {})); ls.del('progresoLibre');
  try { google.accounts.id.disableAutoSelect(); } catch (e) {}
  pintarChip();
}

/* ---------- API pública para el juego ---------- */
export function sesion() { return ses; }
export async function iniciar(opc = {}) {
  alCambiar = opc.alCambiar || alCambiar;
  ponerCSS(); ponerHTML(); pintarChip();
  if (ses) {
    const r = await api('estado', { token: ses.token, progreso: ls.get('progreso', {}) });
    if (r.ok) entrar(Object.assign(r, { token: ses.token }));
    else if (r.caducada) { salir(); aviso('Tu sesión ha caducado. Vuelve a entrar para guardar en tu cuenta.'); }
  }
  enviarCola();
}
// se llama al acabar cada partida (el progreso local ya está guardado por el juego)
export function partida(p) {
  const d = { p: Object.assign({ disp: disp() }, p), anon: anonId(), progreso: ls.get('progreso', {}) };
  if (ses) d.token = ses.token;
  api('partida', d).then(r => { if (!r.ok && r.red) { const c = ls.get('cola', []); c.push(d); ls.set('cola', c.slice(-40)); } if (r.caducada) salir(); });
}
async function enviarCola() {
  const c = ls.get('cola', []); if (!c.length || !CFG.API) return;
  ls.set('cola', []);
  for (const d of c) { const r = await api('partida', d); if (!r.ok && r.red) { ls.set('cola', ls.get('cola', []).concat(d)); break; } }
}

/* ---------- interfaz ---------- */
const $ = id => document.getElementById(id);
function aviso(t) { const a = $('aviso'); if (!a) return; a.textContent = t; a.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ver'), 3800); }

function ponerCSS() {
  if ($('cuentaCSS')) return;
  const s = document.createElement('style'); s.id = 'cuentaCSS';
  s.textContent = `
#chipCuenta{position:fixed;top:max(12px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));z-index:25;display:flex;gap:8px;opacity:0;pointer-events:none;transition:opacity .4s}
#chipCuenta.ver{opacity:1;pointer-events:auto}
.chipB{font-family:Orbitron;font-weight:700;letter-spacing:.08em;font-size:13px;color:#cfffe1;background:rgba(4,16,30,.72);border:1px solid rgba(60,240,138,.55);border-radius:999px;padding:9px 16px;cursor:pointer;display:flex;align-items:center;gap:8px;backdrop-filter:blur(6px);box-shadow:0 0 16px rgba(60,240,138,.2);transition:.15s;white-space:nowrap}
.chipB:hover,.chipB.mano-hover{background:rgba(60,240,138,.18);transform:translateY(-2px)}
.chipB.oro{color:#ffe9a8;border-color:rgba(255,216,74,.7);box-shadow:0 0 16px rgba(255,216,74,.25)}
.chipB .av{width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,#3cf08a,#39e6ff);color:#02150a;display:grid;place-items:center;font-size:12px;font-weight:900}
.cvent{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(2,5,14,.82);backdrop-filter:blur(4px);opacity:0;pointer-events:none;transition:opacity .3s;touch-action:pan-y;overflow-y:auto;padding:12px}
.cvent.ver{opacity:1;pointer-events:auto}
.cpanel{position:relative;width:min(440px,94vw);max-height:94vh;overflow-y:auto;background:linear-gradient(180deg,rgba(8,26,44,.97),rgba(4,12,24,.97));border:1px solid rgba(60,240,138,.45);border-radius:22px;padding:22px 22px 18px;box-shadow:0 0 60px rgba(60,240,138,.18),0 0 0 1px rgba(255,255,255,.05) inset;text-align:center;margin:auto}
.cpanel.ancho{width:min(1180px,97vw)}
.cpanel h3{font-family:Orbitron;letter-spacing:.12em;font-size:20px;margin:2px 0 4px;color:#e9fbff}
.cpanel .sub{color:#9fdcea;font-size:15px;margin-bottom:12px}
.ccerrar{position:absolute;top:10px;right:12px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(57,230,255,.4);background:rgba(4,16,30,.7);color:#9ff4ff;font-size:18px;cursor:pointer}
.cin{width:100%;box-sizing:border-box;margin:6px 0;padding:13px 14px;border-radius:12px;border:1px solid rgba(57,230,255,.35);background:rgba(2,10,20,.8);color:#fff;font:600 17px Rajdhani,sans-serif;outline:none;user-select:text;-webkit-user-select:text;touch-action:auto}
.cin:focus{border-color:#3cf08a;box-shadow:0 0 0 3px rgba(60,240,138,.18)}
.cin:-webkit-autofill,.cin:-webkit-autofill:focus{-webkit-box-shadow:0 0 0 60px #020a14 inset;-webkit-text-fill-color:#fff;caret-color:#fff}
.cbtn{width:100%;margin-top:8px;padding:13px;border-radius:12px;border:0;cursor:pointer;font:700 15px Orbitron,sans-serif;letter-spacing:.1em;color:#03240f;background:linear-gradient(180deg,#8dffbf,#3cf08a);box-shadow:0 8px 26px rgba(60,240,138,.35)}
.cbtn.sec{background:rgba(4,16,30,.7);color:#9ff4ff;border:1px solid rgba(57,230,255,.4);box-shadow:none}
.cbtn.peligro{background:rgba(60,4,16,.7);color:#ff9cb0;border:1px solid rgba(255,77,109,.6);box-shadow:none}
.cbtn:disabled{opacity:.5}
.clink{background:none;border:0;color:#9ff4ff;font:600 15px Rajdhani,sans-serif;cursor:pointer;text-decoration:underline;margin:8px 6px 0}
.cmsg{min-height:20px;font-weight:700;margin-top:8px;font-size:15px}.cmsg.err{color:#ff8fa3}.cmsg.ok{color:#8dffbf}
.csep{display:flex;align-items:center;gap:10px;color:#6f9fb0;margin:12px 0 6px;font-size:13px;letter-spacing:.2em}.csep::before,.csep::after{content:'';flex:1;height:1px;background:rgba(57,230,255,.25)}
#gBoton{display:flex;justify-content:center;min-height:44px}
.cstats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.cstats div{background:rgba(2,10,20,.7);border:1px solid rgba(57,230,255,.2);border-radius:12px;padding:10px 4px}
.cstats b{display:block;font-family:Orbitron;font-size:20px;color:#ffd84a}.cstats span{font-size:12px;color:#9fdcea;letter-spacing:.08em}
.ctabla{width:100%;border-collapse:collapse;font-size:14px;text-align:left}
.ctabla th{position:sticky;top:0;background:#071a2e;color:#3cf08a;font-family:Orbitron;font-size:11px;letter-spacing:.08em;padding:8px 6px;cursor:pointer;white-space:nowrap}
.ctabla td{padding:7px 6px;border-top:1px solid rgba(57,230,255,.1);white-space:nowrap}
.ctabla tr:hover td{background:rgba(57,230,255,.06)}
.ctabla .num{text-align:right;font-variant-numeric:tabular-nums}
.cscroll{max-height:56vh;overflow:auto;border:1px solid rgba(57,230,255,.18);border-radius:12px}
.ctabs{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0 12px}
.ctab{font:700 12px Orbitron,sans-serif;letter-spacing:.08em;padding:9px 14px;border-radius:999px;border:1px solid rgba(57,230,255,.35);background:rgba(4,16,30,.6);color:#9ff4ff;cursor:pointer}
.ctab.on{background:linear-gradient(180deg,#8dffbf,#3cf08a);color:#03240f;border-color:transparent}
.kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:14px}
.kpi{background:rgba(2,10,20,.7);border:1px solid rgba(57,230,255,.2);border-radius:14px;padding:12px;text-align:left}
.kpi b{display:block;font-family:Orbitron;font-size:26px;color:#fff}.kpi span{font-size:13px;color:#9fdcea}.kpi i{font-style:normal;color:#3cf08a;font-size:13px;font-weight:700}
.barras{display:flex;align-items:flex-end;gap:6px;height:150px;padding:10px 8px 0;border:1px solid rgba(57,230,255,.18);border-radius:12px;background:rgba(2,10,20,.5)}
.barras .b{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:3px;font-size:11px;color:#9fdcea}
.barras .b .t{width:100%;max-width:34px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#39e6ff,#1a6fa0);position:relative;min-height:2px}
.barras .b .t .g{position:absolute;left:0;right:0;bottom:0;border-radius:inherit;background:linear-gradient(180deg,#8dffbf,#3cf08a)}
.leyenda{font-size:13px;color:#9fdcea;margin:6px 0 14px;text-align:left}.leyenda i{display:inline-block;width:10px;height:10px;border-radius:3px;margin:0 4px 0 10px;vertical-align:-1px}
.exitoBar{display:inline-block;width:70px;height:8px;border-radius:4px;background:rgba(255,77,109,.35);vertical-align:middle;margin-right:6px;overflow:hidden}.exitoBar i{display:block;height:100%;background:#3cf08a}
.ctag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:700}.ctag.si{background:rgba(60,240,138,.18);color:#8dffbf}.ctag.no{background:rgba(255,77,109,.18);color:#ff9cb0}
.cacc{font:700 11px Orbitron,sans-serif;padding:5px 8px;border-radius:8px;border:1px solid rgba(57,230,255,.35);background:rgba(4,16,30,.6);color:#9ff4ff;cursor:pointer;margin-left:4px}
.cacc.rojo{border-color:rgba(255,77,109,.6);color:#ff9cb0}
.cbusca{max-width:320px;margin:0 0 10px}
.atasco{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}.atasco div{padding:10px 14px;border-radius:12px;background:rgba(60,4,16,.5);border:1px solid rgba(255,77,109,.5);text-align:left}.atasco b{font-family:Orbitron;color:#ff9cb0}
.rk{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:12px;background:rgba(2,10,20,.6);margin:6px 0;text-align:left}
.rk .p{font-family:Orbitron;font-weight:900;width:30px;color:#9fdcea}.rkTop .rk:nth-child(1) .p{color:#ffd84a}.rkTop .rk:nth-child(2) .p{color:#dfe7ef}.rkTop .rk:nth-child(3) .p{color:#e6a26a}
.rk .n{flex:1;font-weight:700;font-size:17px}.rk .e{color:#ffd84a;font-weight:700}.rk .s{color:#9fdcea;font-size:13px;min-width:90px;text-align:right}
.rk.yo{border:1px solid rgba(60,240,138,.6)}
.cconf{position:absolute;inset:0;background:rgba(2,6,14,.92);border-radius:22px;display:none;align-items:center;justify-content:center;flex-direction:column;padding:24px;z-index:2}
.cconf.ver{display:flex}
@media (max-height:560px){.cpanel{padding:14px 16px 12px}.cin{padding:9px 12px;margin:4px 0}.cbtn{padding:10px;margin-top:6px}.kpi b{font-size:20px}.barras{height:100px}.chipB{font-size:11px;padding:7px 12px}}
`;
  document.head.appendChild(s);
}

function ponerHTML() {
  if ($('chipCuenta')) return;
  const d = document.createElement('div');
  d.innerHTML = `
<div id="chipCuenta" class="no-mano"></div>
<div id="vCuenta" class="cvent no-mano"><div class="cpanel" id="pCuenta"></div></div>
<div id="vAdmin" class="cvent no-mano"><div class="cpanel ancho" id="pAdmin"></div></div>
<div id="vRanking" class="cvent no-mano"><div class="cpanel" id="pRanking"></div></div>`;
  while (d.firstChild) document.body.appendChild(d.firstChild);
  for (const v of ['vCuenta', 'vAdmin', 'vRanking']) $(v).addEventListener('click', e => { if (e.target.id === v) cerrar(v); });
}
function abrir(v) { $(v).classList.add('ver'); }
function cerrar(v) { $(v).classList.remove('ver'); }
export function mostrarChip(si) { const c = $('chipCuenta'); if (c) c.classList.toggle('ver', !!si); if (!si) ['vCuenta', 'vAdmin', 'vRanking'].forEach(cerrar); }

function pintarChip() {
  const c = $('chipCuenta'); if (!c) return;
  const ini = ses ? (ses.nombre || ses.email || '?').trim()[0].toUpperCase() : '';
  c.innerHTML = `<button class="chipB" id="bRanking">🏆 RANKING</button>` +
    (ses && ses.admin ? `<button class="chipB oro" id="bAdmin">🛠 ADMIN</button>` : '') +
    (ses ? `<button class="chipB" id="bPerfil"><span class="av">${esc(ini)}</span>${esc((ses.nombre || '').slice(0, 14))}</button>`
         : `<button class="chipB" id="bEntrar">👤 ENTRAR / REGISTRO</button>`);
  $('bRanking').onclick = verRanking;
  if ($('bAdmin')) $('bAdmin').onclick = verAdmin;
  if ($('bPerfil')) $('bPerfil').onclick = verPerfil;
  if ($('bEntrar')) $('bEntrar').onclick = () => verLogin('entrar');
}

/* ---------- login / registro / recuperar ---------- */
function verLogin(modo) {
  const p = $('pCuenta');
  const titulos = { entrar: ['ENTRAR', 'Guarda tu progreso y recupéralo en cualquier dispositivo'], registro: ['CREAR CUENTA', 'Es gratis. Tu progreso de este dispositivo se guarda en la cuenta.'], recuperar: ['RECUPERAR', 'Te mandamos un código a tu correo'] };
  const [t, s] = titulos[modo];
  p.innerHTML = `<button class="ccerrar" data-c>✕</button><h3>${t}</h3><div class="sub">${s}</div>` +
    (modo !== 'recuperar' ? `<div id="gBoton"></div><div class="csep">O CON TU CORREO</div>` : '') +
    (modo === 'registro' ? `<input class="cin" id="cNombre" placeholder="Tu nombre de jugador" maxlength="24" autocomplete="nickname">` : '') +
    `<input class="cin" id="cEmail" type="email" placeholder="Correo electrónico" autocomplete="email" value="${esc(ls.get('ultEmail', ''))}">` +
    (modo !== 'recuperar' ? `<input class="cin" id="cPass" type="password" placeholder="Contraseña${modo === 'registro' ? ' (mínimo 6)' : ''}" autocomplete="${modo === 'registro' ? 'new-password' : 'current-password'}">` : '') +
    (modo === 'recuperar' ? `<div id="cPaso2" style="display:none"><input class="cin" id="cCodigo" inputmode="numeric" placeholder="Código de 6 cifras" maxlength="6"><input class="cin" id="cPass" type="password" placeholder="Contraseña nueva (mínimo 6)" autocomplete="new-password"></div>` : '') +
    `<button class="cbtn" id="cOk">${modo === 'entrar' ? 'ENTRAR' : modo === 'registro' ? 'CREAR CUENTA' : 'ENVIAR CÓDIGO'}</button>
    <div class="cmsg" id="cMsg"></div>
    <div>${modo !== 'entrar' ? `<button class="clink" data-m="entrar">Ya tengo cuenta</button>` : `<button class="clink" data-m="registro">Crear cuenta nueva</button><button class="clink" data-m="recuperar">¿Olvidaste la contraseña?</button>`}</div>`;
  p.querySelector('[data-c]').onclick = () => cerrar('vCuenta');
  p.querySelectorAll('[data-m]').forEach(b => b.onclick = () => verLogin(b.dataset.m));
  const msg = (t, k = 'err') => { const m = $('cMsg'); m.textContent = t; m.className = 'cmsg ' + k; };
  let paso2 = false;
  const enviar = async () => {
    const email = $('cEmail').value.trim().toLowerCase(), pass = $('cPass') ? $('cPass').value : '';
    if (!email) return msg('Escribe tu correo');
    ls.set('ultEmail', email);
    const b = $('cOk'); b.disabled = true; msg('Un momento…', 'ok');
    let r;
    const prog = ls.get('progreso', {});
    if (modo === 'entrar') r = await api('login', { email, pass, progreso: prog });
    else if (modo === 'registro') r = await api('registro', { email, pass, nombre: $('cNombre').value, progreso: prog, disp: disp() });
    else if (!paso2) {
      r = await api('recuperar', { email });
      b.disabled = false;
      if (!r.ok) return msg(r.error);
      paso2 = true; $('cPaso2').style.display = 'block'; b.textContent = 'GUARDAR CONTRASEÑA'; return msg('Código enviado. Mira tu correo (y la carpeta de spam).', 'ok');
    } else r = await api('nuevaClave', { email, codigo: $('cCodigo').value, pass, progreso: prog });
    b.disabled = false;
    if (!r.ok) return msg(r.error);
    entrar(r); cerrar('vCuenta');
    aviso(modo === 'registro' ? `¡Bienvenido, ${r.nombre}! Tu progreso ya se guarda en tu cuenta` : `¡Hola, ${r.nombre}! Progreso sincronizado`);
  };
  $('cOk').onclick = enviar;
  p.querySelectorAll('.cin').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') enviar(); }));
  if (modo !== 'recuperar') botonGoogle(msg);
  abrir('vCuenta');
  setTimeout(() => { const f = $('cNombre') || ($('cEmail').value ? $('cPass') : $('cEmail')); if (f && !matchMedia('(pointer:coarse)').matches) f.focus(); }, 80);
}

function cargarGIS() {
  return new Promise(res => {
    if (window.google && google.accounts && google.accounts.id) return res(true);
    if (!document.querySelector('script[src*="accounts.google.com/gsi"]')) {
      const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; document.head.appendChild(s);
    }
    let n = 0; const t = setInterval(() => { if (window.google && google.accounts && google.accounts.id) { clearInterval(t); res(true); } else if (++n > 60) { clearInterval(t); res(false); } }, 150);
  });
}
async function botonGoogle(msg) {
  const ok = await cargarGIS(); const cont = $('gBoton');
  if (!cont) return;
  if (!ok) { cont.innerHTML = '<span style="color:#9fdcea">No se pudo cargar el botón de Google</span>'; return; }
  if (!gIni) {
    gIni = true;
    google.accounts.id.initialize({ client_id: CFG.GOOGLE, ux_mode: 'popup', callback: async res => {
      const m = $('cMsg') ? msg : () => {};
      m('Entrando con Google…', 'ok');
      const r = await api('google', { credential: res.credential, progreso: ls.get('progreso', {}), disp: disp() });
      if (!r.ok) return m(r.error);
      entrar(r); cerrar('vCuenta'); aviso(`¡Hola, ${r.nombre}! Progreso sincronizado`);
    } });
  }
  cont.innerHTML = '';
  google.accounts.id.renderButton(cont, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es', width: Math.min(360, cont.clientWidth || 320) });
}

/* ---------- perfil ---------- */
function resumen(p) {
  let niveles = 0, est = 0, pts = 0;
  for (const k in p) { if (k === 'aleatorio') continue; niveles++; est += p[k].estrellas || 0; pts += p[k].record || 0; }
  return { niveles, est, pts };
}
function verPerfil() {
  const r = resumen(ls.get('progreso', {})), p = $('pCuenta');
  p.innerHTML = `<button class="ccerrar" data-c>✕</button><h3>MI CUENTA</h3><div class="sub">${esc(ses.email)}</div>
    <div class="cstats"><div><b>${r.niveles}</b><span>NIVELES</span></div><div><b>★ ${r.est}</b><span>ESTRELLAS</span></div><div><b>${fmt(r.pts)}</b><span>PUNTOS</span></div></div>
    <input class="cin" id="cNombre" maxlength="24" value="${esc(ses.nombre)}" placeholder="Nombre de jugador">
    <button class="cbtn sec" id="cGuardarNombre">CAMBIAR NOMBRE</button>
    <div class="sub" style="margin-top:12px">✅ Tu progreso se guarda solo en tu cuenta. Entra con este correo en otro móvil u ordenador y seguirás donde lo dejaste.</div>
    <button class="cbtn peligro" id="cSalir">CERRAR SESIÓN</button><div class="cmsg" id="cMsg"></div>`;
  p.querySelector('[data-c]').onclick = () => cerrar('vCuenta');
  $('cGuardarNombre').onclick = async () => {
    const r = await api('nombre', { token: ses.token, nombre: $('cNombre').value });
    const m = $('cMsg'); m.className = 'cmsg ' + (r.ok ? 'ok' : 'err'); m.textContent = r.ok ? 'Nombre guardado' : r.error;
    if (r.ok) { ses.nombre = r.nombre; ls.set('sesion', ses); pintarChip(); }
  };
  $('cSalir').onclick = () => { salir(); cerrar('vCuenta'); aviso('Sesión cerrada. Ahora juegas sin cuenta en este dispositivo.'); };
  abrir('vCuenta');
}

/* ---------- ranking (top 10) ---------- */
export async function verRanking() {
  const p = $('pRanking');
  p.innerHTML = `<button class="ccerrar" data-c>✕</button><h3>🏆 RANKING</h3><div class="sub">Top 10 de DERRIBOT · por estrellas y puntos</div><div id="rkCuerpo"></div>`;
  p.querySelector('[data-c]').onclick = () => cerrar('vRanking');
  abrir('vRanking');
  if (!ls.get('nombreRanking')) pedirNombreRanking(); else listaRanking();
}
function pedirNombreRanking(cambiar) {
  const c = $('rkCuerpo'); if (!c) return;
  const sug = ls.get('nombreRanking') || (ses && ses.nombre) || '';
  c.innerHTML = `<div style="font-size:19px;font-weight:700;margin:6px 0 4px">${cambiar ? 'Cambia tu nombre del ranking' : '¿Con qué nombre quieres salir en el ranking?'}</div>
    <input class="cin" id="rkNombre" maxlength="16" placeholder="Tu nombre de jugador" value="${esc(sug)}">
    <button class="cbtn" id="rkOk">GUARDAR Y VER RANKING</button>
    ${cambiar ? '<button class="cbtn sec" id="rkNo">CANCELAR</button>' : ''}<div class="cmsg" id="rkMsg"></div>`;
  const ok = async () => {
    const n = $('rkNombre').value.trim(); const m = $('rkMsg');
    if (n.length < 2) { m.className = 'cmsg err'; m.textContent = 'Escribe al menos 2 letras'; return; }
    $('rkOk').disabled = true; m.className = 'cmsg ok'; m.textContent = 'Guardando…';
    const r = await api('nombreRanking', ses ? { token: ses.token, nombre: n, anon: anonId() } : { anon: anonId(), nombre: n, progreso: ls.get('progreso', {}) });
    if (!r.ok) { $('rkOk').disabled = false; m.className = 'cmsg err'; m.textContent = r.error; return; }
    ls.set('nombreRanking', r.nombre); listaRanking();
  };
  $('rkOk').onclick = ok;
  $('rkNombre').addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
  if ($('rkNo')) $('rkNo').onclick = listaRanking;
  if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => $('rkNombre') && $('rkNombre').focus(), 80);
}
async function listaRanking() {
  const c = $('rkCuerpo'); if (!c) return;
  c.innerHTML = `<div class="sub">Cargando…</div>`;
  const r = await api('ranking', ses ? { token: ses.token } : { anon: anonId() });
  if (!$('rkCuerpo')) return;
  if (!r.ok) { c.innerHTML = `<div class="cmsg err">${esc(r.error)}</div>`; return; }
  const fila = x => `<div class="rk${x.yo ? ' yo' : ''}"><span class="p">${x.puesto}</span><span class="n">${esc(x.n)}${x.yo ? ' <small style="color:#8dffbf">(tú)</small>' : ''}</span><span class="e">★ ${x.est}</span><span class="s">Nivel ${x.nivel} · ${fmt(x.pts)}</span></div>`;
  const algunoYo = r.lista.some(x => x.yo) || r.mio;
  c.innerHTML = (r.lista.length ? `<div class="rkTop">${r.lista.map(fila).join('')}</div>` : `<div class="sub">Todavía no hay nadie. ¡Gana un nivel y sé el primero!</div>`) +
    (r.mio ? `<div style="color:#6f9fb0;margin:2px 0">· · ·</div>${fila(r.mio)}` : '') +
    (!algunoYo ? `<div class="sub" style="margin-top:8px">Gana algún nivel para aparecer en el ranking.</div>` : '') +
    `<div class="sub" style="margin-top:10px">Sales como <b style="color:#ffd84a">${esc(ls.get('nombreRanking'))}</b> <button class="clink" id="rkCambiar">cambiar nombre</button></div>` +
    (!ses ? `<div class="sub" style="font-size:13px">Sin cuenta, tu puesto va ligado a este dispositivo. <button class="clink" id="rkEntrar">Crea una cuenta</button> para no perderlo.</div>` : '');
  $('rkCambiar').onclick = () => pedirNombreRanking(true);
  if ($('rkEntrar')) $('rkEntrar').onclick = () => { cerrar('vRanking'); verLogin('registro'); };
}

/* ---------- admin ---------- */
let A = null, tabA = 'resumen', ordenA = { k: 'ultimoT', d: -1 }, buscaA = '';
async function verAdmin() {
  const p = $('pAdmin');
  p.innerHTML = `<button class="ccerrar" data-c>✕</button><h3>🛠 PANEL DE ADMIN</h3><div class="sub" id="aSub">Cargando datos…</div><div id="aCuerpo"></div><div class="cconf" id="aConf"></div>`;
  p.querySelector('[data-c]').onclick = () => cerrar('vAdmin');
  abrir('vAdmin');
  const r = await api('admin', { token: ses.token, op: 'todo' });
  if (!r.ok) { $('aSub').innerHTML = `<span class="cmsg err">${esc(r.error)}</span>`; return; }
  A = r; pintarAdmin();
}
function pintarAdmin() {
  const tabs = [['resumen', '📊 RESUMEN'], ['jugadores', `👥 JUGADORES (${A.jugadores.length})`], ['niveles', '🎯 NIVELES'], ['partidas', '🕹 ÚLTIMAS PARTIDAS'], ['anonimos', `👻 SIN CUENTA (${A.resumen.anonimos})`]];
  $('aSub').innerHTML = `<div class="ctabs">${tabs.map(([k, t]) => `<button class="ctab${tabA === k ? ' on' : ''}" data-t="${k}">${t}</button>`).join('')}<button class="ctab" data-r>⟳ ACTUALIZAR</button><a class="ctab" href="${esc(A.hoja)}" target="_blank" rel="noopener" style="text-decoration:none">📄 HOJA</a></div>`;
  $('aSub').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tabA = b.dataset.t; pintarAdmin(); });
  $('aSub').querySelector('[data-r]').onclick = verAdmin;
  const c = $('aCuerpo'), R = A.resumen;
  if (tabA === 'resumen') {
    const max = Math.max(1, ...A.porDia.map(x => x.p));
    c.innerHTML = `<div class="kpis">
      <div class="kpi"><b>${R.registrados}</b><span>Jugadores registrados</span><br><i>+${R.nuevosHoy} hoy · +${R.nuevos7} esta semana</i></div>
      <div class="kpi"><b>${R.anonimos}</b><span>Juegan sin cuenta</span></div>
      <div class="kpi"><b>${fmt(R.partidas)}</b><span>Partidas en total</span><br><i>${R.partidasHoy} hoy · ${R.partidas7} en 7 días</i></div>
      <div class="kpi"><b>${R.activosHoy}</b><span>Activos hoy</span><br><i>${R.activos7} en 7 días · ${R.activos30} registrados en 30</i></div>
      <div class="kpi"><b>${R.exito}%</b><span>Partidas ganadas</span></div>
      <div class="kpi"><b>${R.horas} h</b><span>Tiempo jugado</span></div>
      <div class="kpi"><b>${R.movil} / ${R.pc}</b><span>Partidas móvil / PC</span></div>
      <div class="kpi"><b>${R.partidas ? Math.round(R.camara / R.partidas * 100) : 0}%</b><span>Con las manos (cámara)</span></div>
    </div>
    <div style="text-align:left;font-family:Orbitron;font-size:13px;letter-spacing:.1em;color:#3cf08a;margin-bottom:6px">PARTIDAS DE LOS ÚLTIMOS 14 DÍAS</div>
    <div class="barras">${A.porDia.map(x => `<div class="b" title="${x.p} partidas · ${x.g} ganadas"><span>${x.p || ''}</span><div class="t" style="height:${x.p / max * 100}%"><div class="g" style="height:${x.p ? x.g / x.p * 100 : 0}%"></div></div><span>${x.d}</span></div>`).join('')}</div>
    <div class="leyenda"><i style="background:#39e6ff"></i>perdidas <i style="background:#3cf08a"></i>ganadas</div>
    ${A.atascos.length ? `<div style="text-align:left;font-family:Orbitron;font-size:13px;letter-spacing:.1em;color:#ff9cb0;margin-bottom:6px">DONDE MÁS SE ATASCAN</div><div class="atasco">${A.atascos.map(n => `<div><b>Nivel ${n.nivel}</b><br>${n.exito}% de éxito · ${n.intentos} intentos</div>`).join('')}</div>` : ''}`;
  } else if (tabA === 'jugadores') {
    const cols = [['nombre', 'NOMBRE'], ['email', 'CORREO'], ['via', 'ACCESO'], ['altaT', 'ALTA'], ['ultimoT', 'ÚLTIMA VEZ'], ['partidas', 'PARTIDAS'], ['ganadas', 'GANADAS'], ['nivel', 'NIVEL'], ['est', '★'], ['pts', 'PUNTOS'], ['min', 'MIN'], ['disp', 'DISP.']];
    const q = buscaA.toLowerCase();
    const filas = A.jugadores.filter(j => !q || (j.email + ' ' + j.nombre).toLowerCase().includes(q))
      .sort((a, b) => { const x = a[ordenA.k], y = b[ordenA.k]; return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * ordenA.d; });
    c.innerHTML = `<input class="cin cbusca" id="aBusca" placeholder="🔍 Buscar por nombre o correo" value="${esc(buscaA)}">
      <div class="cscroll"><table class="ctabla"><tr>${cols.map(([k, t]) => `<th data-o="${k}">${t}${ordenA.k === k ? (ordenA.d > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}<th></th></tr>
      ${filas.map(j => `<tr><td><b>${esc(j.nombre)}</b></td><td>${esc(j.email)}</td><td>${esc(j.via)}</td><td>${esc(j.alta)}</td><td>${esc(j.ultimo)}</td>
        <td class="num">${j.partidas}</td><td class="num">${j.ganadas}</td><td class="num">${j.nivel}</td><td class="num">${j.est}</td><td class="num">${fmt(j.pts)}</td><td class="num">${j.min}</td><td>${esc(j.disp)}</td>
        <td><button class="cacc" data-a="reset" data-e="${esc(j.email)}">RESETEAR</button><button class="cacc" data-a="cerrarSesiones" data-e="${esc(j.email)}">CERRAR SESIÓN</button><button class="cacc rojo" data-a="borrar" data-e="${esc(j.email)}">BORRAR</button></td></tr>`).join('') || '<tr><td colspan="13">Nadie todavía</td></tr>'}
      </table></div>`;
    const bi = $('aBusca'); bi.oninput = () => { buscaA = bi.value; pintarAdmin(); const n = $('aBusca'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
    c.querySelectorAll('[data-o]').forEach(th => th.onclick = () => { ordenA = { k: th.dataset.o, d: ordenA.k === th.dataset.o ? -ordenA.d : -1 }; pintarAdmin(); });
    c.querySelectorAll('[data-a]').forEach(b => b.onclick = () => accionAdmin(b.dataset.a, b.dataset.e));
  } else if (tabA === 'niveles') {
    c.innerHTML = `<div class="cscroll"><table class="ctabla"><tr><th>NIVEL</th><th>INTENTOS</th><th>VICTORIAS</th><th>ÉXITO</th><th>JUGADORES</th><th>★ MEDIA AL GANAR</th></tr>
      ${A.niveles.map(n => `<tr><td><b>${n.nivel === 'aleatorio' ? '🎲 Aleatorio' : 'Nivel ' + n.nivel}</b></td><td class="num">${n.intentos}</td><td class="num">${n.victorias}</td>
        <td><span class="exitoBar"><i style="width:${n.exito}%"></i></span>${n.exito}%</td><td class="num">${n.jugadores}</td><td class="num">${n.estMedia}</td></tr>`).join('') || '<tr><td colspan="6">Sin partidas todavía</td></tr>'}</table></div>`;
  } else if (tabA === 'partidas') {
    c.innerHTML = `<div class="cscroll"><table class="ctabla"><tr><th>FECHA</th><th>JUGADOR</th><th>NIVEL</th><th>RESULTADO</th><th>★</th><th>PUNTOS</th><th>TIROS</th><th>SEG.</th><th>DISP.</th><th>MANOS</th></tr>
      ${A.ultimas.map(p => `<tr><td>${esc(p.f)}</td><td>${p.reg ? '' : '👻 '}${esc(p.j)}</td><td>${esc(p.nivel)}</td><td><span class="ctag ${p.gana ? 'si' : 'no'}">${p.gana ? 'GANA' : 'PIERDE'}</span></td>
        <td class="num">${p.est}</td><td class="num">${fmt(p.pts)}</td><td class="num">${p.tiros}</td><td class="num">${p.seg}</td><td>${esc(p.disp)}</td><td>${p.cam ? '✋' : '🖱'}</td></tr>`).join('') || '<tr><td colspan="10">Sin partidas todavía</td></tr>'}</table></div>`;
  } else if (tabA === 'anonimos') {
    c.innerHTML = `<div class="sub">Dispositivos que juegan sin cuenta (cada uno tiene un código propio)</div><div class="cscroll"><table class="ctabla"><tr><th>DISPOSITIVO</th><th>PARTIDAS</th><th>GANADAS</th><th>NIVEL MÁS ALTO</th><th>ÚLTIMA VEZ</th></tr>
      ${A.anonimos.map(a => `<tr><td>${esc(a.id)}</td><td class="num">${a.partidas}</td><td class="num">${a.ganadas}</td><td class="num">${a.nivel}</td><td>${esc(a.ultimo)}</td></tr>`).join('') || '<tr><td colspan="5">Nadie todavía</td></tr>'}</table></div>`;
  }
}
function accionAdmin(op, email) {
  const txt = { reset: `¿Resetear el progreso de <b>${esc(email)}</b>? Volverá al nivel 1.`, borrar: `¿Borrar la cuenta de <b>${esc(email)}</b>? No se puede deshacer.`, cerrarSesiones: `¿Cerrar la sesión de <b>${esc(email)}</b> en todos sus dispositivos?` }[op];
  const cf = $('aConf');
  cf.innerHTML = `<div style="font-size:18px;max-width:420px">${txt}</div><div style="display:flex;gap:10px;margin-top:16px;width:min(360px,80vw)"><button class="cbtn sec" id="cfNo">CANCELAR</button><button class="cbtn ${op === 'borrar' ? 'peligro' : ''}" id="cfSi">SÍ</button></div><div class="cmsg" id="cfMsg"></div>`;
  cf.classList.add('ver');
  $('cfNo').onclick = () => cf.classList.remove('ver');
  $('cfSi').onclick = async () => {
    $('cfSi').disabled = true;
    const r = await api('admin', { token: ses.token, op, email });
    if (!r.ok) { $('cfSi').disabled = false; $('cfMsg').className = 'cmsg err'; $('cfMsg').textContent = r.error; return; }
    cf.classList.remove('ver'); verAdmin();
  };
}
