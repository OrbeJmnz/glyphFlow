import { gfBotKit as kit, type GfBotInternalContext as BotContext } from 'glyphflow/bots';

/**
 * Las nueve rutinas de sueño, EXAGERADAS a propósito: respiraciones el doble de hondas, Z más grandes y más seguidas, ronquidos que sacuden
 * el cuerpo, objetos más grandes (luna, ovejas, burbuja, iconos del sueño) y sustos a la altura (el cabeceo que despierta de golpe, la caída
 * casi total). Son ambientales: duran lo que dure la rutina (4.7 s; la burbuja 4 s) y no llaman a `hooks.act`: las encadena `nextRoutine`.
 */

/** Sueño profundo: respira el doble de hondo, el aura azul late y las Z grandes suben cada 0.85 s. */
export function deep(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.09, 0.91) }], 2400);
  kit.internal.loop(ctx, ctx.el.shadow, [{ transform: kit.S(1) }, { transform: kit.S(1.12) }], { duration: 2400, direction: 'alternate', easing: 'ease-in-out' });
  kit.internal.loop(ctx, ctx.el.L.dim, [{ opacity: 0.38 }, { opacity: 0.18 }], { duration: 2400, direction: 'alternate', easing: 'ease-in-out' });
  kit.internal.tint(ctx, { rt: '#8E9BFF' });
  kit.internal.loop(ctx, ctx.el.L.rt, [{ opacity: 0.05 }, { opacity: 0.28 }], { duration: 2400, direction: 'alternate', easing: 'ease-in-out' });
  kit.internal.setPose(ctx, { pitch: 0.12, roll: -8 });
  let n = 0;
  kit.internal.sleepyZ(ctx, true);
  ctx.zTimer = setInterval(() => kit.internal.sleepyZ(ctx, n++ % 2 === 0), 850);
}

/** Cabeceo: la cabeza cae mucho más (0,85 rad) y se endereza de un sacudón con los ojos a 1,5× y un saltito. */
export function nodding(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.06, 0.94) }], 2000);
  const nodU = (u: number): number => (u < 0.72 ? 0.85 * Math.pow(u / 0.72, 2) : u < 0.8 ? 0.85 - 1.2 * ((u - 0.72) / 0.08) : -0.35 * (1 - (u - 0.8) / 0.2));
  kit.internal.animatePose(ctx, (u) => ({ pitch: nodU(u), roll: -5 - 5 * nodU(u) }), 2600, { repeat: true });
  const wake = (): void => { kit.internal.peek(ctx); kit.internal.startle(ctx, 600, 1.3); kit.internal.miniHop(ctx, 10); };
  kit.later(ctx, wake, 2600 * 0.76 + ctx.spring.duration * 0.6);
  kit.later(ctx, wake, 2600 * 1.76 + ctx.spring.duration * 0.6);
  kit.later(ctx, () => kit.internal.spawnZ(ctx), 400);
}

