# Don Quijote: El Caballero de la Mancha — Design Overview

> Design phase document. Covers the game's premise, audience, structure and the systems
> that the **map** and **characters** depend on. Detailed mechanics tuning, UI, audio and
> code architecture come in a later phase.
>
> Companion docs: [02-world-map.md](02-world-map.md) · [03-characters.md](03-characters.md) ·
> visual board: [`design-board/index.html`](../../design-board/index.html)

## 1. Pitch

A short top-down action-adventure for the browser, in the spirit of 16-bit adventure games
(explore screen by screen, talk to everyone, push blocks, find items that open new paths,
fight with a sword-and-shield rhythm), retelling *Don Quijote de la Mancha* in eight
scenes. The player learns beginner-to-intermediate Spanish by **using** it: understanding
dialogue, labelling objects, solving word puzzles, and — most of all — reacting to Sancho's
shouted commands in combat.

All art, characters and world are original; the "Zelda-esque" part is the **genre and
feel**, not any borrowed characters, items or look. The identity comes from La Mancha:
ochre plains, white-washed villages, windmills, olive groves, a dry dirt road.

## 2. Audience and purpose

- **Who:** students in a university Spanish course (ASU), beginner → intermediate.
- **Purpose:** class project; a playable ~45-minute experience that teaches vocabulary and
  simple grammar in context.
- **Spanish range:** starts at "articles + nouns + *ser*" (A1) and ends at short
  sentences with *ir a* + infinitive, the preterite in reading, and comparatives (A2/B1-).
- **Instruction language:** English UI/tutorial text with Spanish content. English
  scaffolding fades as the game goes on (see §6).
- **Spelling:** in-game Spanish uses modern spelling **Quijote**; English docs may say
  Quixote.

## 3. Design pillars

1. **Play it, don't study it.** Every new word is attached to something you touch, hear in a
   fight, or need to solve a puzzle.
2. **Two ways of seeing.** The comedy of the book is the gap between what Quijote sees and
   what is really there. The game shows both (see §5.1).
3. **Sancho is your coach.** Sancho's commands drive combat, so listening comprehension is
   the core skill.
4. **Short and complete.** 8 scenes, ~45 min, no grinding, every scene ends on a story beat.

**Anti-goals** (would make the project fail even if it "works"):
- Quiz screens interrupting play (no pop-up flashcards).
- Combat that can be won without reading/hearing the Spanish.
- Walls of untranslated text a beginner can't parse.
- Looking like a copy of an existing game.

## 4. Structure — "El Camino" (one road through Spain)

The world is a single road travelled in story order (chosen layout **A**). Each of the 8
sections is a small area of 3–6 screens strung along the road, with one or two optional side
paths for exploration and hidden vocabulary. Travel between areas is a short road screen
with a milestone marker (*mojón*) that acts as save point.

| # | Area | Approx. time | Screens | Main language focus |
|---|------|------|---------|---------------------|
| 1 | La Biblioteca | 6 min | 5 | articles, clothing & armour, reading, *ser* |
| 2 | La Venta | 6 min | 5 | food, lodging, formal greetings, *usted*, *quisiera* |
| 3 | Los Molinos de Viento | 7 min | 6 | directions, weather, landscape, *estar* (location) |
| 4 | El Yelmo de Mambrino | 6 min | 5 | colours, comparatives, everyday objects |
| 5 | Los Galeotes | 6 min | 5 | justice, emotions, action verbs, preterite (reading) |
| 6 | La Dulcinea Encantada | 5 min | 4 | physical descriptions, family & people |
| 7 | El Caballero de la Blanca Luna | 5 min | 4 | the sea/city, *ir a* / *tener que*, full review in combat |
| 8 | El Regreso a Casa | 4 min | 3 | review of everything; feelings; farewell |

Total ≈ 45 min for a first-time player, 37 screens.

## 5. Core systems the map & characters must support

### 5.1 Las Dos Vistas — Quijote's view vs. Sancho's view *(proposal)*

Every area that has an illusion is drawn twice:

- **Vista de Quijote** — the world as Quijote imagines it: the inn is a castle, windmills
  are giants, the basin is a golden helmet, sheep are armies. Saturated, heroic palette.
- **Vista de Sancho** — reality: dusty, warm, plain palette.

How it's used:
- **Areas 1–2:** Quijote's view only (Sancho hasn't joined). Reality leaks through dialogue
  ("*Señor, esto es una venta*").
