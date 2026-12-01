import { gfBotKit as kit, type GfBotInternalContext as BotContext } from 'glyphflow/bots';

/**
 * Las rutinas de trabajo de escribir, crear y planear (cuatro variantes cada una), EXAGERADAS a propósito: objetos más grandes y con rebote al
 * entrar, la pose y los ojos más lejos, una tensión antes del remate y un remate que se pasa de largo. La cara viaja entera
 * (`kit.internal.slideFace`) cuando se mueve la mirada: con los ojos solos, las mejillas se quedan atrás. Cada una cabe en `RUTINA_MS` del motor
 * y no llama a `hooks.act`: las encadena `nextRoutine`.
 */

/** La base de «escribiendo», exagerada: los puntos saltan más alto, la cara entera lee de lado a lado y la luz de la pantalla parpadea más fuerte. */
function typingBase(ctx: BotContext, speed = 1): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.035, 0.965) }], 420 / speed);
  ctx.el.dots.setAttribute('opacity', '1');
  ctx.el.dotList.forEach((d, i) => kit.internal.loop(ctx, d, [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)', offset: 0.3 }, { transform: 'translateY(0)', offset: 0.6 }, { transform: 'translateY(0)' }], { duration: 900 / speed, delay: (i * 130) / speed, easing: 'ease-in-out' }));
  kit.internal.setPose(ctx, { pitch: 0.2 });
  kit.internal.slideFace(ctx, [{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)', offset: 0.15 }, { transform: 'translateX(-9px)', offset: 0.45 }, { transform: 'translateX(9px)', offset: 0.6 }, { transform: 'translateX(9px)', offset: 0.9 }, { transform: 'translateX(0)' }], { duration: 1500 / speed, easing: 'ease-in-out' }, true);
  kit.internal.squint(ctx, 0.66);
  kit.internal.tint(ctx, { rb: '#86E9FF' });
  kit.internal.loop(ctx, ctx.el.L.rb, [{ opacity: 0.5 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0.4, offset: 0.45 }, { opacity: 0.85, offset: 0.7 }, { opacity: 0.5 }], { duration: 900 / speed, easing: 'steps(1, end)' });
}

/** Una hoja más grande con renglones más largos; cada tecla le da un golpe al cuerpo y al final de cada renglón la cara regresa de golpe; la hoja se firma con una palomita. */
export function tapping(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.02, 0.98) }], 700);
  kit.internal.setPose(ctx, { yaw: 0.5, pitch: 0.12 });
  kit.internal.squint(ctx, 0.7);
  const x0 = 156, y0 = 22, W = [40, 34, 24];
  const doc = kit.internal.mk(ctx, 'g', { class: 'plan' });
  doc.innerHTML = `<rect class="plan-card" x="${x0}" y="${y0}" width="56" height="66" rx="8"/><rect class="doc-title" x="${x0 + 8}" y="${y0 + 9}" width="26" height="5" rx="2.5"/>` +
    W.map((w, i) => `<rect class="doc-line" x="${x0 + 8}" y="${y0 + 24 + i * 11}" width="${w}" height="3.6" rx="1.8" style="transform-origin:${x0 + 8}px ${y0 + 25.8 + i * 11}px;transform:scaleX(0)"/>`).join('') +
    `<rect class="caret" x="${x0 + 8}" y="${y0 + 21}" width="2" height="8.5" rx="1"/>`;
  kit.internal.popX(doc, x0 + 28, y0 + 66);
  const lines = [...doc.querySelectorAll<SVGElement>('.doc-line')], caret = doc.querySelector<SVGElement>('.caret')!;
  kit.internal.loop(ctx, caret, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'steps(1, end)' });
  const L = 700, GAP = 140, T0 = 380, total = 3 * (L + GAP);
  // una sola animación de la cara para todos los renglones: lee hacia la derecha y, al terminar cada uno, regresa de golpe
  const read: Keyframe[] = [{ offset: 0, transform: 'translateX(0)' }];
  W.forEach((_, i) => {
    const a = (T0 + i * (L + GAP)) / (T0 + total), b = (T0 + i * (L + GAP) + L) / (T0 + total);
    read.push({ offset: a, transform: 'translateX(-9px)' }, { offset: b, transform: 'translateX(9px)' });
  });
  read.push({ offset: 1, transform: 'translateX(0)' });
  kit.internal.slideFace(ctx, read, { duration: T0 + total, easing: 'linear' });
  lines.forEach((ln, i) => {
    const w = W[i], keys = Math.round(w / 3), t0 = T0 + i * (L + GAP);
    kit.later(ctx, () => {
      ln.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: L, easing: `steps(${keys}, end)`, fill: 'forwards' });
      caret.animate([{ transform: `translate(0px,${i * 11}px)` }, { transform: `translate(${w}px,${i * 11}px)` }], { duration: L, easing: `steps(${keys}, end)`, fill: 'forwards' });
      kit.internal.play(ctx, ctx.el.breath, [{}, ...Array.from({ length: keys * 2 }, (_, k) => ({ offset: (k + 1) / (keys * 2 + 1), transform: k % 2 ? kit.S(1) : kit.S(1.05, 0.95) })), { transform: kit.S(1) }], { duration: L });
      kit.internal.tint(ctx, { rb: '#86E9FF' });
      kit.internal.lit(ctx, 'rb', Array.from({ length: keys + 1 }, (_, k) => ({ offset: k / keys, opacity: k % 2 ? 0.7 : 0.4 })), L, { easing: 'steps(1, end)' });
    }, t0);
    kit.later(ctx, () => { kit.internal.setPose(ctx, { yaw: 0.72, pitch: 0.12 }); kit.later(ctx, () => kit.internal.setPose(ctx, { yaw: 0.5, pitch: 0.12 }), 130); }, t0 + L + 20); // retorno de carro: la cabeza da un tirón
  });
  kit.later(ctx, () => {
    kit.internal.stopLoops(ctx);
    caret.style.visibility = 'hidden';
    const mark = kit.internal.mk(ctx, 'path', { d: `M${x0 + 38} ${y0 + 10} L${x0 + 42} ${y0 + 14} L${x0 + 49} ${y0 + 5}`, class: 'plan-mark', 'stroke-dasharray': 18, 'stroke-dashoffset': 18 }, doc);
    mark.animate([{ strokeDashoffset: 18 }, { strokeDashoffset: 0 }], { duration: 260, fill: 'forwards' });
    kit.internal.setPose(ctx, { yaw: 0, pitch: 0 });
    doc.animate([{ transform: kit.S(1) }, { transform: kit.S(1.18) }, { transform: kit.S(1) }], { duration: 380 });
    kit.internal.payoffX(ctx, { color: '#86E9FF', hop: 28, sparks: 6 });
    doc.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 350, delay: 900, fill: 'forwards' });
  }, T0 + total + 80);
}

