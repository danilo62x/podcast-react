import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { pcImage } from '@/data/mock'
import { formatDate, formatDurationLong, formatNumber } from '@/lib/format'
import type { Episode } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import PlayButton from './PlayButton'
import { CountdownBadge, EpisodeStatusPill, ExplicitPill } from './StatusPill'

interface Props {
  episode: Episode
  /** `grid` para cartão com capa; `row` para linha compacta em lista. */
  layout?: 'grid' | 'row'
  showStatus?: boolean
}

export default function EpisodeCard({ episode, layout = 'grid', showStatus = false }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  const meta = (
    <>
      <span className="inline-flex items-center gap-1">
        <IconBase name="clock" size={13} />
        {formatDurationLong(episode.durationSec)}
      </span>
      <span className="inline-flex items-center gap-1">
        <IconBase name="calendar" size={13} />
        {formatDate(episode.publishedAt, lang)}
      </span>
      {episode.status === 'publicado' && (
        <span className="inline-flex items-center gap-1">
          <IconBase name="headphones" size={13} />
          {formatNumber(episode.downloads, lang)}
        </span>
      )}
    </>
  )

  if (layout === 'row') {
    return (
      <div className="surface-card flex items-center gap-4 rounded-xl border p-4">
        <img
          src={pcImage(episode.coverSeed, 160, 160)}
          alt=""
          className="hidden h-16 w-16 shrink-0 rounded-lg object-cover sm:block"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
            {t('episode.seasonEpisode', { season: episode.season, number: episode.number })}
          </p>
          <Link
            to={`/episodio/${episode.slug}`}
            className="mt-0.5 block truncate text-sm font-semibold text-heading hover:text-brand-600"
          >
            {episode.title}
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">{meta}</div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {showStatus && <EpisodeStatusPill status={episode.status} />}
          {episode.status === 'publicado' && <PlayButton episode={episode} size="sm" variant="ghost" />}
        </div>
      </div>
    )
  }

  return (
    <article className="surface-card flex flex-col overflow-hidden rounded-2xl border shadow-theme-sm transition hover:shadow-theme-md">
      <div className="relative">
        <Link to={`/episodio/${episode.slug}`}>
          <img
            src={pcImage(episode.coverSeed, 640, 400)}
            alt={episode.title}
            className="h-44 w-full object-cover"
            loading="lazy"
          />
        </Link>
        {episode.status === 'publicado' && (
          <div className="absolute right-3 bottom-3">
            <PlayButton episode={episode} size="md" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-gray-900/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            {t('episode.seasonEpisode', { season: episode.season, number: episode.number })}
          </span>
          {episode.explicit && <ExplicitPill />}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {showStatus && (
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <EpisodeStatusPill status={episode.status} />
            {episode.status === 'agendado' && episode.scheduledAt && (
              <CountdownBadge scheduledAt={episode.scheduledAt} />
            )}
          </div>
        )}
        <h3 className="text-base font-semibold text-heading">
          <Link to={`/episodio/${episode.slug}`} className="hover:text-brand-600">
            {episode.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{episode.subtitle}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">{meta}</div>
      </div>
    </article>
  )
}
