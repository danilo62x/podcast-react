import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { useUiStore } from '@/stores/ui'
import { episodeText } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatDate, formatDurationLong, formatNumber } from '@/lib/format'
import type { Episode, EpisodeStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import ModalBase from '@/components/ui/ModalBase'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import { CountdownBadge, EpisodeStatusPill } from '@/components/pc/StatusPill'

/** Data local no formato aceito por `<input type="datetime-local">`. */
function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`
}

export default function EpisodesAdminPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('episodesAdmin.title'))
  const navigate = useNavigate()

  const episodes = usePodcastStore((s) => s.episodes)
  const seasons = usePodcastStore((s) => s.seasons)
  const publishEpisode = usePodcastStore((s) => s.publishEpisode)
  const scheduleEpisode = usePodcastStore((s) => s.scheduleEpisode)
  const unpublishEpisode = usePodcastStore((s) => s.unpublishEpisode)
  const duplicateEpisode = usePodcastStore((s) => s.duplicateEpisode)
  const removeEpisode = usePodcastStore((s) => s.removeEpisode)
  const notify = useUiStore((s) => s.notifySuccess)

  const [term, setTerm] = useState('')
  const [status, setStatus] = useState<EpisodeStatus | 'all'>('all')
  const [season, setSeason] = useState<string>('all')

  const [scheduling, setScheduling] = useState<Episode | null>(null)
  const [scheduleAt, setScheduleAt] = useState('')
  const [removing, setRemoving] = useState<Episode | null>(null)

  const rows = useMemo(() => {
    const q = term.trim().toLowerCase()
    return episodes
      .filter((e) => {
        if (q && !episodeText(e).includes(q)) return false
        if (status !== 'all' && e.status !== status) return false
        if (season !== 'all' && e.season !== Number(season)) return false
        return true
      })
      .sort((a, b) => b.number - a.number)
  }, [episodes, term, status, season])

  const openSchedule = (episode: Episode) => {
    setScheduling(episode)
    setScheduleAt(toLocalInput(episode.scheduledAt ?? new Date(Date.now() + 86400000).toISOString()))
  }

  const confirmSchedule = () => {
    if (!scheduling || !scheduleAt) return
    scheduleEpisode(scheduling.id, new Date(scheduleAt).toISOString())
    notify(t('episodesAdmin.scheduled'))
    setScheduling(null)
  }

  const columns = useMemo<ColumnDef<Episode, unknown>[]>(
    () => [
      {
        id: 'episode',
        header: t('episodesAdmin.table.episode'),
        accessorFn: (row) => row.title,
        cell: ({ row }) => {
          const e = row.original
          return (
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={pcImage(e.coverSeed, 96, 96)}
                alt=""
                className="hidden h-10 w-10 shrink-0 rounded-lg object-cover sm:block"
              />
              <div className="min-w-0">
                <Link
                  to={`/app/episodios/${e.id}`}
                  className="block max-w-[16rem] truncate font-medium text-heading hover:text-brand-600"
                >
                  {e.number}. {e.title}
                </Link>
                <span className="block max-w-[16rem] truncate text-xs text-muted">{e.subtitle}</span>
              </div>
            </div>
          )
        },
      },
      {
        id: 'season',
        header: t('episodesAdmin.table.season'),
        accessorFn: (row) => row.season,
        cell: ({ row }) => <span className="text-muted tabular-nums">{row.original.season}</span>,
      },
      {
        id: 'duration',
        header: t('episodesAdmin.table.duration'),
        accessorFn: (row) => row.durationSec,
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-muted">{formatDurationLong(row.original.durationSec)}</span>
        ),
      },
      {
        id: 'downloads',
        header: t('episodesAdmin.table.downloads'),
        accessorFn: (row) => row.downloads,
        cell: ({ row }) => (
          <span className="tabular-nums text-muted">
            {row.original.status === 'publicado' ? formatNumber(row.original.downloads, lang) : '—'}
          </span>
        ),
      },
      {
        id: 'date',
        header: t('episodesAdmin.table.date'),
        accessorFn: (row) => row.publishedAt,
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-muted">{formatDate(row.original.publishedAt, lang)}</span>
        ),
      },
      {
        id: 'status',
        header: t('episodesAdmin.table.status'),
        accessorFn: (row) => row.status,
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-2">
            <EpisodeStatusPill status={row.original.status} />
            {row.original.status === 'agendado' && row.original.scheduledAt && (
              <CountdownBadge scheduledAt={row.original.scheduledAt} />
            )}
          </div>
        ),
      },
      {
        id: 'actions',
        header: t('common.actions'),
        enableSorting: false,
        cell: ({ row }) => {
          const e = row.original
          return (
            <div className="flex items-center justify-end gap-1">
              <button
                type="button"
                title={t('episodesAdmin.open')}
                onClick={() => navigate(`/app/episodios/${e.id}`)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-brand-600"
              >
                <IconBase name="edit" size={15} />
              </button>
              {e.status !== 'publicado' ? (
                <button
                  type="button"
                  title={t('episodesAdmin.publish')}
                  onClick={() => {
                    publishEpisode(e.id)
                    notify(t('episodesAdmin.published'))
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-success-600"
                >
                  <IconBase name="upload" size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  title={t('episodesAdmin.unpublish')}
                  onClick={() => {
                    unpublishEpisode(e.id)
                    notify(t('episodesAdmin.unpublished'))
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-warning-600"
                >
                  <IconBase name="file-text" size={15} />
                </button>
              )}
              <button
                type="button"
                title={t('episodesAdmin.schedule')}
                onClick={() => openSchedule(e)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-brand-600"
              >
                <IconBase name="calendar-clock" size={15} />
              </button>
              <button
                type="button"
                title={t('episodesAdmin.duplicate')}
                onClick={() => {
                  duplicateEpisode(e.id)
                  notify(t('episodesAdmin.duplicated'))
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-brand-600"
              >
                <IconBase name="copy" size={15} />
              </button>
              <button
                type="button"
                title={t('common.remove')}
                onClick={() => setRemoving(e)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
              >
                <IconBase name="trash" size={15} />
              </button>
            </div>
          )
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, t]
  )

  return (
    <div>
      <PageHeader
        title={t('episodesAdmin.title')}
        subtitle={t('episodesAdmin.subtitle')}
        action={
          <Link
            to="/app/episodios/novo"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('episodesAdmin.new')}
          </Link>
        }
      />

      <FilterBar search={term} onSearch={setTerm} searchPlaceholder={t('episodesAdmin.searchPlaceholder')}>
        <FilterSelect
          value={status}
          onChange={(v) => setStatus(v as EpisodeStatus | 'all')}
          label={t('common.status')}
        >
          <option value="all">{t('episodesAdmin.allStatus')}</option>
          {(['rascunho', 'agendado', 'publicado'] as const).map((s) => (
            <option key={s} value={s}>
              {t(`episodeStatuses.${s}`)}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect value={season} onChange={setSeason} label={t('episodesAdmin.table.season')}>
          <option value="all">{t('episodesAdmin.allSeasons')}</option>
          {seasons.map((s) => (
            <option key={s.number} value={String(s.number)}>
              {t('episode.season', { season: s.number })}
            </option>
          ))}
        </FilterSelect>
      </FilterBar>

      {rows.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="mic"
            title={t('episodesAdmin.emptyTitle')}
            description={t('episodesAdmin.emptyDesc')}
            action={
              <Link
                to="/app/episodios/novo"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="plus" size={16} />
                {t('episodesAdmin.new')}
              </Link>
            }
          />
        </div>
      ) : (
        <DataTable columns={columns} data={rows} pageSize={10} searchable={false} />
      )}

      {/* ---- Agendar ---- */}
      <ModalBase
        open={scheduling !== null}
        onClose={() => setScheduling(null)}
        title={t('episodesAdmin.scheduleTitle')}
        subtitle={scheduling?.title}
        footer={(close) => (
          <>
            <button
              type="button"
              onClick={close}
              className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={confirmSchedule}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {t('common.save')}
            </button>
          </>
        )}
      >
        <label className="block text-sm font-medium text-heading" htmlFor="schedule-at">
          {t('episodesAdmin.scheduleDate')}
        </label>
        <input
          id="schedule-at"
          type="datetime-local"
          value={scheduleAt}
          onChange={(e) => setScheduleAt(e.target.value)}
          className="focus-ring mt-2 w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
        />
        <p className="mt-2 text-xs text-muted">{t('episodesAdmin.scheduleHint')}</p>
      </ModalBase>

      {/* ---- Excluir ---- */}
      <ModalBase
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={t('episodesAdmin.confirmRemove')}
        subtitle={removing?.title}
        footer={(close) => (
          <>
            <button
              type="button"
              onClick={close}
              className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (removing) removeEpisode(removing.id)
                notify(t('episodesAdmin.removed'))
                setRemoving(null)
              }}
              className="rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-error-600"
            >
              {t('common.remove')}
            </button>
          </>
        )}
      >
        <p className="text-sm text-muted">{t('episodesAdmin.confirmRemoveDesc')}</p>
      </ModalBase>
    </div>
  )
}