/** Burbuja: crece hasta 2,1× (antes 1,3×), tiembla más y revienta con un aro, doce gotas y un sacudón. */
export function bubble(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.06, 0.94) }], 2000);
  const fy = ctx.shape.faceY, bx = 106, by = fy + 16, D = 3300;
  const g = kit.internal.mk(ctx, 'g', { class: 'bub' }, ctx.fe.faceFx, `<circle cx="${bx + 7}" cy="${by}" r="12" class="bub-film" fill="url(#${ctx.id}-irid)"/>
        <circle cx="${bx + 7}" cy="${by}" r="12" class="bub-rim" stroke="url(#${ctx.id}-irid)"/><ellipse cx="${bx + 3.2}" cy="${by - 4.8}" rx="3.4" ry="2.1" class="bub-hi"/>`);
  g.style.transformOrigin = `${bx}px ${by}px`;
  g.animate([{ transform: kit.S(0.05) }, { transform: kit.S(0.6), offset: 0.28 }, { transform: kit.S(0.38), offset: 0.56 }, { transform: kit.S(1.5), offset: 0.84 }, { transform: kit.S(2.1) }], { duration: D, easing: 'ease-in-out', fill: 'forwards' });
  const film = g.firstElementChild as SVGElement;
  film.style.transformBox = 'fill-box';
  film.style.transformOrigin = 'center';
  kit.internal.loop(ctx, film, [{ transform: kit.S(1.12, 0.88) }, { transform: kit.S(0.88, 1.12) }], { duration: 320, direction: 'alternate', easing: 'ease-in-out' });
  kit.later(ctx, () => {
    g.remove();
    const cx = bx + 7 * 2.1, cy = by;
    const ring = kit.internal.mk(ctx, 'circle', { cx, cy, r: 16, class: 'bub-rim', stroke: `url(#${ctx.id}-irid)` }, ctx.fe.faceFx);
    ring.style.transformOrigin = `${cx}px ${cy}px`;
    ring.animate([{ transform: kit.S(1), opacity: 1 }, { transform: kit.S(2.4), opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * 0.95 + i * Math.PI * 0.18, d = 18 + Math.random() * 14;
      const dr = kit.internal.mk(ctx, 'circle', { cx, cy, r: 2.2, class: 'drop' }, ctx.fe.faceFx);
      dr.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${kit.internal.f2(Math.cos(a) * d)}px,${kit.internal.f2(Math.sin(a) * d)}px)`, opacity: 1, offset: 0.5 }, { transform: `translate(${kit.internal.f2(Math.cos(a) * d * 1.3)}px,${kit.internal.f2(Math.sin(a) * d + 20)}px)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.6,1)', fill: 'forwards' });
    }
    kit.internal.startle(ctx, 800, 1.2);
    kit.internal.tremble(ctx, 360, 2.4, 30);
    kit.internal.miniHop(ctx, 10);
    kit.internal.sweatDrop(ctx, 100, 900);
    kit.internal.lit(ctx, 'lift', [{ opacity: 0 }, { opacity: 0.18, offset: 0.2 }, { opacity: 0 }], 500);
  }, D);
}