/** Teclea a una velocidad de locura: el cuerpo se sacude, suda, y remata con un «enter» que lo hace saltar. */
export function rushing(ctx: BotContext): void {
  typingBase(ctx, 2.6);
  const bump = (n: number): Keyframe[] => [{}, ...Array.from({ length: n }, (_, i) => ({ offset: (i + 1) / (n + 1), transform: i % 2 ? kit.S(1.05, 0.95) : kit.S(1) })), { transform: kit.S(1) }];
  kit.internal.play(ctx, ctx.el.breath, bump(16), { duration: 1700 });
  kit.later(ctx, () => kit.internal.play(ctx, ctx.el.breath, bump(16), { duration: 1600 }), 1800);
  kit.internal.animatePose(ctx, (u) => ({ pitch: 0.2, yaw: 0.12 * Math.sin(kit.internal.TAU * 8 * u) }), 3300);
  kit.internal.sweatDrop(ctx, 1200, 1300);
  kit.later(ctx, () => kit.internal.sweatDrop(ctx, 0, 1300), 2400);
  kit.later(ctx, () => {
    kit.internal.stopLoops(ctx);
    ctx.el.dots.setAttribute('opacity', '0');
    kit.internal.setPose(ctx, { pitch: 0, yaw: 0 });
    kit.internal.miniHop(ctx, 34);
    kit.internal.blink(ctx);
    kit.internal.flash(ctx, 0.4, 700, '#86E9FF');
    for (let i = 0; i < 6; i++) kit.internal.spark(ctx, kit.internal.headTop(ctx), true);
  }, 3500);
}

