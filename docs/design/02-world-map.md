# World Map & Area Design

> The world is one road, **El Camino**, running from Quijote's village across La Mancha to
> Barcelona and back. Each area is a small cluster of screens (16×12 tiles each).
> Screen IDs: `<area><letter>` (e.g. `3C`). `★` = optional side screen.
> Visual versions of these maps are in [`design-board/index.html`](../../design-board/index.html).

## World overview

```
                                                    ~ ~ ~ MAR MEDITERRÁNEO ~ ~ ~
                                                         7  BARCELONA (playa)
                                                        /
  1 ALDEA ── 2 VENTA ── 3 MOLINOS ── 4 MAMBRINO ── 5 SIERRA MORENA ── 6 EL TOBOSO
  (village)  (inn)      (Campo de     (rainy        (galley slaves,     (Dulcinea's
     ^                   Criptana)     crossroads)   rocky hills)         town)
     |                                                                      |
     └──────────────────── 8 REGRESO (road home, autumn) ◄──────────────────┘ (via 7)
```

The road is drawn as a gentle loop on the world map (Toledo/Ciudad Real area of La Mancha
for 1–6, a long eastward stretch to the coast for 7, and the return road for 8). Between
areas the player walks one **road screen** with a *mojón* (milestone) where Cide Hamete
saves the game and updates the journal. The road map is shown at each mojón as a small
"you are here" scroll.

Story gates keep the order: you can walk back to earlier areas (to find missed words), but
not forward past the next story event.

---

## Area 1 — La Biblioteca *(village, dawn)*

**Story:** Alonso Quijano has read so many chivalry books that he believes them. He puts
together old armour, names his horse and himself, and slips out of the village at dawn.

```
          ┌────────┐
          │   1E   │  Desván (attic) ★ — armour chest
          └───┬────┘
┌────────┐┌───┴────┐┌────────┐
│   1B   ││   1A   ││   1C   │
│ Cocina ││Biblio- ││  Patio │──► 1D Calle del pueblo ──► road to Area 2
│(kitchen)││ teca   ││& establo│
└────────┘└────────┘└────────┘
```