/** Ronquidos: el cuerpo se hunde al inhalar y salta al exhalar, las Z son siempre grandes, el aire sale en cuatro líneas y los párpados vibran. */
export function snoring(ctx: BotContext): void {
  const D = 2300, fy = ctx.shape.faceY;
  kit.internal.loop(ctx, ctx.el.breath, [{ transform: kit.S(1) }, { transform: kit.S(0.94, 1.12), offset: 0.6, easing: 'ease-in-out' }, { transform: kit.S(1.14, 0.88), offset: 0.72 }, { transform: kit.S(1.02, 0.98), offset: 0.8 }, { transform: kit.S(1.08, 0.92), offset: 0.86 }, { transform: kit.S(1) }], { duration: D });
  kit.internal.loop(ctx, ctx.el.shadow, [{ transform: kit.S(1) }, { transform: kit.S(0.92), offset: 0.6 }, { transform: kit.S(1.14), offset: 0.72 }, { transform: kit.S(1) }], { duration: D });
  kit.internal.loop(ctx, ctx.el.L.dim, [{ opacity: 0.36 }, { opacity: 0.2, offset: 0.6 }, { opacity: 0.5, offset: 0.74 }, { opacity: 0.36 }], { duration: D });
  const wisp = (t0: number): void => { kit.later(ctx, () => {
    [0, 1, 2].forEach((k) => {
      const x = 158 + k * 12, y = fy + 8 + k * 6, w = kit.internal.mk(ctx, 'text', { x, y, class: 'wisp', 'font-size': 22 });
      w.textContent = '~';
      w.animate([{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { transform: 'translate(-40px,2px)', opacity: 0 }], { duration: 1000, delay: k * 150, easing: 'ease-in', fill: 'forwards' });
    });
  }, t0); };
  const snore = (t0: number, big?: boolean): void => { kit.later(ctx, () => {
    kit.internal.sleepyZ(ctx, true);
    kit.internal.tremble(ctx, big ? 640 : 380, big ? 3.4 : 2, 34);
    kit.internal.miniHop(ctx, big ? 8 : 5);
    ctx.fe.closed.forEach((c) => c.animate(Array.from({ length: 9 }, (_, k) => ({ offset: k / 8, transform: k % 2 ? 'translateY(1.4px)' : 'translateY(0)' })), { duration: 420 }));
    kit.internal.lit(ctx, 'gloss', [{ transform: kit.S(1) }, { transform: kit.S(1.28, 0.78), offset: 0.3 }, { transform: kit.S(1) }], 420);
    for (let k = 0; k < (big ? 4 : 3); k++) {
      const y = fy + 8 + (k - 1.5) * 7, l = kit.internal.mk(ctx, 'path', { d: `M140 ${y} q8 -3 16 0`, class: 'air', 'stroke-dasharray': 18, 'stroke-dashoffset': 18 });
      l.animate([{ strokeDashoffset: 18, opacity: 1, transform: 'translateX(0)' }, { strokeDashoffset: 0, opacity: 1, offset: 0.5 }, { strokeDashoffset: 0, opacity: 0, transform: 'translateX(18px)' }], { duration: 620, delay: k * 50, fill: 'forwards' });
    }
  }, t0); };
  wisp(D * 0.15);
  snore(D * 0.72, false);
  wisp(D * 1.15);
  snore(D * 1.72, true);
}

/** Sueño bonito: los iconos de la nube salen 1,5× más grandes y se mueven más; la cabeza se mece mientras sueña. */
export function dreaming(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.06, 0.94) }], 2200);
  const D = 4400;
  ctx.fe.closed.forEach((c) => c.animate([{ opacity: 1 }, { opacity: 0, offset: 0.08 }, { opacity: 0, offset: 0.92 }, { opacity: 1 }], { duration: D }));
  kit.internal.showFor(ctx, ctx.fe.happy, D);
  kit.internal.flushCheeks(ctx, D);
  kit.internal.animatePose(ctx, (u) => ({ roll: -5 + 5 * Math.sin(kit.internal.TAU * 1.5 * u) }), D);
  const top = kit.internal.headTop(ctx), cx = 154, cy = top - 30;
  const cloud = kit.internal.cloudBubble(ctx, top, cx, cy);
  kit.internal.loop(ctx, cloud, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-7px)' }], { duration: 1100, direction: 'alternate', easing: 'ease-in-out', delay: 600 });
  kit.internal.tint(ctx, { rt: '#FFC6E0' });
  kit.internal.loop(ctx, ctx.el.L.rt, [{ opacity: 0.1 }, { opacity: 0.38 }], { duration: 1300, direction: 'alternate', easing: 'ease-in-out' });
  const ICONS = [
    { svg: `<path d="${kit.internal.starPath(cx + 1, cy, 8)}" fill="#FFD24A"/>`, move: (ic: SVGElement) => ic.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(45deg) scale(1.4)' }], { duration: 320, direction: 'alternate', iterations: 4, easing: 'ease-in-out' }) },
    { svg: `<path d="M${cx + 1} ${cy + 7} C${cx - 11} ${cy - 1} ${cx - 5} ${cy - 11} ${cx + 1} ${cy - 4} C${cx + 7} ${cy - 11} ${cx + 13} ${cy - 1} ${cx + 1} ${cy + 7} Z" fill="#FF5FA8"/>`,
      move: (ic: SVGElement) => {
        ic.animate([{ transform: kit.S(1) }, { transform: kit.S(1.5), offset: 0.15 }, { transform: kit.S(1), offset: 0.3 }, { transform: kit.S(1.5), offset: 0.45 }, { transform: kit.S(1), offset: 0.6 }, { transform: kit.S(1) }], { duration: 900 });
        kit.internal.animatePose(ctx, (u) => ({ roll: -5 + 10 * Math.sin(kit.internal.TAU * 2 * u) * Math.sin(Math.PI * u) }), 900);
        kit.internal.lit(ctx, 'rt', [{ opacity: 0.25 }, { opacity: 0.6, offset: 0.3 }, { opacity: 0.25 }], 900);
      } },
    { svg: `<path d="M${cx - 9} ${cy} Q${cx} ${cy - 9} ${cx + 8} ${cy} Q${cx} ${cy + 9} ${cx - 9} ${cy} Z M${cx + 8} ${cy} L${cx + 13} ${cy - 5} L${cx + 13} ${cy + 5} Z" fill="#47E4FF"/>`,
      move: (ic: SVGElement) => ic.animate([{ transform: 'translateX(-8px) rotate(-10deg)' }, { transform: 'translateX(8px) rotate(10deg)' }], { duration: 300, direction: 'alternate', iterations: 4, easing: 'ease-in-out' }) },
  ];
  ICONS.forEach((it, i) => kit.later(ctx, () => {
    const wrap = kit.internal.mk(ctx, 'g', {}, cloud), ic = kit.internal.mk(ctx, 'g', {}, wrap, it.svg);
    wrap.style.transformOrigin = ic.style.transformOrigin = `${cx}px ${cy}px`;
    wrap.animate([{ transform: 'scale(0) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.65) rotate(0deg)', opacity: 1, offset: 0.22 }, { transform: kit.S(1.5), opacity: 1, offset: 0.82 }, { transform: kit.S(0.3), opacity: 0 }], { duration: 1300, easing: 'ease-out' }).onfinish = () => wrap.remove();
    kit.later(ctx, () => it.move(ic), 260);
    kit.later(ctx, () => {
      [0, 1, 2].forEach((k) => {
        const sx = cx + 14 + k * 8, sy = cy - 12 - k * 5, s = kit.internal.mk(ctx, 'path', { d: kit.internal.starPath(sx, sy, 4), class: 'star' }, cloud);
        s.style.transformOrigin = `${sx}px ${sy}px`;
        s.animate([{ transform: kit.S(0), opacity: 0 }, { transform: kit.S(1.4), opacity: 1, offset: 0.4 }, { transform: kit.S(0), opacity: 0 }], { duration: 450, delay: k * 90, fill: 'forwards' });
      });
    }, 1050);
  }, 450 + i * 1300));
}

