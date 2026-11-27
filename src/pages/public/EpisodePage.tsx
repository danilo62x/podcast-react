import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { usePlayerStore } from '@/stores/player'
import { episodeBySlug, guestsOf, relatedEpisodes } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatClock, formatDate, formatDurationLong, formatNumber, formatPercent } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import Waveform from '@/components/pc/Waveform'
import ChapterList from '@/components/pc/ChapterList'
import TranscriptView from '@/components/pc/TranscriptView'
import BlockView from '@/components/pc/BlockView'
import EpisodeCard from '@/components/pc/EpisodeCard'
import GuestCard from '@/components/pc/GuestCard'
import PlayButton from '@/components/pc/PlayButton'
import { ExplicitPill } from '@/components/pc/StatusPill'

export default function EpisodePage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { slug = '' } = useParams()

  const episodes = usePodcastStore((s) => s.episodes)
  const guests = usePodcastStore((s) => s.guests)

  const playerEpisodeId = usePlayerStore((s) => s.episodeId)
  const positionSec = usePlayerStore((s) => s.positionSec)
  const speed = usePlayerStore((s) => s.speed)
  const load = usePlayerStore((s) => s.load)
  const seek = usePlayerStore((s) => s.seek)
  const skip = usePlayerStore((s) => s.skip)
  const cycleSpeed = usePlayerStore((s) => s.cycleSpeed)

  const episode = useMemo(() => episodeBySlug(episodes, slug), [episodes, slug])
  usePageTitle(episode?.title)

  const related = useMemo(
    () => (episode ? relatedEpisodes(episodes, episode, 3) : []),
    [episodes, episode]
  )

  if (!episode || episode.status !== 'publicado') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon="mic"
          title={t('episode.notFoundTitle')}
          description={t('episode.notFoundDesc')}
          action={
            <Link
              to="/episodios"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="arrow-right" size={16} />
              {t('episode.backToList')}
            </Link>
          }
        />
      </div>
    )
  }

  const isCurrent = playerEpisodeId === episode.id
  const position = isCurrent ? positionSec : 0
  const episodeGuests = guestsOf(guests, episode)

  /** Salta a posição — carrega o episódio na barra global se ele ainda não estiver lá. */
  const jumpTo = (sec: number) => {
    if (!isCurrent) load(episode.id, episode.durationSec, true)
    seek(sec)
  }

  return (
    <div>
      {/* ---- Cabeçalho ---- */}
      <section className="border-b border-themed">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
            <img
              src={pcImage(episode.coverSeed, 480, 480)}
              alt={episode.title}
              className="aspect-square w-full max-w-[220px] rounded-2xl object-cover shadow-theme-md"
            />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  {t('episode.seasonEpisode', { season: episode.season, number: episode.number })}
                </span>
                {episode.explicit && <ExplicitPill />}
              </div>

              <h1 className="mt-3 text-2xl font-bold text-heading sm:text-title-sm">{episode.title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-muted">{episode.subtitle}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <IconBase name="clock" size={14} />
                  {formatDurationLong(episode.durationSec)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconBase name="calendar" size={14} />
                  {t('episode.publishedOn', { date: formatDate(episode.publishedAt, lang) })}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconBase name="headphones" size={14} />
                  {formatNumber(episode.downloads, lang)} {t('episode.downloads').toLowerCase()}
                </span>
              </div>

              {/* Player do episódio — espelha a barra fixa do rodapé. */}
              <div className="surface-card mt-6 rounded-2xl border p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <PlayButton episode={episode} withLabel />
                  <button
                    type="button"
                    onClick={() => (isCurrent ? skip(-15) : jumpTo(0))}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <IconBase name="skip-back" size={16} />
                    15s
                  </button>
                  <button
                    type="button"
                    onClick={() => (isCurrent ? skip(15) : jumpTo(15))}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <IconBase name="skip-forward" size={16} />
                    15s
                  </button>
                  <button
                    type="button"
                    onClick={cycleSpeed}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <IconBase name="gauge" size={16} />
                    {speed}x
                  </button>
                  <span className="ml-auto font-mono text-xs text-muted tabular-nums">
                    {formatClock(position)} / {formatClock(episode.durationSec)}
                  </span>
                </div>

                <div className="mt-4">
                  <Waveform
                    seed={episode.slug}
                    durationSec={episode.durationSec}
                    positionSec={position}
                    bars={120}
                    height={56}
                    onSeek={jumpTo}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Conteúdo ---- */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-10">
            <div>
              <h2 className="text-lg font-semibold text-heading">{t('episode.about')}</h2>
              <div className="mt-4">
                <BlockView blocks={episode.blocks} />
              </div>
              {episode.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-muted">{t('episode.tags')}:</span>
                  {episode.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-body dark:bg-gray-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h2 className="text-lg font-semibold text-heading">{t('episode.transcript')}</h2>
              <p className="mt-1 mb-4 text-sm text-muted">{t('episode.transcriptHint')}</p>
              <TranscriptView transcript={episode.transcript} positionSec={position} onSelect={jumpTo} />
            </div>

            {related.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-heading">{t('episode.related')}</h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((r) => (
                    <EpisodeCard key={r.id} episode={r} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ---- Coluna lateral ---- */}
          <aside className="min-w-0 space-y-6">
            <div className="surface-card rounded-2xl border p-5">
              <h3 className="text-sm font-semibold text-heading">{t('episode.chapters')}</h3>
              <p className="mt-1 mb-3 text-xs text-muted">{t('episode.chaptersHint')}</p>
              <ChapterList
                chapters={episode.chapters}
                durationSec={episode.durationSec}
                positionSec={position}
                onSelect={jumpTo}
              />
            </div>

            {episodeGuests.length > 0 && (
              <div className="surface-card rounded-2xl border p-5">
                <h3 className="mb-3 text-sm font-semibold text-heading">{t('episode.guests')}</h3>
                <div className="space-y-2">
                  {episodeGuests.map((guest) => (
                    <GuestCard key={guest.id} guest={guest} compact />
                  ))}
                </div>
              </div>
            )}

            <div className="surface-card rounded-2xl border p-5">
              <h3 className="mb-3 text-sm font-semibold text-heading">{t('audience.title')}</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{t('episode.downloads')}</dt>
                  <dd className="font-semibold text-heading">{formatNumber(episode.downloads, lang)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{t('episode.listeners')}</dt>
                  <dd className="font-semibold text-heading">
                    {formatNumber(episode.uniqueListeners, lang)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{t('episode.completion')}</dt>
                  <dd className="font-semibold text-heading">
                    {formatPercent(episode.completionRate, lang)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{t('episode.duration')}</dt>
                  <dd className="font-semibold text-heading">{formatDurationLong(episode.durationSec)}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
