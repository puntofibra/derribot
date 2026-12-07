/* DERRIBOT · física (Box2D vía planck.js). Sin DOM: se puede probar en Node. */
import { MAT, TIROS, construir } from './niveles.js';

const PASO = 1 / 60;
const CAT_MALO = 0x0002, CAT_PARED = 0x0004;   // categorías de choque
// la pantalla va de x = 1 a x = 38: lo que sale de ahí se da por muerto (antes un malo podía quedarse vivo fuera de la vista)
const FUERA_DER = 39.5, FUERA_IZQ = -1;

export class Fisica {
  constructor(pl, nivel, alEvento = () => {}) {
    this.pl = pl;
    this.ev = alEvento;
    this.mundo = new pl.World({ gravity: pl.Vec2(0, -10) });
    this.armado = false;          // el daño se activa tras asentarse
    this.acum = 0;
    this.borrar = new Set();
    this.explosiones = [];
    this.tiros = [];              // proyectiles en vuelo
    this.t = 0;

    const suelo = this.mundo.createBody();
    suelo.createFixture(pl.Edge(pl.Vec2(-40, 0), pl.Vec2(120, 0)), { friction: 0.9 });
    suelo.setUserData({ k: 'suelo' });
    // bordes de la pantalla (x = 1 y x = 38) y poste del tirachinas: solo chocan con los malos, que rebotan
    const pared = this.mundo.createBody();
    const fp = { friction: 0.2, restitution: 0.7, filterCategoryBits: CAT_PARED, filterMaskBits: CAT_MALO };
    pared.createFixture(pl.Edge(pl.Vec2(1, 0), pl.Vec2(1, 60)), fp);
    pared.createFixture(pl.Edge(pl.Vec2(38, 0), pl.Vec2(38, 60)), fp);
    for (const px of nivel.postes || (nivel.duelo ? [6.4, 39 - 6.4] : [6.4]))   // en 2 jugadores, uno por tirachinas
      pared.createFixture(pl.Box(0.28, 1.85, pl.Vec2(px, 1.85), 0), Object.assign({}, fp, { restitution: 0.6 }));
    pared.setUserData({ k: 'pared' });

    this.duelo = !!nivel.duelo;
    this.blindado = !!nivel.nucleo;   // modo núcleo: las protecciones aguantan mucho más   // 2 jugadores: malos mucho más duros (5-7 golpes buenos)
    for (const p of construir(nivel)) this._crearPieza(p);
    this.bloquesIni = this.bloques();

    this.mundo.on('pre-solve', c => {
      const wm = c.getWorldManifold(null);
      if (!wm || !wm.pointCount) return;
      const a = c.getFixtureA().getBody(), b = c.getFixtureB().getBody();
      const p = wm.points[0], n = wm.normal;
      const va = a.getLinearVelocityFromWorldPoint(p), vb = b.getLinearVelocityFromWorldPoint(p);
      const vn = Math.abs((vb.x - va.x) * n.x + (vb.y - va.y) * n.y);
      c.__vn = Math.max(c.__vn || 0, vn);
    });
    this.mundo.on('post-solve', (c, imp) => {
      const vn = c.__vn || 0; c.__vn = 0;
      if (!this.armado || vn < 1.2) return;
      let I = 0; for (const x of imp.normalImpulses) I += x;
      if (I < 0.4) return;
      const a = c.getFixtureA().getBody(), b = c.getFixtureB().getBody();
      const ua = a.getUserData(), ub = b.getUserData();
      if ((ua.suave || ub.suave) && ua.k !== 'tiro' && ub.k !== 'tiro') return;   // bloques protectores soltados: al caer no rompen nada ni se rompen
      // autoría (modo 2 jugadores): el golpe pasa de un cuerpo a otro, así se sabe quién ha matado a cada malo
      const ja = this._autor(ua), jb = this._autor(ub);
      if (ja != null && ub.vida != null) ub.toque = { j: ja, t: this.t };
      if (jb != null && ua.vida != null) ua.toque = { j: jb, t: this.t };
      // el daño es de quien empujó lo que choca (o, si nadie, de quien lo puso en movimiento a él)
      this._danar(a, I, jb ?? this._autor(ua)); this._danar(b, I, ja ?? this._autor(ub));
      if (ua.k === 'tiro' && !ua.chocado) { ua.chocado = true; ua.tChoque = this.t; }
      if (ub.k === 'tiro' && !ub.chocado) { ub.chocado = true; ub.tChoque = this.t; }
      const pos = c.getWorldManifold(null)?.points[0];
      if (pos && I > 1.5) {
        const mat = (ua.k === 'bloque' && ua.m) || (ub.k === 'bloque' && ub.m) || (ua.k === 'malo' || ub.k === 'malo' ? 'malo' : 'otro');
        this.ev({ tipo: 'golpe', x: pos.x, y: pos.y, fuerza: I, mat, tiro: ua.k === 'tiro' || ub.k === 'tiro' });
      }
    });

    // asentar sin daño
    for (let i = 0; i < 150; i++) this.mundo.step(PASO, 10, 4);
    this.armado = true;
  }

