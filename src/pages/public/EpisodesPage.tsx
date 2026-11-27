import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { filterEpisodes, publishedEpisodes, type EpisodeFilters } from '@/data/query'
import EpisodeCard from '@/components/pc/EpisodeCard'
import EmptyState from '@/components/ui/EmptyState'
import Pagination from '@/components/ui/Pagination'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import IconBase from '@/components/ui/IconBase'

const PER_PAGE = 9

export default function EpisodesPage() {
  const { t } = useTranslation()
  usePageTitle(t('episodes.title'))

  const episodes = usePodcastStore((s) => s.episodes)
  const seasons = usePodcastStore((s) => s.seasons)
  const guests = usePodcastStore((s) => s.guests)
  const [params, setParams] = useSearchParams()

  const [term, setTerm] = useState('')
  const [season, setSeason] = useState<string>(params.get('temporada') ?? 'all')
  const [guestId, setGuestId] = useState<string>('all')
  const [duration, setDuration] = useState<NonNullable<EpisodeFilters['duration']>>('all')
  const [sort, setSort] = useState<NonNullable<EpisodeFilters['sort']>>('recentes')
  const [page, setPage] = useState(1)

  const published = useMemo(() => publishedEpisodes(episodes), [episodes])

  const rows = useMemo(
    () =>
      filterEpisodes(published, {
        term,
        season: season === 'all' ? 'all' : Number(season),
        guestId: guestId === 'all' ? 'all' : Number(guestId),
        duration,
        sort,
      }),
    [published, term, season, guestId, duration, sort]
  )

  useEffect(() => setPage(1), [term, season, guestId, duration, sort])

  // A temporada escolhida vira endereço, para o link da home funcionar.
  useEffect(() => {
    const next = new URLSearchParams(params)
    if (season === 'all') next.delete('temporada')
    else next.set('temporada', season)
    setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [season])

  const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE))
  const pageRows = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const hasFilters = Boolean(term) || season !== 'all' || guestId !== 'all' || duration !== 'all'

  const clearFilters = () => {
    setTerm('')
    setSeason('all')
    setGuestId('all')
    setDuration('all')
    setSort('recentes')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
          {t('episodes.eyebrow')}
        </p>
        <h1 className="mt-2 text-title-sm font-bold text-heading">{t('episodes.title')}</h1>
        <p className="mt-2 text-sm text-muted">{t('episodes.subtitle')}</p>
      </header>

      <div className="mt-8">
        <FilterBar
          search={term}
          onSearch={setTerm}
          searchPlaceholder={t('episodes.searchPlaceholder')}
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="x" size={14} />
                {t('common.clear')}
              </button>
            ) : undefined
          }
        >
          <FilterSelect value={season} onChange={setSeason} label={t('episodes.season')}>
            <option value="all">{t('episodes.allSeasons')}</option>
            {seasons.map((s) => (
              <option key={s.number} value={String(s.number)}>
                {t('episode.season', { season: s.number })} — {s.title}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect value={guestId} onChange={setGuestId} label={t('episodes.guest')}>
            <option value="all">{t('episodes.allGuests')}</option>
            {guests.map((g) => (
              <option key={g.id} value={String(g.id)}>
                {g.name}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            value={duration}
            onChange={(v) => setDuration(v as NonNullable<EpisodeFilters['duration']>)}
            label={t('episodes.duration')}
          >
            {(['all', 'curto', 'medio', 'longo'] as const).map((d) => (
              <option key={d} value={d}>
                {t(`episodes.durations.${d}`)}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            value={sort}
            onChange={(v) => setSort(v as NonNullable<EpisodeFilters['sort']>)}
            label={t('episodes.sort')}
          >
            {(['recentes', 'antigos', 'populares', 'longos', 'curtos'] as const).map((s) => (
              <option key={s} value={s}>
                {t(`episodes.sorts.${s}`)}
              </option>
            ))}
          </FilterSelect>
        </FilterBar>

        <p className="mb-5 text-sm text-muted">{t('episodes.count', { count: rows.length })}</p>

        {pageRows.length === 0 ? (
          <div className="surface-card rounded-2xl border">
            <EmptyState
              icon="mic"
              title={t('episodes.emptyTitle')}
              description={t('episodes.emptyDesc')}
              action={
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
                >
                  {t('common.clear')}
                </button>
              }
            />
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pageRows.map((episode) => (
                <EpisodeCard key={episode.id} episode={episode} />
              ))}
            </div>
            <div className="mt-10">
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
