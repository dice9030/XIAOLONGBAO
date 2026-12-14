import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import type { DishKey } from '../data/menu'

type UI = {
  toast: (m: string) => void
  toastMsg: string
  toastOn: boolean
  menuOpen: boolean
  setMenu: (open: boolean) => void
  planOpen: boolean
  setPlan: (open: boolean) => void
  /** Plato abierto en la ficha de detalle (null = cerrada) */
  dish: DishKey | null
  setDish: (k: DishKey | null) => void
}
const Ctx = createContext<UI | null>(null)

export function UIProvider({ children }: { children: ReactNode }) {
  const [toastMsg, setMsg] = useState('')
  const [toastOn, setOn] = useState(false)
  const [menuOpen, setMenu] = useState(false)
  const [planOpen, setPlan] = useState(false)
  const [dish, setDish] = useState<DishKey | null>(null)
  const t = useRef<number>(0)
  const toast = useCallback((m: string) => {
    setMsg(m); setOn(true)
    clearTimeout(t.current)
    t.current = window.setTimeout(() => setOn(false), 2600)
  }, [])
  return <Ctx.Provider value={{ toast, toastMsg, toastOn, menuOpen, setMenu, planOpen, setPlan, dish, setDish }}>{children}</Ctx.Provider>
}
// eslint-disable-next-line react-refresh/only-export-components
export const useUI = () => useContext(Ctx)!
