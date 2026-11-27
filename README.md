# Don Quijote: El Caballero de la Mancha

A short top-down pixel-art adventure for the browser that retells *Don Quijote* in eight
scenes and teaches beginner-to-intermediate Spanish (Spanish class project, ASU).

**Status:** all 8 areas are playable from start to finish, from La Biblioteca to the final scene.

## Play

From the repo folder, start a local web server and open the game:

```
python -m http.server 8000
```

then open <http://localhost:8000/game/>. Use Chrome or Edge to get the Spanish voice (Web Speech API).

| Key | Action |
|-----|--------|
| Arrows / WASD | move |
| Space / Enter | talk, examine, continue |
| Z / J | attack with the lance (*¡Ataca!*) |
| X / K (hold) | raise the shield (*¡Defiende!*) |
| Shift / L | dodge roll (*¡Esquiva!*) |
| H / V | drink the *bálsamo de Fierabrás* |
| Space (in a fight) | jump (*¡Salta!*, Area 5) |
| R | Vista de Sancho on/off (from Area 3) |
| F | charge on Rocinante (*¡Carga!*, from Area 3) |
| C / Tab | El Cuaderno: words, bag (use / combine items), quest |
| T | English help on/off |
| Esc / P | pause menu (voice, music, English) |
| M | music on/off |

Progress saves automatically (browser `localStorage`) and at every *mojón*.

## What's in the repo

| Path | What it is |
|------|------------|
| [game/](game/) | The game: plain JavaScript and canvas, no build step. `js/area1.js` holds Area 1's screens, script and puzzles |
| [docs/spanish/](docs/spanish/) | **Every Spanish line per area with its English, for review** (area1-script.md, area2-script.md) |
| [docs/design/01-overview.md](docs/design/01-overview.md) | Pitch, audience, pillars, core systems, visual direction |
| [docs/design/02-world-map.md](docs/design/02-world-map.md) | The road through Spain and all 8 areas |
| [docs/design/03-characters.md](docs/design/03-characters.md) | Character bible |
| [design-board/index.html](design-board/index.html) | Visual design board. Its `art.js` is also the game's sprite library |

To view the design board: `python -m http.server 8000`, then open <http://localhost:8000/design-board/>.

### Game code layout

| File | Job |
|------|-----|
| `js/core.js` | canvas, input, sound effects, chiptune music, Spanish voice, settings |
| `js/vocab.js` | every journal word: Spanish, English, example sentence |
| `js/gfx.js` | room tiles, props, icons, character frames (built on `design-board/art.js`) |
| `js/ui.js` | HUD, dialogue box, choices, word-tile puzzles, item fanfare, El Cuaderno, menus |
| `js/world.js` | screens, movement, collision, transitions, combat, El Libro's commands, saving |
| `js/area1.js` | Area 1 screens, dialogue, puzzles, quest and the cellar fight; shared mojón / review / end card |
| `js/area2.js` | Area 2 screens, dialogue, arrieros and mules, the night vigil |
| `js/area3.js` | Area 3: Sancho and el Rucio as followers, Vista de Sancho, Rocinante's charge, the windmill boss |
| `js/area4.js` | Area 4: rain, sheep armies (colour and size commands), the barber, comparatives, the helmet |
| `js/area5.js` | Area 5: prisoners (preterite, estar + emotion), guards, stone ambush (¡Cúbrete! ¡Agáchate! ¡Salta! ¡Corre!), chain swings, Ginés |
| `js/area6.js` | Area 6: play as Sancho; family clues at night windows; ser/tener description duel |
| `js/area7.js` | Area 7: Barcelona market and port, the print shop, the White Moon duel, the promise (ir a / tener que) |
| `js/area8.js` | Area 8: memories on the autumn road, giving things back (review questions), the final scene and journal |
| `dev/harness.js` | dev-only helpers for automated playtests in the browser console |
| `js/main.js` | game loop and title screen |

Dialogue markup: `{la vela|vela}` shows *la vela* in gold and adds the word `vela` to the journal.
