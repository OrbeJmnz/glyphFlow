import { gfBotKit, type GfBotGestureDef as GestureDef } from 'glyphflow/bots';
import { describe, expect, it } from 'vitest';
import { inflateReleaseDef, jellyDropDef, puddleMorphDef, jellyWobbleDef, tornadoSpinDef, waveThroughBodyDef } from './region';

const { motion } = gfBotKit;
const { body } = gfBotKit.internal;
const { applyField } = gfBotKit.internal;
const { bulge, melt, shear, wave, taper, frameAt, tracksOf } = motion;

const CAJA = 'M60 60 L140 60 L140 180 L60 180 Z';
const puntos = (d: string): number[][] => [...d.matchAll(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g)].map((m) => [+m[1], +m[2]]);
const frames = (def: GestureDef, n = 300) => {
  const tr = tracksOf(def.score);
  return Array.from({ length: n + 1 }, (_, i) => frameAt(def, tr, i / n));
};

describe('campo de deformación por región', () => {
  it('shear: la cabeza se desplaza más que la base', () => {
    const [a, b, c, d] = puntos(applyField(CAJA, [shear(() => 10, 0)], 0.5, 60, 180));
    expect(a[0] - 60).toBeGreaterThan(9.9); // arriba
    expect(d[0] - 60).toBeLessThan(2); // abajo, anclada
    expect(b[0] - 140).toBeGreaterThan(9.9);
    expect(c[0] - 140).toBeLessThan(2);
  });

  it('shear: la base responde con retraso', () => {
    const amp = (t: number) => (t > 0.3 ? 10 : 0);
    const arriba = (t: number) => puntos(applyField(CAJA, [shear(amp, 0.3)], t, 60, 180))[0][0];
    const abajo = (t: number) => puntos(applyField(CAJA, [shear(amp, 0.3)], t, 60, 180))[3][0];
    expect(arriba(0.32)).toBeGreaterThan(65);
    expect(abajo(0.32)).toBeCloseTo(60, 1); // todavía no llegó
    expect(abajo(0.62)).toBeGreaterThan(61);
  });

  it('wave: la onda llega antes a la izquierda y el centro no se desplaza', () => {
    const amp = (t: number) => (t > 0.2 && t < 0.4 ? 0.1 : 0);
    const f = [wave(amp, 0.5, 1)];
    const t = 0.3;
    const [izq, der] = puntos(applyField(CAJA, f, t, 60, 180));
    expect(izq[1]).toBeGreaterThan(60.5); // ya pasó por la izquierda: la tapa baja
    expect(der[1]).toBeCloseTo(60, 1); // la derecha todavía no
    // la base nunca se mueve
    const base = puntos(applyField(CAJA, f, t, 60, 180)).slice(2);
    for (const p of base) expect(p[1]).toBeCloseTo(180, 0);
  });

  it('taper: cabeza ancha, base estrecha', () => {
    const [a, , , d] = puntos(applyField(CAJA, [taper(() => 0.5, 0)], 0.5, 60, 180));
    expect(Math.abs(a[0] - 100)).toBeGreaterThan(40);
    expect(Math.abs(d[0] - 100)).toBeLessThan(40);
  });

  it('sin amplitud devuelve el trazo igual', () => {
    expect(applyField(CAJA, [shear(() => 0), wave(() => 0), taper(() => 0)], 0.4, 60, 180)).toBe(CAJA);
  });
});

describe('flexD', () => {
  it('Tofu (H/V) pasa a L y dibuja lo mismo', () => {
    const tofu = 'M68 49 H131 C149.2 49 164 63.8 164 82 V148 C164 162.9 151.9 175 137 175 H63 C48.1 175 36 162.9 36 148 V82 C36 63.8 50.3 49 68 49 Z';
    const d = body.flexD(tofu)!;
    expect(d).not.toMatch(/[HV]/);
    expect(d).toContain('L131 49');
    expect(d).toContain('L164 148');
    expect(body.canFlexHem(d)).toBe(true);
    expect(body.pathExtent(d)).toEqual(body.pathExtent(tofu));
  });
  it('un arco o un relativo no se deforman', () => {
    expect(body.flexD('M0 0 A5 5 0 0 1 10 10')).toBeUndefined();
    expect(body.flexD('m0 0 l5 5')).toBeUndefined();
  });
});

