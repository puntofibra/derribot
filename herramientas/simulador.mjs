import * as pl from 'planck';
import { Fisica } from '../fisica.js';
import { NIVELES, generarNivel } from '../niveles.js';
import fs from 'fs';
const HONDA = { x: 6.4, y: 4.0 }, VMAX = 19, MAXT = 3;
const ANG = [8, 16, 24, 32, 40, 48, 58], LS = [0.6, 0.8, 1.0];

function estable(nivel) {
  let malo = false; const f = new Fisica(pl, nivel, e => { if (e.tipo === 'rompe' || e.tipo === 'malo') malo = true; });
  const m0 = f.malosVivos();
  for (let i = 0; i < 360; i++) f.paso(1 / 60);
  return !malo && f.malosVivos() === m0 && m0 > 0 && f.quieto(0.3);
}
function jugar(nivel, disparos) {
  const f = new Fisica(pl, nivel, () => {});
  let minX = 99; f.cuerpos((b, u) => { if (u?.k === 'malo') minX = Math.min(minX, b.getPosition().x); });
  for (const d of disparos) {
    const a = d.ang * Math.PI / 180, L = d.L * MAXT;
    const tx = -Math.cos(a) * L, ty = -Math.sin(a) * L;
    const b = f.lanzar(d.tipo, HONDA.x + tx, HONDA.y + ty, -tx * VMAX / MAXT, -ty * VMAX / MAXT);
    let usado = d.tipo === 'n', tq = 0;
    for (let i = 0; i < 540; i++) {
      f.paso(1 / 60);
      if (!usado && !b.__muerto) {
        const p = b.getPosition(), u = b.getUserData();
        if ((d.tipo === 'b' && u.chocado) || (d.tipo === 't' && p.x > minX - 7) || (d.tipo === 'v' && p.x > 11)) { f.poder(b); usado = true; }
      }
      const hechos = f.tiros.filter(t => !t.__muerto).every(t => { const u = t.getUserData(), v = t.getLinearVelocity(); return (u.chocado && f.t - u.tChoque > 1) || Math.hypot(v.x, v.y) < 0.6; });
      if (hechos && f.quieto(0.35)) tq++; else tq = 0;
      if (tq > 36 && i > 48) break;
      if (f.malosVivos() === 0) { for (let k = 0; k < 90; k++) f.paso(1 / 60); break; }
    }
    for (const t of f.tiros) if (!t.__muerto) f.borrar.add(t);
    f.paso(1 / 60);
    if (f.malosVivos() === 0) break;
  }
  return f.malosVivos();
}
// voraz "humano": cada tiro debe funcionar aunque falles ±3° o un poco de fuerza
function resolver(nivel, maxTiros) {
  const disp = [], tiros = nivel.tiros;
  for (let i = 0; i < Math.min(maxTiros, tiros.length); i++) {
    const cands = [];
    for (const ang of ANG) for (const L of LS) { const d = { tipo: tiros[i], ang, L }; cands.push({ d, m: jugar(nivel, [...disp, d]) }); }
    cands.sort((a, b) => a.m - b.m);
    let mejor = null, mejorS = 1e9;
    for (const c of cands.slice(0, 3)) {
      const vars = [[3, 0], [-3, 0], [0, 0.07], [0, -0.07]];
      let suma = c.m;
      for (const [da, dl] of vars) suma += jugar(nivel, [...disp, { tipo: c.d.tipo, ang: c.d.ang + da, L: Math.min(1, c.d.L + dl) }]);
      const sc = suma / 5;
      if (sc < mejorS) { mejorS = sc; mejor = c; }
    }
    disp.push(mejor.d);
    if (mejor.m === 0 && mejorS < 0.6) return { ok: true, n: i + 1, disp };
  }
  const fin = jugar(nivel, disp);
  return { ok: fin === 0, n: disp.length, disp };
}

// holgura de tiros sobre los que necesita el simulador (juega como una persona buena, con ±3° de error)
const holgura = num => num <= 3 ? 2 : 1;
const modo = process.argv[2], out = process.argv[3];
const res = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {};
const guarda = () => fs.writeFileSync(out, JSON.stringify(res, null, 1));
if (modo.startsWith('mano')) {
  const [d, h] = modo.slice(4).split('-').map(Number);
  for (let i = d; i <= h; i++) {
    if (res[i]) continue;
    const N = NIVELES[i], est = estable(N), orig = N.tiros, sec = (orig + orig + orig).slice(0, 7);
    N.tiros = sec; const r = est ? resolver(N, 7) : { ok: false }; N.tiros = orig;
    const num = i + 1, n = r.ok ? r.n : 7;
    res[i] = { num, nombre: N.nombre, estable: est, ok: r.ok, n, tiros: sec.slice(0, Math.max(2, Math.min(7, n + holgura(num)))), antes: orig };
    guarda(); console.log(num, JSON.stringify(res[i]));
  }
} else if (modo.startsWith('gen')) {
  const [desde, hasta] = modo.slice(3).split('-').map(Number);
  for (let num = desde; num <= hasta; num++) {
    if (res[num]) continue;
    const tema = Math.floor((num - 31) / 10), dif = Math.min(1, 0.3 + (num - 31) / 70 * 0.7);
    const minN = num >= 80 ? 4 : num >= 45 ? 3 : 2;
    for (let k = 0; k < 60; k++) {
      const semilla = num * 1000 + k;
      const N = generarNivel(semilla, tema, dif, 7, num % 10 === 0);
      if (!estable(N)) continue;
      const r = resolver(N, 6);
      if (!r.ok || r.n < minN) continue;
      res[num] = [semilla, Math.min(6, r.n + holgura(num)), N.nombre, r.n];
      break;
    }
    guarda(); console.log(num, JSON.stringify(res[num]));
  }
}