/** Escribe, se detiene, se frustra (ceño, rojo, suspiro hondo y sudor), borra, y vuelve a escribir más rápido hasta que le sale. */
export function fixing(ctx: BotContext): void {
  typingBase(ctx, 1);
  kit.later(ctx, () => {
    kit.internal.stopLoops(ctx);
    ctx.el.dotList.slice().reverse().forEach((d, i) => d.animate([{ opacity: 1, transform: kit.S(1) }, { opacity: 0, transform: kit.S(0.2) }], { duration: 180, delay: i * 160, fill: 'forwards' }));
    kit.internal.showFor(ctx, ctx.fe.browA, 1700);
    kit.internal.holdEyes(ctx, kit.S(1, 0.5), 1700);
    kit.internal.mood(ctx, '#FF6A5C', [{ opacity: 0 }, { opacity: 0.3, offset: 0.25 }, { opacity: 0.3, offset: 0.8 }, { opacity: 0 }], 1700);
    kit.internal.animatePose(ctx, (u) => ({ pitch: 0.14, yaw: 0.5 * Math.sin(kit.internal.TAU * 2.5 * u) * (1 - u) }), 1300);
    kit.internal.play(ctx, ctx.el.breath, [{}, { transform: kit.S(1.1, 0.9), offset: 0.3 }, { transform: kit.S(1.1, 0.9), offset: 0.55 }, { transform: kit.S(0.96, 1.05), offset: 0.8 }, { transform: kit.S(1) }], { duration: 1300, easing: 'ease-in-out' });
    kit.internal.sweatDrop(ctx, 100, 1400);
  }, 1400);
  kit.later(ctx, () => { ctx.el.dotList.forEach((d) => d.getAnimations().forEach((a) => a.cancel())); typingBase(ctx, 1.6); }, 3200);
  kit.later(ctx, () => { kit.internal.stopLoops(ctx); ctx.el.dots.setAttribute('opacity', '0'); kit.internal.setPose(ctx, { pitch: 0, yaw: 0 }); kit.internal.blink(ctx); kit.internal.payoffX(ctx, { color: '#86E9FF', hop: 26, sparks: 5 }); }, 4300);
}

/** Escribe, se agacha como un lanzador, tira un avión de papel mucho más grande que cruza todo el escenario dejando chispas, y lo sigue con la cabeza. */
export function sending(ctx: BotContext): void {
  typingBase(ctx, 1.6);
  kit.later(ctx, () => {
    kit.internal.stopLoops(ctx);
    ctx.el.dots.setAttribute('opacity', '0');
    const top = kit.internal.headTop(ctx);
    kit.internal.play(ctx, ctx.el.breath, [{}, { transform: kit.S(1.14, 0.86), offset: 0.25 }, { transform: kit.S(0.86, 1.16), offset: 0.5 }, { transform: kit.S(1) }], { duration: 520, easing: 'ease-in-out' });
    kit.later(ctx, () => {
      const plane = kit.internal.mk(ctx, 'g', { class: 'plane' }, ctx.el.z, `<path d="M-11 0 L12 -7 L-2 8 Z"/><path d="M-2 8 L0 1 L12 -7" class="plane-fold"/>`);
      plane.animate(Array.from({ length: 31 }, (_, i) => {
        const u = i / 30;
        return { offset: u, transform: `translate(${kit.internal.f2(108 + 150 * u)}px,${kit.internal.f2(top + 8 - 70 * Math.sin(Math.PI * u * 0.8) - 18 * u)}px) rotate(${kit.internal.f2(-20 + 40 * u)}deg) scale(${kit.internal.f3(1.5 - 0.85 * u)})`, opacity: u > 0.85 ? +kit.internal.f3((1 - u) / 0.15) : 1 };
      }), { duration: 1500, easing: 'ease-in', fill: 'forwards' });
      kit.internal.animatePose(ctx, (u) => ({ yaw: 0.2 + 0.6 * u, pitch: -0.12 - 0.36 * u }), 1500);
      kit.internal.miniHop(ctx, 18);
      [200, 420, 640, 860].forEach((t) => kit.later(ctx, () => kit.internal.spark(ctx, top, false), t));
    }, 260);
  }, 1800);
  kit.later(ctx, () => { kit.internal.setPose(ctx, { yaw: 0, pitch: 0 }); kit.internal.payoffX(ctx, { color: '#86E9FF', hop: 30, sparks: 6 }); }, 3700);
}

