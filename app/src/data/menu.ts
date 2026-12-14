/* Platos de la cocina, packs y destacados del hero. Editable por el cliente:
   precios en soles (S/), `img` = nombre del archivo en public/img sin extensión
   (si falta, se dibuja un plato del color `c`). */
export type Cat = 'entradas' | 'wok' | 'asados' | 'fideos' | 'dulce'
export type Dish = {
  n: string
  d: string
  p: number
  c: string
  img?: string
  cat?: Cat
  old?: number
  badge?: string
}

export const DISHES = {
  dimsum: { n: 'Xiao long bao de trufa', d: 'Seis bao de caldo, trufa negra y jengibre.', p: 38, img: 'dish-dimsum', c: '#D9B26A', cat: 'entradas' },
  wontons: { n: 'Wantanes en aceite rojo', d: 'Cerdo y langostino, chile y vinagre negro.', p: 32, img: 'dish-wontons', c: '#C23B22', cat: 'entradas' },
  dumplings: { n: 'Dumplings de cerdo y cebollino', d: 'Plegados a mano, base crocante.', p: 29, img: 'dish-dumplings', c: '#EDE0C8', cat: 'entradas' },
  mapo: { n: 'Tofu Mapo', d: 'Tofu sedoso, doubanjiang y pimienta de Sichuan.', p: 38, img: 'dish-mapo', c: '#B23A1E', cat: 'wok' },
  bokchoy: { n: 'Pak choi al fuego', d: 'Ajo, salsa de ostión y aceite de sésamo.', p: 26, img: 'dish-bokchoy', c: '#5E9B3A', cat: 'wok' },
  chicken: { n: 'Pollo a la pimienta negra', d: 'Salteado al wok con cebolla y pimiento.', p: 42, c: '#6B3A1E', cat: 'wok' },
  bao: { n: 'Bao de panceta', d: 'Panceta glaseada, pepinillo, maní y cilantro.', p: 32, img: 'dish-bao', c: '#EFE4D0', cat: 'asados' },
  porkbelly: { n: 'Panceta crujiente', d: 'Piel soplada, mostaza china y ciruela.', p: 48, c: '#B5652B', cat: 'asados' },
  noodles: { n: 'Fideos dan dan', d: 'Cerdo picado, ajonjolí y aceite de chile.', p: 34, img: 'dish-noodles', c: '#D9A441', cat: 'fideos' },
  rice: { n: 'Arroz frito con cangrejo', d: 'Huevo, cebollino y wok hei.', p: 39, img: 'dish-rice', c: '#E8C66A', cat: 'fideos' },
  pudding: { n: 'Pudín de coco', d: 'Leche de coco, maracuyá y sagú.', p: 18, c: '#F5EFE6', cat: 'dulce' },
  sesame: { n: 'Bolitas de sésamo', d: 'Rellenas de frijol rojo, recién fritas.', p: 16, c: '#B8763A', cat: 'dulce' },
  mango: { n: 'Panqueque de mango', d: 'Crepe de pandan, crema y mango fresco.', p: 19, c: '#FFB627', cat: 'dulce' },
  /* packs */
  pkDimsum: { n: 'Caja fiesta dim sum', d: '3 cestas · 2 salsas · 18 piezas', p: 89, old: 105, img: 'dish-dumplings', c: '#EDE0C8', badge: 'Favorito del chef' },
  pkBao: { n: 'Festín de bao', d: '6 bao de panceta · 2 salsas · encurtidos', p: 89, old: 104, img: 'dish-bao', c: '#EFE4D0', badge: 'Para celebrar' },
  pkWok: { n: 'Noche de wok', d: '2 platos del wok · arroz · 2 tés', p: 119, old: 136, img: 'dish-mapo', c: '#B23A1E', badge: 'Para dos' },
  pkNoodle: { n: 'Bowl & fideos', d: 'Dan dan · pak choi · postre', p: 69, old: 79, img: 'dish-noodles', c: '#D9A441', badge: 'Almuerzo' },
} satisfies Record<string, Dish>

export type DishKey = keyof typeof DISHES
export const D: Record<DishKey, Dish> = DISHES

export const PACKS: DishKey[] = ['pkDimsum', 'pkBao', 'pkWok', 'pkNoodle']

