/* DERRIBOT · niveles
 * Unidades en metros. Suelo en y = 0. Se ve de x = 1 a x = 38. El tirachinas está en x = 6.
 * Cada nivel: nombre, tiros (letras de TIROS) y montar(b) que coloca las piezas.
 * Todos los niveles se comprueban con un simulador (estables y superables con sus tiros).
 */

export const MAT = {
  cr: { nombre: 'cristal', dens: 0.7, fric: 0.5, vida: 3.8,  color: '#5af0ff', pts: 300 },
  en: { nombre: 'energía', dens: 1.1, fric: 0.7, vida: 9,  color: '#ffb347', pts: 500 },
  me: { nombre: 'metal',   dens: 2.6, fric: 0.8, vida: 19, color: '#b9a8ff', pts: 800 },
};

export const TIROS = {
  n: { nombre: 'LUCAS',  color: '#3cf08a', radio: 0.45, dens: 3,   poder: 'Golpe fuerte' },
  t: { nombre: 'TRIPLE', color: '#ffe04a', radio: 0.38, dens: 3,   poder: 'Se divide en 3' },
  b: { nombre: 'BOMBA',  color: '#ff4d6d', radio: 0.5,  dens: 3.5, poder: 'Explota' },
  v: { nombre: 'TURBO',  color: '#a4ff3d', radio: 0.4,  dens: 3.4, poder: 'Acelerón' },
};

export const SECTORES = [
  { nombre: 'SECTOR 1 · CRISTAL', color: '#5af0ff', desde: 0 },
  { nombre: 'SECTOR 2 · ENERGÍA', color: '#ffb347', desde: 10 },
  { nombre: 'SECTOR 3 · METAL', color: '#b9a8ff', desde: 20 },
];

