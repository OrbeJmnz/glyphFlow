import { describe, expect, it } from 'vitest';
// Solo en test: `PALETTES` no es API pública de la librería (ver el ancla de abajo), así que no hay otra forma de compararlo.
import { PALETTES } from '../../../../../glyphflow/bots/src/data/palettes';
import { codigoBot, type ConfigBot } from './bots-codigo';
import {
  cssDeGesto,
  duracionesA,
  esperaVida,
  EXPRESIONES,
  FORMAS,
  FORMAS_CON_PALETA,
  GESTOS,
  GESTOS_SUELTOS,
  GRUPOS,
  gestoSuelto,
  PALETA_IDS,
  PALETAS,
  PIELES,
  VELOCIDADES,
} from './bots-datos';
import { BotsEstado } from './bots-estado';

describe('datos de /bots', () => {
  it('son 20 gestos, sin repetir, y cada uno cae en un grupo que existe', () => {
    expect(GESTOS.length).toBe(20);
    expect(new Set(GESTOS.map((g) => g.id)).size).toBe(20);
    for (const g of GESTOS) expect(GRUPOS).toContain(g.grupo);
    for (const grupo of GRUPOS) expect(GESTOS.some((g) => g.grupo === grupo)).toBe(true);
  });

  it('toda forma tiene su tabla de pieles (el robot no ofrece)', () => {
    for (const f of FORMAS) expect(PIELES[f]).toBeDefined();
    expect(PIELES.robot.length).toBe(0);
    for (const f of FORMAS.filter((x) => x !== 'robot')) expect(PIELES[f].length).toBeGreaterThan(2);
  });

  /*
   * La librería no exporta `PALETTES` (son datos de su bundle: quien no los usa no los paga), así que el selector lleva su copia. Este es
   * el ancla: si la librería añade, quita o retoca una paleta y nadie toca la copia, el círculo dejaría de parecerse al bot — y compila
   * igual, sin avisar.
   */
  it('las paletas del selector son EXACTAMENTE las de la librería, con los mismos tonos', () => {
    expect([...PALETA_IDS].sort()).toEqual(Object.keys(PALETTES).sort());
    for (const id of PALETA_IDS) expect(PALETAS[id]).toEqual(PALETTES[id]);
  });

  it('las formas con paleta existen, y la forma sin piel (el robot) es una de ellas: su color no tiene otro control', () => {
    for (const f of FORMAS_CON_PALETA) expect(FORMAS).toContain(f);
    expect(FORMAS_CON_PALETA).toContain('robot');
  });
});

describe('BotsEstado: el color', () => {
  it('arranca en el original (`auto`) y solo la forma donde la paleta se ve la admite', () => {
    const e = new BotsEstado();
    expect(e.paleta()).toBe('');
    expect(e.paletaBot()).toBe('auto');
    expect(e.admitePaleta()).toBe(false); // el fantasma: ahí manda la piel
    e.elegirForma('robot');
    expect(e.admitePaleta()).toBe(true);
  });

  /*
   * Medido sobre el motor real: fuera del robot la paleta no cambia el color visible (ver `FORMAS_CON_PALETA`). Si el color elegido en el
   * robot siguiera aplicándose al pasar al gato, el código de ejemplo escribiría `palette="coral"` para un bot que no lo muestra.
   */
  it('el color elegido en el robot no se aplica al pasar a otra forma, pero se recuerda al volver', () => {
    const e = new BotsEstado();
    e.elegirForma('robot');
    e.paletaElegida.set('coral');
    expect(e.paleta()).toBe('coral');
    expect(e.paletaBot()).toBe('coral');
    e.elegirForma('cat');
    expect(e.paleta()).toBe('');
    expect(e.paletaBot()).toBe('auto');
    expect(e.piel()).toBe(PIELES.cat[0]);
    e.elegirForma('robot');
    expect(e.paleta()).toBe('coral');
  });
});

