# Wok & Fuego · Bar y Cocina

One-page de un restaurante chino y bar de cócteles en Barranco, Lima: hero con disco giratorio de platos, "Arma tu mesa" con bandeja y total, carta en libro 3D pinneado al scroll, reserva con ticket/QR y WhatsApp, carrusel de cócteles ligado al scroll, promos, mood semanal y banda gigante. Precios en soles (S/).

- `app/`: sitio en producción (Vite + React 19 + TypeScript + Tailwind v4 + Motion + lucide-react)
  - `src/data/`: platos, carta, cócteles, promos y datos del local (editables)
  - `src/components/`: un componente por sección; `src/hooks/` y `src/lib/fx.ts` (canvas de brasas, vapor y llama)
- `design/mockup.html`: diseño aprobado (fuente de verdad visual)
- `assets/img/`: imágenes originales; `tools/`: scripts de generación; `docs/spec.md`: especificación

```bash
cd app
npm install
npm run dev       # http://127.0.0.1:5230
npm run build
npm run preview   # http://127.0.0.1:5231
```

Depuración: `?noloader`, `?section=<id>&at=0..1`, `?noauto`, `?reduced`.

GitHub Pages: `.github/workflows/deploy.yml` compila con `VITE_BASE=/<repo>/` en cada push a `main`.

Demo: el formulario de reserva no envía datos; el número de WhatsApp (`wa.me/51XXXXXXXXX`) es un placeholder (`src/data/site.ts`).
