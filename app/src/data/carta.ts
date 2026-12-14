/* La carta (libro 3D). Cada capítulo: caracteres chinos, título, entradilla, ilustración y platos [nombre, detalle, precio S/]. */
export type BookArt = { fx: 'flame' } | { img: string; c: string; photo?: boolean }
export type Chapter = { cn: string; t: string; lead: string; art: BookArt; cap: string; items: [string, string, number][] }

export const BOOK: Chapter[] = [
  { cn: '铁锅', t: 'Del wok', lead: 'Fuego alto, segundos exactos.', art: { fx: 'flame' }, cap: 'Llama viva, aceite de chile y wok hei.',
    items: [['Tofu Mapo', 'Tofu sedoso, doubanjiang y pimienta de Sichuan', 38], ['Pak choi al fuego', 'Ajo, ostión y sésamo', 26], ['Pollo a la pimienta negra', 'Cebolla, pimiento y soya oscura', 42], ['Lomo saltado chifa', 'Nuestro homenaje a Lima', 49], ['Berenjenas yu xiang', 'Ajo, kion y salsa agridulce picante', 32]] },
  { cn: '面饭', t: 'Fideos y arroz', lead: 'Tirados a mano cada mañana.', art: { img: 'dish-noodles', c: '#D9A441' }, cap: 'Fideos dan dan con aceite de chile.',
    items: [['Fideos dan dan', 'Cerdo picado y ajonjolí', 34], ['Arroz frito con cangrejo', 'Huevo, cebollino y wok hei', 39], ['Chow mein de verduras', 'Brotes de soya y hoisin', 36], ['Chaufa de la casa', 'Cerdo asado, langostino y huevo', 32], ['Ho fun de res', 'Fideo de arroz ancho y kion', 38]] },
  { cn: '酒茶', t: 'Bar y té', lead: 'Cócteles con alma de té.', art: { img: 'cocktail-1', c: '#ff3d7f', photo: true }, cap: 'Neon Sour: pisco, yuzu e hibisco.',
    items: [['Neon Sour', 'Pisco, yuzu, hibisco', 34], ['Sichuan Mule', 'Vodka, pimienta de Sichuan', 32], ['Lychee Spritz', 'Lychee, prosecco, sauco', 36], ['Té oolong frío', 'Sin alcohol, cítricos', 14], ['Té jazmín en tetera', 'Para compartir', 18]] },
  { cn: '烧烤', t: 'Asados', lead: 'Horno de leña y paciencia.', art: { img: 'dish-bao', c: '#EFE4D0' }, cap: 'Bao de panceta glaseada.',
    items: [['Bao de panceta (2 piezas)', 'Panceta glaseada, pepinillo y maní', 32], ['Panceta crujiente', 'Mostaza china y ciruela', 48], ['Char siu de cerdo', 'Miel y cinco especias', 46], ['Costillas al kion', 'Glaseado de miel y kion', 52]] },
  { cn: '点心', t: 'Dim sum', lead: 'Plegado a mano, servido al vapor.', art: { img: 'dish-dimsum', c: '#D9B26A' }, cap: 'Xiao long bao de trufa.',
    items: [['Xiao long bao de trufa', '6 piezas', 38], ['Har gow de langostino', '4 piezas', 30], ['Siu mai de cerdo', '4 piezas', 27], ['Wantanes en aceite rojo', '8 piezas', 32], ['Bao de char siu', '3 piezas', 26]] },
]

export const CHEF: Chapter = { cn: '心', t: 'Notas del chef', lead: '', cap: 'Todo se pliega, se tira y se saltea al momento.', art: { img: 'dish-dumplings', c: '#EDE0C8' }, items: [] }

export const BOOK_DOTS = ['书', '锅', '面', '酒', '烤', '点', '谢']
export const BOOK_DOT_LABELS = ['portada', 'del wok', 'fideos y arroz', 'bar y té', 'asados', 'dim sum', 'final']
