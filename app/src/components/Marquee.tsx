import { useEffect, useRef, useState } from 'react'

/* Cinta con textos en bucle (3 repeticiones x 2 para el translateX(-50%) sin costura).
   Al cambiar de textos se funde (.swap, 350 ms). */
export function MqTrack({ items }: { items: string[] }) {
  const [shown, setShown] = useState(items)
  const [swap, setSwap] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setSwap(true)
    const t = setTimeout(() => { setShown(items); setSwap(false) }, 350)
    return () => clearTimeout(t)
  }, [items])
  const half = [...shown, ...shown, ...shown]
  return (
    <div className={'mq-track' + (swap ? ' swap' : '')}>
      {[...half, ...half].map((t, i) => <span key={i}>{t}</span>)}
    </div>
  )
}

export function Marquee({ items }: { items: string[] }) {
  return <div className="mq" aria-label="Novedades"><MqTrack items={items} /></div>
}
