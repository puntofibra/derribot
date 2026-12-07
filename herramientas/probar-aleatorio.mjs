// Comprueba qué parte de las pantallas aleatorias se pueden pasar en cada dificultad
import * as pl from 'planck';
import { generarAleatorio } from '../niveles.js';
const src = (await import('fs')).readFileSync(new URL('./simulador.mjs', import.meta.url), 'utf8');
const cuerpo = src.slice(src.indexOf('function estable'), src.indexOf('// holgura'));
const { Fisica } = await import('../fisica.js');
const f = new Function('pl', 'Fisica', cuerpo.replace('const HONDA', '') + '; return { estable, resolver };');
const HONDA = { x: 6.4, y: 4.0 }, VMAX = 19, MAXT = 3, ANG = [8, 16, 24, 32, 40, 48, 58], LS = [0.6, 0.8, 1.0];
globalThis.HONDA = HONDA; globalThis.VMAX = VMAX; globalThis.MAXT = MAXT; globalThis.ANG = ANG; globalThis.LS = LS;
const { estable, resolver } = f(pl, Fisica);
const clave = process.argv[2], n = +process.argv[3] || 6;
let ok = 0, est = 0;
for (let i = 0; i < n; i++) {
  const N = generarAleatorio(7777 + i * 131, clave);
  if (!estable(N)) { console.log(clave, i, 'inestable'); continue; }
  est++; const r = resolver(N, N.tiros.length);
  if (r.ok) ok++;
  console.log(clave, i, N.tiros, r.ok ? 'OK en ' + r.n : 'NO');
}
console.log(clave, 'estables', est, 'superables', ok, 'de', n);
