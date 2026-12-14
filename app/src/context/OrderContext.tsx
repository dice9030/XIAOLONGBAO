import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { D, START_ORDER, type Cat, type DishKey } from '../data/menu'
import { EASE_IO, lerp, RM } from '../lib/env'

/* "Tu mesa": platos pedidos (orden de inserción), bandeja con hasta 7 platos y vuelo del plato a la bandeja. */
export type Line = { k: DishKey; q: number }
export const TPOS: [number, number][] = [[50, 19], [77, 34.5], [77, 65.5], [50, 81], [23, 65.5], [23, 34.5], [50, 50]]

type Order = {
  lines: Line[]
  tray: DishKey[]
  hidden: Set<DishKey>
  leaving: Set<DishKey>
  pops: Partial<Record<DishKey, number>>
  total: number
  count: number
  cat: Cat
  setCat: (c: Cat) => void
  add: (k: DishKey, src?: HTMLElement | null) => void
  dec: (k: DishKey) => void
  totalOf: () => number
  trayEl: React.RefObject<HTMLDivElement | null>
}
const Ctx = createContext<Order | null>(null)
const sum = (ls: Line[]) => ls.reduce((s, l) => s + D[l.k].p * l.q, 0)

function fly(src: HTMLElement, tray: HTMLElement, i: number) {
  const a = src.getBoundingClientRect(), t = tray.getBoundingClientRect()
  const w = t.width * 0.28, [px, py] = TPOS[i]
  const b = { left: t.left + (t.width * px) / 100 - w / 2, top: t.top + (t.height * py) / 100 - w / 2, width: w }
  const c = src.cloneNode(true) as HTMLElement
  c.classList.add('fly'); c.style.width = c.style.height = b.width + 'px'; c.style.transformOrigin = '0 0'
  document.body.appendChild(c)
  const s0 = a.width / b.width, cx = (a.left + b.left) / 2, cy = Math.min(a.top, b.top) - 140
  const fr: Keyframe[] = []
  for (let j = 0; j <= 18; j++) {
    const k = j / 18, u = 1 - k
    const x = u * u * a.left + 2 * u * k * cx + k * k * b.left, y = u * u * a.top + 2 * u * k * cy + k * k * b.top
    fr.push({ transform: `translate(${x}px,${y}px) scale(${lerp(s0, 1, k)})` })
  }
  const an = c.animate(fr, { duration: 560, easing: EASE_IO })
  return an.finished.then(() => c.remove(), () => c.remove())
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const init = START_ORDER.map(k => ({ k, q: 1 }))
  const [lines, setLinesS] = useState<Line[]>(init)
  const [tray, setTrayS] = useState<DishKey[]>(START_ORDER)
  const [hidden, setHidden] = useState<Set<DishKey>>(new Set())
  const [leaving, setLeaving] = useState<Set<DishKey>>(new Set())
  const [pops, setPops] = useState<Partial<Record<DishKey, number>>>({})
  const [cat, setCat] = useState<Cat>('wok')
  const L = useRef(init), T = useRef<DishKey[]>(START_ORDER)
  const trayEl = useRef<HTMLDivElement>(null)
  const setLines = (l: Line[]) => { L.current = l; setLinesS(l) }
  const setTray = (t: DishKey[]) => { T.current = t; setTrayS(t) }
  const pop = (k: DishKey) => setPops(p => ({ ...p, [k]: (p[k] || 0) + 1 }))
  const setDel = (set: typeof setHidden, k: DishKey, on: boolean) => set(s => { const n = new Set(s); if (on) n.add(k); else n.delete(k); return n })

  const add = useCallback((k: DishKey, src?: HTMLElement | null) => {
    const cur = L.current, idx = cur.findIndex(l => l.k === k), first = idx < 0
    setLines(first ? [...cur, { k, q: 1 }] : cur.map(l => (l.k === k ? { ...l, q: l.q + 1 } : l)))
    if (first) {
      if (T.current.includes(k)) setDel(setLeaving, k, false)
      else setTray([...T.current, k])
    }
    const i = T.current.indexOf(k)
    if (i < 0 || i >= TPOS.length) return
    if (src && !RM && trayEl.current) {
      if (first) setDel(setHidden, k, true)
      fly(src, trayEl.current, i).then(() => { setDel(setHidden, k, false); pop(k) })
    } else pop(k)
  }, [])

  const dec = useCallback((k: DishKey) => {
    const cur = L.current, l = cur.find(x => x.k === k)
    if (!l) return
    if (l.q <= 1) {
      setLines(cur.filter(x => x.k !== k))
      setDel(setLeaving, k, true)
      setTimeout(() => {
        if (L.current.some(x => x.k === k)) return
        setDel(setLeaving, k, false)
        setTray(T.current.filter(x => x !== k))
      }, 320)
    } else setLines(cur.map(x => (x.k === k ? { ...x, q: x.q - 1 } : x)))
  }, [])

  const value: Order = {
    lines, tray, hidden, leaving, pops, cat, setCat, add, dec, trayEl,
    total: sum(lines), count: lines.reduce((a, l) => a + l.q, 0),
    totalOf: () => sum(L.current),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
// eslint-disable-next-line react-refresh/only-export-components
export const useOrder = () => useContext(Ctx)!
