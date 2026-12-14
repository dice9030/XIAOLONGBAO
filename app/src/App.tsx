import { useCallback, useState } from 'react'
import { MQ } from './data/site'
import { OrderProvider } from './context/OrderContext'
import { ResProvider } from './context/ResContext'
import { UIProvider } from './context/UIContext'
import { useScrollSpy } from './hooks/useScrollSpy'
import { usePageLayout } from './hooks/usePageLayout'
import { SKIP_LOADER } from './lib/env'
import { Ambiente } from './components/Ambiente'
import { Antojo } from './components/Antojo'
import { Carta } from './components/Carta'
import { Cocteles } from './components/Cocteles'
import { Footer } from './components/Footer'
import { Giant } from './components/Giant'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Loader } from './components/Loader'
import { Marquee } from './components/Marquee'
import { Mesa } from './components/Mesa'
import { Mood } from './components/Mood'
import { PlanDialog } from './components/PlanDialog'
import { DishDialog } from './components/DishDialog'
import { Promos } from './components/Promos'
import { Reserva } from './components/Reserva'
import { Toast } from './components/Toast'

function Page() {
  const [heroOn, setHeroOn] = useState(SKIP_LOADER)
  const onLoaded = useCallback(() => setHeroOn(true), [])
  const { mq, nav } = useScrollSpy()
  usePageLayout()
  return (
    <>
      <div className="grain" aria-hidden="true" />
      {!SKIP_LOADER && <Loader onDone={onLoaded} />}
      <Header nav={nav} />
      <Marquee items={MQ[mq]} />
      <main>
        <Hero on={heroOn} />
        <Mesa />
        <Antojo />
        <Ambiente />
        <Carta />
        <Reserva />
        <Cocteles />
        <Promos />
        <Mood />
        <Giant />
      </main>
      <Footer />
      <PlanDialog />
      <DishDialog />
      <Toast />
    </>
  )
}

export default function App() {
  return (
    <UIProvider>
      <OrderProvider>
        <ResProvider>
          <Page />
        </ResProvider>
      </OrderProvider>
    </UIProvider>
  )
}
