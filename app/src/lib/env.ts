/* Entorno, parámetros de depuración y utilidades compartidas.
   ?noloader          salta la pantalla de carga
   ?section=<id>&at=  salta a una sección (at: 0..1 dentro de las secciones pinneadas)
   ?noauto            desactiva los autoplay (hero, acordeón, promos)
   ?reduced           fuerza el modo de movimiento reducido */
export const P = new URLSearchParams(location.search)
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || P.has('reduced')
export const NOAUTO = P.has('noauto')
export const SKIP_LOADER = P.has('noloader') || P.has('section')

export const IMG = import.meta.env.BASE_URL + 'img/'
export const img = (name: string) => `${IMG}${name}.webp`

export const fmt = (n: number) => 'S/ ' + n.toLocaleString('es-PE')
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const mob = () => innerWidth < 768
export const pad2 = (n: number) => String(n).padStart(2, '0')

export const EASE = 'cubic-bezier(.22,1,.36,1)'
export const EASE_IO = 'cubic-bezier(.65,0,.35,1)'
export const EASE_ARR = [0.22, 1, 0.36, 1] as const

export function scrollToEl(target: string | HTMLElement | null) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (!el) return
  const y = el.getBoundingClientRect().top + scrollY - (el.id === 'reserva' || el.id === 'mesa' ? 70 : 0)
  scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' })
}
