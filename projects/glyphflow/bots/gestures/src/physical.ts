import { gestureEffects } from './flip-fx';
import { perform } from './shared';
import { gfBotKit, type GfBotGestureContext as BotContext, type GfBotGestureDef } from 'glyphflow/bots';

const kit = gfBotKit;
type GestureDef = GfBotGestureDef;

const smoothstep = (a: number, b: number, x: number): number => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/**
 * GESTOS FÍSICOS compuestos con las primitivas de `motion.ts`: cada uno es una partitura (qué hace
 * cada canal en cada instante) más su cara y su sombra. Las partituras se arman al primer uso, no a
 * nivel de módulo (sin llamadas sueltas: no pesan para quien no las usa).
 *
 * Como el front flip, duran lo que diga `--gf-bot-<id>-duration` (o `--<id>-duration`).
 */

/** «En el suelo» entre `a`..`b` de despegue y `c`..`d` de caída: 1 apoyado, 0 en el aire. */
const aire = (a: number, b: number, c: number, d: number) => (t: number) =>
  t < (b + c) / 2 ? 1 - smoothstep(a, b, t) : smoothstep(c, d, t);

const boca = (ctx: BotContext, ms: number, at: number, name: string, span: number) =>
  kit.later(ctx, () => kit.setMouth(ctx, name, span * ms), at * ms);

// ── 01 · SUPER BOUNCE ───────────────────────────────────────────────────────────────────────────

export const BOUNCE_MS = 1900;
const BOUNCE_H = 150;
let bounceDef: GestureDef | undefined;

/** BOING de dibujo animado: contra-anticipación, agacharse apretado, estirarse al despegar, ingravidez, cuadro congelado en el golpe y cuatro rebotes. */
export function superBounceDef(): GestureDef {
  const m = kit.motion;
  return (bounceDef ??= {
    score: m.score(
      m.settle(0),
      // Contra-anticipación: sube un pelo antes de agacharse, y por eso el agacharse se lee más.
      m.key(0.05, { y: -4, sx: 0.97, sy: 1.04 }),
      // Se agacha apretado y AGUANTA (el resorte comprimido).
      m.anticipate(0.17, { y: 8, sx: 1.36, sy: 0.62, spread: 0.3, drag: -3 }),
      m.key(0.23, { y: 9, sx: 1.4, sy: 0.6, spread: 0.32, drag: -3 }),
      // Despegue: se estira al máximo y la falda se queda atrás.
      m.launch(0.29, { y: -50, sx: 0.74, sy: 1.42, spread: -0.1, drag: 10 }),
      m.key(0.4, { y: -118, sx: 0.8, sy: 1.28, spread: -0.04, drag: 5 }),
      // Cima: ingravidez, un respiro entero.
      m.key(0.5, { y: -BOUNCE_H, sx: 1.04, sy: 0.96, drag: 0 }),
      m.key(0.55, { y: -BOUNCE_H + 2, sx: 1.05, sy: 0.95, drag: 0 }),
      // Caída: se estira otra vez antes del golpe.
      m.key(0.64, { y: -80, sx: 0.78, sy: 1.38, drag: -6 }),
      // El golpe: aplastado a la mitad de su alto, y se queda así un cuadro (cuadro congelado).
      m.impact(0.72, { y: 0, sx: 1.5, sy: 0.5, spread: 0.42, drag: -4 }),
      m.key(0.745, { y: 0, sx: 1.5, sy: 0.5, spread: 0.42, drag: -4 }),
      // Cuatro rebotes que pierden fuerza despacio, cada uno con su propio aplastamiento.
      m.key(0.8, { y: -58, sx: 0.84, sy: 1.22, spread: 0.1, drag: 3 }),
      m.key(0.855, { y: 0, sx: 1.32, sy: 0.72, spread: 0.26 }),
      m.key(0.89, { y: -24, sx: 0.92, sy: 1.1, spread: 0.04 }),
      m.key(0.92, { y: 0, sx: 1.14, sy: 0.88, spread: 0.12 }),
      m.key(0.943, { y: -8, sx: 0.98, sy: 1.03 }),
      m.key(0.965, { y: 0, sx: 1.05, sy: 0.96, spread: 0.04 }),
      m.overshoot(0.985, { sx: 0.995, sy: 1.005, spread: 0 }),
      // Cuerpo de gel: se abulta al subir, se vacía al golpear y tiembla un rato después.
      m.key(0.22, { gel: 0 }),
      m.key(0.4, { gel: 8 }),
      m.key(0.5, { gel: 12 }),
      m.key(0.66, { gel: 6 }),
      m.key(0.72, { gel: 0 }),
      m.key(0.8, { gel: 5 }),
      m.key(0.9, { gel: 0 }),
      m.settle(1),
    ),
    grounded: aire(0.2, 0.31, 0.66, 0.725),
    gelPhase: (t) => 12 * t,
  });
}

