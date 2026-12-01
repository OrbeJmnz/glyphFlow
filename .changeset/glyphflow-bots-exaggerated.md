---
'glyphflow': major
---

`glyphflow/bots`: the exaggerated animations are now the default. This is a visible behaviour change, not an API change, so it ships as a major: nothing to migrate in your code, but every bot moves differently and several things last longer.

The exaggeration is new choreography, not a bigger `intensity`: anticipation (and counter-anticipation), harder squash and stretch with the volume kept, held beats, more rebounds, a late follow-through, a more expressive face and secondary effects. The face now moves as one unit, so a gaze shift no longer leaves the cheeks behind.

- **Gestures:** `superBounce`, `stretchSnap`, `scaredRecoil` and `jellyWobble` (the `glyphflow/bots/gestures` entry point) keep their ids and exports but are rebuilt. Their durations change: `superBounce` 1900 ms, `stretchSnap` 1100 ms, `scaredRecoil` 1400 ms, `jellyWobble` 1400 ms.
- **Expressions:** all of them except `neutral` (`happy`, `excited`, `curious`, `thinking`, `surprised`, `celebrate`, `cheer`, `wave`, `nodYes`, `shakeNo`, `wink`, `surprise`, `dance`, `dizzy`, `angry`, `sad`, `sick`, `disgust`, `fear`, `bored`) and the agent's `done` and `error` closings. The ones with a fixed duration all last longer; for example `shakeNo` goes from 1300 to 2000 ms, `dance` from 2400 to 3200 ms and `bored` from 2800 to 3800 ms.
- **Work routines:** the 24 variants of thinking, analyzing, loading, typing, creating and planning, plus the 9 sleep routines. A working routine now runs 5400 ms before the next variant takes over (it was 4700 ms).
- **Unchanged:** the other 16 physical gestures (`frontFlip`, `backflip`, `doubleFlip`…), `neutral` and the basic movements (`hop`, `turn`, `lookAround`…) keep their original choreography for now.

What to check when you upgrade:

- If you time things against a gesture or expression (waiting for it to end, chaining a sound or a UI change), re-check the numbers above.
- `intensity` does not scale rotations, and the exaggerated tilts and shears are larger. If a container clips the bot (`overflow: hidden` close to the figure), give it more room.
- There is no switch to get the old choreography back. If you depend on it, stay on 3.x.

Size: the engine is about 3.1 KB gzip larger (50.0 to 53.1 KB; with a shape, 57.7 to 60.6 KB). The new helpers `slideFace`, `pump`, `payoffX`, `popX` and `sweatDrop` are added to `gfBotKit.internal`, which is for the library's own extras.
