import { breathe, cloudBubble, gearPath, headTop, miniHop, mk, nod, popIn, showFor, spark, squint, stopLoops } from './actions';
import { blink, eyeSeq, swapEyes } from './eyes';
import { nodYes } from './gestures';
import { flash, lit, tint } from './light';
import { S, TAU } from './math';
import { animatePose, setPose } from './pose-motion';
import { later, loop, play } from './timing';
import { smoothstep } from './track';
import { slideFace, sweatDrop, pump, payoffX, popX } from './work-fx';
import { f2, f3 } from '../data/color';
import type { GfBotWorkRoutine } from '../data/routines';
import { type BotContext } from './context';

/**
 * Las tres rutinas de trabajo que usan las escenas del modo IA (`bot.agent('thinking' | 'tool' | 'loading')`) y sus variantes. Viven en el
 * motor a propósito: el modo IA tiene que verse bien sin pedir nada más. El resto de las rutinas está en `glyphflow/bots/extras`.
 *
 * Son EXAGERADAS a propósito (ver `work-fx.ts`): anticipación, una tensión antes del remate, un remate que se pasa de largo y la cara que
 * viaja entera cuando se mueve la mirada. Cada una cabe en `RUTINA_MS` (state.ts); no llaman a `hooks.act`: las encadena `nextRoutine`.
 */
export type GfBotAgentRoutine = Extract<GfBotWorkRoutine, 'thinking' | 'analyzing' | 'loading'>;

/** Los engranes se aceleran en tres tramos y el cuerpo se pone a temblar de esfuerzo; la idea llega con un foco enorme, un destello, chispas y un brinco. */
function thinking(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.02, 0.98) }], 1500);
  animatePose(ctx, (u) => ({ yaw: 0.5 * Math.sin(TAU * u), pitch: -0.4, roll: 8 * Math.sin(TAU * u) }), 2800, { repeat: true });
  squint(ctx, 0.8);
  const top = headTop(ctx), cx = 152, cy = top - 28;
  const cloud = cloudBubble(ctx, top, cx, cy);
  const g1 = mk(ctx, 'path', { d: gearPath(cx - 2, cy + 1, 5.2, 8), class: 'gear' }, cloud);
  const g2 = mk(ctx, 'path', { d: gearPath(cx + 9, cy - 5, 3.5, 6), class: 'gear gear2' }, cloud);
  [g1, g2].forEach((g) => { g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center'; g.style.opacity = '0'; g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 500, fill: 'forwards' }); });
  const spin = (a: number, b: number): void => {
    loop(ctx, g1, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: a, easing: 'linear' });
    loop(ctx, g2, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: b, easing: 'linear' });
  };
  spin(1800, 1200);
  later(ctx, () => blink(ctx), 1300);
  later(ctx, () => spin(900, 600), 1700); // tramo 2
  later(ctx, () => {
    spin(450, 300);
    pump(ctx, 900); // tramo 3: vibra, se hincha como una olla a presión y se calienta
  }, 2400);
  later(ctx, () => {
    stopLoops(ctx);
    setPose(ctx, { yaw: 0, pitch: -0.34, roll: 0 });
    [g1, g2].forEach((g) => g.animate([{ opacity: 1, transform: S(1) }, { opacity: 0, transform: S(0.2) }], { duration: 160, fill: 'forwards' }));
    const bulb = mk(ctx, 'g', {}, cloud, `<g class="rays">${Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * TAU; return `<path d="M${f2(cx + 1 + Math.cos(a) * 10)} ${f2(cy - 1 + Math.sin(a) * 10)} L${f2(cx + 1 + Math.cos(a) * 17)} ${f2(cy - 1 + Math.sin(a) * 17)}"/>`; }).join('')}</g>
          <circle cx="${cx + 1}" cy="${cy - 2}" r="6.5" class="bulb-glass"/><rect x="${cx - 2}" y="${cy + 4}" width="6" height="4" rx="1.2" class="bulb-base"/>`);
    bulb.style.transformOrigin = `${cx + 1}px ${cy}px`;
    bulb.animate([{ transform: S(0.2), opacity: 0 }, { transform: S(1.9), opacity: 1, offset: 0.4 }, { transform: S(1.5), opacity: 1, offset: 0.62 }, { transform: S(1.7), opacity: 1 }], { duration: 560, easing: 'ease-out', fill: 'forwards' });
    const rays = bulb.querySelector<SVGElement>('.rays')!;
    rays.style.transformOrigin = `${cx + 1}px ${cy - 1}px`;
    rays.animate([{ transform: S(0.5), opacity: 0 }, { transform: S(1.5), opacity: 1, offset: 0.4 }, { transform: S(1.2), opacity: 1 }], { duration: 560, fill: 'forwards' });
    eyeSeq(ctx, [{ transform: S(1) }, { transform: S(1.55, 1.62), offset: 0.25 }, { transform: S(1.42, 1.5), offset: 0.8 }, { transform: S(1) }], 760);
    flash(ctx, 0.6, 1100, '#FFE27A');
    for (let i = 0; i < 8; i++) spark(ctx, top, true);
    later(ctx, () => { setPose(ctx, { pitch: 0 }); miniHop(ctx, 42); swapEyes(ctx, 'happy', 900); }, 340);
    cloud.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 350, delay: 1200, fill: 'forwards' });
  }, 3300);
}

