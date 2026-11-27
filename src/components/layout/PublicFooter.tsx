import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { usePodcastStore } from '@/stores/podcast'
import { PLATFORM_ICON } from '@/components/pc/PlatformBars'

export default function PublicFooter() {
  const { t } = useTranslation()
  const distributions = usePodcastStore((s) => s.distributions)
  const year = new Date().getFullYear()

  return (
    <footer className="surface-card border-t border-themed">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <IconBase name="radio" size={18} />
              </span>
              <span className="text-lg font-bold text-heading">{t('brand')}</span>
            </Link>
            <p className="mt-4 text-sm text-muted">{t('footer.tagline')}</p>
          </div>

          <div className="flex flex-wrap gap-x-10 gap-y-2 text-sm">
            <Link to="/" className="text-muted transition hover:text-brand-600">
              {t('nav.home')}
            </Link>
            <Link to="/episodios" className="text-muted transition hover:text-brand-600">
              {t('nav.episodes')}
            </Link>
            <Link to="/sobre" className="text-muted transition hover:text-brand-600">
              {t('nav.about')}
            </Link>
            <Link to="/login" className="text-muted transition hover:text-brand-600">
              {t('nav.login')}
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p className="text-xs text-muted">
            © {year} {t('brand')}. {t('footer.rights')}
          </p>
          <div className="flex items-center gap-3">
            {distributions.map((d) => (
              <a
                key={d.platform}
                href={d.url}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={d.platform}
                title={d.platform}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
              >
                <IconBase name={PLATFORM_ICON[d.platform]} size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
