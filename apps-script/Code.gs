/* =====================================================================
   DERRIBOT · Backend (Apps Script + Google Sheet "derribot")
   Frontend: https://puntofibra.github.io/derribot/
   1) Ejecuta preparar() una vez (crea la hoja y pide permisos)
   2) Implementar → Aplicación web → Ejecutar como: yo · Acceso: cualquier usuario
   ===================================================================== */
const GOOGLE_CLIENT_ID = '454055120059-nuhaop4r62urc3u036cc3grpqo71ulg7.apps.googleusercontent.com';
const NOMBRE_HOJA = 'derribot';
const CARPETA = 'aplicaciones';
const ADMIN = 'futurmovil.com@gmail.com';
const ZONA = 'Europe/Madrid';

function doGet(e) {
  return responder_({ ok: true, app: 'DERRIBOT', hora: new Date() }, e && e.parameter && e.parameter.callback);
}
function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData.contents || '{}'); } catch (err) { return responder_({ ok: false, error: 'Petición no válida' }); }
  // las salas del modo 2 jugadores y el ranking solo usan la caché: no hace falta esperar turno
  if (['salaCrear', 'salaVer', 'salaUnir', 'ranking'].indexOf(d.accion) >= 0) {
    try { return responder_(accion_(d)); } catch (err) { return responder_({ ok: false, error: String(err && err.message || err) }); }
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    return responder_(accion_(d));
  } catch (err) {
    return responder_({ ok: false, error: String(err && err.message || err) });
  } finally { try { lock.releaseLock(); } catch (e2) {} }
}
function accion_(d) {
  switch (d.accion) {
    case 'registro': return registro_(d);
    case 'login': return login_(d);
    case 'google': return google_(d);
    case 'estado': return estado_(d);
    case 'recuperar': return recuperar_(d);
    case 'nuevaClave': return nuevaClave_(d);
    case 'nombre': return cambiarNombre_(d);
    case 'guardar': return guardar_(d);
    case 'partida': return partida_(d);
    case 'ranking': return ranking_(d);
    case 'nombreRanking': return nombreRanking_(d);
    case 'admin': return admin_(d);
    case 'salaCrear': return salaCrear_(d);
    case 'salaVer': return salaVer_(d);
    case 'salaUnir': return salaUnir_(d);
    default: return { ok: false, error: 'Acción desconocida' };
  }
}
function responder_(out, cb) {
  const json = JSON.stringify(out);
  if (cb && /^[\w$.]+$/.test(cb)) return ContentService.createTextOutput(cb + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- preparar ---------------- */
function preparar() {
  ss_(); hUsuarios_(); hPartidas_(); hRankLibre_();
  MailApp.getRemainingDailyQuota();
  UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=x', { muteHttpExceptions: true });
  return 'Listo: ' + ss_().getUrl();
}

/* ---------------- hojas ---------------- */
function ss_() {
  const P = PropertiesService.getScriptProperties();
  const id = P.getProperty('SHEET_ID');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  const files = DriveApp.getFilesByName(NOMBRE_HOJA);
  while (files.hasNext()) { const f = files.next(); if (f.getMimeType() === MimeType.GOOGLE_SHEETS) { P.setProperty('SHEET_ID', f.getId()); return SpreadsheetApp.openById(f.getId()); } }
  const s = SpreadsheetApp.create(NOMBRE_HOJA);
  P.setProperty('SHEET_ID', s.getId());
  try { // la guarda en la carpeta "aplicaciones" si existe
    const carpetas = DriveApp.getFoldersByName(CARPETA);
    if (carpetas.hasNext()) DriveApp.getFileById(s.getId()).moveTo(carpetas.next());
  } catch (e) {}
  return s;
}
function hoja_(nombre, cab) {
  const s = ss_(); let h = s.getSheetByName(nombre);
  if (!h) {
    h = s.insertSheet(nombre); h.appendRow(cab); h.setFrozenRows(1);
    h.getRange(1, 1, 1, cab.length).setFontWeight('bold').setBackground('#04101e').setFontColor('#3cf08a');
    const def = s.getSheetByName('Hoja 1') || s.getSheetByName('Sheet1');
    if (def && s.getSheets().length > 1 && def.getLastRow() === 0) s.deleteSheet(def);
  }
  return h;
}
const CAB_USU = ['email', 'nombre', 'hash', 'sal', 'google', 'alta', 'ultimo', 'tokens', 'codigo', 'codigoCad', 'progreso', 'partidas', 'ganadas', 'nivelMax', 'estrellas', 'puntos', 'dispositivo', 'segundos', 'nombreRanking'];
const U = {}; CAB_USU.forEach((k, i) => U[k] = i);
function hUsuarios_() {
  const h = hoja_('Usuarios', CAB_USU);
  if (h.getLastColumn() < CAB_USU.length) h.getRange(1, 1, 1, CAB_USU.length).setValues([CAB_USU]).setFontWeight('bold').setBackground('#04101e').setFontColor('#3cf08a');
  return h;
}
// jugadores SIN cuenta que han elegido un nombre para salir en el ranking
const CAB_RL = ['id', 'nombre', 'nivelMax', 'estrellas', 'puntos', 'actualizado'];
const hRankLibre_ = () => hoja_('RankingLibre', CAB_RL);
function buscaLibre_(id) {
  const h = hRankLibre_(), v = h.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) return { fila: i + 1, v: v[i], h };
  return null;
}
const CAB_PAR = ['fecha', 'jugador', 'registrado', 'nivel', 'gana', 'estrellas', 'puntos', 'tirosUsados', 'segundos', 'dispositivo', 'camara'];
const hPartidas_ = () => hoja_('Partidas', CAB_PAR);

function buscaUsuario_(email) {
  const h = hUsuarios_(), v = h.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]).toLowerCase() === email) return { fila: i + 1, v: v[i], h };
  return null;
}
function porToken_(token) {
  if (!token) return null;
  const C = CacheService.getScriptCache(), c = C.get('t_' + token);
  if (c) { const u = buscaUsuario_(c); if (u && String(u.v[U.tokens]).split(',').indexOf(token) >= 0) return u; }
  const h = hUsuarios_(), v = h.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][U.tokens]).split(',').indexOf(token) >= 0) { C.put('t_' + token, String(v[i][0]).toLowerCase(), 21600); return { fila: i + 1, v: v[i], h }; }
  }
  return null;
}
function hash_(pass, sal) {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + '|' + pass, Utilities.Charset.UTF_8);
  return b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('');
}
function nuevoToken_(u) {
  const t = Utilities.getUuid();
  const lista = String(u.v[U.tokens] || '').split(',').filter(String);
  lista.push(t);
  u.h.getRange(u.fila, U.tokens + 1).setValue(lista.slice(-8).join(','));
  u.h.getRange(u.fila, U.ultimo + 1).setValue(new Date());
  return t;
}
const emailOk_ = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');
function leerProg_(u) { try { return JSON.parse(u.v[U.progreso] || '{}') || {}; } catch (e) { return {}; } }