  _crearPieza(p) {
    const pl = this.pl;
    if (p.k === 'base') {
      const b = this.mundo.createBody({ position: pl.Vec2(p.x, p.y) });
      b.createFixture(pl.Box(p.w / 2, p.h / 2), { friction: 0.9 });
      b.setUserData({ k: 'base', w: p.w, h: p.h });
      return b;
    }
    const b = this.mundo.createBody({ type: 'dynamic', position: pl.Vec2(p.x, p.y), angularDamping: 0.2 });
    let ud;
    if (p.k === 'bloque') {
      const M = MAT[p.m];
      b.createFixture(pl.Box(p.w / 2, p.h / 2), { density: M.dens, friction: M.fric, restitution: 0.05 });
      ud = { k: 'bloque', m: p.m, w: p.w, h: p.h, vida: M.vida * Math.max(0.6, Math.sqrt(p.w * p.h / 1)) * (this.blindado ? 1.6 : 1), pts: M.pts };
    } else if (p.k === 'rueda') {
      const M = MAT[p.m];
      b.createFixture(pl.Circle(p.r), { density: M.dens, friction: 0.5, restitution: 0.15 });
      b.setAngularDamping(0.15);
      // las ruedas aguantan mucho más: al caer ruedan un rato en vez de romperse nada más tocar el suelo
      ud = { k: 'bloque', m: p.m, r: p.r, rueda: true, vida: M.vida * 3.5, pts: M.pts };
    } else if (p.k === 'malo') {
      b.createFixture(pl.Circle(p.r), { density: 0.8, friction: 0.7, restitution: 0.2, filterCategoryBits: CAT_MALO });
      ud = { k: 'malo', r: p.r, jefe: !!p.jefe, vida: this.duelo ? (p.jefe ? 120 : 42) : (p.jefe ? 22 : 6), pts: p.jefe ? 15000 : 5000 };
    } else if (p.k === 'bomba') {          // modo bomba: no se rompe, rebota en los bordes y en los postes como los malos
      b.createFixture(pl.Circle(p.r), { density: 0.55, friction: 0.6, restitution: 0.35, filterCategoryBits: CAT_MALO });
      b.setAngularDamping(1.2); b.setLinearDamping(0.25);
      ud = { k: 'bomba', r: p.r };
    } else if (p.k === 'energia') {        // modo núcleo: cristal de energía encima de su pedestal; no se rompe, hay que tirarlo
      b.createFixture(pl.Box(p.w / 2, p.h / 2), { density: 1.4, friction: 0.9, restitution: 0.05, filterCategoryBits: CAT_MALO });   // choca con los bordes: nunca se sale de la pantalla
      ud = { k: 'energia', w: p.w, h: p.h, ped: p.y - p.h / 2 };
    } else if (p.k === 'nucleo') {
      b.createFixture(pl.Box(p.w / 2, p.h / 2), { density: 0.9, friction: 0.6 });
      ud = { k: 'nucleo', w: p.w, h: p.h, vida: 1.6, pts: 1000 };
    }
    if (ud.vida != null) ud.vidaMax = ud.vida;
    b.setUserData(ud);
    return b;
  }

  _autor(u) {
    if (!u) return null;
    if (u.k === 'tiro') return u.jug ?? null;
    return u.toque && this.t - u.toque.t < 8 ? u.toque.j : null;
  }