/** Chispas cada 170 ms de dos en dos, los ojos laten más grandes y el cuerpo se tensa; remata con veinte chispas y un brinco altísimo. */
export function sparks(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.05, 0.95) }], 260);
  kit.internal.animatePose(ctx, (u) => ({ yaw: 0.5 * Math.sin(kit.internal.TAU * u), pitch: -0.24, roll: 9 * Math.sin(kit.internal.TAU * 2 * u) }), 1500, { repeat: true });
  ctx.fe.eyeList.forEach((e) => kit.internal.loop(ctx, e, [{ transform: kit.S(1.2, 1.28) }, { transform: kit.S(1.4, 1.5) }], { duration: 260, direction: 'alternate', easing: 'ease-in-out' }));
  const top = ctx.shape.cy - 62;
  kit.internal.spark(ctx, top);
  ctx.zTimer = setInterval(() => { kit.internal.spark(ctx, top); kit.internal.spark(ctx, top); }, 170);
  kit.later(ctx, () => kit.internal.pump(ctx, 800), 2600);
  kit.later(ctx, () => {
    clearInterval(ctx.zTimer ?? undefined);
    ctx.zTimer = null;
    kit.internal.stopLoops(ctx);
    kit.internal.setPose(ctx, { yaw: 0, pitch: 0, roll: 0 });
    kit.internal.payoffX(ctx, { color: kit.internal.pick(kit.internal.SPARK_COLORS), hop: 46, sparks: 20 });
  }, 3500);
}

/** Pinceladas el doble de gruesas y largas, que se pintan cada 240 ms por todo alrededor; la cabeza se mece de lado a lado con cada trazo. */
export function painting(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.04, 0.96) }], 500);
  kit.internal.animatePose(ctx, (u) => ({ yaw: 0.55 * Math.sin(kit.internal.TAU * u), roll: 12 * Math.sin(kit.internal.TAU * u), pitch: -0.2 }), 1800, { repeat: true });
  ctx.fe.eyeList.forEach((e) => kit.internal.loop(ctx, e, [{ transform: kit.S(1.15, 1.2) }, { transform: kit.S(1.3, 1.38) }], { duration: 420, direction: 'alternate' }));
  const top = kit.internal.headTop(ctx);
  let k = 0;
  const stroke = (): void => {
    const c = kit.internal.SPARK_COLORS[k++ % kit.internal.SPARK_COLORS.length], x = 30 + Math.random() * 140, y = top - 10 + Math.random() * 26, w = 34 + Math.random() * 30, up = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 10);
    const s = kit.internal.mk(ctx, 'path', { d: `M${x - w / 2} ${y} Q${x} ${y + up} ${x + w / 2} ${y}`, stroke: c, 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none', 'stroke-dasharray': w * 1.3, 'stroke-dashoffset': w * 1.3 });
    s.animate([{ strokeDashoffset: w * 1.3, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.4 }, { strokeDashoffset: 0, opacity: 0 }], { duration: 1300, easing: 'ease-out' }).onfinish = () => s.remove();
    kit.internal.tint(ctx, k % 2 ? { rl: c } : { rr: c });
    kit.internal.lit(ctx, k % 2 ? 'rl' : 'rr', [{ opacity: 0 }, { opacity: 0.8, offset: 0.3 }, { opacity: 0 }], 700);
  };
  stroke();
  ctx.zTimer = setInterval(stroke, 240);
  kit.later(ctx, () => { clearInterval(ctx.zTimer ?? undefined); ctx.zTimer = null; kit.internal.stopLoops(ctx); kit.internal.setPose(ctx, { yaw: 0, roll: 0, pitch: 0 }); kit.internal.payoffX(ctx, { color: kit.internal.pick(kit.internal.SPARK_COLORS), hop: 44, sparks: 16 }); }, 3500);
}