/** Tres signos de interrogación van brotando, la cabeza se ladea casi hasta el hombro, le cae una gota de sudor y al final se encoge de hombros hasta las orejas. */
function doubting(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.01, 0.99) }], 1600);
  const top = headTop(ctx);
  const q = (x: number, size: number, delay: number, rot: number): SVGElement => {
    const t = mk(ctx, 'text', { x, y: top - 10, class: 'qmark', 'text-anchor': 'middle', 'font-size': size });
    t.textContent = '?';
    t.style.transformOrigin = `${x}px ${top - 18}px`;
    t.animate([{ transform: S(0), opacity: 0 }, { transform: S(1.45), opacity: 1, offset: 0.55 }, { transform: S(0.92), opacity: 1, offset: 0.78 }, { transform: S(1), opacity: 1 }], { duration: 520, delay, easing: 'ease-out', fill: 'backwards' });
    loop(ctx, t, [{ transform: `rotate(${-rot}deg)` }, { transform: `rotate(${rot}deg)` }], { duration: 700, direction: 'alternate', easing: 'ease-in-out', delay: delay + 520 });
    return t;
  };
  const qs = [q(100, 40, 0, 14), q(66, 24, 450, 18), q(134, 28, 800, 16)];
  const side = (u: number): number => Math.tanh(3 * Math.sin(TAU * u)) / Math.tanh(3);
  animatePose(ctx, (u) => ({ yaw: 0.5 * side(u), roll: 16 * side(u), pitch: -0.3 }), 2200, { repeat: true });
  showFor(ctx, [ctx.fe.browS[0], ctx.fe.browA[1]], 3900);
  sweatDrop(ctx, 1500, 1300);
  later(ctx, () => sweatDrop(ctx, 0, 1300), 2800);
  later(ctx, () => {
    stopLoops(ctx);
    setPose(ctx, { yaw: 0, roll: 0, pitch: -0.1 });
    qs.forEach((t) => t.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 300, fill: 'forwards' }));
    // se encoge de hombros: sube hasta las orejas, aguanta, y se suelta de golpe
    play(ctx, ctx.el.breath, [{}, { transform: S(0.86, 1.22), offset: 0.22 }, { transform: S(0.86, 1.22), offset: 0.52 }, { transform: S(1.14, 0.86), offset: 0.74 }, { transform: S(0.98, 1.02), offset: 0.88 }, { transform: S(1) }], { duration: 1100, easing: 'ease-in-out' });
    eyeSeq(ctx, [{ transform: S(1) }, { transform: S(1, 0.45), offset: 0.3 }, { transform: S(1, 0.45), offset: 0.6 }, { transform: S(1) }], 900);
    later(ctx, () => { setPose(ctx, { pitch: 0 }); blink(ctx); }, 700);
  }, 3700);
}