  _danar(body, I, autor = null) {
    const u = body.getUserData();
    if (!u || u.vida == null || u.vida <= 0) return;
    this._quitarVida(body, u, I * (u.k === 'malo' ? 0.75 : u.rueda ? 0.35 : 0.6), autor);
  }
  // resta vida apuntando cuánta le quita cada jugador; la muerte es de quien da el golpe final
  // (toque de gracia; si el golpe final no es de nadie —algo que le cae solo— es del último jugador que le pegó)
  _quitarVida(body, u, d, autor) {
    if (autor != null) { u.dano ||= [0, 0]; u.dano[autor] += Math.min(d, Math.max(0, u.vida)); u.ultimo = autor; }
    u.vida -= d; u.golpe = 1;
    if (u.vida <= 0) { u.asesino = autor ?? u.ultimo ?? this._masDano(u); this.borrar.add(body); }
  }
  _masDano(u) { if (!u.dano) return u.toque ? u.toque.j : null; return u.dano[0] === u.dano[1] ? (u.toque ? u.toque.j : null) : (u.dano[0] > u.dano[1] ? 0 : 1); }

  /* ---- tiros ---- */
  lanzar(tipo, x, y, vx, vy) {
    const pl = this.pl, T = TIROS[tipo];
    const b = this.mundo.createBody({ type: 'dynamic', position: pl.Vec2(x, y), bullet: true, angularDamping: 0.6 });
    b.createFixture(pl.Circle(T.radio), { density: T.dens, friction: 0.6, restitution: 0.25 });
    b.setLinearVelocity(pl.Vec2(vx, vy));
    b.setUserData({ k: 'tiro', tipo, r: T.radio, poderUsado: false, t0: this.t, rastro: [] });
    this.tiros.push(b);
    return b;
  }

  poder(b) {
    const u = b.getUserData();
    if (!u || u.poderUsado || !this.vivo(b)) return false;
    u.poderUsado = true;
    const p = b.getPosition(), v = b.getLinearVelocity();
    if (u.tipo === 't') {
      const ang = Math.atan2(v.y, v.x), vel = Math.hypot(v.x, v.y);
      const v2 = Math.max(vel, 9);
      b.setLinearVelocity(this.pl.Vec2(Math.cos(ang) * v2, Math.sin(ang) * v2));
      for (const d of [-0.32, 0.32]) {
        const nb = this.lanzar('t', p.x + Math.cos(ang + d * 4) * 0.5, p.y + Math.sin(ang + d * 4) * 0.5, Math.cos(ang + d) * v2, Math.sin(ang + d) * v2);
        nb.getUserData().poderUsado = true; nb.getUserData().hijo = true; nb.getUserData().jug = u.jug;
      }
      this.ev({ tipo: 'poder', cual: 't', x: p.x, y: p.y });
    } else if (u.tipo === 'b') {
      this.explotar(p.x, p.y, 3.6, 32, 7, u.jug ?? null);
      this.borrar.add(b);
      this.ev({ tipo: 'poder', cual: 'b', x: p.x, y: p.y });
    } else if (u.tipo === 'v') {
      b.setLinearVelocity(this.pl.Vec2(v.x * 1.8, v.y * 1.8 - 2));
      this.ev({ tipo: 'poder', cual: 'v', x: p.x, y: p.y });
    } else if (u.tipo === 'n') {
      // golpe fuerte: se vuelve muy pesado y baja en picado hacia delante
      const f = b.getFixtureList(); f.setDensity(TIROS.n.dens * 2.5); b.resetMassData();
      const dir = v.x < 0 ? -1 : 1;   // también si se lanza hacia la izquierda (2 jugadores)
      const ang = Math.atan2(v.y, Math.abs(v.x)), vel = Math.max(Math.hypot(v.x, v.y) * 1.35, 12);
      const a2 = Math.min(ang, -0.35);
      b.setLinearVelocity(this.pl.Vec2(dir * Math.cos(a2) * vel, Math.sin(a2) * vel));
      this.ev({ tipo: 'poder', cual: 'n', x: p.x, y: p.y });
    } else {
      return false;
    }
    return true;
  }

  explotar(x, y, R, F, dmg, autor = null) {
    this.explosiones.push({ x, y, R, F, dmg, autor });
  }

