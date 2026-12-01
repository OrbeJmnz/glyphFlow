import type { GfBotSleepRoutine, GfBotWorkRoutine } from 'glyphflow/bots';
import type { GfBotInternalContext as BotContext } from 'glyphflow/bots';
import { bubble, counting, deep, dreaming, nearFall, night, nodding, sleepwalking, snoring } from './sleep-scenes';
import { list, sparks, tapping } from './work-scenes';

/** Las seis rutinas de trabajo y las nueve de sueño (todas exageradas: ver `work-scenes.ts` y `sleep-scenes.ts`). */
export const RUN: Record<Exclude<GfBotWorkRoutine, 'thinking' | 'analyzing' | 'loading'> | GfBotSleepRoutine, (ctx: BotContext) => void> = {
  // la primera variante de cada rutina de trabajo es la que sale por defecto
  typing: tapping,
  creating: sparks,
  planning: list,
  deep,
  nodding,
  bubble,
  snoring,
  dreaming,
  counting,
  sleepwalking,
  nearFall,
  night,
};
