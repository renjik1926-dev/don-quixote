'use strict';
// Vocabulary for El Cuaderno de Cide Hamete. core: one of the area's required words.
// kind: noun | verb | cmd (combat command) | grammar | phrase | person
const VOCAB = {
  // ---- Area 1 core (14) ----
  libro: { es: 'el libro', en: 'the book', ex: ['Leo un libro de caballerías.', 'I read a book of chivalry.'], core: 1 },
  pagina: { es: 'la página', en: 'the page', ex: ['La página dice: «el libro rojo».', 'The page says: "the red book".'], core: 1 },
  leer: { es: 'leer', en: 'to read', kind: 'verb', ex: ['Me gusta leer. Leo todos los días.', 'I like to read. I read every day.'], core: 1 },
  vela: { es: 'la vela', en: 'the candle', ex: ['La vela da luz.', 'The candle gives light.'], core: 1 },
  armadura: { es: 'la armadura', en: 'the armour', ex: ['La armadura es vieja.', 'The armour is old.'], core: 1 },
  yelmo: { es: 'el yelmo', en: 'the helmet', ex: ['El yelmo no tiene visera.', 'The helmet has no visor.'], core: 1 },
  coraza: { es: 'la coraza', en: 'the breastplate', ex: ['La coraza protege el pecho.', 'The breastplate protects the chest.'], core: 1 },
  escudo: { es: 'el escudo', en: 'the shield', ex: ['El escudo está en el heno.', 'The shield is in the hay.'], core: 1 },
  lanza: { es: 'la lanza', en: 'the lance', ex: ['Es la lanza de mi abuelo.', "It's my grandfather's lance."], core: 1 },
  espada: { es: 'la espada', en: 'the sword', ex: ['¡Has encontrado la espada!', 'You found the sword!'], core: 1 },
  botas: { es: 'las botas', en: 'the boots', ex: ['Las botas son grandes.', 'The boots are big.'], core: 1 },
  guantes: { es: 'los guantes', en: 'the gloves (gauntlets)', ex: ['Los guantes son de hierro.', 'The gloves are made of iron.'], core: 1 },
  caballero: { es: 'el caballero', en: 'the knight', kind: 'person', ex: ['¡Tú eres un caballero!', 'You are a knight!'], core: 1 },
  caballo: { es: 'el caballo', en: 'the horse', ex: ['Es mi caballo. Es viejo y flaco.', "It's my horse. He's old and skinny."], core: 1 },

  // ---- combat commands ----
  ataca: { es: '¡Ataca!', en: 'Attack!', kind: 'cmd', ex: ['¡Ataca! — pulsa [Z].', 'Attack! — press [Z].'] },
  defiende: { es: '¡Defiende!', en: 'Defend!', kind: 'cmd', ex: ['¡Defiende! — mantén [X].', 'Defend! — hold [X].'] },

  // ---- grammar notes ----
  ser: { es: 'ser: soy · eres · es', en: 'to be: I am · you are · he/she/it is', kind: 'grammar', ex: ['Soy Don Quijote. Es un caballo.', 'I am Don Quijote. It is a horse.'] },
  articulos: { es: 'el · la · los · las', en: 'the (masc. · fem. · masc. plural · fem. plural)', kind: 'grammar', ex: ['el yelmo, la coraza, los guantes, las botas', 'the helmet, the breastplate, the gloves, the boots'] },
  tuUsted: { es: 'tú / usted', en: 'you (informal) / you (formal)', kind: 'grammar', ex: ['La sobrina: «¿Tienes hambre?» El ama: «¿Usted no duerme?»', 'The niece: "Are you hungry?" The housekeeper: "Don\'t you sleep?"'] },

  // ---- Area 1 extras ----
  estanteria: { es: 'la estantería', en: 'the bookshelf', ex: ['En la estantería hay muchos libros.', 'There are many books on the shelf.'] },
  silla: { es: 'la silla', en: 'the chair', ex: ['Es mi silla. Aquí leo por la noche.', "It's my chair. I read here at night."] },
  mesa: { es: 'la mesa', en: 'the table', ex: ['Hay una vela en la mesa.', 'There is a candle on the table.'] },
  ventana: { es: 'la ventana', en: 'the window', ex: ['Por la ventana veo el amanecer.', 'Through the window I see the dawn.'] },
  amanecer: { es: 'el amanecer', en: 'the dawn', ex: ['¡Ya es el amanecer!', "It's already dawn!"] },
  puerta: { es: 'la puerta', en: 'the door', ex: ['La puerta está cerrada.', 'The door is locked.'] },
  llave: { es: 'la llave', en: 'the key', ex: ['La llave está en una tinaja.', 'The key is in a jar.'] },
  desvan: { es: 'el desván', en: 'the attic', ex: ['La armadura está en el desván.', 'The armour is in the attic.'] },
  sotano: { es: 'el sótano', en: 'the cellar', ex: ['¡Hay ratones en el sótano!', 'There are mice in the cellar!'] },
  raton: { es: 'el ratón', en: 'the mouse', ex: ['¡No es un ratón, es un monstruo!', "It's not a mouse, it's a monster!"] },
  cocina: { es: 'la cocina', en: 'the kitchen', ex: ['El ama está en la cocina.', 'The housekeeper is in the kitchen.'] },
  pan: { es: 'el pan', en: 'the bread', ex: ['Toma el pan.', 'Take the bread.'] },
  olla: { es: 'la olla', en: 'the pot', ex: ['La olla huele bien.', 'The pot smells good.'] },
  escoba: { es: 'la escoba', en: 'the broom', ex: ['Es la escoba del ama.', "It's the housekeeper's broom."] },
  tinaja: { es: 'la tinaja', en: 'the (large clay) jar', ex: ['En la tinaja hay agua.', 'There is water in the jar.'] },
  agua: { es: 'el agua', en: 'the water', ex: ['Rocinante bebe agua.', 'Rocinante drinks water.'] },
  carton: { es: 'el cartón', en: 'the cardboard', ex: ['El yelmo + el cartón = el yelmo de cartón.', 'The helmet + the cardboard = the cardboard helmet.'] },
  heno: { es: 'el heno', en: 'the hay', ex: ['¡Hay algo en el heno!', "There's something in the hay!"] },
  gallina: { es: 'la gallina', en: 'the hen', ex: ['La gallina dice «coc, coc».', 'The hen says "cluck, cluck".'] },
  rocin: { es: 'el rocín', en: 'the nag (old work horse)', ex: ['Antes era un rocín.', 'Before, he was a nag.'] },
  antes: { es: 'antes', en: 'before', ex: ['Antes era un rocín. ¡Ahora es Rocinante!', 'Before he was a nag. Now he is Rocinante!'] },
  nombre: { es: 'el nombre', en: 'the name', ex: ['Un caballero necesita un nombre.', 'A knight needs a name.'] },
  pozo: { es: 'el pozo', en: 'the well', ex: ['El cura y el barbero hablan en el pozo.', 'The priest and the barber talk at the well.'] },
  casa: { es: 'la casa', en: 'the house', ex: ['Es la casa de Alonso.', "It's Alonso's house."] },
  calle: { es: 'la calle', en: 'the street', ex: ['La calle está tranquila.', 'The street is quiet.'] },
  mojon: { es: 'el mojón', en: 'the milestone (save point)', ex: ['En el mojón, Cide Hamete guarda tu historia.', 'At the milestone, Cide Hamete saves your story.'] },
  maravedi: { es: 'los maravedís', en: 'coins (old Spanish money)', ex: ['Hay cinco maravedís entre los libros.', 'There are five maravedís between the books.'] },
  corazon: { es: 'el corazón', en: 'the heart', ex: ['El corazón te da vida.', 'The heart gives you life.'] },
  cuaderno: { es: 'el cuaderno', en: 'the notebook (journal)', ex: ['Cide Hamete escribe en el cuaderno.', 'Cide Hamete writes in the notebook.'] },
  camino: { es: 'el camino', en: 'the road', ex: ['El camino va a la venta.', 'The road goes to the inn.'] },
  // people
  ama: { es: 'el ama', en: 'the housekeeper', kind: 'person', ex: ['El ama usa «usted».', 'The housekeeper uses "usted".'] },
  sobrina: { es: 'la sobrina', en: 'the niece', kind: 'person', ex: ['La sobrina usa «tú».', 'The niece uses "tú".'] },
  tio: { es: 'el tío', en: 'the uncle', kind: 'person', ex: ['¡Buenos días, tío!', 'Good morning, uncle!'] },
  cura: { es: 'el cura', en: 'the priest', kind: 'person', ex: ['El cura lee mucho también.', 'The priest reads a lot too.'] },
  barbero: { es: 'el barbero', en: 'the barber', kind: 'person', ex: ['El barbero tiene tijeras.', 'The barber has scissors.'] },
  estudiante: { es: 'el estudiante', en: 'the student', kind: 'person', ex: ['Sansón es estudiante en Salamanca.', 'Sansón is a student in Salamanca.'] },
  // phrases
  buenosDias: { es: 'Buenos días', en: 'Good morning', kind: 'phrase', ex: ['¡Buenos días, tío!', 'Good morning, uncle!'] },
  hola: { es: 'Hola', en: 'Hello', kind: 'phrase', ex: ['¡Hola, Alonso!', 'Hello, Alonso!'] },
  hasEncontrado: { es: '¡Has encontrado…!', en: 'You found…!', kind: 'phrase', ex: ['¡Has encontrado la llave!', 'You found the key!'] },
  meLlamo: { es: '¿Cómo te llamas? — Me llamo…', en: "What's your name? — My name is…", kind: 'phrase', ex: ['¿Cómo te llamas? — Me llamo Don Quijote.', "What's your name? — My name is Don Quijote."] },
};
const AREA1_CORE = Object.keys(VOCAB).filter(k => VOCAB[k].core);
