
import { airArc, antenna, flushCheeks, headTop, holdEyes, isRobot, miniHop, mk, mood, puff, shadowFor, showFor, slow, spark, tremble } from './actions';
import { later, play } from './timing';
import { clamp01, easeInOut, S, TAU } from './math';
import { animatePose } from './pose-motion';
import { blink, eyeSeq, lookTo, swapEyes } from './eyes';
import { flash, lit, sweep, tint } from './light';
import { setMouth } from './mouth';
import { f2, f3 } from '../data/color';
import { popX, slideFace, sweatDrop } from './work-fx';
import { type BotContext } from './context';



  export function hop(ctx: BotContext) {
    const d = 720 * slow(ctx); ctx.hooks.act(d);
    play(ctx, ctx.el.hop, [
      { easing:'ease-in-out' },
      { transform:`translateY(0px) ${S(1.14,.84)}`, offset:.2, easing:'cubic-bezier(.2,.7,.3,1)' },
      { transform:`translateY(-54px) ${S(.92,1.1)}`, offset:.5, easing:'cubic-bezier(.6,0,.9,.5)' },
      { transform:`translateY(0px) ${S(1.18,.8)}`, offset:.74, easing:'ease-out' },
      { transform:`translateY(0px) ${S(.96,1.05)}`, offset:.88 },
      { transform:S(1) }
    ], { duration:d });
    shadowFor(ctx, [
      { transform:S(1), opacity:1 }, { transform:S(1.12), offset:.2 },
      { transform:S(.55), opacity:.4, offset:.5 }, { transform:S(1.16), opacity:1, offset:.74 }, { transform:S(1), opacity:1 }
    ], d);
    animatePose(ctx, u => ({ pitch: -.22 * Math.sin(Math.PI * clamp01((u - .2) / .54)) }), d);   // mira hacia arriba en el aire
    // impulso: entrecierra · aire: bien abiertos · caída: se aprietan · y abre
    eyeSeq(ctx, [{ transform:S(1) }, { transform:S(1.05,.5), offset:.2 }, { transform:S(1.14,1.24), offset:.48 },
      { transform:S(1.1,.1), offset:.76 }, { transform:S(1,1.08), offset:.9 }, { transform:S(1) }], d);
  }

  export function doubleHop(ctx: BotContext) {
    const d = 1300 * slow(ctx); ctx.hooks.act(d);
    play(ctx, ctx.el.hop, [
      { easing:'ease-in-out' },
      { transform:`translateY(0px) ${S(1.12,.86)}`, offset:.1, easing:'cubic-bezier(.2,.7,.3,1)' },
      { transform:`translateY(-32px) ${S(.95,1.07)}`, offset:.25, easing:'cubic-bezier(.6,0,.9,.5)' },
      { transform:`translateY(0px) ${S(1.16,.82)}`, offset:.4, easing:'cubic-bezier(.2,.7,.3,1)' },
      { transform:`translateY(-66px) ${S(.9,1.13)}`, offset:.6, easing:'cubic-bezier(.6,0,.9,.5)' },
      { transform:`translateY(0px) ${S(1.2,.78)}`, offset:.8, easing:'ease-out' },
      { transform:`translateY(0px) ${S(.95,1.06)}`, offset:.9 },
      { transform:S(1) }
    ], { duration:d });
    shadowFor(ctx, [
      { transform:S(1) }, { transform:S(.75), opacity:.6, offset:.25 }, { transform:S(1.12), opacity:1, offset:.4 },
      { transform:S(.5), opacity:.35, offset:.6 }, { transform:S(1.18), opacity:1, offset:.8 }, { transform:S(1) }
    ], d);
    animatePose(ctx, u => ({ yaw: .35 * Math.sin(TAU * u) * (1 - u), roll: -6 * Math.sin(TAU * u) * (1 - u) }), d);
    eyeSeq(ctx, [{ transform:S(1) }, { transform:S(1.05,.55), offset:.1 }, { transform:S(1.1,1.18), offset:.25 },
      { transform:S(1.1,.15), offset:.4 }, { transform:S(1.2,1.3), offset:.6 }, { transform:S(1.1,.1), offset:.8 }, { transform:S(1) }], d);
    later(ctx, () => swapEyes(ctx, 'happy', 800), d * .86, ctx.lookTimers);   // aterriza contento ^ ^
  }

  export function somersault(ctx: BotContext) {   // mortal hacia adelante: la cara se va por abajo y vuelve por arriba
    const d = 1250 * slow(ctx); ctx.hooks.act(d);
    play(ctx, ctx.el.hop, [
      { easing:'ease-in-out' },
      { transform:`translateY(0px) ${S(1.2,.78)}`, offset:.16, easing:'cubic-bezier(.2,.7,.3,1)' },
      { transform:`translateY(-84px) ${S(1)}`, offset:.46, easing:'cubic-bezier(.6,0,.9,.5)' },
      { transform:`translateY(0px) ${S(1.22,.78)}`, offset:.78, easing:'ease-out' },
      { transform:`translateY(0px) ${S(.95,1.06)}`, offset:.9 },
      { transform:S(1) }
    ], { duration:d });
    shadowFor(ctx, [
      { transform:S(1) }, { transform:S(1.15), offset:.16 }, { transform:S(.4), opacity:.3, offset:.46 },
      { transform:S(1.2), opacity:1, offset:.78 }, { transform:S(1) }
    ], d);
    animatePose(ctx, u => ({ pitch: TAU * easeInOut(clamp01((u - .18) / .58)) }), d);
    // al pasar boca abajo le pega la luz rebotada del piso
    tint(ctx, { rb:'#FFFFFF' }); lit(ctx, 'rb', [{ opacity:0 }, { opacity:0, offset:.3 }, { opacity:.35, offset:.47 }, { opacity:0, offset:.66 }, { opacity:0 }], d, { easing:'linear' });
    later(ctx, () => eyeSeq(ctx, [{ transform:S(1,.1) }, { transform:S(1.25,1.3), offset:.4 }, { transform:S(1,1), offset:.7 }, { transform:S(1,.08), offset:.82 }, { transform:S(1) }], 700), d * .72, ctx.lookTimers);
  }

  export function cartwheel(ctx: BotContext) {   // rueda: vuelta en el plano, ojos apretados > <
    const d = 1150 * slow(ctx); ctx.hooks.act(d);
    play(ctx, ctx.el.hop, [
      { easing:'ease-in-out' },
      { transform:`translateY(0px) ${S(1.2,.78)}`, offset:.16, easing:'cubic-bezier(.2,.7,.3,1)' },
      { transform:`translateY(-80px) ${S(.95,1.05)}`, offset:.46, easing:'cubic-bezier(.6,0,.9,.5)' },
      { transform:`translateY(0px) ${S(1.22,.78)}`, offset:.78, easing:'ease-out' },
      { transform:`translateY(0px) ${S(.95,1.06)}`, offset:.9 },
      { transform:S(1) }
    ], { duration:d });
    shadowFor(ctx, [
      { transform:S(1) }, { transform:S(1.15), offset:.16 }, { transform:S(.4), opacity:.3, offset:.46 },
      { transform:S(1.2), opacity:1, offset:.78 }, { transform:S(1) }
    ], d);
    animatePose(ctx, u => ({ roll: 360 * easeInOut(clamp01((u - .2) / .54)) }), d);   // 360° = 0°: termina sin salto
    sweep(ctx, d * .5, { from:20, to:180, peak:.4, delay:d * .2 });
    swapEyes(ctx, 'squeeze', d * .62);
    later(ctx, () => eyeSeq(ctx, [{ transform:S(1,.1) }, { transform:S(1.25,1.3), offset:.4 }, { transform:S(1,1), offset:.7 }, { transform:S(1,.08), offset:.82 }, { transform:S(1) }], 700), d * .6, ctx.lookTimers);
  }

  export function sideHop(ctx: BotContext) {   // brinco a la izquierda y de regreso, girando la cabeza hacia donde va
    const d = 1200 * slow(ctx); ctx.hooks.act(d);
    const H = [
      [0, 0, 0, 1, 1], [.08, 0, 0, 1.12, .86], [.25, -20, -32, .94, 1.08], [.42, -40, 0, 1.14, .84],
      [.52, -40, 0, 1, 1], [.6, -40, 0, 1.12, .86], [.77, -20, -32, .94, 1.08], [.92, 0, 0, 1.14, .84], [1, 0, 0, 1, 1]
    ];
    play(ctx, ctx.el.hop, H.map(([o, x, y, sx, sy]) => ({ offset:o, transform:`translate(${x}px,${y}px) ${S(sx, sy)}`, easing:'ease-in-out' })), { duration:d });
    shadowFor(ctx, H.map(([o, x, y]) => ({ offset:o, transform:`translateX(${x}px) scale(${1 + y / 80})`, opacity:1 + y / 60 })), d);
    animatePose(ctx, u => ({ yaw: -.7 * Math.sin(TAU * u), roll: -5 * Math.sin(TAU * u) }), d);
    eyeSeq(ctx, [{ transform:S(1) }, { transform:S(1.12,1.2), offset:.25 }, { transform:S(1.1,.2), offset:.42 }, { transform:S(1), offset:.52 },
      { transform:S(1.12,1.2), offset:.77 }, { transform:S(1.1,.2), offset:.92 }, { transform:S(1) }], d);
  }


  /* ---------- Gestos ---------- */
  export function turn(ctx: BotContext) {   // vuelta completa sobre su eje: la cara se va por un lado y vuelve por el otro
    const d = 1150 * slow(ctx); ctx.hooks.act(d);
    animatePose(ctx, u => ({ yaw: TAU * easeInOut(u) }), d);
    airArc(ctx, 26, d);
    sweep(ctx, d * .5, { from:30, to:175, peak:.35, delay:d * .12 }); sweep(ctx, d * .45, { from:30, to:175, peak:.3, delay:d * .52 });
    later(ctx, () => { eyeSeq(ctx, [{ transform:S(1) }, { transform:S(1.15,1.22), offset:.4 }, { transform:S(1) }], 360); later(ctx, () => blink(ctx), 420, ctx.lookTimers); }, d * .88, ctx.lookTimers);
  }

  const SHAKE_MS = 2000;
  /** La cabeza gira casi de perfil a perfil cuatro veces, con el ceño fruncido, los ojos entrecerrados y la boca apretada. */
  export function shakeNo(ctx: BotContext): void {
    const d = SHAKE_MS * slow(ctx);
    ctx.hooks.act(d);
    animatePose(ctx, (u) => ({ yaw: 0.95 * Math.sin(TAU * 4 * u) * (1 - u * 0.85), roll: 4 * Math.sin(TAU * 4 * u + Math.PI / 2) * (1 - u) }), d);
    showFor(ctx, ctx.fe.browA, d - 300);
    holdEyes(ctx, S(1, 0.5), d - 200);
    setMouth(ctx, 'flat', d - 200);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.06, 0.95), offset: 0.1 }, { transform: S(1.04, 0.97), offset: 0.7 }, { transform: S(1) }], { duration: d, easing: 'ease-in-out' });
  }

  const NOD_MS = 2000;
  /** Tres cabezazos profundos que se van apagando, con el cuerpo cediendo en cada uno y los ojos apretados al bajar; remata con ojos felices y un brinquito. */
  export function nodYes(ctx: BotContext): void {
    const d = NOD_MS * slow(ctx);
    ctx.hooks.act(d);
    animatePose(ctx, (u) => ({ pitch: 0.62 * Math.sin(TAU * 3 * u) * (1 - 0.35 * u) }), d);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.07, 0.93), offset: 0.08 }, { transform: S(1), offset: 0.17 }, { transform: S(1.07, 0.93), offset: 0.42 }, { transform: S(1), offset: 0.5 }, { transform: S(1.06, 0.94), offset: 0.75 }, { transform: S(1) }], { duration: d, easing: 'ease-in-out' });
    [0.08, 0.41, 0.74].forEach((o) => later(ctx, () => eyeSeq(ctx, [{ transform: S(1) }, { transform: S(1, 0.45), offset: 0.4 }, { transform: S(1) }], 300), o * d, ctx.lookTimers));
    setMouth(ctx, 'smile', d);
    later(ctx, () => { swapEyes(ctx, 'happy', 900); miniHop(ctx, 12); }, d * 0.82, ctx.lookTimers);
  }

  const WINK_MS = 1500;
  /** Un guiño de película: se agacha un pelo, guiña con el otro ojo enorme, ladea la cabeza, brilla con un «ting», suelta chispas y se sonroja. */
  export function wink(ctx: BotContext): void {
    const d = WINK_MS;
    ctx.hooks.act(d);
    swapEyes(ctx, isRobot(ctx) ? 'line' : 'happy', d - 200, [1]);
    setMouth(ctx, 'wide', d - 200);
    ctx.fe.eyeList[0].animate([{ transform: S(1) }, { transform: S(1.3, 1.38), offset: 0.25 }, { transform: S(1.3, 1.38), offset: 0.75 }, { transform: S(1) }], { duration: d });
    antenna(ctx, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(20deg)', offset: 0.35 }, { transform: 'rotate(0deg)' }], d);
    animatePose(ctx, (u) => ({ pitch: 0.12 * Math.sin(Math.PI * clamp01(u / 0.25)) - 0.06 * Math.sin(Math.PI * u), yaw: 0.42 * Math.sin(Math.PI * u), roll: -14 * Math.sin(Math.PI * u) }), d);
    later(ctx, () => lit(ctx, 'gloss', [{ transform: S(1), opacity: 1 }, { transform: S(1.9, 1.6), opacity: 1, offset: 0.35 }, { transform: S(1) }], 520), 180, ctx.lookTimers);
    [350, 520].forEach((t) => later(ctx, () => { for (let i = 0; i < 2; i++) spark(ctx, headTop(ctx), false); }, t, ctx.lookTimers));
    later(ctx, () => miniHop(ctx, 8), 300, ctx.lookTimers);
    flushCheeks(ctx, d - 200);
    flash(ctx, 0.25, 700, '#FF9EC7');
  }

  const SURPRISE_MS = 1800;
  /** Se echa hacia atrás de un salto con los ojos a 1,7×, un parpadeo del susto, un «!» enorme y un destello. */
  export function surprise(ctx: BotContext): void {
    const d = SURPRISE_MS * slow(ctx);
    ctx.hooks.act(d);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.07, 0.93), offset: 0.05 }, { transform: S(0.76, 1.34), offset: 0.13 }, { transform: S(1.1, 0.91), offset: 0.3 }, { transform: S(0.96, 1.05), offset: 0.5 }, { transform: S(1) }], { duration: d, easing: 'ease-out' });
    animatePose(ctx, (u) => ({ pitch: -0.45 * Math.sin(Math.PI * clamp01(u / 0.8)) }), d);
    eyeSeq(ctx, [{ transform: S(1) }, { transform: S(1.7, 1.8), offset: 0.08 }, { transform: S(1.45, 1.5), offset: 0.5 }, { transform: S(1, 0.1), offset: 0.72 }, { transform: S(1) }], d);
    later(ctx, () => miniHop(ctx, 34), 40, ctx.lookTimers);
    flash(ctx, 0.4, 700);
    later(ctx, () => {
      const t = headTop(ctx), q = mk(ctx, 'text', { x: 100, y: t - 8, class: 'qmark', 'text-anchor': 'middle', 'font-size': 40 });
      q.textContent = '!';
      popX(q, 100, t - 18, 1.7, 420);
      q.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 1200, fill: 'forwards' });
    }, 80, ctx.lookTimers);
  }

  const DANCE_MS = 3200;
  /** Seis brincos al ritmo (en vez de cuatro), el doble de altura y de squash, la cabeza meneándose y chispas en cada tiempo. */
  export function dance(ctx: BotContext): void {
    const d = DANCE_MS * slow(ctx);
    ctx.hooks.act(d);
    const N = 72, H: Keyframe[] = [], SH: Keyframe[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, b = Math.abs(Math.sin(TAU * 3 * u)), k = Math.pow(1 - b, 6);
      H.push({ offset: u, transform: `translateY(${f2(-30 * b)}px) ${S(f3(1 + 0.18 * k), f3(1 - 0.18 * k))}` });
      SH.push({ offset: u, transform: S(f3(1 - 0.4 * b)), opacity: +f3(1 - 0.5 * b) });
    }
    play(ctx, ctx.el.hop, H, { duration: d });
    shadowFor(ctx, SH, d);
    animatePose(ctx, (u) => ({ yaw: 0.7 * Math.sin(TAU * 3 * u), roll: 14 * Math.sin(TAU * 3 * u), pitch: -0.14 * Math.abs(Math.sin(TAU * 3 * u)) }), d);
    tint(ctx, { rl: '#FF5FA8', rr: '#47E4FF' });
    const beat = (fn: (u: number) => number): Keyframe[] => Array.from({ length: 73 }, (_, i) => { const u = i / 72; return { offset: u, opacity: +f3(fn(u)) }; });
    lit(ctx, 'rl', beat((u) => 1.0 * Math.max(0, Math.sin(TAU * 3 * u)) * Math.min(1, u * 8, (1 - u) * 8)), d, { easing: 'linear' });
    lit(ctx, 'rr', beat((u) => 1.0 * Math.max(0, -Math.sin(TAU * 3 * u)) * Math.min(1, u * 8, (1 - u) * 8)), d, { easing: 'linear' });
    swapEyes(ctx, 'happy', d);
    for (let k = 0; k < 6; k++) later(ctx, () => { for (let i = 0; i < 3; i++) spark(ctx, headTop(ctx), k % 2 === 0); }, ((k + 0.5) / 6) * d, ctx.lookTimers);
  }

  const DIZZY_MS = 3000;
  /** La cabeza dibuja círculos casi del doble de grandes, el cuerpo se tambalea de lado a lado, tres estrellitas le giran encima y la luz le da vueltas. */
  export function dizzy(ctx: BotContext): void {
    const d = DIZZY_MS * slow(ctx);
    ctx.hooks.act(d);
    animatePose(ctx, (u) => {
      const env = Math.sin(Math.PI * u);
      return { yaw: 0.8 * Math.sin(TAU * 2 * u) * env, pitch: 0.5 * Math.cos(TAU * 2 * u) * env, roll: 18 * Math.sin(TAU * 3 * u) * env };
    }, d);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.1, 0.9), offset: 0.25 }, { transform: S(0.92, 1.08), offset: 0.5 }, { transform: S(1.08, 0.92), offset: 0.75 }, { transform: S(1) }], { duration: d, easing: 'ease-in-out' });
    play(ctx, ctx.el.hop, Array.from({ length: 31 }, (_, i) => { const u = i / 30, env = Math.sin(Math.PI * u); return { offset: u, transform: `translateX(${f2(10 * Math.sin(TAU * 2 * u) * env)}px)` }; }), { duration: d, easing: 'linear' });
    swapEyes(ctx, 'squeeze', d * 0.6);
    lit(ctx, 'key', Array.from({ length: 49 }, (_, i) => { const u = i / 48, env = Math.sin(Math.PI * u); return { offset: u, transform: `translate(${f2(52 * Math.cos(TAU * 2 * u) * env)}px,${f2(40 * Math.sin(TAU * 2 * u) * env)}px)` }; }), d, { easing: 'linear' });
    lit(ctx, 'gloss', Array.from({ length: 49 }, (_, i) => { const u = i / 48, env = Math.sin(Math.PI * u); return { offset: u, opacity: +f3(1 - 0.7 * env) }; }), d, { easing: 'linear' });
    later(ctx, () => eyeSeq(ctx, [{ transform: S(1, 0.2) }, { transform: S(1, 0.45), offset: 0.3 }, { transform: S(1, 0.3), offset: 0.55 }, { transform: S(1, 0.5), offset: 0.8 }, { transform: S(1) }], d * 0.45), d * 0.58, ctx.lookTimers);
    // tres estrellitas giran sobre la cabeza
    const t = headTop(ctx);
    [0, 1, 2].forEach((i) => {
      const s = mk(ctx, 'path', { d: 'M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4 Z', class: 'star' });
      s.animate(Array.from({ length: 25 }, (_, k) => { const u = k / 24, a = TAU * u + (i * TAU) / 3; return { offset: u, transform: `translate(${f2(100 + 46 * Math.cos(a))}px,${f2(t - 8 + 11 * Math.sin(a))}px) scale(${f3(0.9 + 0.35 * Math.sin(a))})`, opacity: u < 0.08 ? u / 0.08 : u > 0.9 ? (1 - u) / 0.1 : 1 }; }), { duration: d / 2.4, iterations: 2.4, easing: 'linear', fill: 'forwards' }).onfinish = () => s.remove();
    });
  }

  const ANGRY_MS = 3000;
  /** El ceño se hunde, los ojos se vuelven rendijas, el cuerpo se hincha en latidos rojos, tiembla el doble y echa vapor seis veces por las dos sienes. */
  export function angry(ctx: BotContext): void {
    const d = ANGRY_MS * slow(ctx);
    ctx.hooks.act(d);
    showFor(ctx, ctx.fe.browA, d);
    holdEyes(ctx, S(1.1, 0.45), d);
    setMouth(ctx, 'frown', d - 200);
    animatePose(ctx, (u) => ({ pitch: 0.3 * Math.sin(Math.PI * clamp01(u / 0.9)) }), d);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.1, 0.92), offset: 0.12 }, { transform: S(1.06, 0.95), offset: 0.3 }, { transform: S(1.14, 0.9), offset: 0.55 }, { transform: S(1.1, 0.92), offset: 0.75 }, { transform: S(1) }], { duration: d, easing: 'ease-in-out' });
    later(ctx, () => tremble(ctx, d * 0.6, 5), d * 0.12, ctx.lookTimers);
    mood(ctx, '#FF2E2E', [{ opacity: 0 }, { opacity: 0.45, offset: 0.12 }, { opacity: 0.28, offset: 0.25 }, { opacity: 0.55, offset: 0.4 }, { opacity: 0.3, offset: 0.55 }, { opacity: 0.6, offset: 0.7 }, { opacity: 0 }], d);
    const t = ctx.shape.cy - 58;
    [0.2, 0.32, 0.44, 0.56, 0.68, 0.8].forEach((o, i) => later(ctx, () => { puff(ctx, 62, t + 14); puff(ctx, 138, t + 14); }, d * o + i * 20, ctx.lookTimers));
    later(ctx, () => flash(ctx, 0.35, 700, '#FF2E2E'), d * 0.5, ctx.lookTimers);
  }

  const SAD_MS = 3700;
  /** Un instante de esperanza, el desplome, cinco lágrimas y un sollozo que le sacude el cuerpo. */
  export function sad(ctx: BotContext): void {
    const d = SAD_MS * slow(ctx);
    ctx.hooks.act(d);
    showFor(ctx, ctx.fe.browS, d - 200);
    holdEyes(ctx, S(1.06, 0.62), d - 200);
    setMouth(ctx, 'frown', d - 300);
    slideFace(ctx, [{ transform: 'translateY(0)' }, { transform: 'translateY(6px)', offset: 0.18 }, { transform: 'translateY(6px)', offset: 0.86 }, { transform: 'translateY(0)' }], { duration: d });
    animatePose(ctx, (u) => {
      const e = Math.sin(Math.PI * clamp01(u / 0.96));
      const sob = u > 0.3 && u < 0.85 ? 2.2 * Math.sin(TAU * 4.5 * (u - 0.3)) : 0;
      return { pitch: 0.5 * e, roll: -9 * e + sob * e };
    }, d);
    // sube un pelo (esperanza), se desploma y sufre tres sollozos
    play(ctx, ctx.el.breath, [{}, { transform: S(0.96, 1.06), offset: 0.07 }, { transform: S(1.14, 0.8), offset: 0.26 }, { transform: S(1.1, 0.86), offset: 0.4 }, { transform: S(1.15, 0.78), offset: 0.5 }, { transform: S(1.1, 0.86), offset: 0.6 }, { transform: S(1.15, 0.78), offset: 0.7 }, { transform: S(1.1, 0.86), offset: 0.8 }, { transform: S(1.12, 0.84), offset: 0.9 }, { transform: S(1) }], { duration: d, easing: 'ease-in-out' });
    lit(ctx, 'dim', [{ opacity: 0 }, { opacity: 0.38, offset: 0.2 }, { opacity: 0.38, offset: 0.85 }, { opacity: 0 }], d);
    mood(ctx, '#4B7BFF', [{ opacity: 0 }, { opacity: 0.26, offset: 0.2 }, { opacity: 0.26, offset: 0.85 }, { opacity: 0 }], d);
    lit(ctx, 'gloss', [{ opacity: 1 }, { opacity: 0.45, offset: 0.2 }, { opacity: 0.45, offset: 0.85 }, { opacity: 1 }], d);
    const drop = (tear: Element, delay: number): void => {
      tear.animate([{ transform: 'translateY(0) scale(.7)', opacity: 0 }, { transform: 'translateY(2px) scale(1.25)', opacity: 1, offset: 0.22 }, { transform: 'translateY(40px) scale(1)', opacity: 0 }], { duration: 1100, delay, easing: 'cubic-bezier(.5,0,.9,.6)' });
    };
    [0.22, 0.34, 0.46, 0.58, 0.7].forEach((t, i) => drop(ctx.fe.tears[i % 2], d * t));
  }

  const SICK_MS = 3600;
  /** Se pone verde, se tambalea con toda la cara, le dan tres «hic» que lo doblan, los ojos casi cerrados y le escurren tres gotas de sudor. */
  export function sick(ctx: BotContext): void {
    const d = SICK_MS * slow(ctx);
    ctx.hooks.act(d);
    holdEyes(ctx, S(1, 0.4), d);
    setMouth(ctx, 'wavy', d - 200);
    slideFace(ctx, Array.from({ length: 25 }, (_, i) => { const u = i / 24, e = Math.sin(Math.PI * u); return { offset: u, transform: `translate(${f2(5 * Math.sin(TAU * 1.5 * u) * e)}px,${f2(3 * Math.cos(TAU * 1.5 * u) * e)}px)` }; }), { duration: d });
    animatePose(ctx, (u) => { const e = Math.sin(Math.PI * u); return { roll: 14 * Math.sin(TAU * 1.5 * u) * e, yaw: 0.32 * Math.sin(TAU * 0.75 * u) * e, pitch: 0.22 * e }; }, d);
    play(ctx, ctx.el.breath, [{}, { transform: S(1.04, 0.95), offset: 0.12 }, { transform: S(1.14, 0.86), offset: 0.2 }, { transform: S(1.03, 0.96), offset: 0.3 }, { transform: S(1.14, 0.86), offset: 0.5 }, { transform: S(1.03, 0.96), offset: 0.58 }, { transform: S(1.14, 0.86), offset: 0.72 }, { transform: S(1.03, 0.96), offset: 0.82 }, { transform: S(1) }], { duration: d, easing: 'ease-in-out' });
    mood(ctx, '#62D34E', [{ opacity: 0 }, { opacity: 0.4, offset: 0.15 }, { opacity: 0.55, offset: 0.2 }, { opacity: 0.4, offset: 0.35 }, { opacity: 0.55, offset: 0.5 }, { opacity: 0.4, offset: 0.62 }, { opacity: 0.55, offset: 0.72 }, { opacity: 0 }], d);
    lit(ctx, 'dim', [{ opacity: 0 }, { opacity: 0.22, offset: 0.2 }, { opacity: 0.22, offset: 0.85 }, { opacity: 0 }], d);
    [0.1, 0.3, 0.5].forEach((o) => sweatDrop(ctx, d * o, d * 0.45));
  }

  const DISGUST_MS = 2800;
  /** Se echa hacia atrás con todo el cuerpo y voltea la cara casi de perfil, un ojo cerrado a rendija, la boca ondulada y un escalofrío que lo sacude. */
  export function disgust(ctx: BotContext): void {
    const d = DISGUST_MS * slow(ctx);
    ctx.hooks.act(d);
    holdEyes(ctx, S(1, 0.25), d, [0]);
    holdEyes(ctx, S(1, 0.65), d, [1]);
    showFor(ctx, [ctx.fe.browA[1]], d);
    showFor(ctx, [ctx.fe.browS[0]], d);
    setMouth(ctx, 'wavy', d - 200);
    animatePose(ctx, (u) => { const e = Math.sin(Math.PI * clamp01(u / 0.92)); return { yaw: 0.9 * e, pitch: -0.35 * e, roll: 16 * e }; }, d);
    play(ctx, ctx.el.hop, [{}, { transform: 'translateX(-18px)', offset: 0.2 }, { transform: 'translateX(-18px)', offset: 0.8 }, { transform: 'translateX(0)' }], { duration: d, easing: 'ease-in-out' });
    later(ctx, () => play(ctx, ctx.el.breath, Array.from({ length: 21 }, (_, i) => ({ offset: i / 20, transform: i === 20 ? S(1) : S(f3(i % 2 ? 0.9 : 1.06), f3(i % 2 ? 1.08 : 0.94)) })), { duration: d * 0.4 }), d * 0.2, ctx.lookTimers);
    mood(ctx, '#B5D24A', [{ opacity: 0 }, { opacity: 0.4, offset: 0.2 }, { opacity: 0.4, offset: 0.8 }, { opacity: 0 }], d);
    later(ctx, () => miniHop(ctx, 12), d * 0.1, ctx.lookTimers);
    sweatDrop(ctx, d * 0.3, d * 0.4);
  }

  const FEAR_MS = 3200;
  /** Los ojos se le salen (1,55×), se encoge al 78 % temblando y se aparta hacia un lado, con la boca ondulada, la luz fría y tres gotas de sudor. */
  export function fear(ctx: BotContext): void {
    const d = FEAR_MS * slow(ctx);
    ctx.hooks.act(d);
    showFor(ctx, ctx.fe.browS, d);
    holdEyes(ctx, S(1.55, 1.65), d);
    setMouth(ctx, 'wavy', d - 200);
    play(ctx, ctx.el.breath, [{}, { transform: S(0.78, 0.78), offset: 0.1 }, ...Array.from({ length: 12 }, (_, i) => ({ offset: 0.14 + i * 0.06, transform: i % 2 ? S(0.8, 0.77) : S(0.76, 0.8) })), { transform: S(0.78, 0.78), offset: 0.88 }, { transform: S(1) }], { duration: d, easing: 'ease-out' });
    animatePose(ctx, (u) => { const e = Math.sin(Math.PI * clamp01(u / 0.9)); return { yaw: -0.8 * e, pitch: -0.2 * e }; }, d);
    play(ctx, ctx.el.hop, [{}, { transform: 'translateX(16px)', offset: 0.18 }, { transform: 'translateX(16px)', offset: 0.85 }, { transform: 'translateX(0)' }], { duration: d, easing: 'ease-out' });
    later(ctx, () => tremble(ctx, d * 0.75, 4.5, 30), d * 0.1, ctx.lookTimers);
    lit(ctx, 'dim', [{ opacity: 0 }, { opacity: 0.3, offset: 0.12 }, { opacity: 0.3, offset: 0.85 }, { opacity: 0 }], d);
    mood(ctx, '#5A86FF', [{ opacity: 0 }, { opacity: 0.3, offset: 0.12 }, { opacity: 0.14, offset: 0.3 }, { opacity: 0.34, offset: 0.34 }, { opacity: 0.18, offset: 0.6 }, { opacity: 0.3, offset: 0.64 }, { opacity: 0 }], d);
    [0.15, 0.35, 0.55].forEach((o) => sweatDrop(ctx, d * o, d * 0.4));
  }

  const BORED_MS = 3800;
  /** Los párpados a una rendija, voltea la cara casi de perfil, un suspiro inmenso (inhala, aguanta, se desinfla), un bostezo y tres puntos suspensivos. */
  export function bored(ctx: BotContext): void {
    const d = BORED_MS * slow(ctx);
    ctx.hooks.act(d);
    holdEyes(ctx, S(1, 0.3), d);
    animatePose(ctx, (u) => { const e = Math.sin(Math.PI * clamp01(u / 0.92)); return { yaw: 0.9 * e, pitch: 0.2 * e, roll: 6 * e }; }, d);
    play(ctx, ctx.el.breath, [{}, { transform: S(0.93, 1.1), offset: 0.25 }, { transform: S(0.93, 1.1), offset: 0.42 }, { transform: S(1.14, 0.86), offset: 0.58 }, { transform: S(1.12, 0.88), offset: 0.85 }, { transform: S(1) }], { duration: d, easing: 'ease-in-out' });
    later(ctx, () => eyeSeq(ctx, [{ transform: S(1, 0.3) }, { transform: S(1, 0.05), offset: 0.5 }, { transform: S(1, 0.3) }], 800), d * 0.45, ctx.lookTimers);
    later(ctx, () => { setMouth(ctx, 'open', 900); swapEyes(ctx, 'squeeze', 900); }, d * 0.5, ctx.lookTimers);
    lit(ctx, 'dim', [{ opacity: 0 }, { opacity: 0.2, offset: 0.25 }, { opacity: 0.2, offset: 0.85 }, { opacity: 0 }], d);
    lit(ctx, 'gloss', [{ opacity: 1 }, { opacity: 0.5, offset: 0.25 }, { opacity: 0.5, offset: 0.85 }, { opacity: 1 }], d);
    const t = headTop(ctx);
    [0, 1, 2].forEach((i) => later(ctx, () => {
      const cx = 138 + i * 15, cy = t - 12 - i * 3, dot = mk(ctx, 'circle', { cx, cy, r: 3.8, class: 'orbit-dot' });
      popX(dot, cx, cy, 1.5, 360);
      dot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: d * 0.55, fill: 'forwards' });
    }, 600 + i * 320, ctx.lookTimers));
  }

  export function lookAround(ctx: BotContext) {
    ctx.hooks.act(1400); lookTo(ctx, -1);
    eyeSeq(ctx, [{ transform:S(1) }, { transform:S(1.12,1.18), offset:.2 }, { transform:S(1,1), offset:.45 }, { transform:S(1.12,1.18), offset:.7 }, { transform:S(1) }], 1400);
    later(ctx, () => lookTo(ctx, 1), 700, ctx.lookTimers); later(ctx, () => { lookTo(ctx, 0); blink(ctx); }, 1400, ctx.lookTimers);
  }

  /** Aparece de golpe: el cuerpo se infla desde .82 con el resorte y los ojos se abren. */
  export function pop(ctx: BotContext) {
    if (ctx.reduce) return;
    ctx.running.get(ctx.el.hop)?.cancel();
    ctx.running.set(ctx.el.hop, ctx.el.hop.animate([{ transform:S(.82) }, { transform:S(1) }], { duration: ctx.spring.duration, easing: ctx.spring.easing }));
    eyeSeq(ctx, [{ transform:S(1,.1) }, { transform:S(1.15,1.2), offset:.4 }, { transform:S(1) }], 450);
  }