describe.each([
  ['jellyWobble', jellyWobbleDef],
  ['waveThroughBody', waveThroughBodyDef],
  ['tornadoSpin', tornadoSpinDef],
])('%s', (_n, def) => {
  it('empieza y termina en reposo (el giro, módulo una vuelta)', () => {
    for (const t of [0, 1]) {
      const f = frameAt(def(), tracksOf(def().score), t);
      expect(f.x).toBeCloseTo(0, 9);
      expect(f.y).toBeCloseTo(0, 9);
      expect(f.roll).toBeCloseTo(0, 9);
      expect(Math.sin(f.yaw)).toBeCloseTo(0, 6);
      expect(Math.cos(f.yaw)).toBeCloseTo(1, 6);
      expect(f.hopX * f.poseX).toBeCloseTo(1, 9);
      expect(f.hopY * f.poseY).toBeCloseTo(1, 9);
    }
  });
  it('el campo vale cero en los extremos: la silueta termina en la original', () => {
    for (const f of def().field ?? []) {
      expect(f.amp(0)).toBeCloseTo(0, 9);
      expect(f.amp(1)).toBeCloseTo(0, 9);
    }
  });
});

describe('jellyWobble', () => {
  it('la oscilación se apaga y cada región va retrasada', () => {
    const f = jellyWobbleDef().field![0];
    const picos: number[] = [];
    for (let i = 1; i < 400; i++) {
      const [a, b, c] = [f.amp((i - 1) / 400), f.amp(i / 400), f.amp((i + 1) / 400)];
      if (Math.abs(b) > 0.5 && Math.abs(b) >= Math.abs(a) && Math.abs(b) > Math.abs(c)) picos.push(Math.abs(b));
    }
    expect(picos.length).toBeGreaterThanOrEqual(4);
    for (let i = 1; i < picos.length; i++) expect(picos[i]).toBeLessThan(picos[i - 1]);
    expect(f.lag).toBeGreaterThanOrEqual(0.02);
    expect(f.lag).toBeLessThanOrEqual(0.1); // exagerado: la base responde ~125 ms después de la cabeza (antes ~50)
  });
});

describe('tornadoSpin', () => {
  it('gira dos vueltas acelerando y frena', () => {
    const fr = frames(tornadoSpinDef());
    const yaw = fr.map((f) => f.yaw);
    expect(Math.max(...yaw)).toBeGreaterThan(8 * Math.PI - 0.1);
    const v = (a: number, b: number) => (yaw[b] - yaw[a]) / (b - a);
    expect(v(150, 180)).toBeGreaterThan(v(60, 90)); // más rápido a mitad que al principio
    expect(v(270, 300)).toBeLessThan(v(150, 180)); // frenado al final
  });
  it('a máxima velocidad la silueta es ancha arriba y estrecha abajo', () => {
    const t = tornadoSpinDef().field![0];
    expect(t.amp(0.6)).toBeGreaterThan(0.4);
  });
});

describe('fieldOffset y flex', () => {
  const { fieldOffset } = gfBotKit.internal;
  it('la cara y el copete van con la región del cuerpo donde viven', () => {
    const f = [shear(() => 10, 0)];
    const [copeteX] = fieldOffset(f, 0.5, 0, 60, 180);
    const [caraX] = fieldOffset(f, 0.5, 0.5, 60, 180);
    const [baseX] = fieldOffset(f, 0.5, 1, 60, 180);
    expect(copeteX).toBeCloseTo(10, 6);
    expect(caraX).toBeGreaterThan(baseX);
    expect(caraX).toBeLessThan(copeteX);
    expect(baseX).toBeCloseTo(1.5, 6);
  });
  it('flex escala la deformación: la mitad de rígida se mueve la mitad', () => {
    const f = [shear(() => 10, 0), wave(() => 0.1, 0)];
    const a = puntos(applyField(CAJA, f, 0.5, 60, 180, 1));
    const b = puntos(applyField(CAJA, f, 0.5, 60, 180, 0.5));
    expect(b[0][0] - 60).toBeCloseTo((a[0][0] - 60) / 2, 1);
    expect(b[0][1] - 60).toBeCloseTo((a[0][1] - 60) / 2, 1);
    expect(applyField(CAJA, f, 0.5, 60, 180, 0)).toBe(CAJA);
  });
});

describe('bulge', () => {
  it('crece con la base en el suelo: más ancho arriba que abajo y más alto', () => {
    const [a, b, c, d] = puntos(applyField(CAJA, [bulge(() => 0.1, 0)], 0.5, 60, 180));
    // esquinas: arriba-izq, arriba-der, abajo-der, abajo-izq
    expect(a[0]).toBeLessThan(60); // se ensanchó arriba
    expect(b[0]).toBeGreaterThan(140);
    expect(60 - a[0]).toBeGreaterThan(d[0] < 60 ? 60 - d[0] : 0); // arriba más que abajo
    expect(a[1]).toBeLessThan(60); // más alto
    expect(c[1]).toBeCloseTo(180, 6); // la base no se mueve
    expect(d[1]).toBeCloseTo(180, 6);
  });
  it('con amplitud negativa se desinfla', () => {
    const [a] = puntos(applyField(CAJA, [bulge(() => -0.05, 0)], 0.5, 60, 180));
    expect(a[0]).toBeGreaterThan(60);
    expect(a[1]).toBeGreaterThan(60);
  });
});

