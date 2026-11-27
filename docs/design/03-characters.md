# Character Bible

> Characters from *Don Quijote de la Mancha* (Cervantes, 1605/1615) adapted for the game.
> Sprite mock-ups for each are on the visual board:
> [`design-board/index.html`](../../design-board/index.html) → "Personajes".
>
> Sprite sizes: humans 32×48, Quijote 32×56, Sancho 32×40, mounts 64×56, bosses 96×128.
> Every walking character has 4 directions × 3-frame walk (one shared body generator); the player and Sancho need
> extra frames (listed per character).

## Main cast

### Don Quijote de la Mancha / Alonso Quijano — *player character*
- **Role:** the hero. Areas 1–5 and 7 (player); Area 6 (NPC); Area 8 (player, as Alonso).
- **Personality:** noble, brave, kind, completely sure of himself; speaks in grand,
  old-fashioned phrases. Never mean — just mistaken.
- **Speech:** formal; calls everyone *vuestra merced* / *señor*. Teaches *usted* by example.
  Catchphrase: "*¡Soy Don Quijote de la Mancha!*"
- **Look:** very tall and thin (32×56 sprite — 8 px taller than everyone), long grey
  face, pointed beard, thin moustache. Patched, rusty armour that doesn't fit, cardboard
  visor (Area 1–3), then the shining basin worn as a helmet (Area 4+). Long lance.
- **Forms:**
  | Form | Areas | Notes |
  |------|-------|-------|
  | Alonso (nightshirt + cap) | 1 start, 8 end | slippers, candle |
  | Don Quijote (rusty armour, cardboard visor) | 1–3 | |
  | Don Quijote (Yelmo de Mambrino) | 4–7 | basin on head, gold glint |
  | Mounted on Rocinante | 3+ | 64×82, charge animation |
- **Palette:** armour grey `#8a8f98`/`#5c616b`, rust `#a0522d`, face `#e8c39e`,
  beard grey `#b9b4aa`, basin brass `#d9a441` (gold `#f5c542` in Quijote view).
- **Frames:** walk ×4 dirs, lance thrust ×4, shield up ×4, hurt, fall (windmill fling),
  kneel (dubbing), victory pose, charge (mounted).

### Sancho Panza — *companion*
- **Role:** squire; combat caller; unlocks Vista de Sancho. Player character in Area 6.
- **Personality:** practical, funny, hungry, loyal, a little greedy (wants his *ínsula*);
  full of proverbs (*refranes*). Grows fond of his master's dream by the end.
- **Speech:** everyday Spanish, short sentences, **the clearest voice in the game** —
  he's the beginner's friend. Uses *usted* with Quijote, *tú* with everyone else.
  Catchphrase: "*¡Señor, mire bien!*" / "*¡Se lo dije!*"
- **Look:** short and round (32×40), red cheeks, black beard, brown peasant jacket, wide
  belt, straw hat, satchel (*alforjas*). Rides El Rucio.
- **Palette:** jacket `#8b5a2b`, shirt `#efe3c8`, hat straw `#d8b25a`, beard `#3b2a1e`,
  cheeks `#d9776a`.
- **Frames:** walk ×4, shout (command bubble pose, both arms up), eat, hide behind donkey,
  hug donkey, sleep. Command bubble anchor on the hat.

### Rocinante — *Quijote's horse*
- **Role:** mount; unlocks the charge (Area 3).
- **Look:** bony, tired, long-necked old nag; ribs visible; drooping lip. 64×56.
- **Palette:** coat dusty bay `#9c7a54`, mane `#5a4632`, tack leather `#6b3f22`.
- **Quijote view:** proud war-horse — same sprite, mane flowing, head high, shine added.
- **Frames:** idle (sway), walk ×4, gallop/charge ×2 dirs, trip.