export function superBounce(ctx: BotContext): number {
  return perform(ctx, 'super-bounce', superBounceDef, {
    ms: BOUNCE_MS,
    min: 600,
    max: 4000,
    alto: BOUNCE_H,
    extras: (c, ms) => {
      gestureEffects(c, ms, {
        up: [0.27, 0.42],
        down: [0.58, 0.72],
        speedUp: [0.3, 0.46],
        speedDown: [0.6, 0.74],
        impacts: [{ at: 0.72, big: true }, { at: 0.855 }, { at: 0.92 }],
      });
      kit.eyeSeq(c, [
        { transform: kit.S(1, 1), offset: 0 },
        { transform: kit.S(1.06, 0.4), offset: 0.17 }, // aprieta los ojos al agacharse
        { transform: kit.S(1.08, 0.3), offset: 0.23 },
        { transform: kit.S(1.3, 1.7), offset: 0.3 }, // despega: los abre de golpe
        { transform: kit.S(1.28, 1.55), offset: 0.55 },
        { transform: kit.S(1.2, 1.4), offset: 0.7 },
        { transform: kit.S(1.05, 0.08), offset: 0.72 }, // el golpe: los cierra
        { transform: kit.S(1.1, 1.3), offset: 0.78 }, // mareado, abiertos
        { transform: kit.S(1, 0.2), offset: 0.855 }, // parpadea en el segundo contacto
        { transform: kit.S(1.05, 1.15), offset: 0.9 },
        { transform: kit.S(1, 1), offset: 1 },
      ], ms);
      boca(c, ms, 0.12, 'smile', 0.1);
      boca(c, ms, 0.29, 'open', 0.5);
      boca(c, ms, 0.72, 'wide', 0.2);
      boca(c, ms, 0.855, 'o', 0.08);
    },
  });
}

// ── 06 · STRETCH & SNAP ──────────────────────────────────────────────────────────────────────────

export const STRETCH_MS = 1100;
let stretchDef: GestureDef | undefined;

/** Se estira hasta temblar, aguanta la tensión y chasquea con un aplastamiento que se pasa de largo antes de asentarse. */
export function stretchSnapDef(): GestureDef {
  const m = kit.motion;
  return (stretchDef ??= {
    score: m.score(
      m.settle(0),
      // Se agarra al suelo.
      m.anticipate(0.08, { sx: 1.08, sy: 0.9, spread: 0.08 }),
      // Estira despacio al principio (resistencia) y cada vez más.
      m.key(0.2, { sx: 0.96, sy: 1.08, spread: -0.02 }),
      m.key(0.3, { sx: 0.84, sy: 1.3, spread: -0.07 }),
      m.key(0.4, { sx: 0.74, sy: 1.53, spread: -0.12 }),
      // Aguanta y TIEMBLA: la tensión de un resorte a punto de soltarse.
      m.key(0.44, { sx: 0.72, sy: 1.56, spread: -0.12 }),
      m.key(0.47, { sx: 0.745, sy: 1.5, spread: -0.1 }),
      m.key(0.5, { sx: 0.715, sy: 1.57, spread: -0.12 }),
      m.key(0.53, { sx: 0.74, sy: 1.52, spread: -0.11 }),
      // SNAP: se pasa de largo, aplastado a la mitad; la falda llega DESPUÉS (abre a 0.66), como en la partitura original.
      m.overshoot(0.6, { sx: 1.42, sy: 0.52, spread: 0.06, drag: -3 }),
      // Y rebota con cuatro oscilaciones que se apagan despacio.
      m.key(0.66, { sx: 0.88, sy: 1.2, spread: 0.3, drag: 4 }),
      m.key(0.72, { sx: 1.16, sy: 0.88, spread: 0.14, drag: -2 }),
      m.key(0.79, { sx: 0.95, sy: 1.07, spread: -0.04, drag: 1 }),
      m.key(0.86, { sx: 1.04, sy: 0.97, spread: 0.03 }),
      m.key(0.93, { sx: 0.99, sy: 1.01 }),
      m.settle(1),
    ),
    grounded: () => 1, // la base no se despega: toda la deformación va en `.hop`
  });
}