/** Ojos cerrados, respiración honda y aros que se abren desde el cuerpo; al final abre los ojos de golpe con la idea. */
function meditating(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.07, 0.93) }], 2000);
  swapEyes(ctx, 'closed', 3500);
  loop(ctx, ctx.el.hop, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-12px)' }], { duration: 2000, direction: 'alternate', easing: 'ease-in-out' });
  loop(ctx, ctx.el.L.lift, [{ opacity: 0 }, { opacity: 0.22 }], { duration: 2000, direction: 'alternate', easing: 'ease-in-out' });
  tint(ctx, { rt: '#CDB8FF' });
  loop(ctx, ctx.el.L.rt, [{ opacity: 0.15 }, { opacity: 0.6 }], { duration: 2000, direction: 'alternate', easing: 'ease-in-out' });
  animatePose(ctx, (u) => ({ roll: 7 * Math.sin(TAU * u), pitch: -0.12 }), 4000, { repeat: true });
  [600, 1700, 2800].forEach((t) => later(ctx, () => {
    const r = mk(ctx, 'circle', { cx: 100, cy: ctx.shape.cy, r: 30, class: 'lens-ring' });
    r.style.stroke = '#CDB8FF';
    r.style.transformOrigin = `100px ${ctx.shape.cy}px`;
    r.animate([{ transform: S(0.6), opacity: 0.9 }, { transform: S(2.6), opacity: 0 }], { duration: 1500, easing: 'ease-out', fill: 'forwards' });
  }, t));
  later(ctx, () => { stopLoops(ctx); setPose(ctx, { roll: 0, pitch: 0 }); payoffX(ctx, { color: '#FFE27A', hop: 34 }); }, 3600);
}

/** Focos que brotan alrededor cada 260 ms, más grandes y más repartidos; cada uno ilumina su lado; al final, un foco gigante. */
function brainstorm(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.03, 0.97) }], 1200);
  animatePose(ctx, (u) => ({ yaw: 0.55 * Math.sin(TAU * u), pitch: -0.3, roll: 5 * Math.sin(TAU * 2 * u) }), 2000, { repeat: true });
  const top = headTop(ctx);
  const bulb = (big?: boolean): void => {
    const x = big ? 100 : 40 + Math.random() * 120, y = big ? top - 30 : top - 4 - Math.random() * 36, r = big ? 14 : 8;
    const g = mk(ctx, 'g', {}, ctx.el.z, `<circle cx="${x}" cy="${y}" r="${r}" class="bulb-glass"/><rect x="${x - r * 0.45}" y="${y + r * 0.85}" width="${r * 0.9}" height="${r * 0.45}" rx="1" class="bulb-base"/>`);
    g.style.transformOrigin = `${x}px ${y}px`;
    g.animate([{ transform: S(0), opacity: 0 }, { transform: S(1.5), opacity: 1, offset: 0.3 }, { transform: S(1), opacity: 1, offset: 0.7 }, { transform: S(0.8), opacity: 0 }], { duration: big ? 1600 : 900, easing: 'ease-out' }).onfinish = () => g.remove();
    const side = x < 80 ? 'rl' : x > 120 ? 'rr' : 'rt';
    tint(ctx, { [side]: '#FFE27A' });
    lit(ctx, side, [{ opacity: 0 }, { opacity: big ? 0.8 : 0.55, offset: 0.3 }, { opacity: 0 }], 650);
  };
  bulb();
  ctx.zTimer = setInterval(bulb, 260);
  later(ctx, () => { clearInterval(ctx.zTimer ?? undefined); ctx.zTimer = null; stopLoops(ctx); setPose(ctx, { yaw: 0, pitch: -0.25 }); bulb(true); payoffX(ctx, { color: '#FFE27A', hop: 38, sparks: 10 }); }, 3300);
}