| Screen | Contents |
|--------|----------|
| **1A Biblioteca** | Start. Floor-to-ceiling shelves, reading chair, candle, piles of books. Alonso (nightshirt) wakes up. Examine: *el libro, la vela, la silla, la mesa, la estantería, la ventana*. El Libro de Caballerías floats up and starts talking — tutorial. |
| **1B Cocina** | El Ama (housekeeper) and La Sobrina (niece). Pot, bread, broom. Ama uses *usted*, niece uses *tú* — first contrast of formal/informal. They hide the key to the attic. |
| **1C Patio y establo** | Rocinante (bony old horse) in stall; the old lance on the wall; a rusty shield in the hay. Naming puzzle: build "Rocinante" and "Don Quijote de la Mancha" from word tiles. |
| **1D Calle** | Whitewashed street: El Cura and El Barbero chat by the well (foreshadowing; they comment on Alonso's books). Exit east at dawn. |
| **1E Desván ★** | Attic reached with key from 1B. Armour chest: *la armadura, el yelmo, la coraza, las botas, los guantes*. Cardboard visor crafting: combine *el yelmo + el cartón*. |

- **Quest:** "Vestirse de caballero" — find 5 armour pieces; each one is equipped with its
  article (*el yelmo*, *la coraza*…) shown on the paper-doll screen.
- **Puzzle:** bookshelf puzzle in 1A — push books whose titles are on the floor ("*el libro
  rojo*" … colours come back later) to open the hidden door to the cellar fight.
- **Combat (tutorial):** cellar under 1A — *ratones* (mice) and *libros voladores* (flying
  books, Quijote view). Commands: **¡Ataca! ¡Defiende!** called by El Libro.
- **Vocab (14):** el libro, la página, leer, la vela, la armadura, el yelmo, la coraza,
  el escudo, la lanza, la espada, las botas, los guantes, el caballero, el caballo.
- **Grammar:** el/la/los/las; *ser* — "Soy Don Quijote", "Es un caballo".
- **Exit beat:** Quijote rides out at sunrise: "*¡Soy Don Quijote de la Mancha!*"

**As built (game/js/area1.js):** 7 screens.
- **1E Desván** is on the main path: the armour chest is needed for the quest. The key is in a kitchen *tinaja*, and the niece gives the hint.
- **S1 Sótano** is the cellar fight, reached through the bookshelf puzzle in 1A. It has 4 waves; you need the lance and shield first, and the reward is *la espada*.
- **1F El camino** is the road screen with the *mojón*: Cide Hamete introduces saving and offers an optional word review, and the end-of-area card follows.
- **Rocinante naming puzzle:** *rocín + antes*, as in the book.
- **Quijote naming puzzle:** *Don + Quijote + de la Mancha*. El Libro explains that a *quijote* is a piece of armour.
- **Cardboard visor:** combine *el yelmo + el cartón* in the bag. It breaks once and is rebuilt, as in Chapter 1 of the book.
- **El cura and el barbero** block the exit with a cart until the quest is done.
- **Sansón** makes a cameo and foreshadows the White Knight.
- **The Spanish script for review** is in [docs/spanish/area1-script.md](../spanish/area1-script.md).

---

## Area 2 — La Venta *(roadside inn, evening → night)*

**Story:** Quijote thinks a shabby inn is a castle and the innkeeper its lord, and begs
to be knighted. He keeps a night vigil over his armour; muleteers interrupt it.

```
2A Camino ──► 2B Patio de la venta ──► 2C Comedor ──► 2D Cocina
                    │
                    └── 2E Establo y pozo ★ (vigil arena)
```

| Screen | Quijote view | Sancho/real view (seen later, Area 8 flashback) |
|--------|--------------|------------------------------------------------|
| **2A Camino** | Road with a "castle" on the horizon, swineherd's horn = "trumpets" | plain road, pig-herder |
| **2B Patio** | Castle courtyard with banners, drawbridge, two *doncellas* | dusty yard, two travelling women, trough |
| **2C Comedor** | Banquet hall | bare room, bench, one table |
| **2D Cocina** | Royal kitchen | smoky kitchen, codfish, hard bread |
| **2E Establo y pozo** | Chapel courtyard with altar | stable yard with a water trough where armour is laid |

- **NPCs:** El Ventero (innkeeper, plays along), Las Doncellas (La Tolosa, La Molinera),
  Arrieros (muleteers), a cook.
- **Quest:** "Una cena de caballero" — order dinner politely. Menu puzzle: *el pan, el
  queso, el bacalao, el agua, la sopa*. Polite forms: *Buenas noches, señor; ¿Me puede
  dar…? Quisiera… Por favor / Gracias / De nada.* Rude choices make the Ventero refuse.
- **Quest:** "Armar caballero" — ask the Ventero to knight you, using *usted*. He agrees if
  you guard your armour all night.
- **Combat (wave defence) in 2E:** muleteers try to move your armour off the trough to water
  their mules. Commands: **¡Ataca! ¡Defiende! ¡Esquiva! ¡Espera!** (*¡Espera!* = don't
  hit — a friendly mule passes through).
- **Item:** la botella (empty) — the cook fills it: **el bálsamo de Fierabrás** (heal).
- **Vocab (14):** la venta, el castillo, la habitación, la cama, la cena, el pan, el queso,
  el agua, la sopa, el establo, el pozo, buenas noches, por favor, quisiera.
- **Grammar:** *usted* vs *tú*; *quisiera / me puede*.
- **Side path:** road screen after 2A has **Andrés** tied to a tree by Juan Haldudo —
  optional justice mini-quest (sets up Area 5 themes; Quijote's "help" backfires).
- **Exit beat:** dubbing ceremony — the Ventero reads from his account book "like a prayer";
  Quijote is now *un caballero*.

**As built (game/js/area2.js):** 7 screens, everything in Quijote's view, with reality leaking through the dialogue.
- **2A El camino:** the swineherd's horn is taken for "trumpets", and a castle stands on the horizon. A greeting choice teaches *buenas noches*, not *buenos días*.
- **2S El bosque ★ (optional):** Andrés and Juan Haldudo.
  - A numbers puzzle: nine months × seven *reales* = *sesenta y tres*, as in the book.
  - The help backfires when you come back.
- **2B Patio del castillo:**
  - Greeting the two ladies has a formal and an informal option (*Buenas noches, señoras* / *¡Hola, chicas!*).
  - Asking their names teaches *¿Cómo se llama usted?*. La Molinera's father owns a mill, which foreshadows Area 3.
  - Rosemary grows here, for the balsam.
- **2C El comedor:**
  - Reading the menu board teaches *hay / no hay*.
  - The Ventero has to be asked with *usted*: the *tú* option is refused.
  - Dinner is a word-tile order, *Quisiera + [food that is on the menu] + por favor*, with specific hints.
  - Quijote can't take off his helmet, so he's fed through it with a reed, as in the book.
  - Dinner gives one extra heart.
- **2D La cocina:** the cook makes the *bálsamo de Fierabrás* from oil, salt and rosemary, once you bring a bottle. It's optional; drink it with [H] for 3 doses, refilled at each mojón.
- **2E La capilla:** the night vigil.
  - The armour lies on the trough-altar, so the player loses it visibly; the helmet stays on because it's tied.
  - The 4 waves bring in the new commands *¡Esquiva!* (dodge on Shift, because the shield can't stop a whip) and *¡Espera!* (don't hit the mule).
  - If every piece is stolen, the night restarts.
  - The knighting follows, then *¿Pagar? Los caballeros no pagan.*
- **2F El camino al amanecer:** the *mojón* and the end-of-area card.
- **Spanish script for review:** [docs/spanish/area2-script.md](../spanish/area2-script.md).

---

## Area 3 — Los Molinos de Viento *(Campo de Criptana, windy morning)*

**Story:** Quijote recruits his neighbour Sancho Panza with the promise of an island to
govern. On the plains they see thirty windmills — "giants".

```
3A Casa de Sancho ──► 3B La llanura ──► 3C El cruce ──► 3D La colina ──► 3E Batalla
                                            │
                                            └── 3F Río y olivar ★
```

| Screen | Contents |
|--------|----------|
| **3A Casa de Sancho** | Sancho's farmhouse; Teresa Panza (his wife) and their daughter Sanchica. Sancho packs: *la alforja, el pan, el queso, la cebolla* (callback to Area 2 food). **Sancho joins.** El Libro says goodbye. |
| **3B La llanura** | Wide open plain — first place to use **Rocinante's charge**. Hay bales to break, wind gusts push you. Weather signs: *Hace viento. Hace sol.* |
| **3C El cruce** | Crossroads with a signpost: *Norte → Molinos, Sur → Río, Este → Camino*. Directions puzzle: Sancho gives directions ("*Ve al norte, luego a la derecha*"). |
| **3D La colina** | Hill with three windmills. Vista de Quijote: giants with long arms. Vista de Sancho: windmills. Wind-direction puzzle: turn the mill caps so the sails stop, opening the path. |
| **3E Batalla** | Boss arena on the hilltop. |
| **3F Río y olivar ★** | River and olive grove; fisherman NPC; hidden words (*el río, el árbol, la oliva, el pez*). |

- **Boss — El Gigante Briareo** (Quijote view) / *el molino* (Sancho view). Four sail-arms
  sweep the arena. Sancho shouts where to move: **¡A la izquierda! ¡A la derecha! ¡Arriba!
  ¡Abajo!**, then **¡Carga!** when an arm is low. Scripted end: the lance catches a sail and
  Quijote is flung across the field ("*¡Se lo dije, señor!*"). He blames the enchanter
  **Frestón** for turning giants into windmills.
- **Vocab (16):** el norte, el sur, el este, el oeste, la izquierda, la derecha, cerca,
  lejos, el molino, el gigante, el viento, el sol, la nube, el campo, la colina, el camino.
- **Grammar:** *estar* for location ("*El molino está al norte*"); *hace + weather*.

**As built (game/js/area3.js):** 6 screens.
- Sancho joins after you pack his saddlebag (*pan, queso, cebolla*) and win Sanchica's direction game, which is practice for the boss commands. El Libro then says goodbye.
- Sancho and el Rucio follow you; talking to Sancho gives a hint or a proverb.
- **[R]** switches between Quijote's and Sancho's view, and **[F]** is Rocinante's charge, which breaks the wall of hay on the plain.
- The crossroads signpost puzzle uses *norte/sur/este/oeste*, *estar* and *cerca/lejos*, with the *mojón* there.
- The windmill-cap puzzle only works in Sancho's view: turn each mill to face *al sur*.
- The boss calls the direction commands, then *¡Carga!* at a low arm; after three hits the sail throws Quijote and Frestón is blamed.
- Optional river screen: the fisherman's hat.
- Spanish sheet: [docs/spanish/area3-script.md](../spanish/area3-script.md).

---

## Area 4 — El Yelmo de Mambrino *(rainy crossroads)*

**Story:** In the rain, a travelling barber puts his brass basin on his head to keep dry.
Quijote sees the golden Helmet of Mambrino, charges, and the barber flees. Quijote and
Sancho argue about what it really is.

```
4A Camino con lluvia ──► 4B Los rebaños ──► 4C El encuentro ──► 4D La ventera de paso
                              │
                              └── 4E Cueva del pastor ★
```

| Screen | Contents |
|--------|----------|
| **4A Camino con lluvia** | Rain starts (*llueve*). Puddles reflect; Vista toggle matters: puddles look like "silver lakes". |
| **4B Los rebaños** | Two flocks of sheep in dust clouds = two armies (Quijote view) with coloured banners. Colour combat (below). Shepherds throw stones afterwards. |
| **4C El encuentro** | The barber on his donkey, basin shining. Chase on Rocinante; the barber drops his kit. |
| **4D Argument** | Sancho and Quijote argue: "*Es una bacía.*" "*¡Es un yelmo de oro!*" Comparative mini-game (below). |
| **4E Cueva del pastor ★** | Shepherd's cave: shelter, hidden journal words (*la oveja, el pastor, la lana*). |

- **Combat — Los ejércitos (sheep armies):** enemies wear red, blue and yellow banners.
  Commands: **¡Ataca al rojo! ¡Ataca al azul! ¡Al más grande! ¡Al más pequeño!** Hitting the
  wrong colour wastes time; the right one makes the whole squad scatter.
- **Puzzle — "El kit del barbero":** collect and label the barber's scattered things:
  *la bacía, el peine, las tijeras, el jabón, la navaja, la toalla*.
- **Puzzle — "¿Oro o latón?":** a sorting argument. Sancho and Quijote compare objects:
  "*El yelmo es **más** brillante **que** el sol*" vs "*La bacía es **más** barata **que**
  un yelmo*". The player builds comparative sentences from tiles to "win" each round —
  Quijote always keeps the helmet.
- **Item:** **el yelmo de Mambrino** — blocks things thrown from above.
- **Vocab (16):** rojo, azul, amarillo, verde, blanco, negro, dorado, brillante, grande,
  pequeño, más… que, menos… que, la bacía, el peine, las tijeras, el jabón.
- **Grammar:** adjective agreement (*rojo/roja*), comparatives.

**As built (game/js/area4.js):** 5 screens.
- Rain falls throughout, and the puddles are silver lakes in Quijote's view.
- The sheep armies are knights in colour-tinted armour in Quijote's view and paint-marked sheep in Sancho's.
  - Sancho calls *¡Ataca al rojo / azul / amarillo!*, then *¡Al más grande / pequeño!*. Hitting the wrong one gives "¡Ese no!".
  - Afterwards the shepherds throw stones, which you block with *¡Defiende!*.
- The barber circles on his donkey and goes down to Rocinante's charge.
- The barber's things are named from a 3-choice menu, and their descriptions teach adjective agreement (*negro/negra, blanco/blanca*).
- "¿Oro o latón?" is four comparative tile rounds, with an agreement hint for *barata*. Quijote then gets the Helmet of Mambrino, and a rainbow appears.
- Optional cave: bring the shepherd the colours of wool he asks for, for one extra heart.
- Spanish sheet: [docs/spanish/area4-script.md](../spanish/area4-script.md).

---

## Area 5 — Los Galeotes *(Sierra Morena foothills, harsh noon)*

**Story:** Guards lead a chain of convicts to the galleys. Quijote frees them because
no one should be forced; they pay him back with stones, and Ginés de Pasamonte steals
Sancho's donkey.

```
5A Camino real ──► 5B La cuerda de presos ──► 5C El barranco ──► 5D Sierra Morena ──► 5E Guarida de Ginés
```

| Screen | Contents |
|--------|----------|
| **5A Camino real** | Dusty royal road; heat shimmer. Sign: *Galeras del Rey*. |
| **5B La cuerda de presos** | Twelve prisoners chained together, two mounted guards. Talk to each prisoner: "*¿Por qué estás aquí?*" Each answers in short preterite ("*Robé una cesta*", "*Canté*" — "sang" = confessed). Emotion portraits: *triste, enojado, contento, asustado, cansado*. |
| **5C El barranco** | The freeing: choose arguments of justice to convince the guards (*la libertad, la justicia, el rey, la ley*); they refuse; brief fight (knock guards' weapons away, non-lethal). Then the prisoners turn on Quijote. |
| **5D Sierra Morena** | Rocky maze where Ginés flees with El Rucio. Use **la cadena** (picked up from the broken chain) to pull levers and swing over gaps. |
| **5E Guarida** | Ginés's hideout: boss fight; recover El Rucio. |

- **Combat — Stone ambush (5C):** galeotes throw stones in arcs. Commands: **¡Agáchate!
  ¡Cúbrete! ¡Corre! ¡Salta!** The Yelmo from Area 4 blocks stones from above (*¡Cúbrete!*).
- **Boss — Ginés de Pasamonte:** quick, uses disguises (he swaps into different prisoners'
  clothes — the player follows descriptions/emotions to spot him: "*¡Es el que está
  contento!*"). Ends with Ginés escaping on foot and Sancho hugging his donkey.
- **Item:** **la cadena** (hook-and-pull tool); **el rucio** returned.
- **Vocab (16):** la justicia, la libertad, la ley, el guardia, el preso, la cadena,
  triste, enojado, contento, asustado, cansado, correr, saltar, lanzar, liberar, robar.
- **Grammar:** *estar* + emotion; reading the preterite (*robé, canté, fui*).

**As built (game/js/area5.js):** 5 screens, with 6 prisoners instead of 12.
- Each prisoner tells his crime in the preterite and shows an emotion icon above his head; you name it with *Está + emotion*.
- At the ravine, two argument rounds (*libertad*, *justicia*) lead into disarming two guards.
- The stone ambush has 12 attacks using the new commands *¡Cúbrete!* (hold X), *¡Agáchate!* (Shift), *¡Salta!* (a new jump on Space) and *¡Corre!* (leave the circle).
- In the Sierra Morena, *la cadena* swings you across two chasms and pulls a lever.
- Ginés hides in disguise for 3 rounds; you find him from Sancho's descriptions (emotion, hat, height).
- El Rucio comes back ("¡Rucio mío!"), and the *mojón* is in Ginés's hideout.

---

## Area 6 — La Dulcinea Encantada *(El Toboso, before dawn → dawn)*

**Story:** Quijote sends Sancho to find Dulcinea's "palace" in El Toboso. Sancho has never
seen her, so he points to a plain farm girl riding a donkey and swears she is Dulcinea,
enchanted by evil wizards. **The player controls Sancho.**

```
6A Afueras del Toboso ──► 6B Calles de noche ──► 6C La plaza al amanecer ──► 6D El camino de las labradoras
```

| Screen | Contents |
|--------|----------|
| **6A Afueras** | Quijote waits under oak trees; gives Sancho his description of Dulcinea: "*Tiene el pelo de oro, los ojos verdes, es alta y hermosa.*" |
| **6B Calles de noche** | Sancho searches the dark town. Villagers in windows: ask about families ("*¿Vive aquí la hija del señor Lorenzo?*"). Family tree puzzle: work out who is whose mother/brother/grandfather from clues. "*Con la iglesia hemos dado*" — the church at the end of the street (book reference). |
| **6C La plaza** | Dawn. No palace. Sancho decides to invent. Three peasant girls approach on donkeys. |
| **6D El camino** | The trick: as Sancho, pick one girl and describe her to Quijote with the right adjectives — but in **Sancho's** illusion: "*¡Mire, señor! Su pelo es de oro…*" Quijote sees only a plain farm girl (role reversal: now Quijote is seeing reality). |

- **No combat.** Instead, a description duel: build sentences matching the girl's real
  features vs. Quijote's ideal (*alto/bajo, rubio/moreno, joven/viejo, guapo/feo, delgado/gordo*).
- **Item:** la cinta (ribbon) dropped by the girl.
- **Vocab (16):** la madre, el padre, el hermano, la hermana, el abuelo, la abuela, la hija,
  el hijo, alto, bajo, rubio, moreno, joven, viejo, hermoso, los ojos / el pelo.
- **Grammar:** *ser* + description; *tener* (*tiene los ojos verdes*); possessives (*su*).
- **Exit beat:** Quijote, heartbroken, swears to free Dulcinea from the enchantment — the
  quest that sends them toward Barcelona.

**As built (game/js/area6.js):** 4 screens.
- Quijote describes Dulcinea while a thought bubble shows her as he imagines her. Control then switches to Sancho, who has no weapons.
- In the night streets, three neighbours at their windows give family clues, and you deduce Lorenzo's house.
- "Con la iglesia hemos dado": the church, then dawn.
- The description duel is three *ser / tener* tile rounds, with hints for *rubio/rubia* agreement. Each line Sancho invents is answered by Quijote describing the real farm girl.
- Then the ribbon, the vow, and the *mojón*.

---

## Area 7 — El Caballero de la Blanca Luna *(Barcelona beach, moonlit)*

**Story:** In Barcelona, a mysterious Knight of the White Moon challenges Quijote. If he
loses, he must go home and give up knighthood for a year. The knight is Sansón Carrasco,
a neighbour from the village, trying to bring him home.

```
7A Puerta de la ciudad ──► 7B El puerto ──► 7C La playa ──► 7D El duelo
```

| Screen | Contents |
|--------|----------|
| **7A Puerta** | City gate, crowds, first sight of *el mar*. Vendors (review food, colours, numbers on prices). |
| **7B El puerto** | Galleys in port — callback to the *galeotes*. Sailors, a printing press shop (in the book Quijote visits one): a printer is printing *Don Quijote*! Meta moment; Cide Hamete cameo. |
| **7C La playa** | Sand, waves, moon. The White Moon Knight rides out of the mist; challenge in formal Spanish. |
| **7D El duelo** | Final boss arena: long beach, tide line. |

- **Boss — El Caballero de la Blanca Luna:** 3 phases. Commands combine everything:
  **"¡Defiende y luego ataca!", "¡Esquiva a la izquierda!", "¡Carga al azul!"** (the moon
  shield flashes colours). Phase 3 the moon shield reflects the setting moon and the
  commands stop — Sancho is speechless. Quijote is thrown no matter what: the outcome is
  scripted, but accuracy decides how well he fought (shown in the final journal).
- **Promise:** player completes the vow in Spanish: "*Voy a volver a casa. No voy a ser
  caballero por un año.*"
- **Vocab (12):** el mar, la playa, la arena, la ola, la luna, el barco, la ciudad,
  el puerto, prometer, volver, *ir a* + verb, *tener que* + verb.
- **Grammar:** near future *ir a*; obligation *tener que*.

**As built (game/js/area7.js):** 4 screens.
- At the market gate you buy oranges (*¿Cuánto cuesta?*, 3 × 2) and choose cloth colours. Everyone recognises Quijote from the book.
- The port has galleys and the print shop printing *Don Quijote*, with the *mojón* there.
- On the beach, the Knight of the White Moon gives his challenge with *tener que*.
- The duel has three phases, with a health bar:
  1. Two-part commands: *¡Defiende y luego ataca!* and *¡Esquiva a la izquierda / derecha!*.
  2. *¡Carga al azul / rojo / amarillo!* at the moon shield.
  3. Sancho falls silent.
- The fall is scripted, and the accuracy score is shown on the final card.
- Then the famous "Dulcinea es la más hermosa…" line, and the promise built in three *ir a / tener que* tile rounds. Sansón is revealed.

---

## Area 8 — El Regreso a Casa *(road home & village, autumn dusk)*

**Story:** Defeated, Quijote returns home with Sancho. He falls ill, regains his
sanity, and says goodbye as Alonso Quijano *el Bueno*.

```
8A Camino de otoño ──► 8B El pueblo ──► 8C La habitación de Alonso
```

| Screen | Contents |
|--------|----------|
| **8A Camino de otoño** | Falling leaves, the two views slowly blend into one palette. Flashback signs show each earlier place in **Sancho's** view (the real inn, the real windmills). |
| **8B El pueblo** | Village from Area 1, everyone waiting: El Ama, La Sobrina, El Cura, El Barbero (who asks for his basin back!), Sansón, Teresa Panza. Return quest. |
| **8C La habitación** | Alonso's bedroom. Final conversation. |

- **Quest — "Devolver las cosas":** give each item back to the right person by its Spanish
  name (*la bacía → el barbero, la lanza → la pared, el rucio → Sancho*…). Each return
  triggers a 1-line review question from that character about their area.
- **Final scene:** "*Ya no soy Don Quijote de la Mancha. Soy Alonso Quijano.*" Sancho:
  "*¡No se muera, señor! ¡Vamos a ser pastores!*" Gentle fade; Cide Hamete closes the journal
  and shows the player's collected words and stars.
- **No combat.**

**As built (game/js/area8.js):** 3 screens.
- On the autumn road, four memory stones ask Quijote what things really were (*venta, molinos, bacía, ovejas*); he now answers the truth, and the two views become one.
- In the village, six people each get back the right item, named in Spanish. Every return asks a review question from an earlier area.
- The Ama then takes the armour away, so Alonso is back in his nightshirt.
- In the bedroom: "Ya no soy Don Quijote… Soy Alonso Quijano, el Bueno", Sancho's "¡Vamos a ser pastores!", and a fade.
- Cide Hamete closes the notebook with a final card: words per area, stars, commands obeyed, the duel score, and credits to Cervantes.

---

## Vocabulary budget

| Area | New words | Running total |
|------|-----------|---------------|
| 1 | 14 | 14 |
| 2 | 14 | 28 |
| 3 | 16 + 5 commands | 49 |
| 4 | 16 | 65 |
| 5 | 16 | 81 |
| 6 | 16 | 97 |
| 7 | 12 | 109 |
| 8 | review | ~110 core + ~20 optional (★ screens) |
