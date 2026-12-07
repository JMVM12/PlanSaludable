// Plan de alimentación (nutrióloga Cinthya Zamora) + catálogo de ingredientes.
// Calorías: estimaciones de referencia por unidad. Precios: aproximados en MXN, Tepic, dic 2026. Editables en la app.

const STORES = [
  { id: 'aurrera', name: 'Bodega Aurrera' },
  { id: 'walmart', name: 'Walmart' },
  { id: 'soriana', name: 'Soriana' },
  { id: 'ley', name: 'Ley' },
  { id: 'mercado', name: 'Mercado / tianguis' },
];

// id: [nombre, unidad, kcal por unidad, unidades por paquete, paquete, categoría, precios [aurrera, walmart, soriana, ley, mercado], despensa?]
const ING_RAW = {
  tortilla_del: ['Tortillas delgaditas', 'pza', 45, 20, 'paquete de 20', 'abarrotes', [38, 42, 44, 43, null]],
  tortilla_maiz: ['Tortillas de maíz', 'pza', 60, 40, 'kg (≈40 pzas)', 'abarrotes', [26, 28, 28, 27, 24]],
  tostada: ['Tostadas Sanísimo', 'pza', 40, 22, 'paquete de 22', 'abarrotes', [42, 46, 48, 47, null]],
  bistec: ['Bistec de res', 'g', 1.6, 1000, 'kg', 'carnes', [199, 219, 229, 215, 190]],
  pechuga: ['Pechuga de pollo', 'g', 1.1, 1000, 'kg', 'carnes', [139, 155, 159, 149, 130]],
  pescado: ['Filete de pescado (tilapia)', 'g', 0.96, 1000, 'kg', 'carnes', [119, 135, 139, 129, 110]],
  atun: ['Atún en agua', 'lata', 110, 1, 'lata 140 g', 'abarrotes', [19, 21, 22, 21, null]],
  panela: ['Queso panela', 'g', 2.5, 400, 'pieza de 400 g', 'lacteos', [62, 68, 72, 69, 60]],
  huevo: ['Huevo', 'pza', 72, 18, 'paquete de 18', 'lacteos', [52, 56, 58, 55, 50]],
  jamon: ['Jamón de pavo', 'rebanada', 25, 12, 'paquete 250 g', 'lacteos', [35, 39, 41, 40, null]],
  salchicha: ['Salchicha de pavo', 'pza', 60, 10, 'paquete 500 g', 'lacteos', [32, 36, 38, 37, null]],
  yogurt: ['Yogurt griego natural', 'cda', 15, 60, 'bote 900 g', 'lacteos', [79, 88, 92, 86, null]],
  crema: ['Crema baja en grasa', 'cda', 25, 13, 'bote 200 ml', 'lacteos', [24, 27, 29, 27, null]],
  aguacate: ['Aguacate hass', 'pza', 240, 5, 'kg (≈5 pzas)', 'frutas', [65, 72, 75, 70, 55]],
  naranja: ['Naranja', 'pza', 60, 5, 'kg (≈5 pzas)', 'frutas', [22, 26, 27, 25, 18]],
  platano: ['Plátano', 'pza', 105, 6, 'kg (≈6 pzas)', 'frutas', [22, 25, 26, 24, 18]],
  manzana: ['Manzana (verde o roja)', 'pza', 80, 6, 'kg (≈6 pzas)', 'frutas', [45, 52, 55, 49, 38]],
  limon: ['Limón', 'pza', 10, 20, 'kg (≈20 pzas)', 'frutas', [30, 35, 36, 33, 26]],
  kiwi: ['Kiwi', 'pza', 45, 1, 'pieza', 'frutas', [9, 10, 11, 10, 8]],
  papaya: ['Papaya', 'taza', 55, 7, 'kg (≈7 tazas)', 'frutas', [25, 29, 30, 28, 20]],
  melon: ['Melón', 'taza', 55, 8, 'pieza (≈8 tazas)', 'frutas', [40, 45, 48, 44, 32]],
  guayaba: ['Guayaba', 'pza', 37, 12, 'kg (≈12 pzas)', 'frutas', [35, 40, 42, 38, 28]],
  fresa: ['Fresas', 'taza', 50, 3, 'charola 500 g', 'frutas', [45, 52, 55, 50, 38]],
  pina: ['Piña', 'taza', 82, 10, 'pieza (≈10 tazas)', 'frutas', [35, 40, 42, 38, 28]],
  durazno: ['Durazno', 'pza', 60, 7, 'kg (≈7 pzas)', 'frutas', [55, 62, 65, 60, 45]],
  fruta_agua: ['Fruta para agua (sandía/melón)', 'vaso', 40, 6, 'kg (≈6 vasos)', 'frutas', [15, 18, 19, 17, 12]],
  pepino: ['Pepino', 'pza', 30, 3, 'kg (≈3 pzas)', 'verduras', [22, 26, 27, 25, 16]],
  espinaca: ['Espinacas', 'puño', 7, 6, 'manojo', 'verduras', [15, 18, 19, 17, 12]],
  zanahoria: ['Zanahoria', 'pza', 25, 8, 'kg (≈8 pzas)', 'verduras', [18, 22, 23, 21, 14]],
  champinon: ['Champiñones', 'porción', 15, 3, 'charola 200 g', 'verduras', [29, 33, 35, 32, 25]],
  jitomate: ['Jitomate', 'pza', 22, 7, 'kg (≈7 pzas)', 'verduras', [28, 32, 34, 31, 22]],
  cebolla: ['Cebolla blanca', 'pza', 40, 5, 'kg (≈5 pzas)', 'verduras', [26, 30, 31, 29, 20]],
  cebolla_m: ['Cebolla morada', 'pza', 40, 5, 'kg (≈5 pzas)', 'verduras', [35, 40, 42, 38, 28]],
  lechuga: ['Lechuga', 'taza', 5, 8, 'pieza (≈8 tazas)', 'verduras', [18, 22, 23, 21, 14]],
  cilantro: ['Cilantro', 'manojo', 5, 1, 'manojo', 'verduras', [8, 10, 10, 9, 5]],
  verdura: ['Verdura mixta (calabacita, nopal)', 'porción', 25, 5, 'kg (≈5 porciones)', 'verduras', [25, 29, 30, 28, 18]],
  avena: ['Avena', 'cdita', 11, 133, 'bolsa 400 g', 'abarrotes', [22, 25, 27, 26, null]],
  arandano: ['Arándanos deshidratados', 'cda', 30, 20, 'bolsa 200 g', 'abarrotes', [55, 62, 65, 60, null]],
  linaza: ['Linaza', 'cda', 37, 70, 'bolsa 500 g', 'abarrotes', [35, 39, 42, 40, 30]],
  girasol: ['Semillas de girasol', 'g', 5.8, 100, 'bolsa 100 g', 'abarrotes', [22, 25, 27, 25, 18]],
  almendra: ['Almendras', 'pza', 7, 170, 'bolsa 200 g', 'abarrotes', [75, 85, 89, 82, 70]],
  cacahuate: ['Cacahuates naturales', 'pza', 5, 240, 'bolsa 200 g', 'abarrotes', [28, 32, 34, 31, 24]],
  maria: ['Galletas Marías', 'pza', 22, 30, 'paquete 170 g', 'abarrotes', [18, 20, 21, 20, null]],
  nuez: ['Nuez', 'pza', 26, 14, 'bolsa 100 g', 'abarrotes', [52, 59, 62, 57, 45]],
  pasas: ['Pasas', 'puñito', 40, 20, 'bolsa 250 g', 'abarrotes', [38, 42, 45, 41, 30]],
  pan: ['Pan Bimbo', 'rebanada', 70, 22, 'paquete grande', 'abarrotes', [52, 54, 55, 55, null]],
  miel: ['Miel', 'cda', 64, 14, 'frasco 300 g', 'abarrotes', [55, 62, 65, 60, 50]],
  coco: ['Coco rallado', 'cda', 30, 20, 'bolsa 100 g', 'abarrotes', [22, 25, 27, 25, 18]],
  aceite: ['Aceite vegetal', 'cda', 120, 66, 'botella 1 L', 'abarrotes', [42, 48, 50, 46, null]],
  oliva: ['Aceite de oliva', 'cda', 120, 33, 'botella 500 ml', 'abarrotes', [115, 129, 135, 125, null]],
  mayonesa: ['Mayonesa baja en grasa', 'cda', 35, 26, 'frasco 390 g', 'abarrotes', [42, 46, 48, 45, null]],
  frijol: ['Frijol (para la olla)', 'taza', 225, 12, 'kg seco (≈12 tazas)', 'abarrotes', [35, 40, 42, 38, 30]],
  chamoy: ['Chamoy', 'cda', 15, 30, 'botella', 'despensa', [25, 28, 30, 27, null], true],
  tajin: ['Tajín', 'pizca', 0, 100, 'frasco 142 g', 'despensa', [32, 36, 38, 35, null], true],
  chipotle: ['Chile chipotle', 'cda', 5, 15, 'lata chica', 'despensa', [15, 17, 18, 16, null], true],
};