  _hacerExplosion({ x, y, R, F, dmg, autor }) {
    this.ev({ tipo: 'explosion', x, y, R });
    for (let b = this.mundo.getBodyList(); b; b = b.getNext()) {
      if (!b.isDynamic()) continue;
      const p = b.getPosition();
      const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy);
      if (d > R || d < 0.001) continue;
      const k = 1 - d / R;
      b.applyLinearImpulse(this.pl.Vec2(dx / d * F * k, dy / d * F * k + F * 0.2 * k), p, true);
      const u = b.getUserData();
      if (u && autor != null && u.vida != null) u.toque = { j: autor, t: this.t };
      if (u && u.vida != null && u.vida > 0) this._quitarVida(b, u, dmg * k, autor ?? this._autor(u));
    }
  }

  vivo(b) { return b.getWorld && b.getWorld() === this.mundo && !b.__muerto; }

  /* ---- bucle ---- */
  paso(dt) {
    this.acum += Math.min(dt, 0.1);
    while (this.acum >= PASO) {
      this.acum -= PASO; this.t += PASO;
      this.mundo.step(PASO, 10, 4);
      for (const b of this.tiros) {
        if (b.__muerto) continue;
        const u = b.getUserData(), p = b.getPosition();
        u.rastro.push([p.x, p.y]); if (u.rastro.length > 400) u.rastro.shift();
        // tras chocar, el robot frena enseguida en vez de rodar sin fin
        if (u.tipo === 'b' && u.chocado && !u.poderUsado && this.t - u.tChoque > 1.2) this.poder(b);
        if (u.chocado && this.t - u.tChoque > 0.8 && !u.frenado) { u.frenado = true; b.setLinearDamping(1.6); b.setAngularDamping(4); }
      }
      while (this.explosiones.length) this._hacerExplosion(this.explosiones.shift());
      // caídas fuera del mapa
      for (let b = this.mundo.getBodyList(); b; b = b.getNext()) {
        const p = b.getPosition();
        if (b.isDynamic() && (p.y < -6 || p.x > FUERA_DER || p.x < FUERA_IZQ)) {
          const u = b.getUserData();
          if (u.k === 'tiro') { b.__fuera = true; this.borrar.add(b); }
          else { if (u.vida != null) { if (u.vida > 0) u.asesino = this._autor(u) ?? u.ultimo ?? this._masDano(u); u.vida = 0; } this.borrar.add(b); }
        }
      }
      this._limpiar();
    }
  }

  _limpiar() {
    for (const b of this.borrar) {
      if (b.__muerto) continue;
      const u = b.getUserData(), p = b.getPosition();
      b.__muerto = true;
      if (u.k === 'nucleo') this.explotar(p.x, p.y, 3.6, 30, 8, this._autor(u));
      if (u.k !== 'tiro') this.ev({ tipo: u.k === 'malo' ? 'malo' : 'rompe', ud: u, x: p.x, y: p.y, ang: b.getAngle() });
      this.mundo.destroyBody(b);
    }
    this.borrar.clear();
    this.tiros = this.tiros.filter(b => !b.__muerto || b.__guardarRastro);
  }

  bloques() { let n = 0; for (let b = this.mundo.getBodyList(); b; b = b.getNext()) if (b.getUserData()?.k === 'bloque') n++; return n; }

  malosVivos() {
    let n = 0;
    for (let b = this.mundo.getBodyList(); b; b = b.getNext()) if (b.getUserData()?.k === 'malo') n++;
    return n;
  }

  // ¿está la escena quieta? (los robots lanzados no cuentan: pueden seguir rodando)
  quieto(umbral = 0.25) {
    for (let b = this.mundo.getBodyList(); b; b = b.getNext()) {
      if (!b.isDynamic() || !b.isAwake() || b.getUserData()?.k === 'tiro') continue;
      const v = b.getLinearVelocity();
      if (Math.hypot(v.x, v.y) > umbral || Math.abs(b.getAngularVelocity()) > 0.5) return false;
    }
    return true;
  }

  cuerpos(fn) { for (let b = this.mundo.getBodyList(); b; b = b.getNext()) fn(b, b.getUserData()); }
}
