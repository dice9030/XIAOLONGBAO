import { useEffect, useState } from 'react'
import { SEC_MQ, SEC_NAV, SPY_IDS, type MqKey } from '../data/site'

/** Sección activa (franja central del viewport) → marquesina y enlace del menú. */
export function useScrollSpy() {
  const [mq, setMq] = useState<MqKey>('inicio')
  const [nav, setNav] = useState<string | undefined>('inicio')
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return
      const id = e.target.id
      if (SEC_MQ[id]) setMq(SEC_MQ[id])
      setNav(SEC_NAV[id])
    }), { rootMargin: '-45% 0px -50% 0px' })
    SPY_IDS.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  return { mq, nav }
}