export function stretchSnap(ctx: BotContext): number {
  return perform(ctx, 'stretch-snap', stretchSnapDef, {
    ms: STRETCH_MS,
    min: 300,
    max: 3000,
    alto: 40,
    extras: (c, ms) => {
      gestureEffects(c, ms, { impacts: [{ at: 0.6, big: true }] }); // el chasquido, con todos los rayos
      kit.eyeSeq(c, [
        { transform: kit.S(1, 1), offset: 0 },
        { transform: kit.S(1.05, 0.6), offset: 0.08 },
        { transform: kit.S(1.16, 1.4), offset: 0.4 }, // el esfuerzo: los ojos se salen
        { transform: kit.S(1.18, 1.5), offset: 0.53 },
        { transform: kit.S(1, 0.1), offset: 0.62 }, // snap: los cierra de golpe
        { transform: kit.S(1.1, 1.25), offset: 0.72 },
        { transform: kit.S(1, 1), offset: 1 },
      ], ms);
      boca(c, ms, 0.3, 'o', 0.3);
      boca(c, ms, 0.6, 'wide', 0.2);
    },
  });
}

// ── 17 · SCARED RECOIL ───────────────────────────────────────────────────────────────────────────

export const RECOIL_MS = 1400;
let recoilDef: GestureDef | undefined;

/** Susto de dibujo animado: los ojos saltan antes que el cuerpo, se estira y echa hacia atrás, TIEMBLA en el aire y cae con un golpe que le dura temblando. */
export function scaredRecoilDef(): GestureDef {
  const m = kit.motion;
  return (recoilDef ??= {
    score: m.score(
      m.settle(0),
      // El cuerpo arranca un poco DESPUÉS que los ojos (van en `eyeSeq`, desde el 0).
      m.settle(0.04),
      // Un respingo: se encoge un instante antes de salir disparado hacia atrás.
      m.key(0.08, { y: -6, sx: 0.95, sy: 1.08, roll: -4 }),
      m.launch(0.16, { y: -70, sx: 0.72, sy: 1.4, spread: -0.08, drag: 8, roll: -9 }),
      // Aguanta arriba, tiritando.
      m.key(0.22, { y: -72 }),
      m.key(0.27, { y: -74 }),
      m.key(0.32, { y: -72 }),
      m.wobble(0.19, 0.16, 'x', [3, -3, 3, -3, 2.5, -2.5]),
      // Cae con un golpe grande.
      m.impact(0.44, { y: 0, sx: 1.34, sy: 0.66, spread: 0.3, drag: -3, roll: 6 }),
      m.overshoot(0.52, { sx: 0.93, sy: 1.1, spread: 0 }),
      // Gel: se abulta con el susto y se vacía al caer.
      m.key(0.16, { gel: 6 }),
      m.key(0.3, { gel: 6 }),
      m.key(0.44, { gel: 0 }),
      m.key(0.5, { gel: 5 }),
      m.key(0.8, { gel: 0 }),
      // Y TIEMBLA mucho tiempo: giro, desplazamiento y falda, cada uno con su propio ritmo.
      m.wobble(0.5, 0.42, 'roll', [10, -9, 7, -5, 3.5, -2, 1]),
      m.wobble(0.5, 0.42, 'x', [3, -2.5, 2, -1.4, 0.8]),
      m.wobble(0.5, 0.4, 'drag', [-3.4, 2.8, -2, 1.2, -0.5], 1, 0.04),
      m.settle(1),
    ),
    grounded: aire(0.1, 0.2, 0.36, 0.44),
    faceK: 0.5,
    gelPhase: (t) => 12 * t,
  });
}

export function scaredRecoil(ctx: BotContext): number {
  return perform(ctx, 'scared-recoil', scaredRecoilDef, {
    ms: RECOIL_MS,
    min: 400,
    max: 3000,
    alto: 70,
    extras: (c, ms) => {
      gestureEffects(c, ms, { up: [0.1, 0.26], speedUp: [0.12, 0.3], impacts: [{ at: 0.44, big: true }] });
      // Los ojos saltan PRIMERO, más de lo que el cuerpo justifica: ya están abiertos de par en par cuando el cuerpo aún no se mueve.
      kit.eyeSeq(c, [
        { transform: kit.S(1, 1), offset: 0 },
        { transform: kit.S(1.5, 1.9), offset: 0.03 },
        { transform: kit.S(1.5, 1.9), offset: 0.32 },
        { transform: kit.S(1.04, 0.15), offset: 0.44 }, // el golpe: parpadeo
        { transform: kit.S(1.3, 1.5), offset: 0.52 },
        { transform: kit.S(1.12, 1.2), offset: 0.8 },
        { transform: kit.S(1, 1), offset: 1 },
      ], ms);
      boca(c, ms, 0.02, 'o', 0.75); // un grito que dura
      boca(c, ms, 0.46, 'wide', 0.15);
    },
  });
}