const ING = Object.fromEntries(Object.entries(ING_RAW).map(([id, [name, unit, kcal, perPack, pack, cat, prices, pantry]]) => [
  id, { id, name, unit, kcal, perPack, pack, cat, prices, pantry: !!pantry },
]));

const CATS = {
  frutas: 'Frutas',
  verduras: 'Verduras',
  carnes: 'Carnes y pescado',
  lacteos: 'Huevo, lácteos y embutidos',
  abarrotes: 'Abarrotes y semillas',
  despensa: 'Despensa (revisa si ya tienes)',
};

// Combinaciones "al gusto" convertidas a porciones razonables para calorías y lista del súper.
const PICO = [['jitomate', 0.5], ['cebolla', 0.2], ['cilantro', 0.1], ['limon', 0.5]];
const GUACA = [['aguacate', 0.25], ['jitomate', 0.25], ['cebolla', 0.1], ['cilantro', 0.05], ['limon', 0.5]];
const MEXICANA = [['espinaca', 1], ['jitomate', 0.5], ['cebolla', 0.25]];

// Preparación de cada platillo.
const RECIPES = {
  quesadilla_carne: { name: 'Quesadilla con carne', min: 15, steps: [
    'Asa el bistec en un sartén caliente con unas gotas de aceite, 3 a 4 minutos por lado. Sazona con sal y pimienta y córtalo en tiras.',
    'Asa la panela en rebanadas en el mismo sartén hasta que dore por fuera.',
    'Calienta las tortillas, rellena con la carne, la panela y la verdura asada (calabacita o nopal). Dobla y dora 1 minuto por lado.',
  ] },
  quesadilla_panela: { name: 'Quesadilla de panela', min: 15, steps: [
    'Asa el bistec sazonado 3 a 4 minutos por lado y córtalo en tiras.',
    'Dora la panela en rebanadas en el sartén.',
    'Rellena las tortillas con la panela, la carne y la verdura; dora 1 minuto por lado.',
  ] },
  licuado_platano: { name: 'Licuado de plátano con naranja', min: 5, steps: [
    'Exprime dos naranjas.',
    'Licúa el jugo con medio plátano, la avena y agua natural al gusto.',
    'Sírvelo al momento, sin azúcar.',
  ] },
  huevo_mexicana: { name: 'Huevito a la mexicana', min: 10, steps: [
    'Pica jitomate y cebolla; sofríe en un sartén antiadherente 2 minutos.',
    'Agrega las espinacas hasta que se marchiten.',
    'Bate los huevos, viértelos y revuelve a fuego medio hasta que cuajen. Sal al gusto.',
  ] },
  jugo_hulk: { name: 'Jugo hulk', min: 5, steps: [
    'Lava bien la manzana, el pepino y las espinacas.',
    'Licúa 1/3 de manzana, medio pepino rebanado, el puño de espinacas y los arándanos con agua natural.',
    'Tómalo sin colar para conservar la fibra.',
  ] },
  huevo_champi: { name: 'Huevo con champiñones', min: 10, steps: [
    'Lava y rebana los champiñones; saltéalos en sartén antiadherente hasta que suelten su jugo.',
    'Agrega los huevos batidos y revuelve hasta que cuajen.',
    'Acompaña con las tortillas calientes (3 delgaditas o 1 de maíz).',
  ] },
  jugo_defensas: { name: 'Jugo para aumentar las defensas', min: 5, steps: [
    'Exprime la naranja y el limón.',
    'Pela el kiwi y pica la zanahoria.',
    'Licúa todo con agua al gusto y tómalo recién hecho.',
  ] },
  burrito_jamon: { name: 'Burrito de jamón con panela', min: 10, steps: [
    'Calienta las tortillas en el comal.',
    'Rellena con la panela en tiras, el jamón, la lechuga, la cebolla y el jitomate.',
    'Agrega el aguacate en rebanadas y enrolla bien apretado.',
  ] },
  bomba_fibra: { name: 'Bomba de fibra', min: 5, steps: [
    'Pica la fruta (papaya o fresas, según el día).',
    'Licúa con las espinacas (si las lleva), la linaza y agua natural.',
    'Tómala de inmediato: la linaza espesa el licuado si se deja reposar.',
  ] },
  huevo_panela: { name: 'Huevito con panela', min: 10, steps: [
    'Sofríe jitomate y cebolla picados con las espinacas.',
    'Agrega la panela en cubitos y los huevos batidos.',
    'Revuelve a fuego medio hasta que cuajen.',
  ] },
  chilaquiles: { name: 'Chilaquiles con huevo', min: 15, steps: [
    'Rompe las tostadas en trozos (serán los totopos) o dora en comal 1 tortilla de maíz cortada en triángulos.',
    'Revuelve los huevos con espinacas, jitomate y cebolla.',
    'Calienta los frijoles y sírvelos con la panela desmoronada encima; acompaña con los totopos.',
  ] },
  col_pepino: { name: 'Pepino con salchicha y cacahuates', min: 5, steps: [
    'Rebana el pepino y la salchicha.',
    'Mezcla con los 18 cacahuates naturales y espolvorea tajín.',
  ] },
  col_manzana: { name: 'Manzana con chamoy', min: 3, steps: [
    'Lava y rebana la manzana.',
    'Agrega chamoy y tajín al gusto.',
  ] },
  pollo_verduras: { name: 'Pechuga de pollo con verduras', min: 25, steps: [
    'Sazona la pechuga con sal, pimienta y ajo en polvo.',
    'Ásala en sartén con la cucharada de aceite, 6 a 7 minutos por lado, hasta que no esté rosada por dentro.',
    'Sirve con ensalada al gusto y el aguacate.',
  ] },
  tacos_pollo: { name: 'Tacos de pechuga de pollo', min: 25, steps: [
    'Asa la pechuga sazonada y deshébrala o córtala en tiras.',
    'Prepara pico de gallo: jitomate, cebolla y cilantro picados con limón y sal.',
    'Prepara guacamole machacando el aguacate con un poco del pico de gallo.',
    'Arma los tacos en las tortillas calientes. Opción: cambia las tortillas por 1/2 taza de arroz.',
  ] },
  tostadas_atun: { name: 'Tostadas de atún', min: 10, steps: [
    'Escurre muy bien la lata y media de atún.',
    'Mezcla con jitomate, cebolla y cilantro picados, limón y sal.',
    'Sirve sobre las tostadas y corona con el aguacate.',
  ] },
  tacos_pescado: { name: 'Tacos de pescado cremosos', min: 20, steps: [
    'Sazona el pescado con limón, tajín y sal.',
    'Cocínalo en sartén con la cucharada de aceite, 3 minutos por lado, y desmenúzalo.',
    'Aderezo: mezcla 2 cucharadas de yogurt griego con chile chipotle y pimienta.',
    'Arma los tacos con el pescado, el aderezo y el aguacate.',
  ] },
  ensalada_invierno: { name: 'Ensalada de invierno', min: 15, steps: [
    'Aderezo: mezcla la mayonesa, la miel y el aceite de oliva; reserva.',
    'Lava y corta la lechuga; filetea fino la cebolla morada.',
    'Agrega los arándanos secos y la panela en cubos.',
    'Baña con el aderezo justo antes de comer.',
  ] },
  vampiritos: { name: 'Vampiritos de res', min: 20, steps: [
    'Dora las tortillas de maíz en comal hasta que queden crujientes.',
    'Asa el bistec y pícalo.',
    'Unta los frijoles de la olla, agrega la carne y baña con salsa de jitomate (jitomate y cebolla asados, licuados con sal).',
    'Acompaña con verdura al gusto.',
  ] },
  tacos_bistec: { name: 'Tacos de bistec', min: 15, steps: [
    'Asa el bistec en sartén caliente y pícalo.',
    'Prepara pico de gallo: jitomate, cebolla y cilantro con limón y sal.',
    'Arma los tacos en las tortillas calientes.',
  ] },
  ensalada_navidena: { name: 'Ensalada navideña', min: 10, steps: [
    'Pica la manzana roja, la piña y el durazno; ralla la zanahoria.',
    'Combina el yogurt griego con la crema.',
    'Añade la fruta picada junto con las nueces y las pasas. Revuelve y sirve frío.',
  ] },
  pan_dulce: { name: 'Pan dulce', min: 5, steps: [
    'Tuesta la rebanada de pan.',
    'Unta la miel, coloca el plátano en rodajas y espolvorea el coco rallado.',
    'Acompaña con licuado: medio plátano, 2 cucharadas de linaza y agua natural.',
  ] },
  snack: { name: 'Colación', min: 2, steps: ['Lava, pela o porciona la fruta o semilla indicada.'] },
};