/** Cinco bloques más grandes que caen con un golpe que sacude el suelo; con cada uno asiente; la torre se bambolea y aguanta. */
export function building(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.012, 0.988) }], 800);
  kit.internal.setPose(ctx, { yaw: 0.6, pitch: 0.18 });
  kit.internal.squint(ctx, 0.8);
  const blocks: SVGElement[] = [];
  for (let i = 0; i < 5; i++) {
    kit.later(ctx, () => {
      const x = 172 + (i % 2 ? 4 : -2), y = 172 - i * 22;
      const blk = kit.internal.mk(ctx, 'rect', { x, y, width: 22, height: 22, rx: 5, fill: kit.internal.SPARK_COLORS[i % kit.internal.SPARK_COLORS.length], class: 'block' }, ctx.el.world);
      blk.style.transformOrigin = `${x + 11}px ${y + 22}px`;
      blocks.push(blk);
      blk.animate([{ transform: 'translateY(-120px)', opacity: 0 }, { transform: 'translateY(-120px)', opacity: 1, offset: 0.05 }, { transform: 'translateY(0)', offset: 0.55, easing: 'ease-out' }, { transform: 'translateY(0) scale(1.3,.7)', offset: 0.68 }, { transform: 'translateY(-8px) scale(.9,1.12)', offset: 0.82 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.5,0,.9,.5)' });
      kit.later(ctx, () => { kit.internal.tremble(ctx, 220, 3); kit.internal.nod(ctx, 0.3, 280); kit.internal.play(ctx, ctx.el.breath, [{}, { transform: kit.S(1.08, 0.92), offset: 0.4 }, { transform: kit.S(1) }], { duration: 300 }); kit.internal.blink(ctx); }, 340);
    }, 400 + i * 600);
  }
  kit.later(ctx, () => {
    kit.internal.stopLoops(ctx);
    kit.internal.setPose(ctx, { yaw: 0, pitch: 0 });
    blocks.forEach((blk, i) => blk.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${(i % 2 ? 1 : -1) * (6 + i * 2.5)}deg)` }, { transform: `rotate(${(i % 2 ? -1 : 1) * (4 + i)}deg)` }, { transform: 'rotate(0deg)' }], { duration: 800, delay: i * 50 }));
    kit.later(ctx, () => kit.internal.payoffX(ctx, { color: '#FFD24A', hop: 40, sparks: 10 }), 650);
  }, 3500);
}

/** Rebota al doble de ritmo con el doble de amplitud, las notas son más grandes y salen de a dos; la cabeza se menea 14°; remata con fuegos artificiales. */
export function composing(ctx: BotContext): void {
  kit.internal.loop(ctx, ctx.el.hop, [{ transform: 'translateY(0px)' }, { transform: `translateY(-14px) ${kit.S(0.96, 1.06)}`, offset: 0.5, easing: 'ease-out' }, { transform: 'translateY(0px)' }], { duration: 440, easing: 'ease-in' });
  kit.internal.breathe(ctx, [{ transform: kit.S(1.06, 0.94) }, { transform: kit.S(1) }], 220);
  kit.internal.animatePose(ctx, (u) => ({ yaw: 0.4 * Math.sin(kit.internal.TAU * u), roll: 14 * Math.sin(kit.internal.TAU * u) }), 880, { repeat: true });
  kit.internal.swapEyes(ctx, 'happy', 3700);
  const top = kit.internal.headTop(ctx);
  let k = 0;
  const note = (): void => {
    const c = kit.internal.SPARK_COLORS[k++ % kit.internal.SPARK_COLORS.length], x = 40 + Math.random() * 120, dx = (Math.random() - 0.5) * 70;
    const t = kit.internal.mk(ctx, 'text', { x, y: top, class: 'note-t', 'text-anchor': 'middle', 'font-size': 26 + Math.random() * 12, fill: c });
    t.textContent = k % 2 ? '♪' : '♫';
    t.style.transformOrigin = `${x}px ${top}px`;
    t.animate([{ transform: 'translate(0,0)', opacity: 0 }, { transform: `translate(${dx * 0.3}px,-16px) scale(1.4)`, opacity: 1, offset: 0.25 }, { transform: `translate(${dx}px,-70px) rotate(${dx}deg)`, opacity: 0 }], { duration: 1500, easing: 'ease-out' }).onfinish = () => t.remove();
    kit.internal.tint(ctx, { rt: c });
    kit.internal.lit(ctx, 'rt', [{ opacity: 0.15 }, { opacity: 0.65, offset: 0.2 }, { opacity: 0.15 }], 440);
  };
  note();
  ctx.zTimer = setInterval(note, 300);
  kit.later(ctx, () => { clearInterval(ctx.zTimer ?? undefined); ctx.zTimer = null; kit.internal.stopLoops(ctx); kit.internal.setPose(ctx, { yaw: 0, roll: 0 }); kit.internal.payoffX(ctx, { color: kit.internal.pick(kit.internal.SPARK_COLORS), hop: 44, sparks: 14 }); }, 3700);
}

/** Una lista de cuatro pendientes en una tarjeta más grande; cada casilla se infla al palomearse y un sello enorme cae con un golpe que sacude todo. */
export function list(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.015, 0.985) }], 900);
  const x0 = 154, y0 = 14, LW = [28, 22, 17, 24];
  const card = kit.internal.mk(ctx, 'g', { class: 'plan' });
  card.innerHTML = `<rect class="plan-card" x="${x0}" y="${y0}" width="58" height="82" rx="9"/><rect class="doc-title" x="${x0 + 9}" y="${y0 + 9}" width="26" height="5" rx="2.5"/>` +
    LW.map((w, i) => {
      const y = y0 + 22 + i * 14;
      return `<rect class="plan-box" x="${x0 + 9}" y="${y}" width="11" height="11" rx="3" style="transform-box:fill-box;transform-origin:center"/>
        <rect class="doc-line" x="${x0 + 24}" y="${y + 3.5}" width="${w}" height="3.6" rx="1.8" style="transform-origin:${x0 + 24}px ${y + 5.3}px;transform:scaleX(0)"/>
        <rect class="strike" x="${x0 + 22.5}" y="${y + 4.6}" width="${w + 3}" height="1.5" style="transform-origin:${x0 + 22.5}px ${y + 5.3}px;transform:scaleX(0)"/>
        <path class="plan-mark" d="M${x0 + 10.8} ${y + 5.5} L${x0 + 14} ${y + 8.5} L${x0 + 19.5} ${y + 2}" stroke-dasharray="16" stroke-dashoffset="16"/>`;
    }).join('');
  card.style.transformOrigin = `${x0}px ${y0 + 82}px`;
  card.animate([{ opacity: 0, transform: 'translateY(12px) rotate(10deg) scale(.6)' }, { opacity: 1, transform: 'rotate(-5deg) scale(1.1)', offset: 0.7 }, { opacity: 1, transform: 'rotate(-3deg)' }], { duration: ctx.spring.duration * 1.1, easing: ctx.spring.easing, fill: 'forwards' });
  const q = (sel: string): SVGElement[] => [...card.querySelectorAll<SVGElement>(sel)];
  const lines = q('.doc-line'), strikes = q('.strike'), marks = q('.plan-mark'), boxes = q('.plan-box');
  kit.internal.setPose(ctx, { yaw: 0.55, pitch: -0.26 });
  kit.internal.squint(ctx, 0.84);
  lines.forEach((ln, i) => kit.later(ctx, () => {
    ln.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 260, easing: 'steps(6, end)', fill: 'forwards' });
    kit.internal.setPose(ctx, { yaw: 0.55, pitch: -0.26 + i * 0.08 });
    kit.internal.play(ctx, ctx.el.breath, [{}, { transform: kit.S(1.04, 0.95), offset: 0.3 }, { transform: kit.S(1) }], { duration: 260 });
  }, 380 + i * 280));
  [1600, 2150, 2700, 3250].forEach((t, i) => kit.later(ctx, () => {
    kit.internal.setPose(ctx, { yaw: 0.55, pitch: -0.26 + i * 0.1 });
    boxes[i].animate([{ transform: kit.S(1) }, { transform: kit.S(1.6) }, { transform: kit.S(1) }], { duration: 300 });
    marks[i].animate([{ strokeDashoffset: 16 }, { strokeDashoffset: 0 }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
    strikes[i].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 200, delay: 150, fill: 'forwards' });
    lines[i].animate([{ opacity: 1 }, { opacity: 0.4 }], { duration: 300, delay: 180, fill: 'forwards' });
    kit.internal.nod(ctx, 0.22, 280);
    kit.internal.blink(ctx);
  }, t));
  kit.later(ctx, () => {
    const st = kit.internal.mk(ctx, 'g', { class: 'stamp' }, card, `<circle cx="${x0 + 42}" cy="${y0 + 66}" r="13"/><path d="M${x0 + 36} ${y0 + 66} L${x0 + 40.5} ${y0 + 70.5} L${x0 + 48.5} ${y0 + 61}"/>`);
    st.style.transformOrigin = `${x0 + 42}px ${y0 + 66}px`;
    st.animate([{ transform: 'scale(3) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.8) rotate(-8deg)', opacity: 1, offset: 0.65 }, { transform: 'scale(1.1) rotate(-10deg)', opacity: 1, offset: 0.82 }, { transform: 'scale(1) rotate(-10deg)', opacity: 1 }], { duration: 440, easing: 'ease-in', fill: 'forwards' });
    kit.later(ctx, () => { kit.internal.tremble(ctx, 260, 5); card.animate([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(-3deg) translateY(5px)' }, { transform: 'rotate(-3deg)' }], { duration: 240 }); }, 300);
  }, 3900);
  kit.later(ctx, () => {
    kit.internal.stopLoops(ctx);
    kit.internal.setPose(ctx, { yaw: 0, pitch: 0 });
    card.animate([{ opacity: 1, transform: 'rotate(-3deg)' }, { opacity: 0, transform: 'translateY(-14px) rotate(-3deg)' }], { duration: 400, delay: 500, fill: 'forwards' });
    kit.internal.payoffX(ctx, { color: '#9CFFB8', hop: 34, sparks: 8 });
  }, 4500);
}

/** Cinco notas grandes que entran con rebote, una por una; las reordena lanzando la primera y la última por el aire; cada una se infla al final. */
export function notes(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.012, 0.988) }], 900);
  const top = kit.internal.headTop(ctx) - 30, xs = [34, 67, 100, 133, 166], cols = ['#FFE27A', '#FF9EC7', '#8FF3FF', '#B4FF9A', '#C6A8FF'];
  const notes = xs.map((x, i) => {
    const n = kit.internal.mk(ctx, 'rect', { x: x - 13, y: top - 13, width: 26, height: 26, rx: 4, fill: cols[i], class: 'note' });
    n.style.transformOrigin = `${x}px ${top}px`;
    n.style.opacity = '0';
    return n;
  });
  notes.forEach((n, i) => kit.later(ctx, () => {
    n.style.opacity = '1';
    n.animate([{ transform: 'scale(0) rotate(-30deg)' }, { transform: `scale(1.5) rotate(${(i - 2) * 8}deg)`, offset: 0.6 }, { transform: `scale(1) rotate(${(i - 2) * 6}deg)` }], { duration: ctx.spring.duration * 1.1, easing: ctx.spring.easing, fill: 'forwards' });
    kit.internal.setPose(ctx, { yaw: (i - 2) * 0.3, pitch: -0.32 });
    kit.internal.blink(ctx);
  }, 350 + i * 420));
  kit.later(ctx, () => {
    kit.internal.setPose(ctx, { yaw: 0, pitch: -0.32 });
    const dx = xs[0] - xs[4];
    notes[4].animate([{ transform: 'rotate(12deg)' }, { transform: `translate(${dx / 2}px,-34px) rotate(-20deg) scale(1.2)`, offset: 0.5 }, { transform: `translate(${dx}px,0) rotate(-12deg)` }], { duration: 800, easing: 'ease-in-out', fill: 'forwards' });
    notes[0].animate([{ transform: 'rotate(-12deg)' }, { transform: `translate(${-dx / 2}px,22px) rotate(0deg) scale(.9)`, offset: 0.5 }, { transform: `translate(${-dx}px,0) rotate(12deg)` }], { duration: 800, easing: 'ease-in-out', fill: 'forwards' });
    kit.internal.animatePose(ctx, (u) => ({ yaw: 0.6 * Math.sin(Math.PI * u) * (u < 0.5 ? -1 : 1), pitch: -0.32 }), 800);
  }, 2700);
  kit.later(ctx, () => {
    kit.internal.setPose(ctx, { pitch: 0 });
    notes.forEach((n, i) => n.animate([{ transform: kit.S(1) }, { transform: kit.S(1.2) }, { transform: kit.S(1) }], { duration: 300, delay: i * 60, composite: 'add' }));
    kit.internal.payoffX(ctx, { color: '#FFE27A', hop: 34, sparks: 8 });
  }, 3700);
}

/** Una ruta de once puntos que se mueve más, dibujada de izquierda a derecha con la cabeza siguiéndola; planta una bandera que rebota al clavarse. */
export function route(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.012, 0.988) }], 900);
  const top = kit.internal.headTop(ctx) - 14, N = 11;
  const pts = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return [30 + u * 140, top - 22 * Math.sin(Math.PI * u) + 10 * Math.sin(kit.internal.TAU * u * 1.5)] as const; });
  pts.forEach(([x, y], i) => kit.later(ctx, () => {
    const d = kit.internal.mk(ctx, 'circle', { cx: x, cy: y, r: 4, class: 'route-dot' });
    d.style.transformOrigin = `${x}px ${y}px`;
    d.animate([{ transform: kit.S(0) }, { transform: kit.S(2), offset: 0.6 }, { transform: kit.S(1) }], { duration: 300 });
  }, 300 + i * 200));
  kit.internal.animatePose(ctx, (u) => ({ yaw: -0.6 + 1.2 * kit.internal.clamp01((u * 3200 - 300) / ((N - 1) * 200)), pitch: -0.3 }), 3200);
  kit.later(ctx, () => {
    const [x, y] = pts[N - 1];
    const flag = kit.internal.mk(ctx, 'g', { class: 'flag' }, ctx.el.z, `<path d="M${x} ${y} V${y - 26}" class="flag-pole"/><path d="M${x} ${y - 26} L${x + 17} ${y - 20} L${x} ${y - 14} Z" class="flag-cloth"/>`);
    flag.style.transformOrigin = `${x}px ${y}px`;
    flag.animate([{ transform: kit.S(0) }, { transform: kit.S(1.5), offset: 0.6 }, { transform: kit.S(0.9), offset: 0.8 }, { transform: kit.S(1) }], { duration: 520 });
    kit.internal.loop(ctx, flag.lastChild as SVGElement, [{ transform: 'skewY(0deg)' }, { transform: 'skewY(-12deg)' }], { duration: 260, direction: 'alternate', easing: 'ease-in-out' });
  }, 300 + N * 200);
  kit.later(ctx, () => { kit.internal.stopLoops(ctx); kit.internal.setPose(ctx, { yaw: 0, pitch: 0 }); kit.internal.payoffX(ctx, { color: '#FF9EC7', hop: 34, sparks: 8 }); }, 3500);
}

/** Un calendario de doce días que se llena con rebote, día por día; encierra el día clave con un aro que se dibuja y late. */
export function calendar(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.012, 0.988) }], 900);
  const x0 = 158, y0 = 18, g = kit.internal.mk(ctx, 'g', { class: 'plan' });
  let html = `<rect class="plan-card" x="${x0}" y="${y0}" width="58" height="68" rx="8"/><path class="cal-head" d="M${x0} ${y0 + 14} V${y0 + 8} Q${x0} ${y0} ${x0 + 8} ${y0} H${x0 + 50} Q${x0 + 58} ${y0} ${x0 + 58} ${y0 + 8} V${y0 + 14} Z"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) html += `<rect class="cal-cell" x="${x0 + 7 + c * 16}" y="${y0 + 20 + r * 11.5}" width="12" height="9" rx="2.2"/>`;
  g.innerHTML = html;
  kit.internal.popX(g, x0, y0 + 68);
  const cells = [...g.querySelectorAll<SVGElement>('.cal-cell')];
  kit.internal.setPose(ctx, { yaw: 0.55, pitch: -0.14 });
  kit.internal.squint(ctx, 0.82);
  cells.forEach((cell, i) => kit.later(ctx, () => {
    cell.style.fill = kit.internal.SPARK_COLORS[i % kit.internal.SPARK_COLORS.length];
    cell.style.transformOrigin = `${Number(cell.getAttribute('x')) + 6}px ${Number(cell.getAttribute('y')) + 4.5}px`;
    cell.animate([{ transform: kit.S(0.2) }, { transform: kit.S(1.6), offset: 0.6 }, { transform: kit.S(1) }], { duration: 320, easing: ctx.spring.easing });
    if (i % 3 === 2) kit.internal.nod(ctx, 0.2, 260);
  }, 400 + i * 180));
  kit.later(ctx, () => {
    const c = cells[7], x = Number(c.getAttribute('x')) + 6, y = Number(c.getAttribute('y')) + 4.5;
    const ring = kit.internal.mk(ctx, 'circle', { cx: x, cy: y, r: 11, class: 'cal-ring', 'stroke-dasharray': 70, 'stroke-dashoffset': 70 }, g);
    ring.animate([{ strokeDashoffset: 70 }, { strokeDashoffset: 0 }], { duration: 480, fill: 'forwards' });
    ring.style.transformOrigin = `${x}px ${y}px`;
    ring.animate([{ transform: kit.S(1) }, { transform: kit.S(1.5) }, { transform: kit.S(1) }], { duration: 500, delay: 480 });
    kit.internal.flash(ctx, 0.3, 700, '#FF9EC7');
  }, 2800);
  kit.later(ctx, () => { kit.internal.stopLoops(ctx); kit.internal.setPose(ctx, { yaw: 0, pitch: 0 }); kit.internal.payoffX(ctx, { color: '#FF9EC7', hop: 32, sparks: 8 }); }, 3600);
}

