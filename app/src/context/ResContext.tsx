import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { DAYS_AHEAD, type ZoneKey } from '../data/site'

/* Estado de la reserva compartido entre el formulario, el ticket y el plano 3D. */
export type RS = { date: number; time: string; zone: ZoneKey; guests: number }
type Res = {
  rs: RS
  set: (p: Partial<RS>) => void
  days: Date[]
  preoRef: React.RefObject<HTMLDivElement | null>
}
const Ctx = createContext<Res | null>(null)

export const wd = (d: Date) => d.toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', '')
export const longD = (d: Date) => d.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')
export function resCode(rs: RS) {
  const s = `${rs.date}|${rs.time}|${rs.zone}|${rs.guests}`
  let h = 7
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973
  return 'WF-' + String(h).padStart(4, '0')
}

export function ResProvider({ children }: { children: ReactNode }) {
  const days = useMemo(() => {
    const today = new Date(); today.setHours(12, 0, 0, 0)
    return [...Array(DAYS_AHEAD)].map((_, i) => { const d = new Date(today); d.setDate(d.getDate() + i); return d })
  }, [])
  const [rs, setRs] = useState<RS>({ date: days.findIndex(d => d.getDay() !== 1), time: '8:00 pm', zone: 'terraza', guests: 2 })
  const preoRef = useRef<HTMLDivElement>(null)
  const set = (p: Partial<RS>) => setRs(r => ({ ...r, ...p }))
  return <Ctx.Provider value={{ rs, set, days, preoRef }}>{children}</Ctx.Provider>
}
// eslint-disable-next-line react-refresh/only-export-components
export const useRes = () => useContext(Ctx)!