/* une dos progresos quedándose con lo mejor de cada nivel */
function unir_(a, b) {
  const out = {};
  [a || {}, b || {}].forEach(p => Object.keys(p).forEach(k => {
    const x = p[k]; if (!x || typeof x !== 'object') return;
    const y = out[k] || { record: 0, estrellas: 0 };
    out[k] = { record: Math.max(y.record, Number(x.record) || 0), estrellas: Math.min(3, Math.max(y.estrellas, Number(x.estrellas) || 0)) };
  }));
  return out;
}
function resumenProg_(p) {
  let nivelMax = 0, estrellas = 0, puntos = 0;
  Object.keys(p).forEach(k => {
    if (k === 'aleatorio') return;
    const n = Number(k); if (isNaN(n)) return;
    nivelMax = Math.max(nivelMax, n + 1); estrellas += p[k].estrellas || 0; puntos += p[k].record || 0;
  });
  return { nivelMax, estrellas, puntos };
}
function escribirProg_(u, p) {
  const r = resumenProg_(p);
  u.h.getRange(u.fila, U.progreso + 1).setValue(JSON.stringify(p));
  u.h.getRange(u.fila, U.nivelMax + 1, 1, 3).setValues([[r.nivelMax, r.estrellas, r.puntos]]);
}
function sesion_(u, token, progLocal) {
  const email = String(u.v[0]).toLowerCase();
  let prog = leerProg_(u);
  if (progLocal) { prog = unir_(prog, progLocal); escribirProg_(u, prog); }
  return { ok: true, token, email, nombre: u.v[U.nombre] || email.split('@')[0], nombreRanking: u.v[U.nombreRanking] || '', admin: email === ADMIN, progreso: prog };
}

