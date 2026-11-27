# Don Quijote: El Caballero de la Mancha

A short top-down pixel-art adventure for the browser that retells *Don Quijote* in eight
scenes and teaches beginner-to-intermediate Spanish (Spanish class project, ASU).

**Status:** design phase — map and characters.

| Document | What's in it |
|----------|--------------|
| [docs/design/01-overview.md](docs/design/01-overview.md) | Pitch, audience, pillars, core systems (two views, Sancho's combat commands, vocab journal, items), visual direction |
| [docs/design/02-world-map.md](docs/design/02-world-map.md) | The road through Spain and all 8 areas: screen layouts, NPCs, quests, puzzles, fights, vocabulary |
| [docs/design/03-characters.md](docs/design/03-characters.md) | Character bible: every character's role, personality, Spanish register, look and palette |
| [design-board/index.html](design-board/index.html) | Visual board: pixel-art world map, area layouts, two-views sample screen with HUD and dialogue box, walk cycles, characters, bosses, items and tileset |

To view the design board, serve the folder and open it in a browser:

```
python -m http.server 8000 --directory design-board
```

then open <http://localhost:8000>.