export const NIVELES = [
  /* ===================== SECTOR 1 · CRISTAL ===================== */
  { nombre: 'Despegue', tiros: 'nnnn', montar(b) {
    const y = b.marco(27, 0, 2.6, 2.4, 'cr'); b.malo(27, 0); b.malo(27, y);
  } },
  { nombre: 'Dos torres', tiros: 'nvnn', montar(b) {
    for (const x of [24, 31]) { const y = b.marco(x, 0, 2.6, 2.6, 'cr'); b.malo(x, 0); b.malo(x, y); }
  } },
  { nombre: 'Rascacielos', tiros: 'tvn', montar(b) {
    const y = b.torre(29, 0, 3, 3, 2.2, 'cr'); b.malo(29, y);
  } },
  { nombre: 'Primer contacto', tiros: 'vbt', montar(b) {
    let y = b.marco(24, 0, 2.6, 2.4, 'cr'); b.malo(24, 0); b.malo(24, y);
    y = b.marco(29.5, 0, 3.4, 2.6, 'en'); b.malo(29.5, 0);
    b.nucleo(28.7, y); b.nucleo(30.3, y);
    y = b.marco(29.5, y + 0.8, 3.4, 2.2, 'cr'); b.malo(29.5, y);
    y = b.marco(35, 0, 3.4, 3, 'me'); b.jefe(35, 0);
    b.caja(34.4, y, 1, 'cr'); b.caja(35.6, y, 1, 'cr');
  } },
  { nombre: 'Pirámide', tiros: 'tt', montar(b) {
    b.piramide(29, 0, 3, 2.8, 2.2, 'cr', true);
  } },
  { nombre: 'Lluvia de cristal', tiros: 'tntt', montar(b) {
    for (const x of [22.5, 25.5, 28.5, 31.5, 34.5]) b.caja(x, 0, 1, 'cr');
    for (const x of [24, 27, 30, 33]) b.tabla(x, 1, 3, 'cr');
    for (const x of [24, 30]) { const y = b.marco(x, 1.4, 2.6, 2, 'cr'); b.malo(x, 1.4); b.malo(x, y); }
    b.malo(27, 1.4); b.malo(33, 1.4);
  } },
  { nombre: 'El puente', tiros: 'ntn', montar(b) {
    b.base(23, 0, 2, 3.4); b.base(33, 0, 2, 3.4);
    b.tabla(28, 3.4, 11.4, 'cr');
    b.malo(26, 3.8); b.malo(30, 3.8);
    b.marco(28, 0, 2.4, 2, 'cr'); b.malo(28, 0);
    b.nucleo(25.4, 0); b.nucleo(30.6, 0);   // núcleos bajo el puente: si explotan, tiran a los de arriba
  } },
  { nombre: 'Núcleos', tiros: 'nbnn', montar(b) {
    for (const x of [24, 33]) { const y = b.marco(x, 0, 2.6, 2.6, 'cr'); b.malo(x, 0); b.malo(x, y); }
    b.nucleo(27.5, 0); b.nucleo(28.5, 0); b.nucleo(29.5, 0); b.nucleo(28, 0.8); b.nucleo(29, 0.8);
  } },
  { nombre: 'Gemelas', tiros: 'vvv', montar(b) {
    for (const x of [25, 32]) {
      let y = b.torre(x, 0, 2, 2.6, 2, 'en'); y = b.torre(x, y, 2, 2.6, 1.8, 'cr'); b.malo(x, y);
    }
  } },
  { nombre: 'El Rey Virus', tiros: 'nbtvnn', montar(b) {
    let y = b.torre(23, 0, 2, 2.4, 2, 'cr'); b.malo(23, y);
    y = b.torre(36, 0, 2, 2.4, 2, 'cr'); b.malo(36, y);
    y = b.marco(29.5, 0, 3.8, 3, 'me'); b.jefe(29.5, 0);
    y = b.marco(29.5, y, 3.8, 2, 'cr'); b.malo(29.5, y);
    b.nucleo(28.6, 3.4); b.nucleo(30.4, 3.4);
  } },

  /* ===================== SECTOR 2 · ENERGÍA ===================== */
  { nombre: 'Corriente', tiros: 'nnn', montar(b) {
    const y = b.torre(28, 0, 2, 3.2, 2.4, 'en'); b.malo(28, y); b.caja(26, 0, 1, 'cr'); b.caja(30, 0, 1, 'cr');
  } },
  { nombre: 'Escalera', tiros: 'ttn', montar(b) {
    const esc = [[21, 1], [25.5, 2.5], [30, 4], [34.5, 5.5]];
    for (const [x, h] of esc) { b.base(x, 0, 3, h); const y = b.marco(x, h, 2.2, 1.8, 'cr'); b.malo(x, h); }
  } },
  { nombre: 'Fortaleza', tiros: 'nbt', montar(b) {
    let y = b.marco(25.5, 0, 3, 3, 'en'); b.malo(25.5, 0);
    y = b.marco(31.5, 0, 3, 3, 'en'); b.malo(31.5, 0);
    b.tabla(28.5, y, 9.4, 'en');
    y = b.marco(28.5, y + 0.4, 3, 2, 'cr'); b.malo(28.5, y);
    b.malo(28.5, 0);
  } },
  { nombre: 'Ruedas locas', tiros: 'nbtn', montar(b) {
    for (const x of [24.5, 28, 31.5]) { const y = b.marco(x, 0, 2.4, 2, 'cr'); b.malo(x, 0); }
    b.base(35.5, 0, 0.8, 4.5); b.base(35.5, 4.5, 3.2, 0.5); b.rueda(34.85, 5, 0.6, 'me'); b.rueda(36.15, 5, 0.6, 'me'); b.malo(35.5, 6.2);
  } },
  { nombre: 'Doble núcleo', tiros: 'nbv', montar(b) {
    let y = b.torre(26, 0, 2, 2.6, 2.2, 'en'); b.malo(26, y);
    b.nucleo(29.5, 0); b.nucleo(29.5, 0.8);
    y = b.torre(33, 0, 3, 2.6, 2, 'cr'); b.malo(33, y);
  } },
  { nombre: 'Isla flotante', tiros: 'ttv', montar(b) {
    b.base(30, 0, 1, 6); b.base(30, 6, 7, 0.6);
    let y = b.marco(28, 6.6, 2.4, 2, 'en'); b.malo(28, 6.6);
    y = b.marco(32, 6.6, 2.4, 2, 'en'); b.malo(32, 6.6);
    b.tabla(30, y, 6.6, 'cr'); b.malo(30, y + 0.4);
  } },
  { nombre: 'Muralla', tiros: 'vbtv', montar(b) {
    b.muro(22, 0, 3.5, 'en'); b.muro(22.9, 0, 3.5, 'en');
    let y = b.torre(28, 0, 2, 2.6, 2.2, 'cr'); b.malo(28, y);
    y = b.torre(33, 0, 3, 2.6, 2, 'cr'); b.malo(33, y);
  } },
  { nombre: 'Torre del vigía', tiros: 'nvn', montar(b) {
    let y = b.torre(31, 0, 2, 3, 2.2, 'en'); y = b.torre(31, y, 2, 2.6, 2, 'cr'); y = b.marco(31, y, 2, 1.6, 'cr'); b.malo(31, y);
    b.nucleo(25, 0); b.malo(26.2, 0);
    b.marco(36.4, 0, 2.2, 2, 'en'); b.malo(36.4, 0);   // puesto de guardia al fondo
  } },
  { nombre: 'El castillo', tiros: 'tbvtb', montar(b) {
    let y = b.torre(24, 0, 3, 2.2, 2, 'en'); b.malo(24, y);
    y = b.torre(35, 0, 3, 2.2, 2, 'en'); b.malo(35, y);
    y = b.marco(29.5, 0, 4.4, 3, 'en'); b.malo(28.5, 0); b.malo(30.5, 0);
    y = b.marco(29.5, y, 3, 2.2, 'cr'); b.malo(29.5, y - 2.6);
  } },
  { nombre: 'Rey Virus II', tiros: 'bvt', montar(b) {
    let y = b.torre(30, 0, 2, 4, 2.6, 'en');
    b.jefe(30, y);
    b.nucleo(25.5, 0); b.nucleo(25.5, 0.8); b.nucleo(34.5, 0); b.nucleo(34.5, 0.8);
    y = b.marco(22.5, 0, 2.2, 2, 'cr'); b.malo(22.5, 0);
    y = b.marco(37, 0, 2, 2, 'cr'); b.malo(37, 0);
  } },

  /* ===================== SECTOR 3 · METAL ===================== */
  { nombre: 'Acero', tiros: 'bbb', montar(b) {
    let y = b.marco(29, 0, 3, 2.6, 'me'); b.malo(29, 0); y = b.marco(29, y, 3, 2.2, 'me'); b.malo(29, y - 2.6);
    b.malo(29, y);
    b.marco(36.4, 0, 2.2, 2.2, 'me'); b.malo(36.4, 0);
  } },
  { nombre: 'Búnker', tiros: 'bbb', montar(b) {
    b.muro(26, 0, 3, 'me'); b.muro(34, 0, 3, 'me');
    b.tabla(30, 3, 9, 'me');
    b.malo(28, 0); b.nucleo(30, 0); b.malo(32, 0);
    b.caja(29, 3.4, 1, 'cr'); b.caja(31, 3.4, 1, 'cr'); b.caja(30, 4.4, 1, 'cr'); b.malo(30, 5.4);
    b.marco(37, 0, 2, 2.2, 'en'); b.malo(37, 0);
  } },
  { nombre: 'Engranajes', tiros: 'nbtvnn', montar(b) {
    b.base(24, 0, 0.8, 4.5); b.base(24, 4.5, 3.2, 0.5); b.rueda(23.3, 5, 0.65, 'me'); b.rueda(24.75, 5, 0.6, 'me');
    let y = b.torre(30, 0, 2, 2.6, 2.2, 'me'); b.malo(30, y);
    y = b.marco(35, 0, 2.4, 2.2, 'en'); b.malo(35, 0); b.malo(35, y);
  } },
  { nombre: 'Laberinto', tiros: 'vbb', montar(b) {
    let y = b.marco(30, 0, 7, 4.4, 'me');
    b.marco(30, 0, 3.4, 2.2, 'cr'); b.malo(30, 0); b.malo(27.6, 0); b.malo(32.4, 0);
    y = b.marco(30, y, 3, 2, 'en'); b.malo(30, y - 2.4);
  } },
  { nombre: 'Plataformas', tiros: 'tvbt', montar(b) {
    b.base(25, 0, 0.8, 3); b.base(25, 3, 4, 0.5);
    b.base(33, 0, 0.8, 5.5); b.base(33, 5.5, 4, 0.5);
    let y = b.marco(25, 3.5, 2.6, 2, 'me'); b.malo(25, 3.5);
    y = b.marco(33, 6, 2.6, 2, 'en'); b.malo(33, 6); b.malo(33, y);
    b.malo(29, 0); b.nucleo(30, 0);
  } },
  { nombre: 'Ciudadela', tiros: 'bvt', montar(b) {
    let y = b.torre(23.5, 0, 2, 2.4, 2.2, 'me'); b.malo(23.5, y);
    y = b.torre(29.5, 0, 3, 3, 2, 'en'); b.malo(29.5, y);
    y = b.torre(35.5, 0, 2, 2.4, 2.2, 'me'); b.malo(35.5, y);
  } },
  { nombre: 'Cámara acorazada', tiros: 'bbb', montar(b) {
    b.muro(25, 0, 4, 'me'); b.muro(33, 0, 4, 'me');
    b.tabla(29, 4, 9, 'me'); b.tabla(29, 4.4, 9, 'me');
    b.jefe(29, 0); b.nucleo(27, 0); b.nucleo(31, 0);
    b.malo(29, 4.8);
    b.marco(36.6, 0, 2, 2.2, 'me'); b.malo(36.6, 0);
  } },
  { nombre: 'Torres gemelas', tiros: 'vbv', montar(b) {
    let y = 0;
    for (const x of [26, 33]) { y = b.torre(x, 0, 2, 2.8, 2.2, 'me'); y = b.torre(x, y, 2, 2.6, 2, 'en'); }
    b.tabla(29.5, y, 8.8, 'cr'); b.malo(29.5, y + 0.4); b.malo(27, y + 0.4); b.malo(32, y + 0.4);
  } },
  { nombre: 'Gran muralla', tiros: 'bvbb', montar(b) {
    b.muro(21.5, 0, 4, 'me'); b.muro(22.4, 0, 4, 'me');
    let y = b.torre(27.5, 0, 3, 2.6, 2, 'en'); b.malo(27.5, y);
    y = b.marco(33, 0, 4, 3, 'me'); b.malo(32, 0); b.malo(34, 0); b.nucleo(33, 0);
    y = b.marco(33, y, 3, 2.2, 'cr'); b.malo(33, y);
  } },
  { nombre: 'Emperador Virus', tiros: 'bbv', montar(b) {
    b.base(30, 0, 5, 1.5);
    let y = b.marco(30, 1.5, 4.2, 3.2, 'me'); b.jefe(30, 1.5);
    y = b.marco(30, y, 3.4, 2.4, 'en'); b.nucleo(29.2, y - 2.8); b.nucleo(30.8, y - 2.8);
    y = b.marco(30, y, 2.6, 2, 'cr'); b.malo(30, y);
    let z = b.torre(23, 0, 2, 2.4, 2, 'me'); b.malo(23, z);
    z = b.torre(37, 0, 2, 2, 2, 'en'); b.malo(37, z);
  } },
];


