import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { averageCompletion, publishedEpisodes, totalDownloads, totalUniqueListeners } from '@/data/query'
import { HOSTS, SHOW, pcImage } from '@/data/mock'
import { formatCompact, formatNumber, formatPercent } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import { AdSlotPill } from '@/components/pc/StatusPill'

const FAQ_KEYS = ['1', '2', '3', '4', '5', '6']

export default function AboutPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('about.title'))

  const episodes = usePodcastStore((s) => s.episodes)
  const sponsors = usePodcastStore((s) => s.sponsors)
  const [open, setOpen] = useState<string | null>('1')

  const published = useMemo(() => publishedEpisodes(episodes), [episodes])
  const kit = useMemo(
    () => ({
      downloads: totalDownloads(published),
      listeners: totalUniqueListeners(published),
      completion: averageCompletion(published),
      episodes: published.length,
    }),
    [published]
  )

  return (
    <div>
      {/* ---- Sobre o programa ---- */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
              {t('about.eyebrow')}
            </p>
            <h1 className="mt-2 text-title-sm font-bold text-heading">{t('about.title')}</h1>
            <p className="mt-3 text-base text-muted">{t('about.subtitle')}</p>
            <p className="mt-6 text-sm leading-relaxed text-body">{t('about.showText1')}</p>
            <p className="mt-4 text-sm leading-relaxed text-body">{t('about.showText2')}</p>

            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="surface-card rounded-xl border p-4">
                <dt className="text-xs text-muted">{t('settings.show.category')}</dt>
                <dd className="mt-1 text-sm font-semibold text-heading">
                  {SHOW.category} · {SHOW.subcategory}
                </dd>
              </div>
              <div className="surface-card rounded-xl border p-4">
                <dt className="text-xs text-muted">{t('settings.show.email')}</dt>
                <dd className="mt-1 text-sm font-semibold break-all text-heading">{SHOW.email}</dd>
              </div>
            </dl>
          </div>

          <div className="min-w-0">
            <img
              src={pcImage(SHOW.coverSeed, 640, 640)}
              alt={SHOW.name}
              className="aspect-square w-full rounded-2xl object-cover shadow-theme-md"
            />
          </div>
        </div>
      </section>

      {/* ---- Apresentadores ---- */}
      <section className="border-y border-themed bg-gray-50/60 py-12 dark:bg-gray-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="max-w-2xl">
            <h2 className="text-title-sm font-bold text-heading">{t('about.hostsTitle')}</h2>
            <p className="mt-2 text-sm text-muted">{t('about.hostsSubtitle')}</p>
          </header>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {HOSTS.map((host) => (
              <article key={host.id} className="surface-card flex gap-4 rounded-2xl border p-5">
                <img
                  src={host.avatar}
                  alt={host.name}
                  className="h-16 w-16 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-heading">{host.name}</h3>
                  <p className="text-sm text-brand-600 dark:text-brand-400">{host.role}</p>
                  <p className="mt-2 text-sm text-muted">{host.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Patrocínio / mídia kit ---- */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-2xl">
          <h2 className="text-title-sm font-bold text-heading">{t('about.sponsorTitle')}</h2>
          <p className="mt-2 text-sm text-muted">{t('about.sponsorSubtitle')}</p>
        </header>

        <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { key: 'downloads', value: formatCompact(kit.downloads, lang), icon: 'download' },
            { key: 'listeners', value: formatCompact(kit.listeners, lang), icon: 'headphones' },
            { key: 'completion', value: formatPercent(kit.completion, lang), icon: 'activity' },
            { key: 'episodes', value: formatNumber(kit.episodes, lang), icon: 'mic' },
          ].map((row) => (
            <div key={row.key} className="surface-card rounded-2xl border p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={row.icon} size={20} />
              </span>
              <dt className="mt-4 text-xs text-muted">{t(`about.kit.${row.key}`)}</dt>
              <dd className="mt-1 text-title-sm font-bold text-heading">{row.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {sponsors.map((sponsor) => (
            <span
              key={sponsor.id}
              className="surface-card inline-flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 text-sm"
            >
              <img src={pcImage(sponsor.logoSeed, 64, 64)} alt="" className="h-7 w-7 rounded-full object-cover" />
              <span className="font-medium text-body">{sponsor.name}</span>
              <AdSlotPill slot={sponsor.slot} />
            </span>
          ))}
        </div>

        <a
          href={`mailto:${SHOW.email}`}
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="mail" size={16} />
          {t('about.kit.cta')}
        </a>
      </section>

      {/* ---- FAQ ---- */}
      <section className="border-t border-themed py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <header className="text-center">
            <h2 className="text-title-sm font-bold text-heading">{t('about.faqTitle')}</h2>
            <p className="mt-2 text-sm text-muted">{t('about.faqSubtitle')}</p>
          </header>

          <div className="mt-8 space-y-3">
            {FAQ_KEYS.map((key) => {
              const isOpen = open === key
              return (
                <div key={key} className="surface-card overflow-hidden rounded-xl border">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : key)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="min-w-0 text-sm font-medium text-heading">{t(`about.faq.q${key}`)}</span>
                    <IconBase
                      name="chevron-down"
                      size={18}
                      className={`shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <p className="border-t border-themed px-5 py-4 text-sm leading-relaxed text-muted">
                      {t(`about.faq.a${key}`)}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