describe('codigoBot (el snippet que reproduce lo que se ve)', () => {
  const base: ConfigBot = { forma: 'cat', piel: 'g1', gesto: null, sigue: true, toca: false, agente: false };

  it('sin nada elegido solo pide el componente y la forma', () => {
    const { fragmento, completo } = codigoBot(base);
    expect(fragmento).toContain('<gf-bot [shape]="shape" skin="g1" />');
    expect(fragmento).not.toContain('gestures');
    expect(completo).toContain(`import { GfBotComponent, catShape } from 'glyphflow/bots';`);
    expect(completo).not.toContain('glyphflow/bots/gestures');
  });

  it('importa SOLO el gesto elegido, no el paquete entero (la promesa del entry opt-in)', () => {
    const { completo, fragmento } = codigoBot({ ...base, gesto: 'superBounce' });
    expect(completo).toContain(`import { superBounce } from 'glyphflow/bots/gestures';`);
    expect(completo).not.toContain('physicalGestures');
    expect(fragmento).toContain('[gestures]="gestures"');
    expect(fragmento).toContain(`gesture('superBounce')`);
  });

  it('con el modo IA pide agentReactions y un gesto para el festejo', () => {
    const { completo } = codigoBot({ ...base, agente: true });
    expect(completo).toContain('agentReactions');
    expect(completo).toContain('frontFlip');
    expect(completo).toContain('[onAgentEvent]="reacciones"');
    expect(completo).toContain('agentReactions()');
  });

  it('con el modo IA conecta un stream con bindAgent y el adaptador del SDK elegido', () => {
    const vercel = codigoBot({ ...base, agente: true });
    expect(vercel.completo).toContain(`import { bindAgent, vercelAi } from 'glyphflow/bots/ai';`);
    expect(vercel.completo).toContain('bindAgent(api, stream, vercelAi)');
    const anthropic = codigoBot({ ...base, agente: true, proveedor: 'anthropic' });
    expect(anthropic.completo).toContain(`import { bindAgent, anthropic } from 'glyphflow/bots/ai';`);
    expect(anthropic.completo).toContain('bindAgent(api, stream, anthropic)');
    expect(codigoBot(base).completo).not.toContain('glyphflow/bots/ai');
  });

  it('no repite un import y refleja el cursor y el tacto', () => {
    const { completo, fragmento } = codigoBot({ ...base, gesto: 'frontFlip', agente: true, sigue: true, toca: true });
    expect(completo.match(/frontFlip/g)?.length).toBeLessThan(5);
    expect(completo.match(/import \{[^}]*frontFlip[^}]*\} from 'glyphflow\/bots\/gestures'/g)?.length).toBe(1);
    expect(fragmento).not.toContain('followPointer'); // viene encendido: no se escribe
    expect(fragmento).toContain('[interactive]="true"');
    expect(codigoBot({ ...base, sigue: false }).fragmento).toContain('[followPointer]="false"');
  });

  it('el robot no lleva piel; el mochi usa su propia forma', () => {
    expect(codigoBot({ ...base, forma: 'robot', piel: '' }).fragmento).not.toContain('skin=');
    expect(codigoBot({ ...base, forma: 'mochi', piel: 'neu' }).completo).toContain('mochiShape');
  });

  it('el color elegido se escribe como `palette`; sin color no se escribe (`auto` ya es el valor por defecto)', () => {
    expect(codigoBot({ ...base, paleta: 'coral' }).fragmento).toContain('<gf-bot [shape]="shape" skin="g1" palette="coral" />');
    expect(codigoBot({ ...base, paleta: '' }).fragmento).not.toContain('palette');
    expect(codigoBot(base).fragmento).not.toContain('palette');
  });

  it('el robot no lleva piel pero el color sí se escribe', () => {
    const { fragmento } = codigoBot({ ...base, forma: 'robot', piel: '', paleta: 'mint' });
    expect(fragmento).not.toContain('skin=');
    expect(fragmento).toContain('palette="mint"');
  });

  it('en la clase completa usa la señal viewChild, no `bot` a secas', () => {
    const { completo } = codigoBot({ ...base, gesto: 'frontFlip' });
    expect(completo).toContain('viewChild(GfBotComponent)');
    expect(completo).toContain(`this.bot()?.api?.gesture('frontFlip')`);
  });
});