export const HERO: { k: DishKey; l1: string; l2: string; d: string }[] = [
  { k: 'dimsum', l1: 'Xiao long bao', l2: 'de trufa', d: 'Seis bao de caldo con trufa negra, jengibre fresco y vinagre de Zhenjiang. Al vapor, en cesta de bambú.' },
  { k: 'wontons', l1: 'Wantanes', l2: 'al chile rojo', d: 'Rellenos de cerdo y langostino, bañados en aceite de chile, ajo y vinagre negro.' },
  { k: 'mapo', l1: 'Tofu', l2: 'Mapo', d: 'Tofu sedoso en salsa de doubanjiang con carne picada y pimienta de Sichuan.' },
  { k: 'bokchoy', l1: 'Pak choi', l2: 'al fuego', d: 'Brotes tiernos en el wok con ajo, salsa de ostión y un hilo de aceite de sésamo.' },
  { k: 'bao', l1: 'Bao', l2: 'de panceta', d: 'Pan al vapor relleno de panceta glaseada, pepinillo encurtido, maní y cilantro.' },
]

/* Ficha de detalle de cada plato (se abre al hacer clic en el plato del hero; URL #plato/<clave>).
   pica: 0 = nada · 3 = muy picante. Los platos sin ficha muestran solo nombre, descripción y precio. */
export type Detail = { ing: string[]; pica: 0 | 1 | 2 | 3; porcion: string; tiempo: string; nota: string; tags?: string[] }
export const DETAIL: Partial<Record<DishKey, Detail>> = {
  dimsum: { ing: ['Masa fina de trigo', 'Cerdo y caldo gelificado', 'Trufa negra', 'Jengibre fresco', 'Vinagre de Zhenjiang'], pica: 0, porcion: '6 piezas', tiempo: '12 min', nota: 'Muérdelo con cuidado: guarda un caldo caliente. Primero un sorbo, luego el resto con jengibre.', tags: ['Al vapor', 'Favorito del chef'] },
  wontons: { ing: ['Cerdo y langostino', 'Aceite de chile de la casa', 'Ajo', 'Vinagre negro', 'Cebollino'], pica: 2, porcion: '8 piezas', tiempo: '10 min', nota: 'Nuestro aceite de chile se prepara cada mañana con chiles secos tostados al wok.', tags: ['Picante'] },
  mapo: { ing: ['Tofu sedoso', 'Doubanjiang', 'Carne de res picada', 'Pimienta de Sichuan', 'Cebollín'], pica: 3, porcion: 'Para 2', tiempo: '14 min', nota: 'Picante y adormecedor (málà). Pídelo con arroz jazmín para equilibrar.', tags: ['Clásico de Sichuan'] },
  bokchoy: { ing: ['Pak choi tierno', 'Ajo dorado', 'Salsa de ostión', 'Aceite de sésamo'], pica: 0, porcion: 'Para compartir', tiempo: '8 min', nota: 'Salteado a fuego máximo unos segundos para que quede crujiente y con sabor a wok hei.', tags: ['Vegetal'] },
  bao: { ing: ['Pan bao al vapor', 'Panceta glaseada', 'Pepinillo encurtido', 'Maní tostado', 'Cilantro'], pica: 1, porcion: '3 bao', tiempo: '12 min', nota: 'La panceta se cocina lento 8 horas y se glasea al momento con hoisin y miel.', tags: ['Para compartir'] },
}

export const CATS: [Cat, string][] = [['entradas', 'Entradas'], ['wok', 'Del wok'], ['asados', 'Asados'], ['fideos', 'Fideos y arroz'], ['dulce', 'Algo dulce']]

/* Platos con los que arranca "Tu mesa" (demostración) */
export const START_ORDER: DishKey[] = ['dimsum', 'mapo', 'bokchoy']

/* Elige por antojo: [nombre, categoría o #ancla, precio desde, ícono] */
export type CraveIcon = 'dimsum' | 'wok' | 'noodle' | 'rice' | 'roast' | 'dessert' | 'cocktail' | 'mock' | 'tea'
export const CRAVE: [string, Cat | `#${string}`, number, CraveIcon][] = [
  ['Dim sum', 'entradas', 29, 'dimsum'], ['Wok', 'wok', 26, 'wok'], ['Fideos', 'fideos', 34, 'noodle'], ['Arroz', 'fideos', 39, 'rice'], ['Asados', 'asados', 48, 'roast'],
  ['Postres', 'dulce', 16, 'dessert'], ['Cócteles', '#cocteles', 32, 'cocktail'], ['Mocktails', '#cocteles', 22, 'mock'], ['Té', '#cocteles', 14, 'tea'],
]
