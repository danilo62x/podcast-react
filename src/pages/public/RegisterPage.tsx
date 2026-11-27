import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import AuthShell from './AuthShell'

export default function RegisterPage() {
  const { t } = useTranslation()
  usePageTitle(t('auth.registerTitle'))
  const [name, setName] = useState('')
  const [showName, setShowName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [loading, setLoading] = useState(false)

  const register = useAuthStore((s) => s.register)
  const notify = useUiStore((s) => s.notifySuccess)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    const ok = await register(name, email, password)
    setLoading(false)
    if (!ok) return
    notify(t('auth.registerSuccess'))
    navigate('/app')
  }

  const control =
    'h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900'

  return (
    <AuthShell
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
      footer={
        <>
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="font-medium text-brand-500 hover:text-brand-600">
            {t('auth.loginLink')}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-heading" htmlFor="name">
            {t('auth.name')}
          </label>
          <input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={control}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-heading" htmlFor="show">
            {t('auth.showName')}
          </label>
          <input
            id="show"
            value={showName}
            onChange={(e) => setShowName(e.target.value)}
            className={control}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-heading" htmlFor="remail">
            {t('auth.email')}
          </label>
          <input
            id="remail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={control}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-heading" htmlFor="rpassword">
            {t('auth.password')}
          </label>
          <input
            id="rpassword"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={control}
          />
        </div>

        <label className="flex items-start gap-2 text-sm text-body">
          <input
            type="checkbox"
            required
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-themed accent-brand-500"
          />
          <span className="min-w-0">{t('auth.terms')}</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="focus-ring flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
        >
          {t('auth.registerCta')}
        </button>
      </form>
    </AuthShell>
  )
}
