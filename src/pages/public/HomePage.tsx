import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { usePlayerStore } from '@/stores/player'
import { useUiStore } from '@/stores/ui'
import { episodesOfSeason, latestEpisode, publishedEpisodes } from '@/data/query'
import { HOSTS, pcImage } from '@/data/mock'
import { formatDate, formatDurationLong, formatNumber } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import EpisodeCard from '@/components/pc/EpisodeCard'
import PlayButton from '@/components/pc/PlayButton'
import Waveform from '@/components/pc/Waveform'
import { PLATFORM_ICON } from '@/components/pc/PlatformBars'

export default function HomePage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle()

  const episodes = usePodcastStore((s) => s.episodes)
  const seasons = usePodcastStore((s) => s.seasons)
  const distributions = usePodcastStore((s) => s.distributions)
  const monthlySubscribers = usePodcastStore((s) => s.monthlySubscribers)

  const playerEpisodeId = usePlayerStore((s) => s.episodeId)
  const positionSec = usePlayerStore((s) => s.positionSec)
  const notify = useUiStore((s) => s.notifySuccess)

  const [email, setEmail] = useState('')

  const published = useMemo(() => publishedEpisodes(episodes), [episodes])
  const latest = useMemo(() => latestEpisode(episodes), [episodes])
  const recent = published.slice(0, 6)

  const heroPosition = latest && playerEpisodeId === latest.id ? positionSec : 0
  const subscribers = monthlySubscribers.length ? monthlySubscribers[monthlySubscribers.length - 1].value : 0

  function subscribe(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    notify(t('home.newsletter.success'))
    setEmail('')
  }

  return (
    <div>
      {/* ---- Hero com o último episódio ---- */}
      {latest && (
        <section className="relative overflow-hidden border-b border-themed">
          <div className="absolute inset-0 -z-10">
            <img src={pcImage(latest.coverSeed, 1600, 900)} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm" />
          </div>

          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur">
                  <IconBase name="mic" size={13} />
                  {t('home.hero.eyebrow')} · {t('home.hero.badge', { count: published.length })}
                </p>
                <p className="mt-5 text-sm font-semibold text-brand-300">
                  {t('episode.seasonEpisode', { season: latest.season, number: latest.number })}
                </p>
                <h1 className="mt-2 text-3xl font-bold text-white sm:text-title-md lg:text-title-lg">
                  {latest.title}
                </h1>
                <p className="mt-4 max-w-2xl text-base text-white/80">{latest.subtitle}</p>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/70">
                  <span className="inline-flex items-center gap-1.5">
                    <IconBase name="clock" size={15} />
                    {formatDurationLong(latest.durationSec)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <IconBase name="calendar" size={15} />
                    {formatDate(latest.publishedAt, lang)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <IconBase name="list" size={15} />
                    {t('home.hero.chapters', { count: latest.chapters.length })}
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <PlayButton episode={latest} withLabel />
                  <Link
                    to={`/episodio/${latest.slug}`}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/30 px-5 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    <IconBase name="book-open" size={16} />
                    {t('home.hero.notes')}
                  </Link>
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <img
                  src={pcImage(latest.coverSeed, 640, 640)}
                  alt={latest.title}
                  className="aspect-square w-full rounded-xl object-cover"
                />
                <div className="mt-4">
                  <Waveform
                    seed={latest.slug}
                    durationSec={latest.durationSec}
                    positionSec={heroPosition}
                    bars={64}
                    height={40}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---- Temporadas ---- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
            {t('home.seasons.eyebrow')}
          </p>
          <h2 className="mt-2 text-title-sm font-bold text-heading">{t('home.seasons.title')}</h2>
          <p className="mt-2 text-sm text-muted">{t('home.seasons.subtitle')}</p>
        </header>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {seasons.map((season) => {
            const count = episodesOfSeason(published, season.number).length
            return (
              <article key={season.number} className="surface-card rounded-2xl border p-6 shadow-theme-sm">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name="layers" size={20} />
                </span>
                <p className="mt-4 text-xs font-medium text-muted">
                  {t('episode.season', { season: season.number })} · {season.year}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-heading">{season.title}</h3>
                <p className="mt-2 text-sm text-muted">{season.description}</p>
                <Link
                  to={`/episodios?temporada=${season.number}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  {t('home.seasons.open')} · {t('home.seasons.episodes', { count })}
                  <IconBase name="arrow-right" size={14} />
                </Link>
              </article>
            )
          })}
        </div>
      </section>

      {/* ---- Episódios recentes ---- */}
      <section className="border-y border-themed bg-gray-50/60 py-14 dark:bg-gray-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
                {t('home.recent.eyebrow')}
              </p>
              <h2 className="mt-2 text-title-sm font-bold text-heading">{t('home.recent.title')}</h2>
              <p className="mt-2 text-sm text-muted">{t('home.recent.subtitle')}</p>
            </div>
            <Link
              to="/episodios"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-white dark:hover:bg-gray-800"
            >
              {t('home.recent.all')}
              <IconBase name="arrow-right" size={15} />
            </Link>
          </header>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((episode) => (
              <EpisodeCard key={episode.id} episode={episode} />
            ))}
          </div>
        </div>
      </section>

      {/* ---- Apresentadores ---- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
            {t('home.hosts.eyebrow')}
          </p>
          <h2 className="mt-2 text-title-sm font-bold text-heading">{t('home.hosts.title')}</h2>
          <p className="mt-2 text-sm text-muted">{t('home.hosts.subtitle')}</p>
        </header>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {HOSTS.map((host) => (
            <article key={host.id} className="surface-card flex gap-4 rounded-2xl border p-5">
              <img src={host.avatar} alt={host.name} className="h-16 w-16 shrink-0 rounded-full object-cover" />
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-heading">{host.name}</h3>
                <p className="text-sm text-brand-600 dark:text-brand-400">{host.role}</p>
                <p className="mt-2 text-sm text-muted">{host.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---- Onde ouvir ---- */}
      <section className="border-t border-themed py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
              {t('home.platforms.eyebrow')}
            </p>
            <h2 className="mt-2 text-title-sm font-bold text-heading">{t('home.platforms.title')}</h2>
            <p className="mt-2 text-sm text-muted">{t('home.platforms.subtitle')}</p>
          </header>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {distributions.map((d) => (
              <a
                key={d.platform}
                href={d.url}
                target="_blank"
                rel="noreferrer noopener"
                className="surface-card flex items-center gap-3 rounded-xl border p-4 transition hover:shadow-theme-sm"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-body dark:bg-gray-800">
                  <IconBase name={PLATFORM_ICON[d.platform]} size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-heading">{d.platform}</span>
                  <span className="block truncate text-xs text-muted">
                    {t('home.platforms.followers', { count: d.followers })}
                  </span>
                </span>
                <IconBase name="external-link" size={16} className="shrink-0 text-muted" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Boletim ---- */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-brand-500 px-6 py-10 text-white sm:px-10">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div className="min-w-0">
              <h2 className="text-title-sm font-bold">{t('home.newsletter.title')}</h2>
              <p className="mt-2 text-sm text-white/85">{t('home.newsletter.subtitle')}</p>
              <p className="mt-4 text-xs text-white/70">
                {formatNumber(subscribers, lang)} {t('dashboard.kpi.subscribers').toLowerCase()} ·{' '}
                {t('home.newsletter.hint')}
              </p>
            </div>
            <form onSubmit={subscribe} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('home.newsletter.placeholder')}
                className="h-12 min-w-0 flex-1 rounded-lg border border-white/25 bg-white/10 px-4 text-sm text-white placeholder:text-white/60 focus:outline-none"
              />
              <button
                type="submit"
                className="h-12 shrink-0 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-white/90"
              >
                {t('home.newsletter.cta')}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