/** Contar ovejas: ovejas 1,4× más grandes que saltan 50 u (antes 32), una cada 1,25 s; el número crece a 20 y cada aterrizaje levanta seis nubes de polvo. */
export function counting(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.06, 0.94) }], 2400);
  kit.internal.setPose(ctx, { yaw: 0.28, roll: -5 });
  const W = ctx.el.world, top = kit.internal.headTop(ctx);
  kit.internal.mk(ctx, 'g', { class: 'fence' }, W, `<path d="M188 193 V170 l2 -3 l2 3 V193 Z"/><path d="M201 193 V170 l2 -3 l2 3 V193 Z"/><rect x="184" y="174" width="25" height="3" rx="1.5"/><rect x="184" y="183" width="25" height="3" rx="1.5"/>`);
  kit.internal.mk(ctx, 'path', { class: 'grass', d: 'M160 194 q2 -5 3 0 q2 -6 3 0 M214 194 q2 -5 3 0 q2 -6 3 0 M226 194 q2 -4 3 0' }, W);
  const cb = kit.internal.mk(ctx, 'g', { class: 'dream' }, ctx.el.z, `<circle cx="126" cy="${top + 4}" r="2.4"/><circle cx="134" cy="${top - 5}" r="3.4"/><circle cx="148" cy="${top - 18}" r="15"/>`);
  kit.internal.popIn(ctx, cb, 130, top);
  const count = kit.internal.mk(ctx, 'text', { x: 148, y: top - 11.5, class: 'count', 'text-anchor': 'middle', 'font-size': 20 }, cb);
  count.style.transformOrigin = `148px ${top - 18}px`;
  let n = 0;
  const RUNX = (u: number): number => 240 - 96 * u, J0 = 0.26, J1 = 0.66;
  const sheep = (): void => {
    const g = kit.internal.mk(ctx, 'g', { class: 'sheep' }, W, `<g class="legs"><rect x="-6" y="-5" width="2.2" height="6" rx="1"/><rect x="-2" y="-5" width="2.2" height="6" rx="1"/><rect x="6" y="-5" width="2.2" height="6" rx="1"/><rect x="10" y="-5" width="2.2" height="6" rx="1"/></g>
          <circle cx="-5" cy="-10" r="5"/><circle cx="1" cy="-13" r="6"/><circle cx="8" cy="-12.5" r="6"/><circle cx="12" cy="-9" r="5"/><circle cx="3" cy="-7" r="6"/>
          <ellipse class="sheep-head" cx="-10" cy="-11" rx="4" ry="3.4"/><ellipse class="sheep-head" cx="-9" cy="-15" rx="1.6" ry="2.6" transform="rotate(-35 -9 -15)"/><circle cx="-11.2" cy="-11.6" r=".8" fill="#fff"/>`);
    [...g.querySelectorAll<SVGElement>('.legs rect')].forEach((leg, i) => {
      leg.style.transformBox = 'fill-box';
      leg.style.transformOrigin = 'center top';
      leg.animate([{ transform: 'rotate(28deg)' }, { transform: 'rotate(-28deg)' }], { duration: 170, direction: 'alternate', iterations: Infinity, delay: (i % 2) * 85 });
    });
    const F = Array.from({ length: 41 }, (_, i) => {
      const u = i / 40, x = RUNX(u), inJ = u > J0 && u < J1, t = (u - J0) / (J1 - J0);
      const y = inJ ? 50 * Math.sin(Math.PI * t) : Math.abs(Math.sin(u * 40)) * 1.6;
      const rot = inJ ? -20 + 36 * t : 0;
      const land = u >= J1 && u < J1 + 0.07 ? Math.sin((Math.PI * (u - J1)) / 0.07) : 0;
      return { offset: u, transform: `translate(${kit.internal.f2(x)}px,${kit.internal.f2(193 - y)}px) rotate(${kit.internal.f2(rot)}deg) scale(${kit.internal.f3(1.4 * (1 + 0.2 * land))},${kit.internal.f3(1.4 * (1 - 0.2 * land))})`, opacity: u < 0.06 ? +kit.internal.f3(u / 0.06) : u > 0.9 ? +kit.internal.f3((1 - u) / 0.1) : 1 };
    });
    const D = 1600;
    g.animate(F, { duration: D, easing: 'linear' }).onfinish = () => g.remove();
    kit.later(ctx, () => {
      for (let k = 0; k < 6; k++) {
        const dx = RUNX(J1) - 6 + k * 4.5, d = kit.internal.mk(ctx, 'circle', { cx: dx, cy: 192, r: 3, class: 'dust' }, W);
        d.style.transformOrigin = `${dx}px 192px`;
        d.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0.85 }, { transform: `translate(${(k - 2.5) * 5}px,-8px) scale(1.7)`, opacity: 0 }], { duration: 600, fill: 'forwards' });
      }
      n++;
      count.textContent = String(n);
      count.animate([{ transform: kit.S(2.2), opacity: 0.3 }, { transform: kit.S(1), opacity: 1 }], { duration: 360, easing: ctx.spring.easing });
      kit.internal.tremble(ctx, 200, 2, 40);
      if (n === 3) kit.internal.lit(ctx, 'dim', [{ opacity: 0.36 }, { opacity: 0.5 }], 800, { fill: 'forwards' });
    }, D * J1);
  };
  sheep();
  ctx.zTimer = setInterval(sheep, 1250);
}

