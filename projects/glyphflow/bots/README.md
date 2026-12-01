# glyphflow/bots

`<gf-bot>`: personajes animados con la Web Animations API nativa, sin dependencias de animación. Esta carpeta es
documentación **de desarrollo**: no se publica con el paquete (que solo lleva el README de la raíz). La guía pública, con ejemplo ejecutable, está en el sitio: [/docs/bots](https://glyph-flow-zeta.vercel.app/en/docs/bots-guide).

Cinco entry points, cada uno paga solo lo que se importa:

| Entry | Qué trae | Peso (gzip, medido por `npm run bundle-check`) |
| --- | --- | --- |
| `glyphflow/bots` | el motor, el componente, las formas, `gfBotKit` | motor 53 KB · con una forma 61 KB · con `<gf-bot>` 69 KB |
| `glyphflow/bots/extras` | los 16 sombreros con su física, los juguetes (`star`, `ball`, `cookie`) y las rutinas de `working`/`sleeping` | opt-in: con todo, motor y una forma suman ~88 KB |
| `glyphflow/bots/gestures` | los 20 gestos físicos y el modo IA | +7.6 KB el primero que se use (trae la partitura, la sombra y los efectos); ~+0.3 KB cada uno de los demás (cada gesto es un objeto suelto) |
| `glyphflow/bots/ai` | `bindAgent` y los adaptadores del Vercel AI SDK y de Anthropic | 0.64 KB; sin dependencias (lee los eventos de forma estructural) |
| `glyphflow` | los iconos | independiente: bots e iconos no se arrastran (lo vigila `bundle-check`) |

## Uso

```ts
import { createBot, catShape } from 'glyphflow/bots';
import { physicalGestures } from 'glyphflow/bots/gestures';

const bot = createBot(host, { shape: catShape, gestures: physicalGestures });
bot.superBounce();        // los gestos del paquete salen como métodos, tipados
const g = bot.gesture('superBounce'); // o por nombre: devuelve un handle { ms, finished, cancel() }
```

```html
<gf-bot [shape]="catShape" [gestures]="{ frontFlip, superBounce }" />
```

Pasa solo los gestos que uses (`{ frontFlip, superBounce }`): `physicalGestures` los trae todos y paga todos.

### Extras: sombreros y juguetes (`glyphflow/bots/extras`)

Los sombreros (con su física), los juguetes y las rutinas de `working` y `sleeping` no vienen en el motor: quien no los usa no los paga. Se piden con `extras`:

```ts
import { hatsExtra, toysExtra, routinesExtra } from 'glyphflow/bots/extras';

const bot = createBot(host, { shape: catShape, hat: 'wizard', extras: { hats: hatsExtra, toys: toysExtra, routines: routinesExtra } });
bot.toy('ball', 120, 150);
```
```html
<gf-bot [shape]="catShape" hat="wizard" [extras]="{ hats: hatsExtra, toys: toysExtra, routines: routinesExtra }" />
```

Sin `extras.hats`, `hat` con un sombrero se ignora (los accesorios sueltos como `glasses` siguen funcionando: no son sombreros) y
sin `extras.toys`, `bot.toy()` no hace nada. Sin `extras.routines`, `working` y `sleeping` solo respiran (y trabajando entrecierra los ojos): no hay
rotación de rutinas, ni `setRoutine()`, ni `onRoutine`. **El modo IA no lo necesita**: las tres rutinas de sus escenas (`thinking`, `analyzing`,
`loading`, con sus variantes) viven en el motor, así que `bot.agent()` se ve completo sin extras. Se leen al crear el bot: no cambian después.
Quien pide **todo** paga unos 6 KB más que antes de separarlos, porque el entry no comparte diccionario de compresión con el motor; el resto
paga 20.6 KB menos.

### Sombreros y paletas propios

**Paleta propia:** `palette` acepta, además de las de serie, tres colores CSS `[luz, medio, sombra]` (o `{ colors, rim }` para fijar el color del contorno;
por defecto es la luz). Una mal formada falla al crear el bot con un mensaje claro.

```ts
createBot(host, { shape: catShape, palette: ['#FFD6E8', '#FF4F9A', '#7A1049'] });
bot.setPalette({ colors: ['#111', '#222', '#333'], rim: '#0FF' });   // o <gf-bot [palette]="...">
```

**Sombrero propio:** se define en un marco local donde (0,0) es la coronilla y hacia arriba es `y` negativo, con `draw` (una capa) o con `back` y `front`
(detrás y delante del cuerpo, `layered: true`). La física (rigidez, vaivén, tope de inclinación) tiene valores por defecto sensatos; un sombrero sin
dibujo falla al definirlo.

```ts
import { createHatsExtra, defineHat, hatCrown, HATS } from 'glyphflow/bots/extras';

const miGorro = defineHat({
  label: 'Mi gorro',
  draw: (p) => `<rect class="${p}-gorro" x="-12" y="-14" width="24" height="14" rx="4" fill="#E0457B"/>`,
  // k, sway, lift, tip, maxTh… opcionales (física)
});

createBot(host, { shape: catShape, hat: 'miGorro', extras: { hats: createHatsExtra({ miGorro }) } });          // solo el tuyo
createBot(host, { shape: catShape, hat: 'crown', extras: { hats: createHatsExtra({ crown: hatCrown, miGorro }) } });  // la corona de serie + el tuyo
createBot(host, { shape: catShape, hat: 'miGorro', extras: { hats: createHatsExtra({ ...HATS, miGorro }) } });  // los 16 + el tuyo
```

Cada sombrero de serie se exporta suelto (`hatWizard`, `hatCrown`…), así que pagas solo los que pasas: el mago suma ~1.4 KB y los otros 15 no
entran. Lo que sí es costo fijo (~7.4 KB) es la maquinaria de sombreros (física, accesorios, sombra), uses uno propio o uno de serie. El nombre con que
pasas cada sombrero es su id (`hat="miGorro"`); un nombre que no esté en el catálogo se ignora.

**Juguete propio:** un dibujo que elige una de las tres coreografías del bot. Cada una trae cuatro variantes que va rotando: `ball` (la cabecea, la
equilibra, se la devuelve, la caza), `star` (la rodea, pide un deseo, se la pone de corona, la atrapa) y `treat` (la muerde, se la traga, se le cae,
la huele). La coreografía propia, cuadro a cuadro, todavía no se puede escribir: se elige una familia.

```ts
import { createToysExtra, defineToy, toyBall } from 'glyphflow/bots/extras';

const dona = defineToy({
  label: 'Dona',
  r: 11,                 // radio aproximado (entre 4 y 40); el bot mide 200
  behavior: 'treat',     // `ball` por defecto
  draw: () => `<circle r="11" fill="#E8A860"/><circle r="8" fill="#F28CB8"/><circle r="3.4" fill="#fff"/>`,
});

createBot(host, { shape: catShape, extras: { toys: createToysExtra({ dona }) } });          // solo el tuyo
createBot(host, { shape: catShape, extras: { toys: createToysExtra({ ball: toyBall, dona }) } }); // la pelota de serie + el tuyo
bot.toy('dona', 120, 150);   // el nombre del objeto es el id; uno que no esté en el catálogo se ignora
```

El dibujo va centrado en (0,0) con radio ≈ `r`; con `treat` el bot lo va mordiendo y no tienes que dibujar la máscara de mordiscos (`defineToy` la arma). Usa
`var(--bot-primary)`, `--bot-tertiary`, `--bot-shadow`… para que el juguete herede el color del bot. Un juguete mal definido falla al definirlo.

### Pieles propias

Un id con prefijo `x-` (`skin="x-sunset"`) es una piel propia. El prefijo es lo que la separa de un
typo: `skin="sunset"` sigue cayendo a `neu`. El motor monta capas mínimas que leen variables CSS; tú
las defines en el host, en un ancestro o con `[data-mvar="x-sunset"]`:

```css
gf-bot.sunset {
  --gf-skin-fill: #ff8a5c;        /* relleno del cuerpo */
  --gf-skin-gloss: #fff3d6;       /* brillo suave arriba (opcional) */
  --gf-skin-edge: #b63a1e;        /* contorno (opcional) */
  --gf-skin-edge-width: 5;
  --bot-base: #ff8a5c;            /* sombreros y juguetes heredan --bot-* */
  --bot-primary: #ffb48f;
  --bot-shadow: #b63a1e;
}
```

Ese es TODO el contrato: las `--gf-skin-*` y los `--bot-*`. La estructura interna del SVG y los
`data-mvar` de las pieles de serie siguen siendo internos y pueden cambiar en un minor. Sin las
variables el cuerpo sale en `#5E61FC` y sin contorno. Una piel propia solo cambia color: si necesitas
geometría propia (trazo recortado como `line`), hoy no se puede.

### Escribir un gesto propio

Un gesto es una función `(ctx: GfBotGestureContext) => number`: arranca la animación y devuelve cuánto dura (ms). Se pasa en `gestures` y sale como
`bot.cabeceo()` y por nombre (`bot.gesture('cabeceo')`), con handle, políticas e intensidad como los del catálogo. Este ejemplo se ejecuta como test
(`gestures/src/autoria.spec.ts`): si deja de compilar, esta guía miente.

```ts
import { createBot, gfBotKit, type GfBotGestureContext, type GfBotGestureDef } from 'glyphflow/bots';
import { perform } from 'glyphflow/bots/gestures';

const kit = gfBotKit;

const cabeceo = (ctx: GfBotGestureContext): number =>
  perform(
    ctx,
    'cabeceo', // la duración se puede cambiar con `--gf-bot-cabeceo-duration`
    (): GfBotGestureDef => ({
      score: kit.motion.score(
        kit.motion.settle(0),
        kit.motion.anticipate(0.2, { y: 6, sx: 1.06, sy: 0.92 }),
        kit.motion.launch(0.4, { y: -14, sx: 0.95, sy: 1.06 }),
        kit.motion.impact(0.6, { y: 3, sx: 1.08, sy: 0.9 }),
        kit.motion.settle(1),
      ),
    }),
    { ms: 700, alto: 14 }, // 700 ms por defecto; `alto` = cuánto se despega, para que la sombra se encoja
  );

const bot = createBot(host, { shape: catShape, gestures: { cabeceo } });
bot.cabeceo();
```

`perform` hace lo que hacen los 20 del catálogo: lee la duración, con movimiento reducido degrada a un saltito (300–450 ms), lanza la partitura y la
sombra. La partitura son nodos por canal (`x`, `y`, `z`, `roll`, `yaw`, `pitch`, `sx`, `sy`, `spread`, `drag`, `gel`; `pitch` es el giro 3D de un mortal y `z` la profundidad); `settle`, `anticipate`, `launch`, `impact`,
`overshoot`, `bounce`, `wobble`… los arman con intención. Para animar partes propias usa `ctx.el.hop` y compañía con `kit.later` y `kit.eyeSeq`.

**La superficie estable** es lo que usan los 20 gestos del catálogo y nada más, y el compilador lo hace cumplir (si uno necesitara algo fuera, no compilaría):

| Qué | Miembros estables |
| --- | --- |
| `GfBotGestureContext` | `svg`, `reduce`, `paused`, `view`, `pose.yaw`, `shape.{cy, faceY, top, R, half}`, `el.{hop, clip, world, fx, shadow, flip}`, `fe.eyeList`, `hooks.act`, `shapeAnims` |
| `gfBotKit` | `motion.*` (partitura, primitivas, campo por región, `runGesture`, `reducedHop`, `gestureDuration`, `shadowByHeight`…), `S`, `smoothstep`, `track`, `eyeSeq`, `setMouth`, `later`, `shadowFor`, `groundClip`, `clearGestureFx` |
| `perform`, `aire`, `boca`, `nodos` (de `glyphflow/bots/gestures`) | el esqueleto de un gesto y tres ayudas de partitura |

Cambiar la forma de cualquiera de esos miembros es un cambio **mayor**. `gfBotKit.internal` y `GfBotInternalContext` son las piezas del motor que usan los
sombreros, juguetes y rutinas (`glyphflow/bots/extras`): **no son estables** y pueden cambiar en cualquier versión; si las usas, fija la versión exacta.

### Modo IA con un SDK (`glyphflow/bots/ai`)

`bindAgent` conecta el stream de un SDK con el bot: traduce cada evento a un paso (`thinking`, `tool`, `writing`, `done`…) y se lo pasa a
`bot.agent(...)`. No depende de ningún SDK: lee los eventos de forma estructural, así que no añade nada a tu `package.json`.

```ts
import { bindAgent, vercelAi, anthropic } from 'glyphflow/bots/ai';

// Vercel AI SDK 5+: `fullStream` de streamText, o los chunks de UI de useChat
const run = bindAgent(bot.api, result.fullStream, vercelAi);
// Anthropic: el stream de la API de Mensajes
const run2 = bindAgent(bot.api, await client.messages.stream({ ... }), anthropic);

await run.done;   // 'finished' | 'error' | 'stopped' (nunca rechaza)
run.stop();       // corta el stream y suelta al bot
```

Colapsa los pasos repetidos (un `text-delta` por token se ve como un solo `writing`), avisa `prompt` al arrancar (`{ prompt: false }` lo
omite), cierra con `done` si el stream se agota sin un final y marca `error` si el stream lanza. Un error de **herramienta** del Vercel AI SDK
no cuenta como error del agente. En Anthropic, un `message_stop` con `stop_reason: 'tool_use'` no cierra el turno: si haces tú el bucle de
herramientas, encadena los streams de cada petición en un solo `AsyncIterable` y pásalo a `bindAgent`.

Las tablas de mapeo están en el JSDoc de cada adaptador. **Los streams de las pruebas están escritos a mano** siguiendo el orden que documenta
cada SDK; no están grabados de la red ni comprobados contra los tipos reales (no se instalan los SDKs). Si uno cambia sus nombres, el adaptador
simplemente deja de reaccionar a esos eventos: vuelve a grabar un stream y compara.

### Intensidad: cuánto se mueve un gesto

```ts
bot.gesture('frontFlip', { intensity: 0.5 });   // la mitad de recorrido y de deformación
createBot(host, { shape, intensity: 0.7 });      // el valor por defecto de este bot (o `<gf-bot [intensity]="0.7">`)
```

`1` es el gesto tal como está escrito, `0` apenas se separa del reposo y `2` es el doble; se acota a 0–2 y lo que no es un número vale 1. La
llamada pisa al bot, y un gesto en cola conserva la suya. Escala el recorrido, la deformación del cuerpo, la falda y el gel; **no escala los
giros** (con menos intensidad el salto es más bajo, pero un mortal sigue siendo una vuelta completa) **ni** los términos de forma que son el
punto del gesto (el charco y la bola). Los efectos de luz y las caras no se atenúan con ella. Útil para un bot discreto en una interfaz densa,
o para exagerar una celebración.

### Ciclo de vida de un gesto

`bot.gesture(id)` y cada gesto como método (`bot.frontFlip()`) devuelven un handle:

```ts
const g = bot.gesture('frontFlip');
g.ms;                 // lo que dura (0 si no corrió)
await g.finished;     // 'done' | 'interrupted' | 'ignored' (nunca rechaza)
g.cancel();           // lo corta si sigue vivo, o lo saca de la cola
bot.gesture('stretchSnap', { policy: 'ignore' }); // qué hacer si ya hay uno corriendo
```

| `policy` | Si ya hay un gesto corriendo |
| --- | --- |
| `'replace'` (por defecto) | el nuevo lo corta y descarta la cola |
| `'queue'` | espera a que termine solo (hasta 3 en espera; el resto se ignora). Si el actual se interrumpe, la cola se descarta |
| `'ignore'` | el nuevo no corre |

Cada gesto corre con su propia bolsa de timers: lo que programa con `kit.later` se apaga con `cancel()` o al ser
interrumpido, y terminar solo no toca lo que dejó para después (el regreso a reposo, por ejemplo). Interrumpen un gesto
cualquier acción del motor (`hop`, `wave`…), un cambio de estado, tocar o arrastrar al bot, y destruirlo.

## Los gestos (`glyphflow/bots/gestures`)

Cada uno se compone con las primitivas de movimiento; ninguno es `translate + rotate + scale`. Duran lo que diga
`--gf-bot-<id>-duration` (o `--<id>-duration`) del bot o de un ancestro, y con movimiento reducido son un saltito corto.

| Gesto | `id` CSS | ms | Qué hace |
| --- | --- | --- | --- |
| `frontFlip` | `flip` | 1000 | mortal frontal EN 3D: la cabeza pasa hacia delante y el bot se acerca a quien mira; cuerpo rígido en el aire, con flechas y rayos |
| `superBounce` | `super-bounce` | 1900 | se agacha apretado, sale disparado, ingravidez en la cima, cuadro congelado en el golpe y tres rebotes |
| `stretchSnap` | `stretch-snap` | 1100 | se estira como chicle hasta temblar y chasquea pasándose de largo |
| `scaredRecoil` | `scared-recoil` | 1400 | susto: los ojos saltan antes que el cuerpo, tirita en el aire y cae temblando |
| `jellyWobble` | `jelly-wobble` | 1400 | golpe lateral: la onda de gel baja por el cuerpo y tarda en irse |
| `waveThroughBody` | `wave-through-body` | 1100 | una onda cruza la silueta; el centro no se mueve |
| `tornadoSpin` | `tornado-spin` | 1300 | giro cada vez más rápido, cabeza ancha y base estrecha |
| `inflateRelease` | `inflate-release` | 1200 | se infla como un globo de gel y suelta el aire |
| `puddleMorph` | `puddle-morph` | 1800 | se derrite a un charco y se levanta |
| `jellyDrop` | `jelly-drop` | 1500 | aparece cayendo y se aplasta como una masa de gel |
| `spinSquash` | `spin-squash` | 1000 | giro sobre su eje con volumen |
| `sideDodge` | `side-dodge` | 800 | esquiva lateral con la falda rezagada |
| `backflip` | `backflip` | 1100 | mortal hacia ATRÁS en 3D: carga hacia delante, la cabeza se va hacia atrás y el bot se aleja; cuerpo rígido en el aire |
| `doubleFlip` | `double-flip` | 1400 | doble mortal en 3D (720° de cabeceo), el especial (úsalo poco) |
| `sideCartwheel` | `side-cartwheel` | 1200 | rueda lateral, aterriza primero de un lado |
| `ghostSwoop` | `ghost-swoop` | 1600 | recorre una S inclinándose hacia donde va |
| `squishTeleport` | `squish-teleport` | 2000 | se comprime a una línea y reaparece en otro sitio (ida y vuelta) |
| `ballMorph` | `ball-morph` | 2000 | se pliega a una bola, rebota, se despliega |
| `peekPop` | `peek-pop` | 2400 | se esconde bajo el suelo, asoma los ojos y aparece de golpe |
| `diveEmerge` | `dive-emerge` | 2600 | se zambulle en el suelo con ondas y emerge |

`landingPose(ctx, ms, 'happy' | 'proud' | 'dizzy' | 'surprised')` y `withLanding(gesto, pose)` encadenan una cara de
aterrizaje tras cualquier gesto que devuelva su duración.

### Estilo por defecto: exagerado

Los gestos `superBounce`, `stretchSnap`, `scaredRecoil` y `jellyWobble`; **todas las expresiones** (`happy`, `excited`, `curious`, `thinking`,
`surprised`, `celebrate`, `cheer`, `wave`, `nodYes`, `shakeNo`, `wink`, `surprise`, `dance`, `dizzy`, `angry`, `sad`, `sick`, `disgust`, `fear` y `bored`); las
24 variantes de las seis rutinas de trabajo (pensar, analizar, escribir, crear, planear y cargar); las 9 rutinas de sueño; y los cierres `done` y `error`
del modo IA son **exagerados**. Eso no es `intensity`: la intensidad escala los
números de la misma partitura; aquí cambia la coreografía.

- **Anticipación**: el cuerpo se comprime (a veces después de subir un pelo) antes de la reacción, y por eso la reacción se lee.
- **Squash y stretch** extremos con el volumen casi constante: lo que se estira a lo alto se estrecha.
- **Tiempo**: lo que debe leerse se sostiene (ingravidez en la cima, un cuadro congelado en el golpe, la tensión antes del chasquido).
- **Más rebotes**, que pierden fuerza despacio, y **seguimiento tardío**: la falda, el gel y la cizalla llegan después del cuerpo.
- **La cara también exagera**: ojos de dibujo animado y bocas que cambian a media escena. Cuando la mirada se mueve, la cara entera (ojos, mejillas y boca) se desliza junta.
- En las **rutinas de trabajo**, una tensión antes del remate (el cuerpo se hincha y se calienta) y un remate que se pasa de largo (ojos enormes, destello, chispas y un brinco más alto). Cada una dura 5.4 s (`RUTINA_MS`); las de sueño siguen en 4.7 s.

Duran más que antes (p. ej. `superBounce` pasa de 1.5 s a 1.9 s, `--gf-bot-super-bounce-duration` los ajusta como siempre) y el salto sube más (150 u en vez de 120), así que un
contenedor con `overflow: hidden` pegado al bot puede recortarlos. Para un bot discreto en una interfaz densa baja `intensity`. Los otros 16 gestos físicos
(`frontFlip`, `backflip`, `doubleFlip`…), `neutral` y los movimientos básicos (`hop`, `turn`…) conservan por ahora su coreografía original.

## Modo IA

```ts
import { agentReactions } from 'glyphflow/bots/gestures';
createBot(host, { shape, gestures: physicalGestures, onAgentEvent: agentReactions() });
bot.agent('thinking'); bot.agent('done');
```

`prompt → jellyWobble`, `thinking → stretchSnap`, `tool → sideDodge`, `loading` largo → `puddleMorph`, `done → frontFlip` (o `doubleFlip`
raro tras una tarea larga) con pose de aterrizaje, `error → jellyDrop | scaredRecoil`, `idle` largo → `peekPop`. `writing` no hace nada.
Enfriamiento por gesto; nada con movimiento reducido ni en pausa. `map`, `cooldownMs`, `longTaskMs`, `rareChance`, `waitMs`,
`idleAfterMs` lo ajustan. Si el manejador devuelve la duración de un gesto, las escenas `done`/`error` conservan su palomita y su
«!» pero no meten su propio brinco encima.

## Seguir el puntero

En `<gf-bot>` viene ENCENDIDO por defecto (`[followPointer]="false"` lo apaga): la cabeza mira al cursor. Con `createBot` sigue siendo explícito: `bot.followPointer(true)`. Un solo listener para todos los bots, trabajo una vez por
cuadro. No sigue con movimiento reducido, en pausa, dormido, arrastrando ni con el dedo.

## Cómo se compone un gesto (`gfBotKit`)

Un gesto es una **partitura**: nodos `[t, valor]` por canal (`x`, `y`, `z`, `roll`, `yaw`, `pitch`, `sx`, `sy`, `spread`, `drag`, `gel`; `pitch` es el giro 3D de un mortal y `z` la profundidad), que el ejecutor
reparte entre el contenedor `.hop` (trayectoria y squash en el suelo, anclado a la base), la pose (giro y squash en el aire) y la silueta.
Más un **campo de deformación por región** (`shear`, `wave`, `taper`, `bulge`, `melt`, `ball`) donde cada parte del cuerpo tiene su propio retraso.

```ts
import { gfBotKit } from 'glyphflow/bots';
const { motion, eyeSeq, setMouth, later, S } = gfBotKit;

export function miGesto(ctx) {
  const m = motion;
  const def = {
    score: m.score(m.settle(0), m.anticipate(0.1, { sy: 0.85, sx: 1.12 }), m.launch(0.3, { y: -60, sy: 1.2 }), m.impact(0.7, { y: 0, sy: 0.8 }), m.settle(1)),
    grounded: (t) => (t < 0.2 || t > 0.7 ? 1 : 0),
  };
  const ms = m.gestureDuration(ctx, 'mi-gesto', 900);
  ctx.hooks.act(ms);
  const at = m.runGesture(ctx, def, ms);
  m.shadowByHeight(ctx, at, ms, 60);
  return ms; // devolver la duración permite encadenarlo (withLanding, agentReactions)
}
```

Primitivas (todas aceptan `intensity`): `key`, `anticipate`, `launch`, `impact`, `overshoot`, `settle`, `jump`, `rotate`, `spin`, `bounce`,
`wobble`, `secondaryMotion`. Todos los canales valen reposo en t = 0 y t = 1: el gesto termina **exactamente** en la geometría original.

## Personalidad por forma

Las primitivas son compartidas; la RESPUESTA cambia por forma (`GfBotShape`):

- `flex`: cuánto se deja deformar la silueta (Tofu 0.45, Robot 0.5). `melt`, `ball` y los gestos que cambian de forma a propósito lo ignoran.
- `feel: { hem, gel, squash }`: falda, gel y squash. Fantasma y pulpo arrastran más la falda; el robot es más seco.
- `acc[].lag` / `acc[].swing`: cada accesorio va con la región del cuerpo donde está pegado, con retraso y balanceo (la cola del gato cuelga al
  saltar, la antena del robot es flexible).

## Reglas que ya costaron caro

- Un entry point secundario importa del motor **por nombre de paquete** (`from 'glyphflow/bots'`), nunca por ruta relativa: duplicaría el código.
- Nada a nivel de módulo que sea una llamada sin `/* @__PURE__ */`: las partituras se arman al primer uso, no al importar (el peso de
  quien no usa un gesto sigue en cero). El caso de un gesto en `bundle-check` vigila que no se rompa.
- `act()` borra los temporizadores del bot: lo que deba sobrevivir (el regreso a reposo tras `done`/`error`) va en `ctx.toyTimers`.
- Un gesto se revisa con el motor real y **en silueta** (sin cara, colores ni efectos): si la física no se entiende sin la cara, se refina la silueta.
- `verify:clean` antes de decir «verificado»: baja el servidor de la demo y borra `node_modules`.