/** La cabeza barre casi de perfil a perfil con los ojos muy abiertos, que se adelantan a la mirada; retículas saltan donde se detiene y el hallazgo llega con un asentir enorme. */
function scanning(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.012, 0.988) }], 700);
  animatePose(ctx, (u) => ({ yaw: 1.0 * Math.sin(TAU * u), pitch: -0.1 + 0.1 * Math.cos(TAU * 2 * u) }), 2600, { repeat: true, easing: 'linear' });
  ctx.fe.eyeList.forEach((e) => loop(ctx, e, [{ transform: S(1.35, 1.45) }, { transform: S(1.35, 1.45) }], { duration: 1000 }));
  // la mirada se adelanta a la cabeza, y la cara entera (ojos, mejillas y boca) se adelanta con ella
  slideFace(ctx, Array.from({ length: 25 }, (_, i) => { const u = i / 24; return { offset: u, transform: `translateX(${f2(8 * Math.sin(TAU * (u + 0.08)))}px)` }; }), { duration: 2600, easing: 'linear' }, true);
  tint(ctx, { sh: '#8FF3FF' });
  loop(ctx, ctx.el.L.sheen, Array.from({ length: 25 }, (_, i) => { const u = i / 24; return { offset: u, transform: `translateX(${f2(100 + 86 * Math.sin(TAU * u))}px) skewX(-8deg)`, opacity: +f3(0.5 + 0.2 * Math.abs(Math.cos(TAU * u))) }; }), { duration: 2600, easing: 'linear', delay: ctx.spring.duration * 0.6 });
  const ry = ctx.shape.cy - 10;
  const reticle = (x: number, y: number, hold: number, lockRing = false): void => {
    const c = mk(ctx, 'circle', { cx: x, cy: y, r: 11, class: 'lens-ring' });
    c.style.transformOrigin = `${x}px ${y}px`;
    c.animate([{ transform: S(2.4), opacity: 0 }, { transform: S(1), opacity: 1, offset: 0.3 }, { transform: S(1), opacity: 1, offset: hold }, { transform: S(lockRing ? 1.8 : 0.8), opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
  };
  later(ctx, () => reticle(158, ry, 0.7), 650);
  later(ctx, () => reticle(42, ry, 0.7), 1950);
  later(ctx, () => {
    stopLoops(ctx);
    setPose(ctx, { yaw: 0, pitch: 0 });
    eyeSeq(ctx, [{ transform: S(1) }, { transform: S(1.7, 1.8), offset: 0.3 }, { transform: S(1.5, 1.6), offset: 0.8 }, { transform: S(1) }], 760);
    reticle(100, ry, 0.9, true);
    flash(ctx, 0.4, 700, '#8FF3FF');
    later(ctx, () => nodYes(ctx), 250);
    later(ctx, () => { miniHop(ctx, 24); swapEyes(ctx, 'happy', 700); }, 650);
  }, 3700);
}

/** Una lupa más grande rastrea a tirones y se detiene en tres puntos; la cabeza la sigue de verdad; al encontrar, la lupa se agranda sobre el hallazgo y salta un «!». */
function magnifier(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.012, 0.988) }], 800);
  const lens = mk(ctx, 'g', { class: 'lens' }, ctx.el.z, `<circle cx="0" cy="0" r="17" class="lens-glass"/><circle cx="0" cy="0" r="17" class="lens-ring"/><path d="M12 12 L25 25" class="lens-handle"/>`);
  // [fracción del recorrido, x, y]: se queda quieta (dos puntos iguales) en tres sitios
  const P: [number, number, number][] = [[0, 100, 118], [0.14, 60, 100], [0.26, 60, 100], [0.4, 146, 96], [0.52, 146, 96], [0.66, 138, 146], [0.78, 138, 146], [0.9, 62, 140], [1, 100, 118]];
  const at = (u: number): [number, number] => {
    for (let i = 1; i < P.length; i++) {
      if (u <= P[i][0]) { const [a, ax, ay] = P[i - 1], [b, bx, by] = P[i], k = smoothstep(0, 1, (u - a) / (b - a)); return [ax + (bx - ax) * k, ay + (by - ay) * k]; }
    }
    return [100, 118];
  };
  const D = 3100;
  loop(ctx, lens, Array.from({ length: 63 }, (_, i) => { const u = i / 62, [x, y] = at(u); return { offset: u, transform: `translate(${f2(x)}px,${f2(y)}px)` }; }), { duration: D, easing: 'linear' });
  animatePose(ctx, (u) => { const [x, y] = at(u); return { yaw: ((x - 100) / 46) * 0.62, pitch: ((y - 118) / 30) * 0.3 }; }, D, { repeat: true, easing: 'linear' });
  ctx.fe.eyeList.forEach((e) => loop(ctx, e, [{ transform: S(1.3, 1.4) }, { transform: S(1.3, 1.4) }], { duration: 1000 }));
  later(ctx, () => {
    stopLoops(ctx);
    setPose(ctx, { yaw: 0, pitch: 0 });
    lens.animate([{ transform: 'translate(100px,118px) scale(1)', opacity: 1 }, { transform: 'translate(100px,118px) scale(2.5)', opacity: 1, offset: 0.55 }, { transform: 'translate(100px,118px) scale(2.8)', opacity: 0 }], { duration: 800, fill: 'forwards' });
    const ex = mk(ctx, 'text', { x: 100, y: headTop(ctx) - 4, class: 'qmark', 'text-anchor': 'middle', 'font-size': 46 });
    ex.textContent = '!';
    popIn(ctx, ex, 100, headTop(ctx) - 14);
    ex.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 1300, fill: 'forwards' });
    eyeSeq(ctx, [{ transform: S(1) }, { transform: S(1.65, 1.75), offset: 0.3 }, { transform: S(1.45, 1.55), offset: 0.8 }, { transform: S(1) }], 760);
    flash(ctx, 0.4, 700, '#8FF3FF');
    later(ctx, () => nodYes(ctx), 350);
    later(ctx, () => { miniHop(ctx, 26); swapEyes(ctx, 'happy', 700); }, 800);
  }, 3600);
}