/** Sonámbulo: camina 54 u de un lado a otro (antes 32) con pasos que botan 10 u, la cabeza adelantada y las Z grandes. */
export function sleepwalking(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.05, 0.95) }], 2000);
  const D = 4400, F: Keyframe[] = [], SH: Keyframe[] = [];
  for (let i = 0; i <= 64; i++) {
    const u = i / 64, x = 54 * Math.sin(kit.internal.TAU * u), step = Math.abs(Math.sin(kit.internal.TAU * 4 * u));
    F.push({ offset: u, transform: `translate(${kit.internal.f2(x)}px,${kit.internal.f2(-10 * step)}px) ${kit.S(kit.internal.f3(1 + 0.07 * (1 - step)), kit.internal.f3(1 - 0.07 * (1 - step)))}` });
    SH.push({ offset: u, transform: `translateX(${kit.internal.f2(x)}px) scale(${kit.internal.f3(1 - 0.12 * step)})` });
  }
  kit.internal.loop(ctx, ctx.el.hop, F, { duration: D, easing: 'linear' });
  kit.internal.loop(ctx, ctx.el.shadow, SH, { duration: D, easing: 'linear' });
  kit.internal.animatePose(ctx, (u) => ({ yaw: 0.6 * Math.cos(kit.internal.TAU * u), roll: -8 + 9 * Math.sin(kit.internal.TAU * 4 * u), pitch: 0.14 }), D, { repeat: true });
  kit.internal.sleepyZ(ctx, true);
  ctx.zTimer = setInterval(() => kit.internal.sleepyZ(ctx, true), 1300);
}

