import { motion, type HTMLMotionProps } from 'motion/react'
import { EASE_ARR, RM } from '../lib/env'

/* Aparición al entrar en viewport (opacity + translateY 24px, .7s, una sola vez).
   Con movimiento reducido se muestra directamente. */
const TAGS = { div: motion.div, li: motion.li, aside: motion.aside, h2: motion.h2, header: motion.header }
type Tag = keyof typeof TAGS

export function Reveal({ as = 'div', delay = 0, ...rest }: { as?: Tag; delay?: number } & HTMLMotionProps<'div'>) {
  const C = TAGS[as] as typeof motion.div
  if (RM) return <C {...rest} />
  return (
    <C
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -6% 0px', amount: 0.06 }}
      transition={{ duration: 0.7, ease: EASE_ARR, delay: delay / 1000 }}
      {...rest}
    />
  )
}
