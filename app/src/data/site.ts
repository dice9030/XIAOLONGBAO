/* Datos generales del local: contacto, marquesina, ambiente y reservas. */
export const WA = 'https://wa.me/51XXXXXXXXX'

export const CONTACT = {
  address: 'Av. Grau 000, Barranco',
  city: 'Lima 15063, Perú',
  email: 'hola@wokyfuego.example',
  phone: '+51 9XX XXX XXX',
  instagram: '#',
  hours: ['Lun: cerrado', 'Mar–Jue: 6:30 pm – 1 am', 'Vie–Sáb: 6:30 pm – 2 am', 'Dom: 5 pm – 1 am'],
}

export type MqKey = 'inicio' | 'mesa' | 'carta' | 'reserva' | 'cocteles' | 'mood'
export const MQ: Record<MqKey, string[]> = {
  inicio: ['Brunch de dim sum · sábados y domingos', 'Mesas al atardecer desde las 5:45 pm', 'Salones privados para celebraciones', 'Menú maridaje con té'],
  mesa: ['Arma tu mesa y llega con todo listo', 'Estación de wok en vivo', 'Bao de panceta recién hecho', 'Postres hechos en casa'],
  carta: ['Carta de temporada', 'Fideos tirados a mano cada mañana', 'Opciones vegetarianas', 'Pregunta por la degustación del chef'],
  reserva: ['Mesas al atardecer desde las 5:45 pm', 'Grupos de hasta 14 personas', 'Confirmación por WhatsApp', 'Lunes cerrado'],
  cocteles: ['Ahora sirviendo: Neon Sour', 'Viernes neón con DJ', '2x1 en after work de 6 a 8 pm', 'Coctelería con té y especias'],
  mood: ['Sesiones al atardecer', 'After work los jueves', 'Domingos lentos de brunch', 'Viernes neón'],
}
/* Qué marquesina y qué enlace del menú se activan en cada sección */
export const SEC_MQ: Record<string, MqKey> = { inicio: 'inicio', mesa: 'mesa', antojo: 'mesa', ambiente: 'mesa', carta: 'carta', reserva: 'reserva', cocteles: 'cocteles', promos: 'mood', mood: 'mood', banda: 'reserva', contacto: 'reserva' }
export const SEC_NAV: Record<string, string> = { inicio: 'inicio', mesa: 'mesa', antojo: 'mesa', ambiente: 'mesa', carta: 'carta', cocteles: 'cocteles' }
export const SPY_IDS = ['inicio', 'mesa', 'antojo', 'ambiente', 'carta', 'reserva', 'cocteles', 'promos', 'mood', 'banda', 'contacto']

export const NAV = [['inicio', 'Inicio'], ['cocteles', 'Cócteles'], ['carta', 'Carta'], ['mesa', 'Cocina']] as const
export const MNAV = [['inicio', 'Inicio'], ['mesa', 'Arma tu mesa'], ['carta', 'La carta'], ['cocteles', 'Cócteles'], ['mood', 'Esta semana'], ['contacto', 'Contacto']] as const

/* Acordeón "Cenar en Wok & Fuego" (img o llama en vivo) */
export type AccItem = { img?: string; fx?: 'flame'; t: string; s: string; c?: string }
export const ACC: AccItem[] = [
  { img: 'ambient-1', t: 'La cocina', s: 'Wok hei a más de 300 °C', c: '#ff7a2a' },
  { img: 'ambient-2', t: 'El salón', s: 'Luz baja y mesas largas', c: '#d6336c' },
  { fx: 'flame', t: 'Fuego vivo', s: 'La estación de wok, en directo' },
  { img: 'ambient-3', t: 'La barra', s: 'Coctelería de autor con té y especias', c: '#ffb020' },
  { img: 'ambient-4', t: 'Mesa del chef', s: 'Ocho asientos frente al fuego', c: '#e0702f' },
  { img: 'cocktail-5', t: 'Golden Smoke', s: 'Whisky ahumado y miel de kion', c: '#D9A441' },
  { img: 'ambient-5', t: 'La terraza', s: 'Atardeceres en Barranco', c: '#ff8a1f' },
]

/* Reservas */
export type ZoneKey = 'barra' | 'terraza' | 'lounge' | 'chef'
export const ZONES: [ZoneKey, string, string, string][] = [['barra', 'Barra', 'ambient-3', '#ffb020'], ['terraza', 'Terraza', 'ambient-5', '#ff8a1f'], ['lounge', 'Lounge', 'ambient-2', '#d6336c'], ['chef', 'Mesa del chef', 'ambient-4', '#e0702f']]
export const TIMES = ['6:30 pm', '7:00 pm', '7:30 pm', '8:00 pm', '8:30 pm', '9:00 pm', '9:30 pm', '10:00 pm']
export const DAYS_AHEAD = 14
export const MAX_GUESTS = 14
/* Plano 3D: [zona, nombre, x%, y%, ancho%, alto%] */
export const FLOOR: [ZoneKey, string, number, number, number, number][] = [['barra', 'Barra', 6, 8, 40, 22], ['lounge', 'Lounge', 52, 8, 42, 40], ['chef', 'Mesa del chef', 6, 38, 40, 26], ['terraza', 'Terraza', 6, 72, 88, 20]]
export const zoneName = (k: ZoneKey) => ZONES.find(z => z[0] === k)![1]
