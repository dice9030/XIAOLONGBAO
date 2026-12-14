import type { DishKey } from './menu'

/* Carteles de promociones. `art`: imagen en public/img (si falta, se dibuja con el plato `dish`). */
export type Promo = { brand: string; scr: string; h: string; h2: string; p: string; price: string; art?: string; dish: DishKey; seal?: [string, string] }
export const PROMOS: Promo[] = [
  { brand: 'Wok & Fuego', scr: 'Especial de hoy', h: 'Especial', h2: 'Menú de fuego', p: 'Wantanes en aceite rojo, tofu mapo y té jazmín para dos.', price: 'S/ 69', art: 'promo-special', dish: 'wontons' },
  { brand: 'Wok & Fuego', scr: 'Hecho a mano', h: 'Dim sum', h2: 'Brunch festín', p: 'Sábados y domingos · 11 am – 4 pm · Cestas ilimitadas.', price: 'S/ 79', art: 'promo-dimsum', dish: 'dimsum', seal: ['22', 'piezas'] },
  { brand: 'Wok & Fuego', scr: 'Todos los viernes', h: 'Bao', h2: 'Noche de bao y cerveza', p: 'Bao de panceta sin límite y cerveza artesanal limeña.', price: 'S/ 89', dish: 'bao' },
]

/* "Cada noche tiene su mood" */
export const MOOD = [
  { img: 'mood-1', tag: 'Mié – Vie', t: 'Sesiones al atardecer', s: 'Cócteles a S/ 25 de 5:45 a 7:30 pm', c: '#ff8a1f' },
  { img: 'mood-2', tag: 'Jueves', t: 'After work', s: 'Dim sum + 2 tragos por S/ 59', c: '#d6336c' },
  { img: 'mood-3', tag: 'Domingo', t: 'Domingos lentos', s: 'Brunch de dim sum y té', c: '#ffb020' },
  { img: 'mood-4', tag: 'Viernes', t: 'Viernes neón', s: 'DJ desde las 10 pm', c: '#7a3cff' },
  { img: 'ambient-4', tag: 'Grupos', t: 'Reserva la barra', s: 'Hasta 14 personas', c: '#e0702f' },
]
