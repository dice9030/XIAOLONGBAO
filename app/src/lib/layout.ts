/* Registro de layout y scroll compartido: las secciones pinneadas (libro, cócteles,
   banda gigante, promos) recalculan su geometría en orden y se actualizan en un solo rAF. */
type Fn = () => void
const layouts = new Set<Fn>()
const scrolls = new Set<Fn>()

export function registerLayout(fn: Fn) { layouts.add(fn); return () => { layouts.delete(fn) } }
export function registerScroll(fn: Fn) { scrolls.add(fn); return () => { scrolls.delete(fn) } }
export function runScroll() { scrolls.forEach(f => f()) }
export function runLayout() { layouts.forEach(f => f()); runScroll() }
