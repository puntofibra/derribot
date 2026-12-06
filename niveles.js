/* DERRIBOT · niveles
 * Unidades en metros. Suelo en y = 0. Escena visible: x de 0 a 40.
 * Cada nivel: nombre, tiros (letras de TIROS) y montar(b) que coloca las piezas.
 */

export const MAT = {
  cr: { nombre: 'cristal', dens: 0.7, fric: 0.5, vida: 3,  color: '#5af0ff', pts: 300 },
  en: { nombre: 'energía', dens: 1.1, fric: 0.7, vida: 7,  color: '#ffb347', pts: 500 },
  me: { nombre: 'metal',   dens: 2.6, fric: 0.8, vida: 15, color: '#b9a8ff', pts: 800 },
};

export const TIROS = {
  n: { nombre: 'LUCAS',  color: '#3cf08a', radio: 0.45, dens: 3,   poder: 'Golpe fuerte' },
  t: { nombre: 'TRIPLE', color: '#ffe04a', radio: 0.38, dens: 3,   poder: 'Se divide en 3' },
  b: { nombre: 'BOMBA',  color: '#ff4d6d', radio: 0.5,  dens: 3.5, poder: 'Explota' },
  v: { nombre: 'TURBO',  color: '#a4ff3d', radio: 0.4,   dens: 3.4, poder: 'Acelerón' },
};

export const NIVELES = [
  {
    nombre: 'Primer contacto',
    tiros: 'nbtv',
    montar(b) {
      // torre de cristal a la izquierda
      let y = b.marco(24, 0, 2.6, 2.4, 'cr');
      b.malo(24, 0);
      b.malo(24, y);
      // fortaleza central: energía abajo, cristal arriba
      y = b.marco(29.5, 0, 3.4, 2.6, 'en');
      b.malo(29.5, 0);
      b.nucleo(28.7, y); b.nucleo(30.3, y);
      y = b.marco(29.5, y + 0.8, 3.4, 2.2, 'cr');
      b.malo(29.5, y);
      // búnker de metal a la derecha con el jefe
      y = b.marco(35, 0, 3.4, 3, 'me');
      b.jefe(35, 0);
      b.caja(34.4, y, 1, 'cr'); b.caja(35.6, y, 1, 'cr');
    },
  },
];

export function construir(nivel) {
  const P = [];
  const b = {
    poste(x, y, h, m = 'cr', w = 0.4) { P.push({ k: 'bloque', x, y: y + h / 2, w, h, m }); return y + h; },
    tabla(x, y, w, m = 'cr', h = 0.4) { P.push({ k: 'bloque', x, y: y + h / 2, w, h, m }); return y + h; },
    caja(x, y, s = 1, m = 'cr') { P.push({ k: 'bloque', x, y: y + s / 2, w: s, h: s, m }); return y + s; },
    rueda(x, y, r = 0.6, m = 'me') { P.push({ k: 'rueda', x, y: y + r, r, m }); return y + 2 * r; },
    marco(x, y, w = 3, h = 2.5, m = 'cr') {
      b.poste(x - w / 2 + 0.2, y, h, m);
      b.poste(x + w / 2 - 0.2, y, h, m);
      return b.tabla(x, y + h, w + 0.2, m);
    },
    malo(x, y, r = 0.5) { P.push({ k: 'malo', x, y: y + r, r }); return y + 2 * r; },
    jefe(x, y) { P.push({ k: 'malo', x, y: y + 0.85, r: 0.85, jefe: true }); return y + 1.7; },
    nucleo(x, y) { P.push({ k: 'nucleo', x, y: y + 0.4, w: 0.8, h: 0.8 }); return y + 0.8; },
    base(x, y, w, h) { P.push({ k: 'base', x, y: y + h / 2, w, h }); return y + h; },
  };
  nivel.montar(b);
  return P;
}
