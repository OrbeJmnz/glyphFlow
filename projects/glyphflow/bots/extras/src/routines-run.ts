import { gfBotKit as kit, type GfBotInternalContext as BotContext } from 'glyphflow/bots';
import type { GfBotSleepRoutine, GfBotWorkRoutine } from 'glyphflow/bots';
import { list, sparks, tapping } from './work-scenes';

/** Las seis rutinas de trabajo y las nueve de sueño. */
export const RUN: Record<Exclude<GfBotWorkRoutine, 'thinking' | 'analyzing' | 'loading'> | GfBotSleepRoutine, (ctx: BotContext) => void> = {
    // Las rutinas de escribir, crear y planear (exageradas) viven en `work-scenes.ts`; su primera variante es la que sale por defecto.
    typing: tapping,
    creating: sparks,
    planning: list,
    deep(ctx: BotContext) {
      kit.internal.breathe(ctx, [{ transform:kit.S(1) }, { transform:kit.S(1.045,.955) }], 2400);
      kit.internal.loop(ctx, ctx.el.shadow, [{ transform:kit.S(1) }, { transform:kit.S(1.06) }], { duration:2400, direction:'alternate', easing:'ease-in-out' });
      kit.internal.loop(ctx, ctx.el.L.dim, [{ opacity:.36 }, { opacity:.26 }], { duration:2400, direction:'alternate', easing:'ease-in-out' });   // al inhalar se aclara un poco
      kit.internal.spawnZ(ctx); ctx.zTimer = setInterval(() => kit.internal.spawnZ(ctx), 1150);
    },
    nodding(ctx: BotContext) {
      kit.internal.breathe(ctx, [{ transform:kit.S(1) }, { transform:kit.S(1.03,.97) }], 2000);
      // la cabeza cae hacia adelante despacio y se endereza de golpe, entreabriendo los ojos
      const nodU = (u: number) => u < .72 ? .5 * Math.pow(u / .72, 2) : u < .8 ? .5 - .58 * ((u - .72) / .08) : -.08 * (1 - (u - .8) / .2);
      kit.internal.animatePose(ctx, u => ({ pitch: nodU(u), roll: -5 }), 2600, { repeat:true });
      kit.later(ctx, () => kit.internal.peek(ctx), 2600 * .76 + ctx.spring.duration * .6); kit.later(ctx, () => kit.internal.peek(ctx), 2600 * 1.76 + ctx.spring.duration * .6);
      kit.later(ctx, () => kit.internal.spawnZ(ctx), 400);
    },
    bubble(ctx: BotContext) {   // una burbuja tornasol crece al exhalar y se achica al inhalar, cada vez más grande… hasta que revienta
      kit.internal.breathe(ctx, [{ transform:kit.S(1) }, { transform:kit.S(1.04,.96) }], 2000);
      const fy = ctx.shape.faceY, bx = 106, by = fy + 16, D = 3500;
      const g = kit.internal.mk(ctx, 'g', { class:'bub' }, ctx.fe.faceFx, `<circle cx="${bx + 7}" cy="${by}" r="8" class="bub-film" fill="url(#${ctx.id}-irid)"/>
        <circle cx="${bx + 7}" cy="${by}" r="8" class="bub-rim" stroke="url(#${ctx.id}-irid)"/><ellipse cx="${bx + 4.3}" cy="${by - 3.2}" rx="2.3" ry="1.4" class="bub-hi"/>`);
      g.style.transformOrigin = `${bx}px ${by}px`;
      g.animate([{ transform:kit.S(.05) }, { transform:kit.S(.6), offset:.28 }, { transform:kit.S(.38), offset:.56 }, { transform:kit.S(1.1), offset:.84 }, { transform:kit.S(1.3) }], { duration:D, easing:'ease-in-out', fill:'forwards' });
      const film = g.firstElementChild as SVGElement; film.style.transformBox = 'fill-box'; film.style.transformOrigin = 'center';
      kit.internal.loop(ctx, film, [{ transform:kit.S(1.05,.95) }, { transform:kit.S(.95,1.05) }], { duration:380, direction:'alternate', easing:'ease-in-out' });   // la película tiembla
      kit.later(ctx, () => {   // ¡pop!
        g.remove();
        const cx = bx + 7 * 1.3, cy = by;
        const ring = kit.internal.mk(ctx, 'circle', { cx, cy, r:10, class:'bub-rim', stroke:`url(#${ctx.id}-irid)` }, ctx.fe.faceFx);
        ring.style.transformOrigin = `${cx}px ${cy}px`;
        ring.animate([{ transform:kit.S(1), opacity:1 }, { transform:kit.S(1.8), opacity:0 }], { duration:240, easing:'ease-out', fill:'forwards' });
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI * .9 + i * Math.PI * .36, d = 12 + Math.random() * 8;
          const dr = kit.internal.mk(ctx, 'circle', { cx, cy, r:1.6, class:'drop' }, ctx.fe.faceFx);
          dr.animate([{ transform:'translate(0,0)', opacity:1 }, { transform:`translate(${kit.internal.f2(Math.cos(a) * d)}px,${kit.internal.f2(Math.sin(a) * d)}px)`, opacity:1, offset:.5 }, { transform:`translate(${kit.internal.f2(Math.cos(a) * d * 1.3)}px,${kit.internal.f2(Math.sin(a) * d + 16)}px)`, opacity:0 }],
            { duration:520, easing:'cubic-bezier(.2,.7,.6,1)', fill:'forwards' });
        }
        // se medio despierta del susto y vuelve a dormirse
        kit.internal.startle(ctx, 700, .9); kit.internal.tremble(ctx, 240, 1, 30); kit.internal.lit(ctx, 'lift', [{ opacity:0 }, { opacity:.1, offset:.2 }, { opacity:0 }], 400);
      }, D);
      kit.later(ctx, () => kit.internal.spawnZ(ctx), D + 800);
    },

    snoring(ctx: BotContext) {   // inhala (el aire entra por la nariz), exhala de golpe con una Z; el segundo ronquido es más fuerte
      const D = 2300, fy = ctx.shape.faceY;
      kit.internal.loop(ctx, ctx.el.breath, [{ transform:kit.S(1) }, { transform:kit.S(.97,1.07), offset:.6, easing:'ease-in-out' }, { transform:kit.S(1.08,.92), offset:.72 }, { transform:kit.S(1.02,.98), offset:.8 }, { transform:kit.S(1.05,.95), offset:.86 }, { transform:kit.S(1) }], { duration:D });
      kit.internal.loop(ctx, ctx.el.shadow, [{ transform:kit.S(1) }, { transform:kit.S(.95), offset:.6 }, { transform:kit.S(1.09), offset:.72 }, { transform:kit.S(1) }], { duration:D });
      kit.internal.loop(ctx, ctx.el.L.dim, [{ opacity:.36 }, { opacity:.24, offset:.6 }, { opacity:.42, offset:.74 }, { opacity:.36 }], { duration:D });
      const wisp = (t0: number) => kit.later(ctx, () => {   // aire que entra: dos "~" se acercan a la cara y desaparecen
        [0, 1].forEach(k => {
          const x = 158 + k * 12, y = fy + 8 + k * 6, w = kit.internal.mk(ctx, 'text', { x, y, class:'wisp', 'font-size':14 });
          w.textContent = '~';
          w.animate([{ transform:'translate(0,0)', opacity:0 }, { opacity:.8, offset:.3 }, { transform:'translate(-34px,2px)', opacity:0 }], { duration:1000, delay:k * 180, easing:'ease-in', fill:'forwards' });
        });
      }, t0);
      const snore = (t0: number, big?: boolean) => kit.later(ctx, () => {
        kit.internal.sleepyZ(ctx, big); kit.internal.tremble(ctx, big ? 460 : 260, big ? 1.9 : 1, 34);
        ctx.fe.closed.forEach(c => c.animate(Array.from({ length:9 }, (_, k) => ({ offset:k / 8, transform: k % 2 ? 'translateY(.9px)' : 'translateY(0)' })), { duration:420 }));   // los párpados vibran
        kit.internal.lit(ctx, 'gloss', [{ transform:kit.S(1) }, { transform:kit.S(1.16,.84), offset:.3 }, { transform:kit.S(1) }], 420);
        for (let k = 0; k < (big ? 3 : 2); k++) {   // líneas de aire que salen
          const y = fy + 8 + (k - 1) * 7, l = kit.internal.mk(ctx, 'path', { d:`M140 ${y} q8 -3 16 0`, class:'air', 'stroke-dasharray':18, 'stroke-dashoffset':18 });
          l.animate([{ strokeDashoffset:18, opacity:1, transform:'translateX(0)' }, { strokeDashoffset:0, opacity:1, offset:.5 }, { strokeDashoffset:0, opacity:0, transform:'translateX(12px)' }], { duration:600, delay:k * 50, fill:'forwards' });
        }
      }, t0);
      wisp(D * .15); snore(D * .72, false); wisp(D * 1.15); snore(D * 1.72, true);
    },
    dreaming(ctx: BotContext) {   // sonríe dormido y se sonroja; en la nube de sueño pasan una estrella, un corazón y un pez, cada uno con su gesto
      kit.internal.breathe(ctx, [{ transform:kit.S(1) }, { transform:kit.S(1.04,.96) }], 2200);
      const D = 4400;
      ctx.fe.closed.forEach(c => c.animate([{ opacity:1 }, { opacity:0, offset:.08 }, { opacity:0, offset:.92 }, { opacity:1 }], { duration:D }));
      kit.internal.showFor(ctx, ctx.fe.happy, D);
      kit.internal.flushCheeks(ctx, D);
      const top = kit.internal.headTop(ctx), cx = 154, cy = top - 30;
      const cloud = kit.internal.cloudBubble(ctx, top, cx, cy);
      kit.internal.loop(ctx, cloud, [{ transform:'translateY(0px)' }, { transform:'translateY(-3px)' }], { duration:1100, direction:'alternate', easing:'ease-in-out', delay:600 });
      kit.internal.tint(ctx, { rt:'#FFC6E0' }); kit.internal.loop(ctx, ctx.el.L.rt, [{ opacity:.08 }, { opacity:.26 }], { duration:1300, direction:'alternate', easing:'ease-in-out' });
      const ICONS = [
        { svg:`<path d="${kit.internal.starPath(cx + 1, cy, 8)}" fill="#FFD24A"/>`, move: (ic: SVGElement) => ic.animate([{ transform:'rotate(0deg) scale(1)' }, { transform:'rotate(25deg) scale(1.15)' }], { duration:320, direction:'alternate', iterations:4, easing:'ease-in-out' }) },
        { svg:`<path d="M${cx + 1} ${cy + 7} C${cx - 11} ${cy - 1} ${cx - 5} ${cy - 11} ${cx + 1} ${cy - 4} C${cx + 7} ${cy - 11} ${cx + 13} ${cy - 1} ${cx + 1} ${cy + 7} Z" fill="#FF5FA8"/>`,
          move: (ic: SVGElement) => { ic.animate([{ transform:kit.S(1) }, { transform:kit.S(1.22), offset:.15 }, { transform:kit.S(1), offset:.3 }, { transform:kit.S(1.22), offset:.45 }, { transform:kit.S(1), offset:.6 }, { transform:kit.S(1) }], { duration:900 });
            kit.internal.animatePose(ctx, u => ({ roll: -5 + 5 * Math.sin(kit.internal.TAU * 2 * u) * Math.sin(Math.PI * u) }), 900);   // se acurruca de gusto
            kit.internal.lit(ctx, 'rt', [{ opacity:.2 }, { opacity:.45, offset:.3 }, { opacity:.2 }], 900); } },
        { svg:`<path d="M${cx - 9} ${cy} Q${cx} ${cy - 9} ${cx + 8} ${cy} Q${cx} ${cy + 9} ${cx - 9} ${cy} Z M${cx + 8} ${cy} L${cx + 13} ${cy - 5} L${cx + 13} ${cy + 5} Z" fill="#47E4FF"/>`,
          move: (ic: SVGElement) => ic.animate([{ transform:'translateX(-3px) rotate(-6deg)' }, { transform:'translateX(3px) rotate(6deg)' }], { duration:300, direction:'alternate', iterations:4, easing:'ease-in-out' }) }
      ];
      ICONS.forEach((it, i) => kit.later(ctx, () => {
        const wrap = kit.internal.mk(ctx, 'g', {}, cloud), ic = kit.internal.mk(ctx, 'g', {}, wrap, it.svg);
        wrap.style.transformOrigin = ic.style.transformOrigin = `${cx}px ${cy}px`;
        wrap.animate([{ transform:'scale(0) rotate(-30deg)', opacity:0 }, { transform:'scale(1) rotate(0deg)', opacity:1, offset:.22 }, { transform:kit.S(1), opacity:1, offset:.82 }, { transform:kit.S(.3), opacity:0 }], { duration:1300, easing:'ease-out' }).onfinish = () => wrap.remove();
        kit.later(ctx, () => it.move(ic), 260);
        kit.later(ctx, () => {   // destellito al irse
          const s = kit.internal.mk(ctx, 'path', { d:kit.internal.starPath(cx + 14, cy - 12, 3), class:'star' }, cloud);
          s.style.transformOrigin = `${cx + 14}px ${cy - 12}px`;
          s.animate([{ transform:kit.S(0), opacity:0 }, { transform:kit.S(1.2), opacity:1, offset:.4 }, { transform:kit.S(0), opacity:0 }], { duration:450, fill:'forwards' });
        }, 1050);
      }, 450 + i * 1300));
    },
    counting(ctx: BotContext) {   // ovejitas corren, saltan la cerca y aterrizan levantando polvo; él las va contando en su nube
      kit.internal.breathe(ctx, [{ transform:kit.S(1) }, { transform:kit.S(1.04,.96) }], 2400);
      kit.internal.setPose(ctx, { yaw:.28, roll:-5 });
      const W = ctx.el.world, top = kit.internal.headTop(ctx);
      kit.internal.mk(ctx, 'g', { class:'fence' }, W, `<path d="M188 193 V170 l2 -3 l2 3 V193 Z"/><path d="M201 193 V170 l2 -3 l2 3 V193 Z"/><rect x="184" y="174" width="25" height="3" rx="1.5"/><rect x="184" y="183" width="25" height="3" rx="1.5"/>`);
      kit.internal.mk(ctx, 'path', { class:'grass', d:'M160 194 q2 -5 3 0 q2 -6 3 0 M214 194 q2 -5 3 0 q2 -6 3 0 M226 194 q2 -4 3 0' }, W);
      // su nube con el conteo
      const cb = kit.internal.mk(ctx, 'g', { class:'dream' }, ctx.el.z, `<circle cx="126" cy="${top + 4}" r="2.4"/><circle cx="134" cy="${top - 5}" r="3.4"/><circle cx="148" cy="${top - 18}" r="11"/>`);
      kit.internal.popIn(ctx, cb, 130, top);
      const count = kit.internal.mk(ctx, 'text', { x:148, y:top - 13.5, class:'count', 'text-anchor':'middle', 'font-size':13 }, cb);
      count.style.transformOrigin = `148px ${top - 18}px`;
      let n = 0;
      const RUNX = (u: number) => 240 - 96 * u, J0 = .26, J1 = .66;
      const sheep = () => {
        const g = kit.internal.mk(ctx, 'g', { class:'sheep' }, W, `<g class="legs"><rect x="-6" y="-5" width="2.2" height="6" rx="1"/><rect x="-2" y="-5" width="2.2" height="6" rx="1"/><rect x="6" y="-5" width="2.2" height="6" rx="1"/><rect x="10" y="-5" width="2.2" height="6" rx="1"/></g>
          <circle cx="-5" cy="-10" r="5"/><circle cx="1" cy="-13" r="6"/><circle cx="8" cy="-12.5" r="6"/><circle cx="12" cy="-9" r="5"/><circle cx="3" cy="-7" r="6"/>
          <ellipse class="sheep-head" cx="-10" cy="-11" rx="4" ry="3.4"/><ellipse class="sheep-head" cx="-9" cy="-15" rx="1.6" ry="2.6" transform="rotate(-35 -9 -15)"/><circle cx="-11.2" cy="-11.6" r=".8" fill="#fff"/>`);
        [...g.querySelectorAll<SVGElement>('.legs rect')].forEach((leg, i) => {   // patitas corriendo
          leg.style.transformBox = 'fill-box'; leg.style.transformOrigin = 'center top';
          leg.animate([{ transform:'rotate(28deg)' }, { transform:'rotate(-28deg)' }], { duration:170, direction:'alternate', iterations:Infinity, delay:(i % 2) * 85 });
        });
        const F = Array.from({ length:41 }, (_, i) => {
          const u = i / 40, x = RUNX(u), inJ = u > J0 && u < J1, t = (u - J0) / (J1 - J0);
          const y = inJ ? 32 * Math.sin(Math.PI * t) : Math.abs(Math.sin(u * 40)) * 1.2;
          const rot = inJ ? -14 + 26 * t : 0;
          const land = u >= J1 && u < J1 + .07 ? Math.sin(Math.PI * (u - J1) / .07) : 0;
          return { offset:u, transform:`translate(${kit.internal.f2(x)}px,${kit.internal.f2(193 - y)}px) rotate(${kit.internal.f2(rot)}deg) scale(${kit.internal.f3(1 + .14 * land)},${kit.internal.f3(1 - .14 * land)})`,
            opacity: u < .06 ? +kit.internal.f3(u / .06) : u > .9 ? +kit.internal.f3((1 - u) / .1) : 1 };
        });
        const D = 1600;
        g.animate(F, { duration:D, easing:'linear' }).onfinish = () => g.remove();
        kit.later(ctx, () => {   // aterriza: polvo, cuenta y asiente
          for (let k = 0; k < 3; k++) {
            const d = kit.internal.mk(ctx, 'circle', { cx:RUNX(J1) - 2 + k * 5, cy:192, r:2.4, class:'dust' }, W);
            d.style.transformOrigin = `${RUNX(J1) - 2 + k * 5}px 192px`;
            d.animate([{ transform:'translate(0,0) scale(.4)', opacity:.8 }, { transform:`translate(${(k - 1) * 6}px,-5px) scale(1.4)`, opacity:0 }], { duration:500, fill:'forwards' });
          }
          n++; count.textContent = String(n);
          count.animate([{ transform:kit.S(1.6), opacity:.3 }, { transform:kit.S(1), opacity:1 }], { duration:320, easing:ctx.spring.easing });
          kit.internal.nod(ctx, .1, 420);
          if (n === 3) kit.internal.lit(ctx, 'dim', [{ opacity:.36 }, { opacity:.46 }], 800, { fill:'forwards' });   // a la tercera se duerme más profundo
        }, D * J1);
      };
      sheep(); ctx.zTimer = setInterval(sheep, 1450);
    },
    sleepwalking(ctx: BotContext) {   // camina dormido: pasitos de un lado a otro, mirando hacia donde va
      kit.internal.breathe(ctx, [{ transform:kit.S(1) }, { transform:kit.S(1.03,.97) }], 2000);
      const D = 4400, F = [], SH = [];
      for (let i = 0; i <= 64; i++) {
        const u = i / 64, x = 32 * Math.sin(kit.internal.TAU * u), step = Math.abs(Math.sin(kit.internal.TAU * 4 * u));
        F.push({ offset:u, transform:`translate(${kit.internal.f2(x)}px,${kit.internal.f2(-4 * step)}px) ${kit.S(kit.internal.f3(1 + .03 * (1 - step)), kit.internal.f3(1 - .03 * (1 - step)))}` });
        SH.push({ offset:u, transform:`translateX(${kit.internal.f2(x)}px) scale(${kit.internal.f3(1 - .06 * step)})` });
      }
      kit.internal.loop(ctx, ctx.el.hop, F, { duration:D, easing:'linear' }); kit.internal.loop(ctx, ctx.el.shadow, SH, { duration:D, easing:'linear' });
      kit.internal.animatePose(ctx, u => ({ yaw: .32 * Math.cos(kit.internal.TAU * u), roll: -5 + 4 * Math.sin(kit.internal.TAU * 4 * u) }), D, { repeat:true });
      kit.internal.sleepyZ(ctx); ctx.zTimer = setInterval(() => kit.internal.sleepyZ(ctx), 1600);
    },
    nearFall(ctx: BotContext) {   // se mece cada vez más… se va de lado… ¡se endereza de un brinco!, mira alrededor, suspira y se vuelve a dormir
      kit.internal.breathe(ctx, [{ transform:kit.S(1) }, { transform:kit.S(1.03,.97) }], 2000);
      const D = 4600;
      const roll = (u: number) => {
        if (u < .45) { const k = u / .45; return -5 - 6 * k + (2 + 7 * k) * Math.sin(kit.internal.TAU * 2 * k); }
        if (u < .62) { const k = (u - .45) / .17; return -11 - 22 * k * k; }
        if (u < .72) { const k = (u - .62) / .1; return -33 + 41 * (1 - Math.pow(1 - k, 3)); }
        if (u < .8) { const k = (u - .72) / .08; return 8 * (1 - k) - 3 * Math.sin(Math.PI * k); }
        return -5 * kit.internal.easeInOut((u - .8) / .2);
      };
      const yaw = (u: number) => u > .66 && u < .82 ? .42 * Math.sin(kit.internal.TAU * (u - .66) / .16) : 0;
      const pitch = (u: number) => u < .62 ? .18 * Math.min(1, u / .45) : 0;
      kit.internal.animatePose(ctx, u => ({ roll:roll(u), yaw:yaw(u), pitch:pitch(u) }), D);
      ctx.el.shadow.animate(Array.from({ length:47 }, (_, i) => { const u = i / 46; return { offset:u, transform:`translateX(${kit.internal.f2(roll(u) * .7)}px) scale(${kit.internal.f3(1 + Math.abs(roll(u)) / 120)},1)` }; }), { duration:D });
      kit.later(ctx, () => {   // "!" y susto
        const t = kit.internal.mk(ctx, 'text', { x:100, y:kit.internal.headTop(ctx) - 8, class:'qmark', 'text-anchor':'middle', 'font-size':28 });
        t.textContent = '!'; t.style.transformOrigin = `100px ${kit.internal.headTop(ctx) - 16}px`;
        t.animate([{ transform:kit.S(0), opacity:0 }, { transform:kit.S(1.3), opacity:1, offset:.2 }, { transform:kit.S(1), opacity:1, offset:.7 }, { transform:kit.S(1), opacity:0 }], { duration:900, fill:'forwards' });
        kit.internal.startle(ctx, D * .3, 1.3); kit.internal.miniHop(ctx, 12); kit.internal.tremble(ctx, 260, 1.6, 30);
        ctx.fe.sweat.animate([{ transform:'translateY(-4px)', opacity:0 }, { transform:'translateY(0)', opacity:1, offset:.2 }, { transform:'translateY(12px)', opacity:0 }], { duration:1000 });
        kit.internal.lit(ctx, 'dim', [{ opacity:.36 }, { opacity:.1, offset:.12 }, { opacity:.1, offset:.6 }, { opacity:.36 }], D * .38);
      }, D * .62);
      kit.later(ctx, () => kit.internal.play(ctx, ctx.el.breath, [{}, { transform:kit.S(1.02,1.03), offset:.3 }, { transform:kit.S(1.06,.93), offset:.7 }, { transform:kit.S(1) }], { duration:900, easing:'ease-in-out' }), D * .82);   // suspiro de alivio
    },
    night(ctx: BotContext) {   // aparece la luna (su luz le pega por la izquierda), titilan estrellas y cruza una estrella fugaz
      kit.internal.breathe(ctx, [{ transform:kit.S(1) }, { transform:kit.S(1.04,.96) }], 2400);
      const top = kit.internal.headTop(ctx);
      const moon = kit.internal.mk(ctx, 'path', { d:`M40 ${top - 34} A14 14 0 1 0 40 ${top - 6} A10.5 10.5 0 1 1 40 ${top - 34} Z`, class:'moon' }, ctx.el.world);
      kit.internal.popIn(ctx, moon, 36, top - 20);
      [[70, top - 40, 3], [128, top - 46, 4], [160, top - 20, 3], [22, top + 8, 2.5], [176, top + 18, 2.5], [100, top - 58, 3]].forEach(([x, y, r], i) => {
        const s = kit.internal.mk(ctx, 'path', { d:kit.internal.starPath(x, y, r), class:'star' }, ctx.el.world);
        s.style.transformOrigin = `${x}px ${y}px`;
        kit.internal.loop(ctx, s, [{ opacity:.2, transform:kit.S(.7) }, { opacity:1, transform:kit.S(1.15) }], { duration:700 + i * 130, direction:'alternate', easing:'ease-in-out', delay:i * 180 });
      });
      kit.internal.tint(ctx, { rl:'#FFE9A8', mood:'#5B6BFF' });
      kit.internal.lit(ctx, 'rl', [{ opacity:0 }, { opacity:.3 }], 1200, { fill:'forwards' });
      kit.internal.loop(ctx, ctx.el.L.mood, [{ opacity:.1 }, { opacity:.2 }], { duration:2400, direction:'alternate', easing:'ease-in-out' });
      kit.later(ctx, () => {   // estrella fugaz
        const sh = kit.internal.mk(ctx, 'path', { d:'M0 0 L-26 -6', class:'shoot' }, ctx.el.world);
        sh.animate([{ transform:`translate(10px,${top - 60}px)`, opacity:0 }, { opacity:1, offset:.2 }, { transform:`translate(210px,${top - 20}px)`, opacity:0 }], { duration:900, easing:'ease-in' });
        kit.internal.sweep(ctx, 900, { color:'#FFE9A8', from:10, to:190, peak:.3 });
      }, 2600);
      kit.internal.sleepyZ(ctx); ctx.zTimer = setInterval(() => kit.internal.sleepyZ(ctx), 1700);
    }
};