/** Una gráfica más grande con barras que se disparan de un extremo a otro; la cara entera sigue las barras; al final, la barra ganadora se pasa de largo. */
function data(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.012, 0.988) }], 900);
  const x0 = 158, y0 = 22, card = mk(ctx, 'g', { class: 'plan' });
  card.style.transformOrigin = `${x0}px ${y0 + 62}px`;
  card.innerHTML = `<rect class="plan-card" x="${x0}" y="${y0}" width="56" height="62" rx="9"/>` + [0, 1, 2].map((i) => `<rect class="bar" x="${x0 + 10 + i * 14}" y="${y0 + 10}" width="9" height="42" rx="2.5" style="transform-origin:${x0 + 14.5 + i * 14}px ${y0 + 52}px"/>`).join('');
  card.animate([{ opacity: 0, transform: 'translateY(10px) scale(.6)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: ctx.spring.duration * 1.1, easing: ctx.spring.easing });
  const bars = [...card.querySelectorAll<SVGElement>('.bar')];
  bars.forEach((bar, i) => loop(ctx, bar, [0.2, 0.95, 0.35, 1, 0.25, 0.8].map((h, k) => ({ offset: k / 5, transform: `scaleY(${[h, 1 - h * 0.7, (h + 0.5) % 1 + 0.1][i]})` })), { duration: 1100, easing: 'ease-in-out', direction: 'alternate' }));
  setPose(ctx, { yaw: 0.6, pitch: -0.12 });
  squint(ctx, 0.78);
  slideFace(ctx, [{ transform: 'translateX(-7px)' }, { transform: 'translateX(-7px)', offset: 0.3 }, { transform: 'translateX(0)', offset: 0.36 }, { transform: 'translateX(0)', offset: 0.63 }, { transform: 'translateX(7px)', offset: 0.7 }, { transform: 'translateX(7px)' }], { duration: 1200, direction: 'alternate' }, true);
  later(ctx, () => {
    const tf = bars.map((b) => getComputedStyle(b).transform);
    stopLoops(ctx);
    bars.forEach((bar, i) => bar.animate([{ transform: tf[i] }, { transform: `scaleY(${[0.4, 1.12, 1][i]})`, offset: 0.55 }, { transform: `scaleY(${[0.4, 0.65, 1][i]})` }], { duration: 700, easing: ctx.spring.easing, fill: 'forwards' }));
    bars[2].classList.add('bar-top');
    later(ctx, () => { nod(ctx, 0.3, 380); blink(ctx); }, 350);
    later(ctx, () => { setPose(ctx, { yaw: 0, pitch: 0 }); payoffX(ctx, { color: '#9CFFB8', hop: 30, sparks: 6 }); }, 950);
    card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 1500, fill: 'forwards' });
  }, 3200);
}