// Helpers de captura
const d = (recipe, items, title) => ({ recipe, title: title || RECIPES[recipe].name, items });
const i = (t, c = []) => ({ t, c });

const LICUADO = d('licuado_platano', [
  i('El jugo de dos naranjas', [['naranja', 2]]),
  i('½ pieza de plátano', [['platano', 0.5]]),
  i('2 cucharaditas de avena', [['avena', 2]]),
  i('Agua natural al gusto'),
]);
const HULK = d('jugo_hulk', [
  i('1/3 de manzana verde (puede ser roja)', [['manzana', 1 / 3]]),
  i('½ pepino rebanado', [['pepino', 0.5]]),
  i('1 puño de espinacas', [['espinaca', 1]]),
  i('2 cucharadas de arándanos', [['arandano', 2]]),
  i('Agua natural la necesaria'),
]);
const COL_PEPINO = d('col_pepino', [
  i('1 taza de pepino', [['pepino', 0.5]]),
  i('1 salchicha rebanada', [['salchicha', 1]]),
  i('18 cacahuates naturales', [['cacahuate', 18]]),
  i('Tajín al gusto', [['tajin', 1]]),
]);
const COL_MANZANA = d('col_manzana', [
  i('1 manzana', [['manzana', 1]]),
  i('Chamoy y tajín al gusto', [['chamoy', 1], ['tajin', 1]]),
]);
const TACOS_POLLO = d('tacos_pollo', [
  i('3 tortillas delgaditas o 1 de maíz o ½ taza de arroz', [['tortilla_del', 3]]),
  i('120 g de pechuga de pollo', [['pechuga', 120]]),
  i('Salsa de pico de gallo al gusto', PICO),
  i('Guacamole al gusto', GUACA),
  i('Agua de frutas para tomar', [['fruta_agua', 1]]),
]);
const TACOS_BISTEC = d('tacos_bistec', [
  i('3 tortillas delgaditas', [['tortilla_del', 3]]),
  i('60 g de bistec de res', [['bistec', 60]]),
  i('Salsa de pico de gallo al gusto', PICO),
]);
const BOMBA_PAPAYA = d('bomba_fibra', [
  i('1 taza de papaya picada', [['papaya', 1]]),
  i('2 cucharadas de linaza', [['linaza', 2]]),
  i('Agua natural al gusto'),
]);
const NAVIDENA = d('ensalada_navidena', [
  i('1 manzana roja', [['manzana', 1]]),
  i('¼ de taza de piña', [['pina', 0.25]]),
  i('1 zanahoria mediana rallada', [['zanahoria', 1]]),
  i('1 durazno', [['durazno', 1]]),
  i('2 cucharadas de yogurt griego', [['yogurt', 2]]),
  i('2 cucharadas de crema baja en grasa', [['crema', 2]]),
  i('3 nueces', [['nuez', 3]]),
  i('1 puñito de pasas', [['pasas', 1]]),
]);
const snack = (title, items) => d('snack', items, title);

