import { useState, type CSSProperties, type ImgHTMLAttributes, type ReactNode } from 'react'
import { D, type DishKey } from '../data/menu'
import { img } from '../lib/env'

/* Imagen rota: se oculta con .img-x y queda visible el respaldo dibujado en CSS.
   (Como en el mockup aprobado, el respaldo sigue debajo de la imagen cargada:
   el plato blanco dibujado forma el borde de los platos.) */
export function useImgState() {
  const [fail, setFail] = useState(false)
  return {
    wrap: fail ? ' img-fail' : '',
    img: fail ? 'img-x' : undefined,
    on: { onError: () => setFail(true) },
  }
}

type ImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>

/** Plato redondo con respaldo dibujado del color del plato. size 's' = variante de 320 px. */
export function Dish({ k, alt = '', size = 'l', priority, className = '', ...rest }: { k: DishKey; alt?: string; size?: 's' | 'l'; priority?: boolean; className?: string } & ImgProps) {
  const d = D[k]
  return <DishImg file={d.img} c={d.c} alt={alt} size={size} priority={priority} className={className} {...rest} />
}

export function DishImg({ file, c, alt = '', size = 'l', priority, className = '', ...rest }: { file?: string; c: string; alt?: string; size?: 's' | 'l'; priority?: boolean; className?: string } & ImgProps) {
  const s = useImgState()
  return (
    <div className={`dish${file ? '' : ' nofile'}${s.wrap}${className ? ' ' + className : ''}`} style={{ '--c': c } as CSSProperties}>
      {file && (
        <img
          src={img(size === 's' ? file + '-s' : file)}
          alt={alt}
          width={size === 's' ? 320 : 1000}
          height={size === 's' ? 320 : 1000}
          loading={priority ? undefined : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          className={s.img}
          {...rest}
          {...s.on}
        />
      )}
    </div>
  )
}

/** Foto con respaldo en degradado (.fb.ph) */
export function Photo({ name, alt = '', c = '#ff5a1f', w, h, children, ...rest }: { name: string; alt?: string; c?: string; w?: number; h?: number; children?: ReactNode } & ImgProps) {
  const s = useImgState()
  return (
    <div className={`fb ph${s.wrap}`} style={{ '--c': c } as CSSProperties}>
      <img src={img(name)} alt={alt} width={w} height={h} loading="lazy" decoding="async" className={s.img} {...rest} {...s.on} />
      {children}
    </div>
  )
}
