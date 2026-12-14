import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { IMG, RM } from './lib/env'

const root = document.documentElement
if (RM) root.classList.add('rm')
/* Fondos CSS con la base del despliegue (GitHub Pages sirve en /<repo>/) */
for (const [k, f] of [['grain', 'grain.webp'], ['embers', 'embers.webp'], ['paper1', 'paper-1.webp'], ['paper2', 'paper-2.webp']])
  root.style.setProperty(`--u-${k}`, `url("${IMG}${f}")`)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