const SLOTS = [
  { id: 'desayuno', name: 'Desayuno', time: '9:00' },
  { id: 'colmat', name: 'Colación', time: '12:00' },
  { id: 'comida', name: 'Comida', time: '15:00' },
  { id: 'colvesp', name: 'Colación', time: '17:30' },
  { id: 'cena', name: 'Cena', time: '20:30' },
];

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

// PLAN[día 0=lunes][slot] = [platillos]
const PLAN = [
  { // Lunes
    desayuno: [d('quesadilla_carne', [
      i('3 tortillas delgaditas', [['tortilla_del', 3]]),
      i('60 g de bistec de res', [['bistec', 60]]),
      i('40 g de panela asada', [['panela', 40]]),
      i('Verdura al gusto', [['verdura', 1]]),
    ]), LICUADO],
    colmat: [COL_PEPINO],
    comida: [d('pollo_verduras', [
      i('120 g de pechuga de pollo', [['pechuga', 120]]),
      i('1 cucharada de aceite', [['aceite', 1]]),
      i('Ensalada al gusto', [['lechuga', 2], ['jitomate', 0.5], ['pepino', 0.25]]),
      i('1/3 de aguacate hass', [['aguacate', 1 / 3]]),
    ])],
    colvesp: [snack('Melón', [i('1 taza de melón', [['melon', 1]])])],
    cena: [TACOS_BISTEC, BOMBA_PAPAYA],
  },
  { // Martes
    desayuno: [d('huevo_mexicana', [
      i('2 huevos revueltos', [['huevo', 2]]),
      i('Espinacas, jitomate y cebolla al gusto', MEXICANA),
    ]), HULK],
    colmat: [COL_MANZANA],
    comida: [TACOS_POLLO],
    colvesp: [snack('Girasol y manzana', [
      i('30 g de semillas de girasol', [['girasol', 30]]),
      i('1 manzana', [['manzana', 1]]),
    ])],
    cena: [d('tacos_bistec', [...TACOS_BISTEC.items, i('1 taza de agua de frutas sin azúcar', [['fruta_agua', 1]])])],
  },
  { // Miércoles
    desayuno: [d('quesadilla_panela', [
      i('3 tortillas delgaditas', [['tortilla_del', 3]]),
      i('60 g de bistec de res', [['bistec', 60]]),
      i('40 g de panela asada', [['panela', 40]]),
      i('Verdura al gusto', [['verdura', 1]]),
    ]), LICUADO],
    colmat: [COL_PEPINO],
    comida: [d('tostadas_atun', [
      i('2 tostadas Sanísimo', [['tostada', 2]]),
      i('1 lata y media de atún', [['atun', 1.5]]),
      i('Jitomate, cebolla y cilantro al gusto', [['jitomate', 0.5], ['cebolla', 0.25], ['cilantro', 0.1]]),
      i('1/3 de aguacate hass', [['aguacate', 1 / 3]]),
    ])],
    colvesp: [snack('Manzana', [i('1 manzana', [['manzana', 1]])])],
    cena: [d('bomba_fibra', [
      i('½ taza de fresas', [['fresa', 0.5]]),
      i('1 puño de espinacas', [['espinaca', 1]]),
      i('2 cucharadas de linaza', [['linaza', 2]]),
      i('Agua natural al gusto'),
    ])],
  },
  { // Jueves
    desayuno: [d('huevo_champi', [
      i('2 huevos revueltos', [['huevo', 2]]),
      i('Champiñones al gusto', [['champinon', 1]]),
      i('3 tortillas delgaditas o 1 de maíz', [['tortilla_del', 3]]),
    ]), d('jugo_defensas', [
      i('1 naranja', [['naranja', 1]]),
      i('1 limón', [['limon', 1]]),
      i('1 kiwi', [['kiwi', 1]]),
      i('1 zanahoria', [['zanahoria', 1]]),
      i('Agua al gusto'),
    ])],
    colmat: [COL_MANZANA],
    comida: [d('tacos_pescado', [
      i('3 tortillas delgaditas', [['tortilla_del', 3]]),
      i('90 g de pescado', [['pescado', 90]]),
      i('1 cucharada de aceite', [['aceite', 1]]),
      i('Limón y tajín al gusto', [['limon', 1], ['tajin', 1]]),
      i('Aderezo: 2 cdas de yogurt griego con chile chipotle y pimienta', [['yogurt', 2], ['chipotle', 0.5]]),
      i('1/3 de aguacate hass', [['aguacate', 1 / 3]]),
      i('Agua de fruta sin azúcar', [['fruta_agua', 1]]),
    ])],
    colvesp: [snack('Almendras y guayabas', [
      i('10 almendras', [['almendra', 10]]),
      i('3 guayabas', [['guayaba', 3]]),
    ])],
    cena: [NAVIDENA],
  },
  { // Viernes
    desayuno: [d('burrito_jamon', [
      i('3 tortillas delgaditas', [['tortilla_del', 3]]),
      i('80 g de panela', [['panela', 80]]),
      i('2 rebanadas de jamón', [['jamon', 2]]),
      i('Lechuga, cebolla y jitomate al gusto', [['lechuga', 1], ['cebolla', 0.2], ['jitomate', 0.5]]),
      i('2/3 de aguacate hass', [['aguacate', 2 / 3]]),
    ]), d('bomba_fibra', [
      i('½ taza de papaya', [['papaya', 0.5]]),
      i('1 puño de espinacas', [['espinaca', 1]]),
      i('2 cucharadas de linaza', [['linaza', 2]]),
      i('Agua natural al gusto'),
    ])],
    colmat: [COL_PEPINO],
    comida: [TACOS_POLLO],
    colvesp: [snack('Papaya', [i('1 taza de papaya', [['papaya', 1]])])],
    cena: [TACOS_BISTEC, BOMBA_PAPAYA],
  },
  { // Sábado
    desayuno: [d('huevo_panela', [
      i('2 huevos revueltos', [['huevo', 2]]),
      i('40 g de panela', [['panela', 40]]),
      i('Espinacas, jitomate y cebolla al gusto', MEXICANA),
    ]), LICUADO],
    colmat: [COL_MANZANA],
    comida: [d('ensalada_invierno', [
      i('3 tazas de lechuga', [['lechuga', 3]]),
      i('¼ de cebolla morada', [['cebolla_m', 0.25]]),
      i('1 taza de arándanos secos', [['arandano', 12]]),
      i('2 cucharadas de mayonesa baja en grasa', [['mayonesa', 2]]),
      i('1 cucharada de miel', [['miel', 1]]),
      i('1 cucharada de aceite de oliva', [['oliva', 1]]),
      i('120 g de queso panela', [['panela', 120]]),
    ])],
    colvesp: [snack('Almendras y guayabas', [
      i('10 almendras', [['almendra', 10]]),
      i('3 guayabas', [['guayaba', 3]]),
    ])],
    cena: [d('pan_dulce', [
      i('1 rebanada de pan Bimbo', [['pan', 1]]),
      i('1 cucharada de miel', [['miel', 1]]),
      i('1 plátano portalimón', [['platano', 1]]),
      i('3 cucharadas de coco rallado', [['coco', 3]]),
      i('Licuado: ½ pieza de plátano', [['platano', 0.5]]),
      i('Licuado: 2 cucharadas de linaza', [['linaza', 2]]),
      i('Agua natural al gusto'),
    ])],
  },
  { // Domingo
    desayuno: [d('chilaquiles', [
      i('2 tostadas Sanísimo (los totopos) o 1 tortilla de maíz', [['tostada', 2]]),
      i('2 huevos revueltos', [['huevo', 2]]),
      i('Espinacas, jitomate y cebolla al gusto', MEXICANA),
      i('½ taza de frijoles', [['frijol', 0.5]]),
      i('40 g de panela (para los frijoles)', [['panela', 40]]),
    ]), HULK],
    colmat: [COL_PEPINO],
    comida: [d('vampiritos', [
      i('2 tortillas de maíz doradas', [['tortilla_maiz', 2]]),
      i('120 g de bistec de res', [['bistec', 120]]),
      i('2 cucharadas de frijoles de la olla', [['frijol', 0.125]]),
      i('Salsa de jitomate', [['jitomate', 1], ['cebolla', 0.2]]),
      i('Verdura al gusto', [['verdura', 1]]),
    ])],
    colvesp: [snack('Galletas Marías', [i('5 galletas Marías o 3 tazas de palomitas', [['maria', 5]])])],
    cena: [NAVIDENA],
  },
];
