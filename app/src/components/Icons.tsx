import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'

/* Íconos (lucide-react) con el tamaño y trazo del diseño (.i = 1em, trazo 2.2) */
const p = { className: 'i', 'aria-hidden': true, focusable: false } as const
export const IArrow = () => <ArrowRight {...p} />
export const ILeft = () => <ChevronLeft {...p} />
export const IRight = () => <ChevronRight {...p} />
export const IPlus = () => <Plus {...p} />
export const IMinus = () => <Minus {...p} />
export const IExt = () => <ArrowUpRight {...p} />
export const IX = () => <X {...p} />
/* WhatsApp: lucide no incluye logos de marca, se dibuja con el mismo trazo */
export const IWa = () => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" />
    <path d="M9 9.5c.3 2 2.5 4.2 4.5 4.5l1.2-1.2 1.8.8c-.3 1.2-1.2 1.9-2.4 1.8-3-.3-6-3.3-6.3-6.3-.1-1.2.6-2.1 1.8-2.4l.8 1.8z" />
  </svg>
)
/* Círculo con flecha de los botones */
export const Ic = ({ children = <IArrow /> }: { children?: React.ReactNode }) => <span className="ic">{children}</span>
