import { later, loop, play } from './timing';
import { S } from './math';
import { eyeSeq, swapEyes } from './eyes';
import { flash } from './light';
import { headTop, miniHop, mood, nod, spark, tremble } from './actions';
import type { BotContext } from './context';

/**
 * Ayudantes compartidos por las expresiones y las rutinas de trabajo (motor y extras): la cara que viaja entera, la tensión antes del remate,
 * el remate y la entrada con rebote. Los usan también los extras por `gfBotKit.internal`.
 */

/**
 * Desliza la CARA ENTERA como una placa: ojos, mejillas, boca, cejas y las caras kawaii viajan juntos. En el motor la mirada es un giro
 * de cabeza en 3D (`setPose`) que mueve cada capa de rasgos con su propio paralaje; si solo se desplazan los ojos (`ctx.fe.eyes`), salen
 * de la cara y las mejillas se quedan atrás. `ctx.el.face` es el padre de todas esas capas, así que moverlo las mueve a la par.
 * Es ADITIVO (`composite: 'add'`) para no pisar la pose ni lo que ya anima cada pieza. Sin `fill`: al acabar, vuelve a su sitio.
 */
export const slideFace = (ctx: BotContext, frames: Keyframe[], opts: KeyframeAnimationOptions, repeat = false): void => {
  const o: KeyframeAnimationOptions = { composite: 'add', ...opts };
  if (repeat) loop(ctx, ctx.el.face, frames, o);
  else ctx.el.face.animate(frames, o);
};

/** Una gota de sudor: cae por la sien. */
export const sweatDrop = (ctx: BotContext, delay: number, ms: number): void => {
  ctx.fe.sweat.animate(
    [{ transform: 'translateY(-4px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.2 }, { transform: 'translateY(9px)', opacity: 1, offset: 0.75 }, { transform: 'translateY(18px)', opacity: 0 }],
    { duration: ms, delay },
  );
};

/** La tensión antes del remate: el cuerpo se hincha y se desinfla como una olla a presión, vibra y se calienta. */
export const pump = (ctx: BotContext, ms: number, heat = '#FF9A5C'): void => {
  tremble(ctx, ms, 4);
  mood(ctx, heat, [{ opacity: 0 }, { opacity: 0.32, offset: 0.5 }, { opacity: 0.4, offset: 0.85 }, { opacity: 0 }], ms);
  play(ctx, ctx.el.breath, [{}, { transform: S(1.12, 0.88), offset: 0.15 }, { transform: S(0.9, 1.12), offset: 0.3 }, { transform: S(1.1, 0.9), offset: 0.45 }, { transform: S(0.92, 1.1), offset: 0.6 }, { transform: S(1.12, 0.88), offset: 0.75 }, { transform: S(0.96, 1.06), offset: 0.9 }, { transform: S(1.05, 0.95) }], { duration: ms, easing: 'ease-in-out' });
};

/** El remate de una escena, exagerado: ojos que se salen, destello, chispas, un asentir y un brinco más alto. */
export const payoffX = (ctx: BotContext, o: { color?: string; hop?: number; sparks?: number; flash?: number } = {}): void => {
  const { color = '#FFE27A', hop = 40, sparks = 8, flash: f = 0.5 } = o;
  const top = headTop(ctx);
  eyeSeq(ctx, [{ transform: S(1) }, { transform: S(1.55, 1.62), offset: 0.25 }, { transform: S(1.4, 1.48), offset: 0.8 }, { transform: S(1) }], 760);
  flash(ctx, f, 1000, color);
  for (let i = 0; i < sparks; i++) spark(ctx, top, true);
  later(ctx, () => nod(ctx, 0.3, 360), 120);
  later(ctx, () => { miniHop(ctx, hop); swapEyes(ctx, 'happy', 900); }, 320);
};

/** Entra con rebote: de nada a 1.6× y se asienta en 1× (el `popIn` del motor llega a 1× sin pasarse). */
export const popX = (node: SVGElement, ox: number, oy: number, peak = 1.6, ms = 520): void => {
  node.style.transformOrigin = `${ox}px ${oy}px`;
  node.animate([{ transform: S(0.2), opacity: 0 }, { transform: S(peak), opacity: 1, offset: 0.45 }, { transform: S(0.92), opacity: 1, offset: 0.75 }, { transform: S(1), opacity: 1 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
};