describe('inflateRelease', () => {
  it('termina en reposo y el campo vale cero en los extremos', () => {
    const d = inflateReleaseDef();
    for (const t of [0, 1]) {
      const f = frameAt(d, tracksOf(d.score), t);
      expect(f.hopX * f.poseX).toBeCloseTo(1, 9);
      expect(f.hopY * f.poseY).toBeCloseTo(1, 9);
      expect(f.roll).toBeCloseTo(0, 9);
    }
    for (const f of d.field!) {
      expect(f.amp(0)).toBeCloseTo(0, 9);
      expect(f.amp(1)).toBeCloseTo(0, 9);
    }
  });
  it('se infla 105–112 % en 300–500 ms, aguanta y suelta rápido pasándose por debajo', () => {
    const f = inflateReleaseDef().field![0];
    expect(f.amp(0.38)).toBeGreaterThan(0.1);
    expect(f.amp(0.38)).toBeLessThan(0.12);
    expect(f.amp(0.46)).toBeCloseTo(f.amp(0.38), 2); // hold
    expect(f.amp(0.52)).toBeLessThan(0); // se pasa por debajo al soltar
    // el llenado dura 0.06 → 0.38 de 1200 ms = 384 ms; soltar 0.46 → 0.52 = 72 ms
    expect(0.38 * 1200 - 0.06 * 1200).toBeGreaterThanOrEqual(300);
    expect(0.38 * 1200 - 0.06 * 1200).toBeLessThanOrEqual(500);
    expect((0.52 - 0.46) * 1200).toBeLessThan(120);
  });
});

describe('melt y puddleMorph', () => {
  const alto = (d: string) => {
    const ys = puntos(d).map((p) => p[1]);
    return Math.max(...ys) - Math.min(...ys);
  };
  const ancho = (d: string) => {
    const xs = puntos(d).map((p) => p[0]);
    return Math.max(...xs) - Math.min(...xs);
  };

  it('con amp = 1 queda un charco: ancho y bajo, con la base en el suelo', () => {
    const d = applyField(CAJA, [melt(() => 1, { lag: 0, lagX: 0 })], 0.5, 60, 180);
    expect(alto(d)).toBeCloseTo(120 * 0.55, 0);
    expect(ancho(d)).toBeGreaterThan(80 * 1.1);
    for (const p of puntos(d).slice(2)) expect(p[1]).toBeCloseTo(180, 6);
  });

  it('la cabeza colapsa antes que la base', () => {
    const f = [melt((t) => (t < 0.2 ? 0 : 1), { lag: 0.3, lagX: 0 })];
    const en = (t: number) => puntos(applyField(CAJA, f, t, 60, 180));
    // t = 0.3: a la cabeza (v = 0, retraso 0) ya le pasó el colapso; a la base (v = 1, retraso 0.3) todavía no
    expect(en(0.3)[0][1]).toBeGreaterThan(60 + 40);
    expect(en(0.3)[3][0]).toBeCloseTo(60, 6);
  });

  it('al subir, el centro llega antes que los bordes', () => {
    const f = [melt((t) => (t < 0.5 ? 1 : 0), { lag: 0, lagX: 0.3 })];
    const forma = puntos(applyField('M100 60 L140 60 L140 180 L60 180 L60 60 Z', f, 0.6, 60, 180));
    const centro = forma[0]; // x = 100 (u = 0)
    const borde = forma[1]; // x = 140 (u ≈ 0.67)
    expect(centro[1]).toBeLessThan(borde[1]); // el centro ya subió más
  });

  it('no lo modera flex: un Tofu rígido también se derrite', () => {
    const a = applyField(CAJA, [melt(() => 1, { lag: 0, lagX: 0 })], 0.5, 60, 180, 1);
    const b = applyField(CAJA, [melt(() => 1, { lag: 0, lagX: 0 })], 0.5, 60, 180, 0.45);
    expect(b).toBe(a);
  });

  it('puddleMorph: charco 25–40 % del alto y 130–150 % del ancho, y se pasa de alto 1.06 al subir', () => {
    const d = puddleMorphDef();
    const f = frameAt(d, tracksOf(d.score), 0.5);
    const hTotal = f.hopY * f.poseY * (1 - d.field![0].amp(0.5) * (1 - (d.field![0].h ?? 1)));
    const wTotal = f.hopX * f.poseX * (1 + d.field![0].amp(0.5) * (((d.field![0].w ?? 1) - 1) * 0.85));
    expect(hTotal).toBeGreaterThan(0.25);
    expect(hTotal).toBeLessThan(0.4);
    expect(wTotal).toBeGreaterThan(1.3);
    expect(wTotal).toBeLessThan(1.5);
    const o = frameAt(d, tracksOf(d.score), 0.88);
    expect(o.hopY * o.poseY).toBeCloseTo(1.06, 2);
  });

  it('termina en reposo', () => {
    const d = puddleMorphDef();
    for (const t of [0, 1]) {
      const f = frameAt(d, tracksOf(d.score), t);
      expect(f.hopX * f.poseX).toBeCloseTo(1, 9);
      expect(f.hopY * f.poseY).toBeCloseTo(1, 9);
    }
    expect(d.field![0].amp(0)).toBeCloseTo(0, 9);
    expect(d.field![0].amp(1)).toBeCloseTo(0, 9);
  });
});

