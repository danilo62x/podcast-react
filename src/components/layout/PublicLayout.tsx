import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import PublicNavbar from './PublicNavbar'
import PublicFooter from './PublicFooter'
import ToastStack from '@/components/ui/ToastStack'
import CookieBanner from '@/components/ui/CookieBanner'
import PlayerBar from '@/components/pc/PlayerBar'
import { usePlayerStore } from '@/stores/player'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

export default function PublicLayout() {
  // O player fica fora do <main> para continuar tocando ao trocar de rota.
  const hasPlayer = usePlayerStore((s) => s.episodeId !== null)

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <ScrollToTop />
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />

      {/* Espaço reservado para a barra fixa não cobrir o rodapé nem o banner. */}
      {hasPlayer && <div aria-hidden className="h-[72px] sm:h-[76px]" />}

      <PlayerBar />
      <ToastStack />
      <CookieBanner offsetPx={hasPlayer ? 72 : 0} />
    </div>
  )
}