/* ---------------- cuentas ---------------- */
function registro_(d) {
  const email = String(d.email || '').trim().toLowerCase();
  if (!emailOk_(email)) return { ok: false, error: 'El correo no es válido' };
  if (!d.pass || String(d.pass).length < 6) return { ok: false, error: 'La contraseña necesita al menos 6 caracteres' };
  if (buscaUsuario_(email)) return { ok: false, error: 'Ese correo ya tiene cuenta. Pulsa «Entrar».' };
  const sal = Utilities.getUuid();
  const fila = new Array(CAB_USU.length).fill('');
  fila[U.email] = email; fila[U.nombre] = String(d.nombre || '').trim().slice(0, 24); fila[U.hash] = hash_(d.pass, sal); fila[U.sal] = sal;
  fila[U.alta] = new Date(); fila[U.ultimo] = new Date(); fila[U.progreso] = '{}'; fila[U.partidas] = 0; fila[U.ganadas] = 0; fila[U.dispositivo] = d.disp || '';
  hUsuarios_().appendRow(fila);
  const u = buscaUsuario_(email);
  return sesion_(u, nuevoToken_(u), d.progreso);
}
function login_(d) {
  const email = String(d.email || '').trim().toLowerCase();
  const C = CacheService.getScriptCache(), fk = 'f_' + email, fallos = Number(C.get(fk) || 0);
  if (fallos >= 6) return { ok: false, error: 'Demasiados intentos. Espera 10 minutos o recupera la contraseña.' };
  const u = buscaUsuario_(email);
  if (!u) return { ok: false, error: 'No hay ninguna cuenta con ese correo' };
  if (!u.v[U.hash]) return { ok: false, error: 'Esta cuenta se creó con Google. Pulsa «Continuar con Google» o recupera la contraseña.' };
  if (hash_(d.pass, u.v[U.sal]) !== u.v[U.hash]) { C.put(fk, String(fallos + 1), 600); return { ok: false, error: 'Contraseña incorrecta' }; }
  C.remove(fk);
  return sesion_(u, nuevoToken_(u), d.progreso);
}
function google_(d) {
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(d.credential || ''), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return { ok: false, error: 'No se pudo verificar la cuenta de Google' };
  const info = JSON.parse(r.getContentText());
  if (info.aud !== GOOGLE_CLIENT_ID) return { ok: false, error: 'Cliente de Google no válido' };
  if (String(info.email_verified) !== 'true') return { ok: false, error: 'Correo de Google sin verificar' };
  const email = String(info.email).toLowerCase();
  let u = buscaUsuario_(email);
  if (!u) {
    const fila = new Array(CAB_USU.length).fill('');
    fila[U.email] = email; fila[U.nombre] = String(info.given_name || info.name || '').slice(0, 24); fila[U.google] = info.sub;
    fila[U.alta] = new Date(); fila[U.ultimo] = new Date(); fila[U.progreso] = '{}'; fila[U.partidas] = 0; fila[U.ganadas] = 0; fila[U.dispositivo] = d.disp || '';
    hUsuarios_().appendRow(fila);
    u = buscaUsuario_(email);
  } else if (!u.v[U.google]) u.h.getRange(u.fila, U.google + 1).setValue(info.sub);
  return sesion_(u, nuevoToken_(u), d.progreso);
}
function estado_(d) {
  const u = porToken_(d.token);
  if (!u) return { ok: false, error: 'Sesión caducada. Vuelve a entrar.', caducada: true };
  u.h.getRange(u.fila, U.ultimo + 1).setValue(new Date());
  return sesion_(u, d.token, d.progreso);
}
function recuperar_(d) {
  const email = String(d.email || '').trim().toLowerCase();
  const u = buscaUsuario_(email);
  if (!u) return { ok: false, error: 'No hay ninguna cuenta con ese correo' };
  const codigo = String(Math.floor(100000 + Math.random() * 900000));
  u.h.getRange(u.fila, U.codigo + 1, 1, 2).setValues([[codigo, new Date(Date.now() + 30 * 60000)]]);
  MailApp.sendEmail({
    to: email, name: 'DERRIBOT', subject: 'Tu código para DERRIBOT: ' + codigo,
    htmlBody: '<div style="font-family:Arial;background:#04101e;color:#fff;padding:24px;border-radius:16px">' +
      '<h2 style="color:#3cf08a">🤖 DERRIBOT</h2><p>Tu código para crear una contraseña nueva es:</p>' +
      '<p style="font-size:34px;font-weight:bold;letter-spacing:6px;color:#3cf08a">' + codigo + '</p>' +
      '<p>Caduca en 30 minutos. Si no lo has pedido tú, ignora este correo.</p><p style="color:#9ab">FuturMovil</p></div>'
  });
  return { ok: true };
}
function nuevaClave_(d) {
  const email = String(d.email || '').trim().toLowerCase();
  const u = buscaUsuario_(email);
  if (!u) return { ok: false, error: 'No hay ninguna cuenta con ese correo' };
  if (!u.v[U.codigo] || String(u.v[U.codigo]) !== String(d.codigo).trim()) return { ok: false, error: 'El código no es correcto' };
  if (new Date(u.v[U.codigoCad]) < new Date()) return { ok: false, error: 'El código ha caducado. Pide otro.' };
  if (!d.pass || String(d.pass).length < 6) return { ok: false, error: 'La contraseña necesita al menos 6 caracteres' };
  const sal = Utilities.getUuid();
  u.h.getRange(u.fila, U.hash + 1, 1, 2).setValues([[hash_(d.pass, sal), sal]]);
  u.h.getRange(u.fila, U.codigo + 1, 1, 2).setValues([['', '']]);
  const u2 = buscaUsuario_(email);
  return sesion_(u2, nuevoToken_(u2), d.progreso);
}
function cambiarNombre_(d) {
  const u = porToken_(d.token); if (!u) return { ok: false, error: 'Sesión caducada', caducada: true };
  const n = String(d.nombre || '').trim().slice(0, 24); if (!n) return { ok: false, error: 'Escribe un nombre' };
  u.h.getRange(u.fila, U.nombre + 1).setValue(n);
  return { ok: true, nombre: n };
}