describe('jellyDrop', () => {
  const d = jellyDropDef();
  const f = (t: number) => frameAt(d, tracksOf(d.score), t);
  const sx = (t: number) => f(t).hopX * f(t).poseX;
  const sy = (t: number) => f(t).hopY * f(t).poseY;

  it('empieza arriba y alargado, y termina exacto en reposo', () => {
    expect(f(0).y).toBeLessThan(-100);
    expect(sy(0)).toBeGreaterThan(1.1);
    expect(sx(0)).toBeCloseTo(0.9, 2);
    for (const t of [1]) {
      expect(f(t).y).toBeCloseTo(0, 9);
      expect(sx(t)).toBeCloseTo(1, 9);
      expect(sy(t)).toBeCloseTo(1, 9);
      expect(f(t).spread).toBeCloseTo(0, 9);
      expect(f(t).gel).toBeCloseTo(0, 9);
    }
  });

  it('cae acelerando y se estira más justo antes de tocar el suelo', () => {
    const v = (a: number, b: number) => (f(b).y - f(a).y) / (b - a);
    expect(v(0.3, 0.4)).toBeGreaterThan(v(0.05, 0.15) * 1.5);
    expect(sy(0.4)).toBeGreaterThan(1.18);
    expect(sy(0.4)).toBeLessThan(1.26);
    expect(sx(0.4)).toBeGreaterThan(0.84);
    expect(sx(0.4)).toBeLessThan(0.92);
    expect(f(0.43).y).toBeCloseTo(0, 6);
  });

  it('al golpear es una masa de gel: 1.3–1.45 de ancho y 0.55–0.70 de alto, unos 60 ms', () => {
    const fm = d.field![0];
    const sxTot = sx(0.45) * (1 + fm.amp(0.45) * ((fm.w ?? 1) - 1) * 0.85);
    const syTot = sy(0.45) * (1 - fm.amp(0.45) * (1 - (fm.h ?? 1)));
    expect(sxTot).toBeGreaterThan(1.3);
    expect(sxTot).toBeLessThan(1.45);
    expect(syTot).toBeGreaterThan(0.55);
    expect(syTot).toBeLessThan(0.7);
    expect((0.5 - 0.43) * 1500).toBeGreaterThanOrEqual(40);
    expect((0.5 - 0.43) * 1500).toBeLessThanOrEqual(110);
  });

  it('se reconstruye desde el centro y se pasa de alto antes de asentar', () => {
    const fm = d.field![0];
    expect(fm.lagX).toBeGreaterThan(0.05);
    expect(fm.amp(0.62)).toBeLessThan(fm.amp(0.5));
    expect(sy(0.86)).toBeCloseTo(1.05, 1);
    expect(sx(0.86)).toBeCloseTo(0.97, 1);
  });
});

describe('personalidad: squash por forma', () => {
  it('con una ganancia menor el cuerpo se aplasta y se estira menos (el robot es más seco)', () => {
    const d = jellyDropDef();
    const tr = tracksOf(d.score);
    const normal = frameAt(d, tr, 0.4);
    const seco = frameAt(d, tr, 0.4, 0.5);
    const n = normal.hopY * normal.poseY;
    const s = seco.hopY * seco.poseY;
    expect(n).toBeGreaterThan(1.18);
    expect(s - 1).toBeCloseTo((n - 1) * 0.5, 2);
  });
});