/** Dos tarjetas grandes; la cabeza salta de una a otra seis veces y cada una se infla cuando la mira; suda la duda y elige con un golpe. */
function comparing(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.012, 0.988) }], 900);
  const top = headTop(ctx) - 34;
  const card = (x: number, t: string): SVGElement => {
    const g = mk(ctx, 'g', {}, ctx.el.z, `<rect class="plan-card" x="${x - 18}" y="${top - 20}" width="36" height="40" rx="7"/><text x="${x}" y="${top + 8}" text-anchor="middle" class="cmp-t">${t}</text>`);
    popX(g, x, top);
    return g;
  };
  const A = card(40, 'A'), B = card(160, 'B');
  squint(ctx, 0.72);
  [0, 1, 2, 3, 4, 5].forEach((i) => later(ctx, () => {
    const left = i % 2 === 0;
    setPose(ctx, { yaw: left ? -0.62 : 0.62, pitch: -0.32 });
    (left ? A : B).animate([{ transform: S(1) }, { transform: S(1.25) }, { transform: S(1) }], { duration: 420, composite: 'add' });
    if (i === 3) blink(ctx);
  }, 250 + i * 520));
  sweatDrop(ctx, 1500, 1200);
  later(ctx, () => {
    setPose(ctx, { yaw: 0.62, pitch: -0.32 });
    B.querySelector('rect')!.classList.add('cmp-win');
    A.animate([{ opacity: 1, transform: S(1) }, { opacity: 0.25, transform: 'rotate(-14deg) scale(.85)' }], { duration: 400, fill: 'forwards' });
    B.animate([{ transform: S(1) }, { transform: S(1.5) }, { transform: S(1.25) }], { duration: 520, fill: 'forwards' });
    nod(ctx, 0.32);
    payoffX(ctx, { color: '#9CFFB8', hop: 30, sparks: 6 });
  }, 3500);
  later(ctx, () => setPose(ctx, { yaw: 0, pitch: 0 }), 4300);
}

/** El spinner se acelera en tres tramos y la cara entera dibuja el mismo círculo que él; al llegar al máximo el cuerpo vibra y se calienta; remata en verde. */
function spinning(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.012, 0.988) }], 600);
  ctx.el.spinner.setAttribute('opacity', '1');
  const rot = (ms: number): void => { loop(ctx, ctx.el.spinner, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: ms, easing: 'linear' }); };
  rot(1200);
  animatePose(ctx, (u) => ({ yaw: 0.5 * Math.sin(TAU * u), pitch: -0.3 - 0.18 * Math.cos(TAU * u) }), 1200, { repeat: true });
  slideFace(ctx, Array.from({ length: 25 }, (_, i) => { const u = i / 24, a = TAU * u; return { offset: u, transform: `translate(${f2(6 * Math.sin(a))}px,${f2(-4 * Math.cos(a))}px)` }; }), { duration: 1200, easing: 'linear' }, true);
  tint(ctx, { rt: getComputedStyle(ctx.svg).getPropertyValue('--c1').trim() || '#fff' });
  loop(ctx, ctx.el.L.rt, [{ opacity: 0.25 }, { opacity: 0.8 }], { duration: 500, direction: 'alternate', easing: 'ease-in-out' });
  later(ctx, () => rot(650), 1800);
  later(ctx, () => { rot(340); pump(ctx, 900); }, 2700);
  later(ctx, () => { stopLoops(ctx); ctx.el.spinner.setAttribute('opacity', '0'); setPose(ctx, { yaw: 0, pitch: 0 }); payoffX(ctx, { color: '#B6FFCF', hop: 38, sparks: 8 }); }, 3700);
}

