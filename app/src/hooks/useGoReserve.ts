import { useRes } from '../context/ResContext'
import { RM, scrollToEl } from '../lib/env'

/** "Pedir con mi reserva": baja a la reserva y destaca el pre-pedido. */
export function useGoReserve() {
  const { preoRef } = useRes()
  return (e: React.MouseEvent) => {
    e.preventDefault()
    scrollToEl('#reserva')
    setTimeout(() => preoRef.current?.animate([{ background: '#FFC21A55' }, { background: '#00000030' }], { duration: 1200 }), RM ? 0 : 700)
  }
}