/** Casi se cae: se mece cada vez más, se va casi de lado (−56°), se endereza con sobrepaso, mira alrededor con un «!» enorme, sudor y un suspiro hondo. */
export function nearFall(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.05, 0.95) }], 2000);
  const D = 4600;
  const roll = (u: number): number => {
    if (u < 0.45) { const k = u / 0.45; return -5 - 10 * k + (3 + 10 * k) * Math.sin(kit.internal.TAU * 2 * k); }
    if (u < 0.62) { const k = (u - 0.45) / 0.17; return -15 - 41 * k * k; }
    if (u < 0.72) { const k = (u - 0.62) / 0.1; return -56 + 70 * (1 - Math.pow(1 - k, 3)); }
    if (u < 0.8) { const k = (u - 0.72) / 0.08; return 14 * (1 - k) - 6 * Math.sin(Math.PI * k); }
    return -5 * kit.internal.easeInOut((u - 0.8) / 0.2);
  };
  const yaw = (u: number): number => (u > 0.66 && u < 0.82 ? 0.75 * Math.sin((kit.internal.TAU * (u - 0.66)) / 0.16) : 0);
  const pitch = (u: number): number => (u < 0.62 ? 0.3 * Math.min(1, u / 0.45) : 0);
  kit.internal.animatePose(ctx, (u) => ({ roll: roll(u), yaw: yaw(u), pitch: pitch(u) }), D);
  ctx.el.shadow.animate(Array.from({ length: 47 }, (_, i) => { const u = i / 46; return { offset: u, transform: `translateX(${kit.internal.f2(roll(u) * 0.8)}px) scale(${kit.internal.f3(1 + Math.abs(roll(u)) / 90)},1)` }; }), { duration: D });
  kit.later(ctx, () => {
    const t = kit.internal.mk(ctx, 'text', { x: 100, y: kit.internal.headTop(ctx) - 8, class: 'qmark', 'text-anchor': 'middle', 'font-size': 46 });
    t.textContent = '!';
    t.style.transformOrigin = `100px ${kit.internal.headTop(ctx) - 18}px`;
    t.animate([{ transform: kit.S(0), opacity: 0 }, { transform: kit.S(1.6), opacity: 1, offset: 0.2 }, { transform: kit.S(1.1), opacity: 1, offset: 0.7 }, { transform: kit.S(1), opacity: 0 }], { duration: 1000, fill: 'forwards' });
    kit.internal.startle(ctx, D * 0.3, 1.6);
    kit.internal.miniHop(ctx, 28);
    kit.internal.tremble(ctx, 420, 3, 30);
    kit.internal.sweatDrop(ctx, 0, 1000);
    kit.internal.sweatDrop(ctx, 300, 1000);
    kit.internal.lit(ctx, 'dim', [{ opacity: 0.36 }, { opacity: 0.08, offset: 0.12 }, { opacity: 0.08, offset: 0.6 }, { opacity: 0.36 }], D * 0.38);
  }, D * 0.62);
  kit.later(ctx, () => kit.internal.play(ctx, ctx.el.breath, [{}, { transform: kit.S(1.04, 1.05), offset: 0.3 }, { transform: kit.S(1.12, 0.88), offset: 0.7 }, { transform: kit.S(1) }], { duration: 900, easing: 'ease-in-out' }), D * 0.82);
}