### El Rucio — *Sancho's donkey*
- **Role:** Sancho's mount; stolen by Ginés in Area 5, recovered.
- **Look:** small grey donkey, big ears, packed with saddlebags (red striped blanket). 48×44.
- **Palette:** grey `#8e8e88`, belly `#c9c6bc`, ears inner `#d9a5a0`.

### El Libro de Caballerías — *tutorial guide (Areas 1–2)*
- **Role:** imaginary talking book; calls combat commands before Sancho joins.
- **Personality:** dramatic, flowery, a bit bossy. Disappears in Area 3.
- **Look:** thick red leather book with gold corners, floats and flaps its pages, big cartoon eyes on the pages. 36×32.
- **Palette:** cover `#a8322d`, gold `#f5c542`, pages `#f2ead8`.

### Cide Hamete Benengeli — *narrator, journal keeper, save point*
- **Role:** the book's fictional Arab historian. Appears at every *mojón*; saves the game,
  updates *El Cuaderno*, gives hints.
- **Personality:** wise, wry, breaks the fourth wall gently ("*Esta parte de la historia
  es muy famosa…*").
- **Look:** older scholar in a white turban and blue robe, quill pen and open notebook,
  sits on a milestone. 32×48.
- **Palette:** robe `#2f5d8a`, turban `#f2ead8`, sash `#c9a227`, skin `#b07a52`.

## Village of La Mancha (Areas 1 & 8)

### El Ama — *the housekeeper*
- **Role:** Area 1 (hides the attic key), Area 8 (return quest).
- **Speech:** uses *usted* with Alonso; worried, scolding. "*¡Señor, esos libros le hacen
  daño!*"
- **Look:** woman in her 40s, dark dress, white apron, headscarf, broom. 32×48.
- **Palette:** dress `#4a3b5c`, apron `#f2ead8`, scarf `#c96f4a`.

### La Sobrina (Antonia) — *the niece*
- **Role:** Area 1 (gives the first object lessons), Area 8.
- **Speech:** uses *tú* with her uncle — first informal model. Cheerful, patient.
- **Look:** young woman, green dress, braided hair, basket. 32×48.
- **Palette:** dress `#5b8a4a`, hair `#5a3a22`, basket `#c69c5d`.

### El Cura (Pero Pérez) — *the priest*
- **Role:** Area 1 (comments on the books), Area 8.
- **Look:** black cassock, round hat, spectacles, carries a book. 32×48.

### El Barbero (Maese Nicolás) — *the village barber*
- **Role:** Area 1, Area 8 (wants his basin back — even though it was a different barber).
- **Look:** striped apron, scissors in pocket, comb behind ear. 32×48.
- **Note:** different person from the travelling barber in Area 4; visually echo each
  other on purpose (same apron stripe).

### Sansón Carrasco — *the bachelor / El Caballero de la Blanca Luna*
- **Role:** village student (Area 8 and a cameo in Area 1); secretly the final boss (Area 7).
- **Personality:** clever, joking, but means well — he wants to bring Quijote home.
- **Look (village):** young man, student's black gown, round cap. 32×48.
- **Look (boss):** gleaming white armour, round shield with a white crescent moon on blue,
  white plume, white horse in a blue caparison with crescent moons. 64×82 mounted, 32×50 on foot.
- **Palette (boss):** armour `#e8eef5`/`#a9b8c9`, moon `#f7f3d0`, shield field `#2c4a7a`.

### Teresa Panza & Sanchica — *Sancho's wife and daughter*
- **Role:** Area 3 (Sancho's farewell), Area 8. Teresa is sharp and funny; Sanchica is
  a small child who mimics her dad's commands (cute tutorial echo).
- **Look:** Teresa — red skirt, shawl, hands on hips; Sanchica — small (32×38), pigtails.

## Along the road

| Character | Area | Role | Look (Sancho view) | Quijote view |
|-----------|------|------|--------------------|--------------|
| **El Ventero** (innkeeper) | 2 | knights Quijote; plays along | fat, bald, stained apron, ledger book | castle lord in velvet with a chain of office |
| **La Tolosa & La Molinera** | 2 | travelling women | plain travel clothes | court ladies (*doncellas*) in gowns |
| **Los Arrieros** (muleteers) | 2 | vigil enemies | rough workers with whips, mules | "rival knights" |
| **Andrés** | 2 side path | boy tied to a tree | shepherd boy | — |
| **Juan Haldudo** | 2 side path | Andrés's cruel employer | rich farmer with a belt | — |
| **El Barbero ambulante** | 4 | owner of the basin | small man on a donkey, basin on head against the rain | knight wearing the golden Helmet of Mambrino |
| **Los Pastores** | 4 | shepherds | slings, sheepskin vests | — |
| **Los Galeotes** (×12) | 5 | prisoners | chained, ragged, each with an emotion portrait | — |
| **Ginés de Pasamonte** | 5 | lead prisoner / boss | squint eye, sly grin, iron collar | — |
| **Los Guardias** | 5 | convoy guards | mounted, muskets, hats | — |
| **Las Labradoras** (×3) | 6 | farm girls on donkeys | plain, sunburnt, one with a ribbon | — *(reversed: Sancho describes them as princesses)* |
| **Aldonza Lorenzo / Dulcinea** | 6 (imagined) | Quijote's ideal lady | never appears for real | portrait only: golden hair, green eyes, crown of flowers |
| **Los vecinos del Toboso** | 6 | family-puzzle NPCs | villagers in windows | — |
| **Impresor de Barcelona** | 7 | printer | ink-stained apron | — |

## Enemies & bosses

| Enemy | Area | Quijote view | Sancho view | Behaviour / commands |
|-------|------|--------------|-------------|----------------------|
| **Ratones** | 1 | giant rats | small mice | scurry, bite — *¡Ataca!* |
| **Libros voladores** | 1 | flying books with teeth | books knocked off shelves | swoop — *¡Defiende!* |
| **Arrieros** | 2 | rival knights | muleteers | grab armour, swing whips — *¡Esquiva! ¡Espera!* |
| **Mulas** | 2 | — | mules | harmless; hitting them is wrong — *¡Espera!* |
| **El Gigante Briareo** | 3 boss | 4-armed giant, 96×128 | windmill | arm sweeps — directions, *¡Carga!* |
| **Ejércitos de ovejas** | 4 | knights with red/blue/yellow banners | sheep with coloured paint marks | squads — colour & size commands |
| **Guardias** | 5 | — | convoy guards | lunges — non-lethal disarm |
| **Galeotes** | 5 | — | stone-throwers | arcing stones — *¡Agáchate! ¡Cúbrete!* |
| **Ginés de Pasamonte** | 5 boss | — | escape artist | disguises among prisoners (as a guard, and as *Maese Pedro* the puppeteer with a green eye-patch, as in Part II) — description & emotion cues |
| **Cuervos** | 3–5 | — | crows | field pests on the open road; swoop in pairs — *¡Agáchate!* |
| **El Encantador Frestón** | recurring, imagined | shadow wizard in a starry cloak, 48×64 | not visible | appears after defeats; Quijote blames him; no fight (comic) |
| **El Caballero de la Blanca Luna** | 7 final boss | white knight | Sansón Carrasco in armour | 3 phases, combined commands |

## Voice & register cheat-sheet

| Character | Register to the player | Difficulty of lines |
|-----------|------------------------|---------------------|
| Sancho | *usted* to Quijote, simple | easiest — A1 |
| La Sobrina | *tú* | A1 |
| El Ama, El Ventero | *usted* | A1–A2 |
| Quijote | grand, archaic flavour (*vuestra merced*) but glossed | A2 with notes |
| Galeotes | short preterite stories | A2 |
| Sansón / Blanca Luna | formal challenge | A2–B1 |
| Cide Hamete | narrator, present tense | A2 |