/* ===================== GENERADOR DE NIVELES (31 a 100 y modo ALEATORIO) =====================
 * Cada nivel generado sale de una "semilla": la misma semilla da siempre el mismo nivel.
 * Las semillas de los niveles 31-100 están comprobadas con el simulador (estables y superables).
 */
export function azarSemilla(semilla) {
  let a = semilla >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export const TEMAS = [
  { nombre: 'MEZCLA', color: '#7cf3ff', mats: { cr: 4, en: 4, me: 2 }, tipos: { torre: 4, piramide: 2, puente: 1, bunker: 1, isla: 1, muralla: 1, ruedas: 1, nucleos: 1 }, tiros: 'nntbv' },
  { nombre: 'EXPLOSIVO', color: '#ff6a3d', mats: { cr: 3, en: 4, me: 3 }, tipos: { torre: 3, piramide: 1, bunker: 2, nucleos: 4, muralla: 1 }, tiros: 'bnbtv' },
  { nombre: 'FLOTANTE', color: '#8fb6ff', mats: { cr: 4, en: 4, me: 2 }, tipos: { torre: 2, puente: 3, isla: 4, ruedas: 2 }, tiros: 'ttvnb' },
  { nombre: 'BLINDADO', color: '#b9a8ff', mats: { cr: 1, en: 3, me: 6 }, tipos: { torre: 3, bunker: 3, muralla: 3, nucleos: 2 }, tiros: 'bbvnt' },
  { nombre: 'CAOS', color: '#ff3df0', mats: { cr: 3, en: 3, me: 3 }, tipos: { torre: 2, piramide: 2, puente: 2, bunker: 2, isla: 2, muralla: 2, ruedas: 2, nucleos: 2 }, tiros: 'tbvnb' },
  { nombre: 'TITANES', color: '#ffd84a', mats: { cr: 2, en: 4, me: 4 }, tipos: { torre: 6, piramide: 3, isla: 1 }, tiros: 'vbtbn' },
  { nombre: 'NÚCLEO FINAL', color: '#ff4d6d', mats: { cr: 2, en: 3, me: 5 }, tipos: { torre: 3, bunker: 3, isla: 2, muralla: 2, nucleos: 3 }, tiros: 'bvbtb' },
];

const NOMBRES_A = ['Torre', 'Fortaleza', 'Colmena', 'Cúpula', 'Base', 'Nave', 'Ciudadela', 'Fábrica', 'Prisión', 'Guarida', 'Central', 'Ciudad', 'Antena', 'Trinchera', 'Muralla', 'Estación'];
const NOMBRES_B = ['de cristal', 'del virus', 'oxidada', 'flotante', 'explosiva', 'lunar', 'blindada', 'zumbadora', 'del caos', 'de neón', 'congelada', 'eléctrica', 'perdida', 'gigante', 'secreta', 'rebelde', 'del eclipse', 'cuántica'];

function elige(rnd, pesos) { let t = 0; for (const k in pesos) t += pesos[k]; let r = rnd() * t; for (const k in pesos) { r -= pesos[k]; if (r <= 0) return k; } return Object.keys(pesos)[0]; }

// dif: 0 (fácil) a 1 (muy difícil)
export function generarNivel(semilla, tema, dif, tirosN, conJefe = false) {
  const rnd = azarSemilla(semilla);
  const T = TEMAS[tema % TEMAS.length];
  const nombre = NOMBRES_A[Math.floor(rnd() * NOMBRES_A.length)] + ' ' + NOMBRES_B[Math.floor(rnd() * NOMBRES_B.length)];
  const piezasRnd = rnd() * 1e9 | 0;
  let tiros = '';
  for (let i = 0; i < (tirosN || 6); i++) tiros += T.tiros[(i + (piezasRnd % 5)) % T.tiros.length];
  return { nombre, tiros, semilla, tema, dif, montar(b) { montarGenerado(b, azarSemilla(piezasRnd), T, dif, conJefe); } };
}

function montarGenerado(b, rnd, T, dif, conJefe = false, zona = null) {
  const ent = (a, c) => a + Math.floor(rnd() * (c - a + 1));
  const mat = () => elige(rnd, T.mats);
  let x = zona ? zona.x0 : 19 + rnd() * 2;
  let fin = zona ? zona.fin : 37.6;
  let malos = 0, estructuras = 0, jefe = dif > 0.55 && rnd() < 0.25 + dif * 0.3;
  if (conJefe) {
    // nivel de jefe (40, 50… 100): fortaleza de metal al fondo con el jefe dentro y un malo encima
    const cx = fin - 1.6;
    let y = b.marco(cx, 0, 3.0, 2.3, 'me'); b.jefe(cx, 0);
    y = b.marco(cx, y, 2.4, 1.8, 'en'); b.malo(cx, y - 1.8);
    b.malo(cx, y);
    malos += 3; estructuras++; jefe = false; fin -= 3.7;
  }
  const maxPisos = 2 + Math.round(dif * 2);
  for (let intento = 0; intento < 12 && x < fin - 2; intento++) {
    const tipo = elige(rnd, T.tipos);
    const m = mat();
    let ancho = 0;
    if (tipo === 'torre') {
      const w = 2.2 + rnd() * 1.4, pisos = ent(1, maxPisos), h = 1.8 + rnd() * 0.6;
      const doble = rnd() < 0.15 + dif * 0.55;
      ancho = w + 0.2; if (x + ancho > fin) continue;
      const cx = x + ancho / 2;
      let y = 0;
      for (let i = 0; i < pisos; i++) {
        const mi = i >= 2 && m === 'me' ? 'en' : m;   // lo alto, más ligero (más estable)
        if (i === 0 && jefe && w >= 2.6) { b.jefe(cx, y); jefe = false; } else b.malo(cx, y);
        malos++; y = b.marco(cx, y, w, h, mi, doble && i < 2);
      }
      if (rnd() < 0.6) { b.malo(cx, y); malos++; }
    } else if (tipo === 'piramide') {
      const filas = ent(2, dif > 0.5 ? 3 : 2), w = 2.2 + rnd() * 0.5;
      ancho = filas * (w + 0.2); if (x + ancho > fin) continue;
      b.piramide(x + ancho / 2, 0, filas, w, 1.8 + rnd() * 0.4, m === 'me' ? 'en' : m, true); malos += filas + 1;
    } else if (tipo === 'puente') {
      const L = 6 + rnd() * 3, hb = 2.5 + rnd() * 2.5;
      ancho = L + 1.6; if (x + ancho > fin) continue;
      const cx = x + ancho / 2;
      b.base(x + 0.8, 0, 1.6, hb); b.base(x + ancho - 0.8, 0, 1.6, hb);
      b.tabla(cx, hb, L + 1.4, m === 'cr' ? 'en' : m);
      b.malo(cx - L / 4, hb + 0.4); b.malo(cx + L / 4, hb + 0.4); malos += 2;
      if (hb > 3.2) { b.marco(cx, 0, 2.2, Math.min(2.2, hb - 0.8), 'cr'); b.malo(cx, 0); malos++; }
    } else if (tipo === 'bunker') {
      const L = 5.6 + rnd() * 2.4, hm = 2.6 + rnd() * 1.2;
      ancho = L + 0.8; if (x + ancho > fin) continue;
      const cx = x + ancho / 2, mm = m === 'cr' ? 'en' : m;
      b.muro(x + 0.4, 0, hm, mm); b.muro(x + ancho - 0.4, 0, hm, mm);
      b.tabla(cx, hm, L + 0.8, mm);
      const huecos = Math.floor((L - 0.8) / 1.25);
      for (let i = 0; i < huecos; i++) {
        const hx = cx - (huecos - 1) * 1.25 / 2 + i * 1.25;
        if (i % 2 === 1 && rnd() < 0.6) b.nucleo(hx, 0); else { b.malo(hx, 0); malos++; }
      }
      if (rnd() < 0.7) { const y = b.marco(cx, hm + 0.4, 2.4, 1.8, 'cr'); b.malo(cx, hm + 0.4); malos++; }
    } else if (tipo === 'isla') {
      const hb = 3 + rnd() * 3.5, wp = 4.6 + rnd() * 1;
      ancho = wp; if (x + ancho > fin) continue;
      const cx = x + ancho / 2;
      b.base(cx, 0, 0.8, hb); b.base(cx, hb, wp, 0.5);
      const w = Math.min(wp - 0.6, 2.4 + rnd() * 1.2), pisos = ent(1, 2);
      let y = hb + 0.5;
      for (let i = 0; i < pisos; i++) { b.malo(cx, y); malos++; y = b.marco(cx, y, w, 1.8, m === 'me' ? 'en' : m); }
      if (rnd() < 0.5) { b.malo(cx, y); malos++; }
    } else if (tipo === 'muralla') {
      if (estructuras > 0) continue;           // la muralla va delante de todo
      const gr = ent(1, 2), hm = 3 + rnd() * 1.5;
      ancho = gr * 0.9; if (x + ancho > fin) continue;
      for (let i = 0; i < gr; i++) b.muro(x + 0.4 + i * 0.9, 0, hm, m === 'cr' ? 'en' : m);
    } else if (tipo === 'ruedas') {
      const hb = 3.5 + rnd() * 1.5;
      ancho = 3.2; if (x + ancho > fin) continue;
      const cx = x + 1.6;
      b.base(cx, 0, 0.8, hb); b.base(cx, hb, 3.2, 0.5); b.rueda(cx - 0.65, hb + 0.5, 0.6, 'me'); b.rueda(cx + 0.65, hb + 0.5, 0.6, 'me');
    } else if (tipo === 'nucleos') {
      const n = ent(2, 3);
      ancho = n * 1.0; if (x + ancho > fin) continue;
      for (let i = 0; i < n; i++) b.nucleo(x + 0.5 + i, 0);
      if (n >= 2) b.nucleo(x + 1, 0.8);
    }
    estructuras++;
    x += ancho + 0.8 + rnd() * 1.4;
  }
  if (malos < 2) { if (zona) { b.malo(zona.fin - 1, 0); b.malo(zona.x0 + 0.8, 0); } else { b.malo(36.5, 0); b.malo(35.2, 0); } }
}

// Niveles 31 a 100: semilla comprobada y tiros necesarios (los rellena el simulador)
export const GENERADOS = /*GENERADOS*/[[31000, 4], [32000, 4], [33000, 3], [34000, 6], [35001, 5], [36000, 3], [37001, 3], [38002, 3], [39001, 3], [40000, 6], [41000, 5], [42000, 4], [43000, 4], [44000, 3], [45001, 4], [46000, 4], [47000, 4], [48000, 4], [49000, 4], [50000, 4], [51001, 4], [52000, 4], [53001, 4], [54003, 4], [55000, 4], [56000, 4], [57001, 6], [58001, 4], [59001, 5], [60000, 5], [61000, 4], [62000, 6], [63000, 5], [64001, 4], [65000, 4], [66001, 5], [67000, 6], [68001, 5], [69002, 4], [70000, 6], [71004, 5], [72000, 4], [73000, 4], [74002, 5], [75001, 4], [76006, 4], [77003, 6], [78000, 6], [79000, 5], [80001, 6], [81001, 5], [82000, 6], [83003, 5], [84000, 5], [85001, 6], [86001, 6], [87000, 6], [88000, 5], [89000, 5], [90000, 6], [91003, 5], [92004, 5], [93001, 5], [94003, 6], [95012, 5], [96014, 6], [97009, 5], [98001, 5], [99002, 5], [100004, 5]]/*FIN*/;

for (const [i, g] of GENERADOS.entries()) {
  const num = 30 + i, tema = Math.floor((num - 30) / 10);
  NIVELES.push(generarNivel(g[0], tema, Math.min(1, 0.3 + (num - 30) / 70 * 0.7), g[1], (num + 1) % 10 === 0));
}
for (let s = 3; s < 3 + TEMAS.length; s++) if (!SECTORES[s]) SECTORES.push({ nombre: `SECTOR ${s + 1} · ${TEMAS[s - 3].nombre}`, color: TEMAS[s - 3].color, desde: s * 10 });

export function construir(nivel) {
  const P = [];
  const b = {
    poste(x, y, h, m = 'cr', w = 0.4) { P.push({ k: 'bloque', x, y: y + h / 2, w, h, m }); return y + h; },
    tabla(x, y, w, m = 'cr', h = 0.4) { P.push({ k: 'bloque', x, y: y + h / 2, w, h, m }); return y + h; },
    caja(x, y, s = 1, m = 'cr') { P.push({ k: 'bloque', x, y: y + s / 2, w: s, h: s, m }); return y + s; },
    muro(x, y, h, m = 'me') { P.push({ k: 'bloque', x, y: y + h / 2, w: 0.8, h, m }); return y + h; },
    bomba(x, y, r = 0.85) { P.push({ k: 'bomba', x, y: y + r, r }); return y + 2 * r; },
    energia(x, y, w = 1.1, h = 2) { P.push({ k: 'energia', x, y: y + h / 2, w, h }); return y + h; },
    rueda(x, y, r = 0.6, m = 'me') { P.push({ k: 'rueda', x, y: y + r, r, m }); return y + 2 * r; },
    marco(x, y, w = 3, h = 2.5, m = 'cr', doble = false) {
      b.poste(x - w / 2 + 0.2, y, h, m);
      b.poste(x + w / 2 - 0.2, y, h, m);
      if (doble) { b.poste(x - w / 2 + 0.62, y, h, m); b.poste(x + w / 2 - 0.62, y, h, m); }   // doble palo: cuesta más tirarlo
      return b.tabla(x, y + h, w + 0.2, m);
    },
    // varios pisos de marcos con un virus dentro de cada piso
    torre(x, y, pisos, w, h, m = 'cr', conMalos = true) {
      for (let i = 0; i < pisos; i++) { if (conMalos) b.malo(x, y); y = b.marco(x, y, w, h, m); }
      return y;
    },
    // pirámide de marcos; con virus dentro de la fila de abajo y arriba del todo
    piramide(x, y, filas, w, h, m = 'cr', conMalos = true) {
      const paso = w + 0.2;
      for (let f = 0; f < filas; f++) {
        const n = filas - f, x0 = x - (n - 1) * paso / 2;
        for (let i = 0; i < n; i++) { if (conMalos && f === 0) b.malo(x0 + i * paso, y); b.marco(x0 + i * paso, y, w, h, m); }
        y += h + 0.4;
      }
      if (conMalos) b.malo(x, y);
      return y;
    },
    malo(x, y, r = 0.5) { P.push({ k: 'malo', x, y: y + r, r }); return y + 2 * r; },
    jefe(x, y) { P.push({ k: 'malo', x, y: y + 0.85, r: 0.85, jefe: true }); return y + 1.7; },
    nucleo(x, y) { P.push({ k: 'nucleo', x, y: y + 0.4, w: 0.8, h: 0.8 }); return y + 0.8; },
    base(x, y, w, h) { P.push({ k: 'base', x, y: y + h / 2, w, h }); return y + h; },
  };
  nivel.montar(b);
  return P;
}

/* ===================== MODO ALEATORIO =====================
 * Pantallas infinitas: cada semilla da una distinta (estructuras, materiales, sector y doble palo al azar).
 * La dificultad elegida decide lo alta y blindada que sale y cuántos tiros tienes según los malos que haya.
 */
export const DIFICULTADES = {
  facil:   { nombre: 'FÁCIL',   color: '#3cf08a', dif: [0.15, 0.35], div: 1.6, extra: 2 },
  medio:   { nombre: 'MEDIO',   color: '#39e6ff', dif: [0.4, 0.6],   div: 2,   extra: 1 },
  dificil: { nombre: 'DIFÍCIL', color: '#ffb347', dif: [0.65, 0.85], div: 2.2, extra: 1 },
  extremo: { nombre: 'EXTREMO', color: '#ff4d6d', dif: [0.9, 1],     div: 2.6, extra: 1 },
};
export function generarAleatorio(semilla, clave) {
  const D = DIFICULTADES[clave] || DIFICULTADES.medio, rnd = azarSemilla(semilla ^ 0x5bd1e995);
  const tema = Math.floor(rnd() * TEMAS.length), dif = D.dif[0] + rnd() * (D.dif[1] - D.dif[0]);
  const N = generarNivel(semilla, tema, dif, 7);
  const malos = construir(N).filter(p => p.k === 'malo').length;
  const n = Math.max(2, Math.min(7, Math.ceil(malos / D.div) + D.extra));
  // los cuatro robots salen siempre que haya sitio; el resto, al azar
  const base = ['t', 'b', 'v', 'n'].slice(0, Math.min(4, n));
  while (base.length < n) base.push('ntbv'[Math.floor(rnd() * 4)]);
  for (let i = base.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
  N.tiros = base.join(''); N.dificultad = clave;
  return N;
}

/* ===================== MODO 2 JUGADORES =====================
 * Niveles infinitos y simétricos: se genera media pantalla (de x = 10,6 a 18,2) y se copia en espejo
 * respecto al centro (x = 19,5), así los dos jugadores tienen exactamente la misma dificultad.
 * En el centro va una torre única (con jefe cada 5 rondas).
 */
export const CENTRO_DUELO = 19.5;
export function generarDuelo(ronda, semillaPartida) {
  const semilla = (semillaPartida * 7919 + ronda * 104729) >>> 0;
  const rnd = azarSemilla(semilla);
  const T = TEMAS[(ronda - 1) % TEMAS.length];
  const dif = Math.min(1, 0.25 + ronda * 0.06);
  const nombre = NOMBRES_A[Math.floor(rnd() * NOMBRES_A.length)] + ' ' + NOMBRES_B[Math.floor(rnd() * NOMBRES_B.length)];
  const piezas = rnd() * 1e9 | 0;
  return {
    nombre, duelo: true, ronda, dif,
    montar(b) {
      // se cuenta el valor de los malos (jefe = 3): el total siempre es impar, así nunca hay empate
      let valor = 0; const m0 = b.malo, j0 = b.jefe;
      b.malo = (...a) => { valor += 1; return m0(...a); };
      b.jefe = (...a) => { valor += 3; return j0(...a); };
      const r2 = azarSemilla(piezas), espejo = x => 2 * CENTRO_DUELO - x;
      // constructor que pone cada pieza dos veces: la original y su reflejo
      const bm = {};
      for (const k of Object.keys(b)) bm[k] = (x, ...resto) => { const y = b[k](x, ...resto); b[k](espejo(x), ...resto); return y; };
      montarGenerado(bm, r2, T, dif, false, { x0: 10.6, fin: 18.2 });
      // torre central (una sola, simétrica)
      const pisos = 1 + Math.min(3, Math.floor(ronda / 3)), m = dif > 0.7 ? 'en' : 'cr';
      let y = 0;
      for (let i = 0; i < pisos; i++) {
        if (i === 0 && ronda % 5 === 0) b.jefe(CENTRO_DUELO, y); else b.malo(CENTRO_DUELO, y);
        y = b.marco(CENTRO_DUELO, y, ronda % 5 === 0 && i === 0 ? 2.7 : 2.3, 2, i === 0 && dif > 0.6 ? 'me' : m);
      }
      y = b.malo(CENTRO_DUELO, y);
      if (valor % 2 === 0) b.malo(CENTRO_DUELO, y);   // uno más arriba del todo (en el centro, sigue siendo simétrico)
    },
  };
}
/*
 * MODO DEFENSA (2 jugadores): cada uno defiende su base, detrás de su tirachinas, y ataca la del rival.
 * Se genera la base del jugador 2 (a la derecha, de x = 29,2 a 37,2) y se copia en espejo para el 1.
 * En medio puede haber obstáculos sin malos (también en espejo).
 */
export const DEFENSA = { honda: 13.6, laser: 10.4, base: [29.6, 37.4] };
export function generarDefensa(ronda, semillaPartida) {
  const semilla = (semillaPartida * 6151 + ronda * 92821) >>> 0;
  const rnd = azarSemilla(semilla);
  const T = TEMAS[(ronda - 1) % TEMAS.length];
  const dif = Math.min(1, 0.3 + ronda * 0.06);
  const piezas = rnd() * 1e9 | 0, obst = rnd() * 1e9 | 0;
  return {
    nombre: 'DEFENSA', duelo: true, defensa: true, ronda, dif,
    postes: [DEFENSA.honda, 2 * CENTRO_DUELO - DEFENSA.honda],
    montar(b) {
      const espejo = x => 2 * CENTRO_DUELO - x, bm = {};
      for (const k of Object.keys(b)) bm[k] = (x, ...resto) => { const y = b[k](x, ...resto); b[k](espejo(x), ...resto); return y; };
      // la base: mismas estructuras que los niveles normales (torres, búnkeres, pirámides…) y cantidad de malos al azar,
      // pero entre 3 y 7: se prueban semillas hasta que salga una base así (nunca se sueltan malos sueltos, que rodarían)
      const zona = { x0: DEFENSA.base[0], fin: DEFENSA.base[1] }, minimo = 3 + (piezas % 4);
      const cuenta = sd => construir({ montar: bb => montarGenerado(bb, azarSemilla(sd), T, dif, false, zona) }).filter(q => q.k === 'malo').length;
      let sd = piezas, mejor = -1;
      for (let i = 0; i < 40; i++) { const k = piezas + i * 7919, c = cuenta(k); if (c >= minimo && c <= 7) { sd = k; break; } if (c <= 7 && c > mejor) { mejor = c; sd = k; } }
      montarGenerado(bm, azarSemilla(sd), T, dif, false, zona);
      // obstáculos en medio (nunca con malos)
      const r = azarSemilla(obst), m = () => elige(r, { cr: 2, en: 1, me: 1 });
      const tipo = Math.floor(r() * 4);
      if (tipo === 0) { const h = 3 + r() * 3; b.muro(CENTRO_DUELO, 0, h, m()); }
      else if (tipo === 1) { const h = 2.5 + r() * 2.5; b.base(CENTRO_DUELO, 0, 1, h); b.tabla(CENTRO_DUELO, h, 4.4, m()); }
      else if (tipo === 2) { const x = 16.8 + r() * 1.2, h = 2.4 + r() * 3; bm.muro(x, 0, h, m()); }
      else { const x = 17 + r() * 0.6, y = bm.marco(x, 0, 2.2, 1.8, m()); bm.tabla(x, y, 2.2, m()); b.muro(CENTRO_DUELO, 0, 2 + r() * 2, m()); }
    },
  };
}
/* MODO BOMBA (2 jugadores): una bomba con cuenta atrás en medio; a golpes se empuja al campo del rival. */
export function generarBomba(ronda, semillaPartida) {
  const rnd = azarSemilla((semillaPartida * 4441 + ronda * 15013) >>> 0);
  const mecha = 24 + Math.floor(rnd() * 9);                  // entre 24 y 32 segundos
  const ped = 1.6 + rnd() * 1.6, tipo = Math.floor(rnd() * 3), m = () => elige(rnd, { cr: 3, en: 1 });
  return {
    nombre: 'BOMBA', duelo: true, bomba: true, ronda, mecha,
    montar(b) {
      const espejo = x => 2 * CENTRO_DUELO - x, bm = {};
      for (const k of Object.keys(b)) bm[k] = (x, ...resto) => { const y = b[k](x, ...resto); b[k](espejo(x), ...resto); return y; };
      // pedestal de cristal que se rompe (y que desaparece en cuanto la bomba se mueve, para dejar el centro libre)
      let y = 0; for (let i = 0; i < (ped > 2.4 ? 3 : 2); i++) y = b.caja(CENTRO_DUELO, y, 1.2, 'cr');
      b.bomba(CENTRO_DUELO, y);
      // obstáculos que se rompen (en espejo), para que la bomba se atasque y haya que despejar
      if (tipo === 0) { bm.muro(14.5, 0, 1.6 + rnd(), m()); }
      else if (tipo === 1) { const x = 13.6 + rnd() * 1.4, y = bm.marco(x, 0, 2.2, 1.6, m()); }
      else { bm.caja(12.8 + rnd(), 0, 1, m()); bm.caja(15.6, 0, 1, m()); }
    },
  };
}
/* MODO NÚCLEO (2 jugadores): cada uno protege DOS núcleos de energía (uno bajo y uno alto, en posiciones al azar),
   cada uno con una protección distinta al azar; gana quien tire antes los dos del rival. */
export const NUCLEO = { huecos: [31, 35.2] };
export function generarNucleo(ronda, semillaPartida) {
  const rnd = azarSemilla((semillaPartida * 7727 + ronda * 33461) >>> 0);
  // alturas: uno bajo delante y uno alto detrás, dos bajos o dos altos (el alto nunca delante: taparía al de atrás)
  const combo = [[0, 1], [0, 0], [1, 1]][Math.floor(rnd() * 3)];
  const estilos = [0, 1, 2, 3].sort(() => rnd() - 0.5);
  const nucleos = NUCLEO.huecos.map((x, i) => { const alto = combo[i]; return { x: x + (rnd() - 0.5) * 0.8, ped: alto ? 3.2 + rnd() * 1 : 0.7 + rnd() * 0.9, estilo: alto ? (rnd() < 0.5 ? 0 : 2) : estilos[i] }; });
  const frente = Math.floor(rnd() * 3), m = () => elige(rnd, { cr: 1, en: 2, me: 2 });
  return {
    nombre: 'NÚCLEO', duelo: true, nucleo: true, ronda, nucleos,
    postes: [DEFENSA.honda, 2 * CENTRO_DUELO - DEFENSA.honda],
    montar(b) {
      const espejo = x => 2 * CENTRO_DUELO - x, bm = {};
      for (const k of Object.keys(b)) bm[k] = (x, ...resto) => { const y = b[k](x, ...resto); b[k](espejo(x), ...resto); return y; };
      for (const N of nucleos) {
        const { x, ped } = N, top = ped + 1.6;
        bm.base(x, 0, 1.2, ped); bm.energia(x, ped, 0.9, 1.6);
        if (N.estilo === 0) {          // tejado de metal sobre dos columnas
          bm.poste(x - 1.25, 0, top + 0.6, 'me', 0.45); bm.poste(x + 1.25, 0, top + 0.6, 'me', 0.45); bm.tabla(x, top + 0.6, 3, 'me', 0.45);
        } else if (N.estilo === 1) {   // caja: paredes de energía a los lados, tapa y algo encima
          bm.muro(x - 1.1, 0, top + 0.5, 'en'); bm.muro(x + 1.1, 0, top + 0.5, 'en'); const y = bm.tabla(x, top + 0.5, 3, 'en', 0.45); bm.caja(x, y, 0.9, 'cr');
        } else if (N.estilo === 2) {   // escudo: muro alto delante y visera hacia atrás
          bm.muro(x - 1.15, 0, top + 1, 'me'); bm.poste(x + 1.2, 0, top + 0.6, 'en', 0.4); bm.tabla(x, top + 1, 2.9, 'me', 0.4);
        } else {                        // jaula: marco de metal desde el suelo con caja encima
          const y = bm.marco(x, 0, 2.7, top + 0.5, 'me'); bm.caja(x, y, 1, 'en');
        }
      }
      // primera línea delante de toda la base (al azar)
      if (frente === 0) bm.muro(28.1, 0, 2.2 + rnd(), m());
      else if (frente === 1) { let y = 0; for (let i = 0; i < 2; i++) y = bm.caja(28.2, y, 1, m()); }
      else bm.poste(28.1, 0, 2.6, m(), 0.5);
    },
  };
}
// robots que salen en el modo 2 jugadores: la misma secuencia infinita para los dos
export function tiroDuelo(semillaPartida, ronda, k) {
  const rnd = azarSemilla((semillaPartida * 31 + ronda * 977 + Math.floor(k / 4) * 13) >>> 0);
  const bloque = ['n', 't', 'b', 'v'];
  for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bloque[i], bloque[j]] = [bloque[j], bloque[i]]; }
  return bloque[k % 4];
}