/** Noche: luna 1,6× más grande, diez estrellas que titilan con más fuerza y dos estrellas fugaces; la luz de la luna lo baña al doble. */
export function night(ctx: BotContext): void {
  kit.internal.breathe(ctx, [{ transform: kit.S(1) }, { transform: kit.S(1.06, 0.94) }], 2400);
  const top = kit.internal.headTop(ctx);
  const moon = kit.internal.mk(ctx, 'path', { d: `M40 ${top - 44} A22 22 0 1 0 40 ${top} A16.5 16.5 0 1 1 40 ${top - 44} Z`, class: 'moon' }, ctx.el.world);
  kit.internal.popIn(ctx, moon, 36, top - 22);
  [[70, top - 40, 4.2], [128, top - 46, 5.6], [160, top - 20, 4.2], [22, top + 8, 3.5], [176, top + 18, 3.5], [100, top - 58, 4.2], [60, top - 70, 3.5], [150, top - 64, 3.5], [186, top - 40, 3], [10, top - 52, 3]].forEach(([x, y, r], i) => {
    const s = kit.internal.mk(ctx, 'path', { d: kit.internal.starPath(x, y, r), class: 'star' }, ctx.el.world);
    s.style.transformOrigin = `${x}px ${y}px`;
    kit.internal.loop(ctx, s, [{ opacity: 0.1, transform: kit.S(0.5) }, { opacity: 1, transform: kit.S(1.5) }], { duration: 600 + i * 110, direction: 'alternate', easing: 'ease-in-out', delay: i * 140 });
  });
  kit.internal.tint(ctx, { rl: '#FFE9A8', mood: '#5B6BFF' });
  kit.internal.lit(ctx, 'rl', [{ opacity: 0 }, { opacity: 0.55 }], 1200, { fill: 'forwards' });
  kit.internal.loop(ctx, ctx.el.L.mood, [{ opacity: 0.12 }, { opacity: 0.32 }], { duration: 2400, direction: 'alternate', easing: 'ease-in-out' });
  [1500, 3100].forEach((t0, k) => kit.later(ctx, () => {
    const sh = kit.internal.mk(ctx, 'path', { d: 'M0 0 L-40 -9', class: 'shoot' }, ctx.el.world);
    sh.animate([{ transform: `translate(${k ? 190 : 10}px,${top - 66 + k * 14}px)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${k ? 10 : 210}px,${top - 20 + k * 20}px)`, opacity: 0 }], { duration: 800, easing: 'ease-in' });
    kit.internal.sweep(ctx, 800, { color: '#FFE9A8', from: 10, to: 190, peak: 0.4 });
  }, t0));
  kit.internal.sleepyZ(ctx, true);
  ctx.zTimer = setInterval(() => kit.internal.sleepyZ(ctx, true), 1400);
}