/** Una barra más larga y gruesa que avanza a tirones, con un golpe del cuerpo en cada uno; la cara sigue la punta y la barra se pasa del 100 % antes de asentarse. */
function bar(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.012, 0.988) }], 700);
  const top = headTop(ctx) - 22;
  mk(ctx, 'rect', { x: 46, y: top - 6, width: 108, height: 12, rx: 6, class: 'bar-track' });
  const fill = mk(ctx, 'rect', { x: 46, y: top - 6, width: 108, height: 12, rx: 6, class: 'bar-fill' });
  fill.style.transformOrigin = `46px ${top}px`;
  const prog: [number, number][] = [[0, 0], [0.14, 0.3], [0.2, 0.3], [0.34, 0.34], [0.4, 0.34], [0.52, 0.7], [0.6, 0.72], [0.74, 0.9], [0.8, 0.9], [0.9, 1.06], [0.95, 1], [1, 1]];
  const at = (u: number): number => { for (let i = 1; i < prog.length; i++) if (u <= prog[i][0]) { const [a, pa] = prog[i - 1], [b, pb] = prog[i]; return pa + ((pb - pa) * (u - a)) / (b - a); } return 1; };
  const D = 3400;
  fill.animate(prog.map(([o, v]) => ({ offset: o, transform: `scaleX(${Math.max(v, 0.02)})` })), { duration: D, fill: 'forwards' });
  animatePose(ctx, (u) => ({ yaw: -0.55 + 1.1 * at(u), pitch: -0.32 }), D);
  slideFace(ctx, prog.map(([o, v]) => ({ offset: o, transform: `translateX(${f2(-7 + 14 * v)}px)` })), { duration: D });
  tint(ctx, { rt: getComputedStyle(ctx.svg).getPropertyValue('--c1').trim() || '#fff' });
  lit(ctx, 'rt', prog.map(([o, v]) => ({ offset: o, opacity: +f3(0.1 + v * 0.7) })), D, { easing: 'linear', fill: 'forwards' });
  [0.14, 0.34, 0.52, 0.74, 0.9].forEach((o) => later(ctx, () => { nod(ctx, 0.16, 220); miniHop(ctx, 8); }, o * D));
  later(ctx, () => {
    fill.classList.add('bar-done');
    fill.animate([{ opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }], { duration: 300, iterations: 2 });
    setPose(ctx, { yaw: 0, pitch: 0 });
    payoffX(ctx, { color: '#B6FFCF', hop: 40, sparks: 10 });
  }, D + 100);
}

/** Cinco puntos más grandes orbitan el doble de rápido y la cara entera gira con ellos; tras una tensión, se meten de golpe en el cuerpo. */
function orbit(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.012, 0.988) }], 700);
  const c0 = ctx.shape.cy - 6, n = 5;
  const dots = Array.from({ length: n }, () => mk(ctx, 'circle', { cx: 0, cy: 0, r: 6.5, class: 'orbit-dot' }));
  const D = 1100;
  dots.forEach((d, i) => loop(ctx, d, Array.from({ length: 33 }, (_, k) => {
    const u = k / 32, a = TAU * u + (i * TAU) / n, z = Math.sin(a);
    return { offset: u, transform: `translate(${f2(100 + 96 * Math.cos(a))}px,${f2(c0 + 28 * z - 12 * Math.cos(a))}px) scale(${f3(0.6 + (0.5 * (z + 1)) / 2)})`, opacity: +f3(0.3 + (0.7 * (z + 1)) / 2) };
  }), { duration: D, easing: 'linear' }));
  animatePose(ctx, (u) => ({ yaw: 0.5 * Math.cos(TAU * u), pitch: 0.14 * Math.sin(TAU * u) }), D, { repeat: true });
  slideFace(ctx, Array.from({ length: 25 }, (_, i) => { const u = i / 24, a = TAU * u; return { offset: u, transform: `translate(${f2(5 * Math.cos(a))}px,${f2(3 * Math.sin(a))}px)` }; }), { duration: D, easing: 'linear' }, true);
  later(ctx, () => pump(ctx, 1000), 2200);
  later(ctx, () => {
    const tf = dots.map((d) => getComputedStyle(d).transform);
    stopLoops(ctx);
    setPose(ctx, { yaw: 0, pitch: 0 });
    dots.forEach((d, i) => d.animate([{ transform: tf[i], opacity: 1 }, { transform: `translate(100px,${c0}px) scale(.1)`, opacity: 0 }], { duration: 380, easing: 'ease-in', fill: 'forwards' }));
    later(ctx, () => payoffX(ctx, { color: '#B6FFCF', hop: 40, sparks: 10 }), 330);
  }, 3300);
}

