import type { GfBotInternalContext as BotContext, GfBotWorkRoutine } from 'glyphflow/bots';
import { building, calendar, composing, fixing, list, notes, painting, route, rushing, sending, sparks, tapping } from './work-scenes';

/** Cada rutina de trabajo trae varias versiones: `[etiqueta, correr]`; cada vez que toca sale la siguiente. */
export const WORK: Partial<Record<GfBotWorkRoutine, [string, (ctx: BotContext) => void][]>> = {
  typing: [['tapping', tapping], ['rushing', rushing], ['fixing', fixing], ['sending', sending]],
  creating: [['sparks', sparks], ['painting', painting], ['building', building], ['composing', composing]],
  planning: [['list', list], ['notes', notes], ['route', route], ['calendar', calendar]],
};
