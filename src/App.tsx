import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Página do programa (site público)
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const EpisodesPage = lazy(() => import('@/pages/public/EpisodesPage'))
const EpisodePage = lazy(() => import('@/pages/public/EpisodePage'))
const GuestPage = lazy(() => import('@/pages/public/GuestPage'))
const AboutPage = lazy(() => import('@/pages/public/AboutPage'))

// Autenticação (layout em branco)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))

// Estúdio
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const EpisodesAdminPage = lazy(() => import('@/pages/app/EpisodesAdminPage'))
const EpisodeEditorPage = lazy(() => import('@/pages/app/EpisodeEditorPage'))
const AudiencePage = lazy(() => import('@/pages/app/AudiencePage'))
const GuestsAdminPage = lazy(() => import('@/pages/app/GuestsAdminPage'))
const DistributionPage = lazy(() => import('@/pages/app/DistributionPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/app/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div
      className="flex h-screen w-full items-center justify-center"
      style={{ backgroundColor: 'var(--tx-body-bg)' }}
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Onda — Podcast & Áudio'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Página do programa */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/episodios" element={<EpisodesPage />} />
          <Route path="/episodio/:slug" element={<EpisodePage />} />
          <Route path="/convidado/:slug" element={<GuestPage />} />
          <Route path="/sobre" element={<AboutPage />} />
        </Route>

        {/* Autenticação */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        {/* Estúdio */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="episodios" element={<EpisodesAdminPage />} />
          <Route path="episodios/:id" element={<EpisodeEditorPage />} />
          <Route path="audiencia" element={<AudiencePage />} />
          <Route path="convidados" element={<GuestsAdminPage />} />
          <Route path="distribuicao" element={<DistributionPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