/* ---------------- progreso y partidas ---------------- */
function guardar_(d) {
  const u = porToken_(d.token); if (!u) return { ok: false, error: 'Sesión caducada', caducada: true };
  const prog = unir_(leerProg_(u), d.progreso);
  escribirProg_(u, prog);
  return { ok: true, progreso: prog };
}
function partida_(d) {
  const p = d.p || {};
  let jugador = String(d.anon || '').slice(0, 40) || 'anónimo', reg = 'no', u = null;
  if (d.token) { u = porToken_(d.token); if (u) { jugador = String(u.v[0]).toLowerCase(); reg = 'sí'; } }
  hPartidas_().appendRow([new Date(), jugador, reg, p.nivel === -1 ? 'aleatorio' : (Number(p.nivel) + 1), p.gana ? 'sí' : 'no', Number(p.estrellas) || 0,
    Number(p.puntos) || 0, Number(p.tiros) || 0, Math.round(Number(p.segundos) || 0), String(p.disp || '').slice(0, 10), p.camara ? 'sí' : 'no']);
  if (u) {
    const n = (Number(u.v[U.partidas]) || 0) + 1, g = (Number(u.v[U.ganadas]) || 0) + (p.gana ? 1 : 0), s = (Number(u.v[U.segundos]) || 0) + Math.round(Number(p.segundos) || 0);
    u.h.getRange(u.fila, U.partidas + 1, 1, 2).setValues([[n, g]]);
    u.h.getRange(u.fila, U.segundos + 1).setValue(s);
    u.h.getRange(u.fila, U.ultimo + 1).setValue(new Date());
    if (p.disp) u.h.getRange(u.fila, U.dispositivo + 1).setValue(p.disp);
    if (d.progreso) escribirProg_(u, unir_(leerProg_(u), d.progreso));
  } else if (d.anon && d.progreso) {
    const l = buscaLibre_(String(d.anon));
    if (l) { const r = resumenProg_(unir_({}, d.progreso)); l.h.getRange(l.fila, 3, 1, 4).setValues([[r.nivelMax, r.estrellas, r.puntos, new Date()]]); }
  }
  return { ok: true };
}
const limpiaNombre_ = n => String(n || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
function nombreRanking_(d) {
  const n = limpiaNombre_(d.nombre);
  if (n.length < 2) return { ok: false, error: 'Escribe un nombre de al menos 2 letras' };
  if (d.token) {
    const u = porToken_(d.token); if (!u) return { ok: false, error: 'Sesión caducada', caducada: true };
    u.h.getRange(u.fila, U.nombreRanking + 1).setValue(n);
    if (d.anon) { const l = buscaLibre_(String(d.anon)); if (l) l.h.deleteRow(l.fila); }   // ya tiene cuenta: fuera la entrada sin cuenta
  } else {
    const id = String(d.anon || '').slice(0, 40); if (!id) return { ok: false, error: 'Falta el dispositivo' };
    const r = resumenProg_(unir_({}, d.progreso)), l = buscaLibre_(id);
    if (l) l.h.getRange(l.fila, 2, 1, 5).setValues([[n, r.nivelMax, r.estrellas, r.puntos, new Date()]]);
    else hRankLibre_().appendRow([id, n, r.nivelMax, r.estrellas, r.puntos, new Date()]);
  }
  return { ok: true, nombre: n };
}
function ranking_(d) {
  d = d || {};
  let yo = null;
  if (d.token) { const u = porToken_(d.token); if (u) yo = 'u:' + String(u.v[0]).toLowerCase(); }
  if (!yo && d.anon) yo = 'a:' + String(d.anon);
  const lista = [];
  hUsuarios_().getDataRange().getValues().slice(1).forEach(u => {
    if (!(Number(u[U.estrellas]) > 0)) return;
    lista.push({ id: 'u:' + String(u[0]).toLowerCase(), n: String(u[U.nombreRanking] || u[U.nombre] || String(u[0]).split('@')[0]).slice(0, 16), nivel: Number(u[U.nivelMax]) || 0, est: Number(u[U.estrellas]) || 0, pts: Number(u[U.puntos]) || 0 });
  });
  hRankLibre_().getDataRange().getValues().slice(1).forEach(r => {
    if (!(Number(r[3]) > 0)) return;
    lista.push({ id: 'a:' + r[0], n: String(r[1]).slice(0, 16), nivel: Number(r[2]) || 0, est: Number(r[3]) || 0, pts: Number(r[4]) || 0 });
  });
  lista.sort((a, b) => b.est - a.est || b.pts - a.pts || b.nivel - a.nivel);
  const pos = lista.findIndex(x => x.id === yo);
  const limpia = (x, i) => ({ puesto: i + 1, n: x.n, nivel: x.nivel, est: x.est, pts: x.pts, yo: x.id === yo });
  return { ok: true, lista: lista.slice(0, 10).map(limpia), mio: pos >= 10 ? limpia(lista[pos], pos) : null, total: lista.length };
}

/* ---------------- admin ---------------- */
const fecha_ = (x, f) => x ? Utilities.formatDate(new Date(x), ZONA, f || 'dd/MM/yy HH:mm') : '';
const dia_ = x => Utilities.formatDate(new Date(x), ZONA, 'yyyy-MM-dd');
function admin_(d) {
  const u = porToken_(d.token);
  if (!u || String(u.v[0]).toLowerCase() !== ADMIN) return { ok: false, error: 'Solo para el administrador' };
  const op = d.op;
  if (op === 'todo') return adminTodo_();
  if (op === 'reset' || op === 'borrar') {
    const x = buscaUsuario_(String(d.email || '').trim().toLowerCase()); if (!x) return { ok: false, error: 'No existe esa cuenta' };
    if (String(x.v[0]).toLowerCase() === ADMIN && op === 'borrar') return { ok: false, error: 'No puedes borrar la cuenta de administrador' };
    if (op === 'borrar') x.h.deleteRow(x.fila);
    else { escribirProg_(x, {}); x.h.getRange(x.fila, U.partidas + 1, 1, 2).setValues([[0, 0]]); }
    CacheService.getScriptCache().remove('ranking');
    return { ok: true };
  }
  if (op === 'cerrarSesiones') {
    const x = buscaUsuario_(String(d.email || '').trim().toLowerCase()); if (!x) return { ok: false, error: 'No existe esa cuenta' };
    x.h.getRange(x.fila, U.tokens + 1).setValue(''); return { ok: true };
  }
  return { ok: false, error: 'Operación desconocida' };
}
function adminTodo_() {
  const ahora = Date.now(), hoy = dia_(ahora), hace7 = ahora - 7 * 864e5, hace30 = ahora - 30 * 864e5;
  const us = hUsuarios_().getDataRange().getValues().slice(1);
  const ps = hPartidas_().getDataRange().getValues().slice(1);

  // jugadores registrados
  const jugadores = us.map(u => ({
    email: u[0], nombre: u[U.nombre], alta: fecha_(u[U.alta], 'dd/MM/yy'), altaT: new Date(u[U.alta]).getTime() || 0,
    ultimo: fecha_(u[U.ultimo]), ultimoT: new Date(u[U.ultimo]).getTime() || 0,
    partidas: Number(u[U.partidas]) || 0, ganadas: Number(u[U.ganadas]) || 0, nivel: Number(u[U.nivelMax]) || 0,
    est: Number(u[U.estrellas]) || 0, pts: Number(u[U.puntos]) || 0, min: Math.round((Number(u[U.segundos]) || 0) / 60),
    via: u[U.google] && u[U.hash] ? 'Google + correo' : u[U.google] ? 'Google' : 'Correo', disp: u[U.dispositivo] || ''
  })).sort((a, b) => b.ultimoT - a.ultimoT);

  // partidas
  const porDia = {}, niveles = {}, anon = {}, activos = {}, activos7 = {};
  let hoyN = 0, sem = 0, gan = 0, movil = 0, pc = 0, cam = 0, segTot = 0;
  for (let i = 0; i < 14; i++) porDia[dia_(ahora - i * 864e5)] = { p: 0, g: 0 };
  ps.forEach(p => {
    const t = new Date(p[0]).getTime(), d = dia_(t), g = p[4] === 'sí';
    if (porDia[d]) { porDia[d].p++; if (g) porDia[d].g++; }
    if (d === hoy) { hoyN++; activos[p[1]] = 1; }
    if (t > hace7) { sem++; activos7[p[1]] = 1; }
    if (g) gan++;
    if (p[9] === 'movil') movil++; else if (p[9]) pc++;
    if (p[10] === 'sí') cam++;
    segTot += Number(p[8]) || 0;
    if (p[2] !== 'sí') { const a = anon[p[1]] = anon[p[1]] || { id: p[1], partidas: 0, ganadas: 0, nivel: 0, ultimoT: 0 }; a.partidas++; if (g) a.ganadas++; if (typeof p[3] === 'number') a.nivel = Math.max(a.nivel, p[3]); a.ultimoT = Math.max(a.ultimoT, t); }
    const k = String(p[3]); const n = niveles[k] = niveles[k] || { nivel: p[3], intentos: 0, victorias: 0, est: 0, jug: {} };
    n.intentos++; if (g) { n.victorias++; n.est += Number(p[5]) || 0; } n.jug[p[1]] = 1;
  });
  const listaNiv = Object.values(niveles).map(n => ({ nivel: n.nivel, intentos: n.intentos, victorias: n.victorias, jugadores: Object.keys(n.jug).length,
    exito: n.intentos ? Math.round(n.victorias / n.intentos * 100) : 0, estMedia: n.victorias ? +(n.est / n.victorias).toFixed(1) : 0 }))
    .sort((a, b) => (a.nivel === 'aleatorio') - (b.nivel === 'aleatorio') || Number(a.nivel) - Number(b.nivel));
  const atascos = listaNiv.filter(n => n.nivel !== 'aleatorio' && n.intentos >= 5).sort((a, b) => a.exito - b.exito).slice(0, 5);

  const ultimas = ps.slice(-60).reverse().map(p => ({ f: fecha_(p[0]), j: p[1], reg: p[2] === 'sí', nivel: p[3], gana: p[4] === 'sí', est: p[5], pts: p[6], tiros: p[7], seg: p[8], disp: p[9], cam: p[10] === 'sí' }));
  const anonLista = Object.values(anon).sort((a, b) => b.ultimoT - a.ultimoT).slice(0, 60).map(a => Object.assign(a, { ultimo: fecha_(a.ultimoT) }));

  return {
    ok: true,
    resumen: {
      registrados: us.length, nuevosHoy: jugadores.filter(j => j.altaT && dia_(j.altaT) === hoy).length, nuevos7: jugadores.filter(j => j.altaT > hace7).length,
      anonimos: Object.keys(anon).length, partidas: ps.length, partidasHoy: hoyN, partidas7: sem,
      exito: ps.length ? Math.round(gan / ps.length * 100) : 0, activosHoy: Object.keys(activos).length, activos7: Object.keys(activos7).length,
      activos30: jugadores.filter(j => j.ultimoT > hace30).length, movil, pc, camara: cam, horas: +(segTot / 3600).toFixed(1)
    },
    porDia: Object.keys(porDia).sort().map(k => ({ d: k.slice(8) + '/' + k.slice(5, 7), p: porDia[k].p, g: porDia[k].g })),
    jugadores, anonimos: anonLista, niveles: listaNiv, atascos, ultimas,
    hoja: ss_().getUrl()
  };
}

/* ---------------- salas del modo 2 jugadores (tele + móviles) ----------------
   Solo guardan la "invitación" del QR (datos de conexión WebRTC) durante 15 minutos;
   la partida va directa entre la tele y cada móvil. */
function salaCrear_(d) {
  const sdp = String(d.sdp || ''); if (sdp.length < 50 || sdp.length > 60000) return { ok: false, error: 'Datos de conexión no válidos' };
  const C = CacheService.getScriptCache(), abc = 'ABDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let t = 0; t < 20; t++) { code = ''; for (let i = 0; i < 4; i++) code += abc[Math.floor(Math.random() * abc.length)]; if (!C.get('sala_' + code)) break; }
  C.put('sala_' + code, JSON.stringify({ o: sdp, j: Number(d.j) || 0, a: '', n: '' }), 900);
  return { ok: true, code };
}
function leerSala_(code) {
  const raw = CacheService.getScriptCache().get('sala_' + String(code || '').toUpperCase().replace(/[^A-Z]/g, ''));
  return raw ? JSON.parse(raw) : null;
}
function salaVer_(d) {
  const s = leerSala_(d.code); if (!s) return { ok: false, error: 'Esa sala no existe o ha caducado' };
  if (d.rol === 'host') return { ok: true, a: s.a, n: s.n };
  if (s.a) return { ok: false, error: 'Ese mando ya está conectado' };
  return { ok: true, o: s.o, j: s.j };
}
function salaUnir_(d) {
  const code = String(d.code || '').toUpperCase().replace(/[^A-Z]/g, ''), sdp = String(d.sdp || '');
  if (sdp.length < 50 || sdp.length > 60000) return { ok: false, error: 'Datos de conexión no válidos' };
  const s = leerSala_(code); if (!s) return { ok: false, error: 'Esa sala no existe o ha caducado' };
  if (s.a) return { ok: false, error: 'Ese mando ya está conectado' };
  s.a = sdp; s.n = String(d.nombre || '').replace(/[<>"]/g, '').slice(0, 14);
  CacheService.getScriptCache().put('sala_' + code, JSON.stringify(s), 900);
  return { ok: true };
}