- **Area 3 onward:** after Sancho joins, the player can hold a button to see through Sancho's
  eyes. Some puzzles need one view (e.g. a "giant's arm" is a windmill sail you can ride
  in Sancho's view; a "castle gate" only opens if you speak to it as a castle).
- **Area 6:** the roles flip — **Sancho** invents the illusion and the player controls Sancho.
- **Area 8:** the two views slowly merge into one palette as Alonso regains his sanity.

This means every illusion object/character needs **two sprites** (listed in
[03-characters.md](03-characters.md) as "Quijote view / Sancho view").

### 5.2 Combat — Sancho's commands

Real-time top-down combat (move, attack, shield) with a **command layer**: Sancho (or the
enchanted book in Areas 1–2) shouts a command in Spanish in a speech bubble + voice line.
Obeying within a short window gives a bonus (critical hit, perfect block, enemy stagger);
ignoring it leaves you open. Enemies telegraph attacks that *match* the command, so the
command is the readable cue.

Command vocabulary grows by area:

| Area | New commands |
|------|-------------|
| 1 | ¡Ataca! · ¡Defiende! |
| 2 | ¡Esquiva! · ¡Espera! |
| 3 | ¡A la izquierda! · ¡A la derecha! · ¡Arriba! · ¡Abajo! · ¡Carga! (Rocinante charge) |
| 4 | ¡Ataca al rojo / azul / amarillo! · ¡Al más grande! · ¡Al más pequeño! |
| 5 | ¡Agáchate! · ¡Salta! · ¡Corre! · ¡Cúbrete! (helmet block) |
| 6 | (no combat — description puzzles) |
| 7 | Two-part commands: "¡Defiende y luego ataca!", "¡Esquiva a la derecha!" |
| 8 | (no combat) |

*Before Sancho joins*, the commands come from **El Libro de Caballerías** — Quijote's
favourite book, floating beside him in his imagination (it leaves when Sancho arrives:
"*Ahora tienes un escudero de verdad.*").

### 5.3 El Cuaderno de Cide Hamete (vocab journal)

The book's fictional narrator, Cide Hamete Benengeli, keeps the journal. Every object the
player examines, every new command, and every key phrase gets an entry: word with article,
pixel icon, English gloss, an example sentence from the scene, and a mastery mark (★) that
fills as the word is used correctly in combat or puzzles. Cide Hamete also appears in
person at each *mojón* (save point), so the save point and the journal are the same
character.

### 5.4 Items (progression gates)

| Area | Item | Use in the world |
|------|------|------------------|
| 1 | la lanza, el escudo, el yelmo de cartón | basic attack / shield; cardboard helmet breaks once (tutorial on fragility) |
| 2 | la botella → el bálsamo de Fierabrás | refillable healing potion |
| 3 | **Rocinante** (mount) | charge/dash: breaks hay bales, crosses long plains fast |
| 3 | **Sancho** (companion) | unlocks Vista de Sancho and the command system |
| 4 | **el yelmo de Mambrino** | upgraded helmet: blocks thrown objects from above (needed in Area 5) |
| 5 | **la cadena** (the chain) | hook-and-pull tool: pull levers, cross gaps, pull Ginés off ledges |
| 5 | el rucio (Sancho's donkey, recovered) | carries Sancho; needed to leave the Sierra |
| 6 | la cinta de Dulcinea | key item, story only |
| 7 | — | items are surrendered in the story |
| 8 | (return items to their owners) | review quest |

**Pickups and containers** (all on the visual board under "Objetos"): *el corazón* (health),
*los maravedís* (money: pay the inn, buy bread), food (*el pan*, *el queso*, *la cantimplora*),
*la tinaja* (breakable jar that hides items), *el cofre* (chest with a "¡Has encontrado…!"
jingle), *el farol* (lights El Toboso at night), *la carta a Dulcinea*. Every pickup shows
its Spanish name with the article and adds it to the journal.

## 6. Scaffolding curve (how much English is shown)

| Areas | Dialogue | Journal | Combat commands |
|-------|----------|---------|-----------------|
| 1–2 | Spanish line + English underneath | full gloss | Spanish + icon + English flash |
| 3–4 | Spanish; English on hover/press | full gloss | Spanish + icon |
| 5–6 | Spanish; key words highlighted (tap for gloss) | gloss | Spanish only |
| 7–8 | Spanish only (help button available) | gloss | Spanish only, voiced |

## 7. Visual direction

- **Pixel art**, 32×32 tiles. Screen = 16×12 tiles (512×384) + 44px HUD = 512×428, scaled
  2× in the browser. Zelda-style rendering: light from the top-left, 3–4 tones per colour,
  selective (coloured) outlines, soft contact shadows under everything that stands.
- Characters: humans 32×48, Quijote 32×56 (tall and thin, on purpose), Sancho 32×40
  (short and round), children ~32×38, mounts 64×56 (64×82 with rider), bosses 96×128.
  Every person comes from one body generator: walk cycle of 3 frames in 4 directions
  (left is mirrored right), plus action poses (lance thrust, shout).
- HUD (Zelda layout): hearts (*vida*), B/A item slots, maravedís, words learned, and which
  view is active. Dialogue box with speaker portrait; the key word of each line is
  highlighted and goes into the journal.
- Palette: limited per-area palettes built around La Mancha colours (ochre `#d8a657`,
  terracotta `#b5543a`, olive `#6b7a3a`, sky `#8fc3e8`, whitewash `#f2ead8`).
  Quijote's view raises saturation and adds gold `#f5c542`; Sancho's view desaturates.
- Each area has a time of day that tracks the story: dawn (1) → evening/night (2) → windy
  morning (3) → rain (4) → harsh noon (5) → dawn (6) → moonlit beach (7) → autumn dusk (8).

## 8. Decisions made in this phase (for review)

Calls I made that you may want to change:
- Road layout **A** (your choice).
- Two-view system (§5.1) — proposal; it shapes the art budget (doubles illusion sprites).
- El Libro de Caballerías calls commands before Sancho joins.
- Cide Hamete Benengeli is the save-point/journal character.
- Player controls **Sancho** in Area 6.
- Ending: faithful but gentle — Alonso regains his sanity, says goodbye to everyone, and the
  final scene fades as he rests; no on-screen death. (Easy to switch to "lives quietly as
  Alonso" — only the last cutscene changes.)
- Modern spelling *Quijote* in-game.

## 9. Out of scope for this phase

Combat tuning, exact dialogue scripts, audio/voice, UI layout, save system, engine/code
choice, accessibility pass. These come next.