describe('vida del avatar del chat', () => {
  it('espera entre 6 y 11 s entre un gesto suelto y el siguiente', () => {
    expect(esperaVida(0)).toBe(6000);
    expect(esperaVida(0.999)).toBeLessThanOrEqual(11000);
    expect(esperaVida(0.5)).toBe(8500);
  });

  it('todo gesto suelto es uno de los 20 y es ligero (sin saltos ni giros grandes)', () => {
    const ids = new Set(GESTOS.map((g) => g.id));
    for (const g of GESTOS_SUELTOS) expect(ids.has(g)).toBe(true);
    for (const pesado of ['frontFlip', 'backflip', 'doubleFlip', 'tornadoSpin', 'sideCartwheel', 'jellyDrop', 'diveEmerge', 'peekPop'])
      expect(GESTOS_SUELTOS).not.toContain(pesado);
  });

  it('el azar recorre todos y nunca se sale de la lista', () => {
    const vistos = new Set<string>();
    for (let i = 0; i < 100; i++) vistos.add(gestoSuelto(i / 100));
    expect(vistos.size).toBe(GESTOS_SUELTOS.length);
    expect(GESTOS_SUELTOS).toContain(gestoSuelto(0.9999999));
    expect(GESTOS_SUELTOS).toContain(gestoSuelto(0));
  });
});

describe('el código con rutinas', () => {
  const base: ConfigBot = { forma: 'cat', piel: 'g1', gesto: null, sigue: false, toca: false, agente: false };
  it('en reposo no pide nada de extras', () => {
    const { completo } = codigoBot({ ...base, estado: 'idle' });
    expect(completo).not.toContain('glyphflow/bots/extras');
    expect(completo).not.toContain('state=');
  });
  it('trabajando o dormido pide las rutinas y fija el estado', () => {
    for (const estado of ['working', 'sleeping'] as const) {
      const { completo, fragmento } = codigoBot({ ...base, estado });
      expect(completo).toContain(`import { routinesExtra } from 'glyphflow/bots/extras';`);
      expect(fragmento).toContain(`state="${estado}"`);
      expect(fragmento).toContain('[extras]="extras"');
      expect(fragmento).toContain('routines: routinesExtra');
    }
  });
});

describe('el código con intensidad', () => {
  const base: ConfigBot = { forma: 'cat', piel: 'g1', gesto: 'frontFlip', sigue: false, toca: false, agente: false };
  it('con intensidad 1 (o sin ella) el gesto se pide como siempre', () => {
    expect(codigoBot({ ...base, intensidad: 1 }).fragmento).toContain(`gesture('frontFlip');`);
    expect(codigoBot(base).fragmento).toContain(`gesture('frontFlip');`);
  });
  it('con otra intensidad la escribe en la llamada', () => {
    expect(codigoBot({ ...base, intensidad: 0.5 }).fragmento).toContain(`gesture('frontFlip', { intensity: 0.5 });`);
    expect(codigoBot({ ...base, intensidad: 2 }).completo).toContain(`{ intensity: 2 }`);
  });
});


describe('velocidad de los gestos', () => {
  it('el nombre CSS de cada gesto es su id en kebab, salvo el mortal frontal (`flip`)', () => {
    expect(cssDeGesto('frontFlip')).toBe('flip');
    expect(cssDeGesto('superBounce')).toBe('super-bounce');
    expect(cssDeGesto('waveThroughBody')).toBe('wave-through-body');
    expect(cssDeGesto('backflip')).toBe('backflip');
  });

  it('a velocidad 1 los gestos duran lo escrito; a 2 la mitad; a 0.5 el doble', () => {
    expect(duracionesA(1)['--gf-bot-flip-duration']).toBe('1000ms');
    expect(duracionesA(2)['--gf-bot-flip-duration']).toBe('500ms');
    expect(duracionesA(0.5)['--gf-bot-peek-pop-duration']).toBe('4800ms');
    expect(Object.keys(duracionesA(1)).length).toBe(GESTOS.length);
  });

  it('ofrece 0.5x, 1x y 2x', () => {
    expect(VELOCIDADES).toEqual([0.5, 1, 2]);
  });
});

describe('estados de expresión', () => {
  it('son nueve, sin repetir, y solo `normal` no lleva cara fija', () => {
    expect(EXPRESIONES.length).toBe(9);
    expect(new Set(EXPRESIONES.map((x) => x.id)).size).toBe(9);
    expect(EXPRESIONES.filter((x) => !x.cara).map((x) => x.id)).toEqual(['normal']);
  });
});
