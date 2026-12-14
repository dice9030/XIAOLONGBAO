import { useEffect, useRef } from 'react'
import { FLOOR, zoneName } from '../data/site'
import { useRes } from '../context/ResContext'
import { useUI } from '../context/UIContext'
import { scrollToEl } from '../lib/env'
import { IX } from './Icons'

/* Plano 3D de la sala (dialog modal): elegir una zona la marca en la reserva. */
export function PlanDialog() {
  const { planOpen, setPlan, toast } = useUI()
  const { rs, set } = useRes()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (planOpen && !d.open) d.showModal()
    if (!planOpen && d.open) d.close()
  }, [planOpen])
  return (
    <dialog className="plan" ref={ref} aria-labelledby="planT" onClose={() => setPlan(false)} onClick={e => { if (e.target === ref.current) setPlan(false) }}>
      <div className="plan-h">
        <h3 id="planT">Elige tu zona</h3>
        <button className="arw" type="button" aria-label="Cerrar" style={{ color: '#fff' }} onClick={() => setPlan(false)}><IX /></button>
      </div>
      <div className="plan-stage">
        <div className="floor">
          {FLOOR.map(([k, n, x, y, w, h]) => (
            <button key={k} type="button" className={'pz' + (rs.zone === k ? ' on' : '')} aria-pressed={rs.zone === k}
              style={{ left: x + '%', top: y + '%', width: w + '%', height: h + '%' }}
              onClick={() => {
                set({ zone: k }); setPlan(false); toast('Zona elegida: ' + zoneName(k))
                const r = document.getElementById('reserva')!.getBoundingClientRect()
                if (r.top > innerHeight || r.bottom < 0) scrollToEl('#reserva')
              }}
            >{n}</button>
          ))}
        </div>
      </div>
      <p>Vista previa de la sala. Toca una zona para elegirla en tu reserva.</p>
    </dialog>
  )
}
