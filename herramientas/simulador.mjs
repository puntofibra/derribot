import * as pl from 'planck';
import { Fisica } from '../fisica.js';
import { NIVELES, generarNivel } from '../niveles.js';
import fs from 'fs';
const HONDA = { x: 6.4, y: 4.0 }, VMAX = 19, MAXT = 3;
const ANG = [5, 15, 25, 35, 45, 55, 65], LS = [0.55, 0.7, 0.85, 1.0];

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
// voraz: en cada tiro, el disparo que deja menos virus
function resolver(nivel, maxTiros) {
  const disp = [];
  const tiros = nivel.tiros;
  for (let i = 0; i < Math.min(maxTiros, tiros.length); i++) {
    let mejor = null, mejorM = 1e9;
    for (const ang of ANG) for (const L of LS) {
      const d = { tipo: tiros[i], ang, L };
      const m = jugar(nivel, [...disp, d]);
      if (m < mejorM) { mejorM = m; mejor = d; if (m === 0) break; }
    }
    disp.push(mejor);
    if (mejorM === 0) return { ok: true, n: i + 1, disp };
  }
  return { ok: false, n: disp.length };
}

const modo = process.argv[2];
const out = process.argv[3];
const res = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {};
if (modo === 'mano') {
  for (let i = 0; i < 30; i++) {
    if (res[i]) continue;
    const N = NIVELES[i], est = estable(N); const r = est ? resolver(N, N.tiros.length) : { ok: false };
    res[i] = { nombre: N.nombre, estable: est, ok: r.ok, n: r.n, tiros: N.tiros.length };
    fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(i + 1, JSON.stringify(res[i]));
  }
} else {
  const [desde, hasta] = modo.split('-').map(Number);
  for (let num = desde; num <= hasta; num++) {
    if (res[num]) continue;
    const tema = Math.floor((num - 31) / 10), dif = Math.min(1, 0.3 + (num - 31) / 70 * 0.7);
    const minN = num >= 70 ? 3 : num >= 40 ? 2 : 1;
    for (let k = 0; k < 40; k++) {
      const semilla = num * 1000 + k;
      const N = generarNivel(semilla, tema, dif, 6);
      if (!estable(N)) continue;
      const r = resolver(N, 5);
      if (!r.ok || r.n < minN) continue;
      const holgura = num < 50 ? 2 : 1;
      res[num] = [semilla, Math.min(6, r.n + holgura), N.nombre, r.n];
      break;
    }
    fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(num, JSON.stringify(res[num]));
  }
}
