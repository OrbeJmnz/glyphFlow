
import { defaultMouth, setMouth } from './mouth';
import { animatePose, setPose } from './pose-motion';
import { baseFor, baseRoll } from './base-pose';
import { blink, eyeSeq, swapEyes } from './eyes';
import { expr } from './kawaii';
import { airArc, antenna, antTip, antWiggle, flushCheeks, glow, headTop, holdEyes, isRobot, miniHop, mk, pick, showFor, slow, spark, SPARK_COLORS } from './actions';
import { S, TAU, clamp01 } from './math';
import { later, play } from './timing';
import { flash } from './light';
import { smoothstep } from './track';
import { slideFace, sweatDrop } from './work-fx';
import { type BotContext } from './context';




  export function neutral(ctx: BotContext) {   // neutral / atento
    ctx.hooks.act(900); setMouth(ctx, defaultMouth(ctx, 'idle')); setPose(ctx, baseFor(ctx, ctx.state)); blink(ctx);
    antenna(ctx, [{ transform:'rotate(0deg)' }, { transform:'rotate(-5deg)', offset:.4 }, { transform:'rotate(0deg)' }], 600);
  }

  const HAPPY_MS = 1800;
  /** Se agacha, sale disparado, rebota perdiendo fuerza, suelta chispas y menea la cabeza dos veces. */
  export function happy(ctx: BotContext): void {
    const d = HAPPY_MS;
    ctx.hooks.act(d);
    glow(ctx, '#FFC94D', 0.34, d - 100);
    swapEyes(ctx, 'happy', d - 200);
    setMouth(ctx, 'wide', d - 200);
    flushCheeks(ctx, d - 200);
    animatePose(ctx, (u) => ({ roll: baseRoll(ctx) + 12 * Math.sin(TAU * 1.5 * u) * (1 - u), pitch: -0.2 * Math.sin(Math.PI * u) }), d - 200);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.14, 0.84), offset: 0.08 }, { transform: S(0.86, 1.22), offset: 0.2 }, { transform: S(1.12, 0.9), offset: 0.36 }, { transform: S(0.95, 1.07), offset: 0.52 }, { transform: S(1.04, 0.97), offset: 0.7 }, { transform: S(1) }], { duration: d - 300 });
    later(ctx, () => miniHop(ctx, 30), 130, ctx.lookTimers);
    later(ctx, () => miniHop(ctx, 15), 800, ctx.lookTimers);
    antWiggle(ctx, d - 300, 24, 220);
    antTip(ctx, 700, 2);
    const top = headTop(ctx);
    [200, 380, 560].forEach((t, i) => later(ctx, () => spark(ctx, top, i === 0), t, ctx.lookTimers));
    flash(ctx, 0.2, 700, '#FFD35A');
  }

  export function excited(ctx: BotContext) {
    ctx.hooks.act(1500); glow(ctx, '#FF7FD0', .24, 1500); holdEyes(ctx, S(1.18,1.22), 1400); setMouth(ctx, 'open', 1400); flushCheeks(ctx, 1400);
    miniHop(ctx, 18); later(ctx, () => miniHop(ctx, 14), 420, ctx.lookTimers); later(ctx, () => miniHop(ctx, 10), 820, ctx.lookTimers);
    antWiggle(ctx, 1400, 20, 160); antTip(ctx, 500); flash(ctx, .18, 700);
  }

  export function curious(ctx: BotContext) {   // ladea la cabeza, un ojo más abierto que el otro, boquita en "o"
    ctx.hooks.act(1700); glow(ctx, '#7FE0FF', .16, 1700); holdEyes(ctx, S(1.12,1.14), 1600, [0]);
    if (isRobot(ctx)) swapEyes(ctx, 'half', 1600, [1]); else holdEyes(ctx, S(1,.78), 1600, [1]);
    setMouth(ctx, 'o', 1600);
    animatePose(ctx, u => { const e = Math.sin(Math.PI * clamp01(u / .9)); return { roll: baseRoll(ctx) + 11 * e, yaw: .28 * e, pitch: -.08 * e }; }, 1700);
    antenna(ctx, [{ transform:'rotate(0deg)' }, { transform:'rotate(22deg)', offset:.25 }, { transform:'rotate(22deg)', offset:.8 }, { transform:'rotate(0deg)' }], 1700);
  }

  const THINK_MS = 2800;
  /** La mirada busca la respuesta (arriba a la izquierda, cruza a la derecha), una ceja se alza, la boca se aprieta en «hmm» y tres puntos suspensivos aparecen. */
  export function thinking(ctx: BotContext): void {
    const d = THINK_MS;
    ctx.hooks.act(d);
    glow(ctx, '#9D8CFF', 0.26, d);
    // la cara ENTERA busca la respuesta (con los ojos solos, las mejillas se quedaban atrás)
    slideFace(ctx, [{ transform: 'translate(0,0)' }, { transform: 'translate(-8px,-10px)', offset: 0.12 }, { transform: 'translate(-8px,-10px)', offset: 0.38 }, { transform: 'translate(8px,-9px)', offset: 0.52 }, { transform: 'translate(8px,-9px)', offset: 0.78 }, { transform: 'translate(0,0)' }], { duration: d - 100, easing: 'ease-in-out' });
    holdEyes(ctx, S(1, 0.74), d - 100);
    showFor(ctx, [ctx.fe.browS[0], ctx.fe.browA[1]], d - 200);
    setMouth(ctx, 'flat', d * 0.5);
    later(ctx, () => setMouth(ctx, 'o', d * 0.3), d * 0.5, ctx.lookTimers); // los labios se aprietan: «hmm»
    animatePose(ctx, (u) => {
      const e = Math.sin(Math.PI * clamp01(u / 0.94));
      return { roll: baseRoll(ctx) - 14 * e + 3 * Math.sin(TAU * 2 * u) * e, pitch: -0.34 * e, yaw: (-0.36 + 0.64 * smoothstep(0.4, 0.62, u)) * e };
    }, d - 100);
    play(ctx, ctx.el.breath, [{}, { transform: S(0.96, 1.06), offset: 0.2 }, { transform: S(0.96, 1.06), offset: 0.5 }, { transform: S(1.04, 0.96), offset: 0.8 }, { transform: S(1) }], { duration: d - 200, easing: 'ease-in-out' });
    antenna(ctx, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-26deg)', offset: 0.2 }, { transform: 'rotate(-26deg)', offset: 0.45 }, { transform: 'rotate(14deg)', offset: 0.6 }, { transform: 'rotate(14deg)', offset: 0.85 }, { transform: 'rotate(0deg)' }], d - 100);
    [250, 800, 1350, 1900].forEach((t) => later(ctx, () => antTip(ctx, 420, 1.9), t, ctx.lookTimers));
    // «…»: tres puntos que aparecen uno a uno al lado de la cabeza
    const top = headTop(ctx);
    [0, 1, 2].forEach((i) => later(ctx, () => {
      const cx = 134 + i * 17, cy = top - 14 - i * 4;
      const dot = mk(ctx, 'circle', { cx, cy, r: 4.2, class: 'orbit-dot' });
      dot.style.transformOrigin = `${cx}px ${cy}px`;
      dot.animate([{ transform: S(0), opacity: 0 }, { transform: S(1.6), opacity: 1, offset: 0.5 }, { transform: S(1), opacity: 1 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      dot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: d - 520 - (500 + i * 330), fill: 'forwards' });
    }, 500 + i * 330, ctx.lookTimers));
    later(ctx, () => blink(ctx), 1300, ctx.lookTimers);
  }

  const SURPRISED_MS = 2000;
  /** Un respiro seco, el cuerpo se dispara hacia arriba, los ojos se salen de la cara y se echa hacia atrás temblando; suda una gota. */
  export function surprised(ctx: BotContext): void {
    const d = SURPRISED_MS;
    ctx.hooks.act(d);
    ctx.hats?.kick(ctx, 5.5);
    glow(ctx, '#FFE38A', 0.34, 1500);
    if (isRobot(ctx)) swapEyes(ctx, 'ring', 1700);
    else eyeSeq(ctx, [{ transform: S(1) }, { transform: S(1.75, 1.95), offset: 0.08 }, { transform: S(1.42, 1.58), offset: 0.22 }, { transform: S(1.5, 1.66), offset: 0.7 }, { transform: S(1) }], 1800);
    setMouth(ctx, 'o', 1800);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.07, 0.93), offset: 0.05 }, { transform: S(0.78, 1.32), offset: 0.13 }, { transform: S(1.1, 0.91), offset: 0.3 }, { transform: S(0.96, 1.05), offset: 0.5 }, { transform: S(1.02, 0.98), offset: 0.72 }, { transform: S(1) }], { duration: 1500, easing: 'ease-out' });
    animatePose(ctx, (u) => ({ pitch: -0.4 * Math.sin(Math.PI * clamp01(u / 0.9)), roll: baseRoll(ctx) + 7 * Math.sin(TAU * 4 * u) * Math.max(0, 1 - u * 1.4) }), 1700);
    later(ctx, () => miniHop(ctx, 34), 90, ctx.lookTimers);
    antenna(ctx, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-10deg) scaleY(1.25)', offset: 0.12 }, { transform: 'rotate(5deg)', offset: 0.35 }, { transform: 'rotate(-3deg)', offset: 0.6 }, { transform: 'rotate(0deg)' }], 1400);
    antTip(ctx, 900, 2.6);
    flash(ctx, 0.38, 600);
    sweatDrop(ctx, 500, 1100);
  }


  const CELEBRATE_MS = 2800;
  /** Se agacha, salta altísimo, aterriza aplastado, vuelve a saltar y a saltar más chico; cuatro ráfagas de chispas y dos destellos. */
  export function celebrate(ctx: BotContext): void {
    const d = CELEBRATE_MS;
    ctx.hooks.act(d);
    ctx.hats?.pulse(ctx);
    glow(ctx, pick(['#FF8AD8', '#FFD35A', '#8CE8FF']), 0.4, d - 200);
    swapEyes(ctx, 'happy', d - 300);
    setMouth(ctx, 'open', d - 300);
    flushCheeks(ctx, d - 300);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.18, 0.8), offset: 0.07 }, { transform: S(0.82, 1.26), offset: 0.15 }, { transform: S(0.9, 1.15), offset: 0.3 }, { transform: S(1.22, 0.78), offset: 0.38 }, { transform: S(0.9, 1.14), offset: 0.5 }, { transform: S(1.14, 0.86), offset: 0.58 }, { transform: S(0.96, 1.05), offset: 0.72 }, { transform: S(1) }], { duration: d - 400, easing: 'ease-in-out' });
    later(ctx, () => airArc(ctx, 76, 1000), 160, ctx.lookTimers);
    later(ctx, () => miniHop(ctx, 34), 1330, ctx.lookTimers);
    later(ctx, () => miniHop(ctx, 18), 1850, ctx.lookTimers);
    const top = headTop(ctx);
    [300, 640, 1000, 1400].forEach((t) => later(ctx, () => { for (let i = 0; i < 6; i++) spark(ctx, top, true); }, t, ctx.lookTimers));
    flash(ctx, 0.5, 1100, pick(SPARK_COLORS));
    later(ctx, () => flash(ctx, 0.34, 800, pick(SPARK_COLORS)), 1300, ctx.lookTimers);
    animatePose(ctx, (u) => ({ roll: baseRoll(ctx) + 14 * Math.sin(TAU * 3 * u) * (1 - u) }), d - 400);
    antWiggle(ctx, d - 400, 30, 200);
    antTip(ctx, 900, 2.2);
  }


  export function cheer(ctx: BotContext) {   // contento: se infla, ojos ^ ^ y rebota dos veces
    ctx.hooks.act(1300); glow(ctx, '#FFD27A', .22, 1300);
    swapEyes(ctx, 'happy', 1300);
    flash(ctx, .22, 1100, '#FFD27A');   // se pone "radiante"
    play(ctx, ctx.el.breath, [{}, { transform:S(1.08,.92), offset:.2 }, { transform:S(.95,1.06), offset:.4 }, { transform:S(1.05,.95), offset:.6 }, { transform:S(1) }],
      { duration:900 * slow(ctx), easing:'ease-in-out' });
    animatePose(ctx, u => ({ roll: 7 * Math.sin(TAU * 1.5 * u) * (1 - u), pitch: -.15 * Math.sin(Math.PI * u) }), 1300);
    later(ctx, () => miniHop(ctx, 18), 320, ctx.lookTimers);
    later(ctx, () => miniHop(ctx, 12), 820, ctx.lookTimers);
  }

  export function wave(ctx: BotContext) { ctx.hooks.act(1500); expr(ctx, 'happy', 1500); animatePose(ctx, u => ({ roll: baseRoll(ctx) + 7 * Math.sin(TAU * 1.5 * u) * (1 - u) }), 1400); if (ctx.shape.id !== 'octopus') miniHop(ctx, 8); }