/** Un reloj de arena 1,5× más grande; la arena cae más rápido, suda de impaciencia, lo voltea con un giro de 540° y el cuerpo se tensa antes de que acabe. */
function hourglass(ctx: BotContext): void {
  breathe(ctx, [{ transform: S(1) }, { transform: S(1.012, 0.988) }], 700);
  const top = headTop(ctx) - 30, cx = 100, k = 1.5;
  const g = mk(ctx, 'g', {}, ctx.el.z, `<path class="hg-frame" d="M${cx - 10 * k} ${top - 14 * k} H${cx + 10 * k} L${cx + 2 * k} ${top} L${cx + 10 * k} ${top + 14 * k} H${cx - 10 * k} L${cx - 2 * k} ${top} Z"/>
      <path class="hg-sand hgt" d="M${cx - 8 * k} ${top - 12 * k} H${cx + 8 * k} L${cx} ${top - k} Z"/><path class="hg-sand hgb" d="M${cx - 8 * k} ${top + 12 * k} H${cx + 8 * k} L${cx} ${top + 2 * k} Z"/>
      <rect class="hg-sand" x="${cx - 0.8}" y="${top - k}" width="1.6" height="${13 * k}"/>`);
  g.style.transformOrigin = `${cx}px ${top}px`;
  const tS = g.querySelector<SVGElement>('.hgt')!, bS = g.querySelector<SVGElement>('.hgb')!;
  tS.style.transformOrigin = `${cx}px ${top - k}px`;
  bS.style.transformOrigin = `${cx}px ${top + 12 * k}px`;
  const run = (a: SVGElement, b: SVGElement): void => {
    a.animate([{ transform: S(1) }, { transform: S(0.05) }], { duration: 1100, fill: 'forwards' });
    b.animate([{ transform: S(0.05) }, { transform: S(1) }], { duration: 1100, fill: 'forwards' });
  };
  run(tS, bS);
  animatePose(ctx, (u) => ({ pitch: -0.34 + 0.08 * Math.sin(TAU * u) }), 1400, { repeat: true });
  sweatDrop(ctx, 700, 1200);
  later(ctx, () => {
    g.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(280deg) scale(1.3)', offset: 0.6 }, { transform: 'rotate(540deg) scale(1)' }], { duration: 700, easing: ctx.spring.easing, fill: 'forwards' });
    animatePose(ctx, (u) => ({ pitch: -0.34, roll: 16 * Math.sin(Math.PI * u) }), 700);
    later(ctx, () => run(bS, tS), 700);
  }, 1300);
  later(ctx, () => pump(ctx, 900), 2500);
  later(ctx, () => {
    stopLoops(ctx);
    setPose(ctx, { pitch: 0 });
    g.animate([{ opacity: 1, transform: 'rotate(540deg) scale(1)' }, { opacity: 0, transform: 'rotate(540deg) scale(1.6)' }], { duration: 420, fill: 'forwards' });
    payoffX(ctx, { color: '#B6FFCF', hop: 36, sparks: 8 });
  }, 3600);
}


export const AGENT_RUN: Record<GfBotAgentRoutine, (ctx: BotContext) => void> = { thinking: thinking, analyzing: scanning, loading: spinning };

/** Cada una trae varias versiones: `[etiqueta, correr]`; cada vez que toca sale la siguiente. */
export const AGENT_WORK: Record<GfBotAgentRoutine, [string, (ctx: BotContext) => void][]> = {
  thinking: [['idea', thinking], ['doubting', doubting], ['meditating', meditating], ['brainstorm', brainstorm]],
  analyzing: [['scanning', scanning], ['magnifier', magnifier], ['data', data], ['comparing', comparing]],
  loading: [['spinning', spinning], ['bar', bar], ['orbit', orbit], ['hourglass', hourglass]],
};
