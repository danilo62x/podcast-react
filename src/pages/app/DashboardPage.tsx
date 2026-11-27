import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import {
  averageCompletion,
  downloadsByDay,
  publishedEpisodes,
  scheduledEpisodes,
  topEpisodes,
  totalUniqueListeners,
} from '@/data/query'
import { formatCompact, formatDateTime, formatNumber, formatPercent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/pc/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import EpisodeCard from '@/components/pc/EpisodeCard'
import { CountdownBadge } from '@/components/pc/StatusPill'

const DAYS = 30

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('dashboard.title'))

  const episodes = usePodcastStore((s) => s.episodes)
  const monthlyDownloads = usePodcastStore((s) => s.monthlyDownloads)
  const monthlySubscribers = usePodcastStore((s) => s.monthlySubscribers)

  const published = useMemo(() => publishedEpisodes(episodes), [episodes])
  const daily = useMemo(() => downloadsByDay(published, DAYS), [published])
  const top = useMemo(() => topEpisodes(episodes, 5), [episodes])
  const upcoming = useMemo(() => scheduledEpisodes(episodes), [episodes])

  const monthValue = monthlyDownloads.length ? monthlyDownloads[monthlyDownloads.length - 1].value : 0
  const previousValue = monthlyDownloads.length > 1 ? monthlyDownloads[monthlyDownloads.length - 2].value : 0
  const monthDelta = previousValue ? (monthValue - previousValue) / previousValue : 0
  const subscribers = monthlySubscribers.length ? monthlySubscribers[monthlySubscribers.length - 1].value : 0

  const maxTop = Math.max(1, ...top.map((e) => e.downloads))

  return (
    <div>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={t('dashboard.kpi.monthDownloads')}
          value={formatCompact(monthValue, lang)}
          hint={t('dashboard.kpi.monthDownloadsHint')}
          icon="download"
          accent="brand"
          trend={monthDelta >= 0 ? 'up' : 'down'}
          trendValue={formatPercent(Math.abs(monthDelta), lang)}
        />
        <KpiCard
          title={t('dashboard.kpi.listeners')}
          value={formatCompact(totalUniqueListeners(published), lang)}
          hint={t('dashboard.kpi.listenersHint')}
          icon="headphones"
          accent="info"
        />
        <KpiCard
          title={t('dashboard.kpi.completion')}
          value={formatPercent(averageCompletion(published), lang)}
          hint={t('dashboard.kpi.completionHint')}
          icon="activity"
          accent="success"
        />
        <KpiCard
          title={t('dashboard.kpi.subscribers')}
          value={formatNumber(subscribers, lang)}
          hint={t('dashboard.kpi.subscribersHint')}
          icon="mail"
          accent="warning"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.charts.daily')}</h2>
            <p className="text-xs text-muted">{t('dashboard.charts.dailyHint', { count: DAYS })}</p>
          </div>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={280}
              series={[{ name: t('dashboard.charts.dailySeries'), data: daily.map((p) => p.value) }]}
              options={{
                xaxis: { categories: daily.map((p) => p.label), tickAmount: 8 },
                fill: { type: 'gradient', gradient: { shadeIntensity: 0.4, opacityFrom: 0.4, opacityTo: 0.05 } },
              }}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.charts.monthly')}</h2>
            <p className="text-xs text-muted">{t('dashboard.charts.monthlyHint')}</p>
          </div>
          <div className="mt-4">
            <ApexChart
              type="bar"
              height={280}
              series={[{ name: t('dashboard.charts.dailySeries'), data: monthlyDownloads.map((p) => p.value) }]}
              options={{
                xaxis: { categories: monthlyDownloads.map((p) => p.label) },
                plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="surface-card rounded-2xl border p-5">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.topEpisodes')}</h2>
          <ul className="mt-4 space-y-4">
            {top.map((episode) => (
              <li key={episode.id}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <Link
                    to={`/app/episodios/${episode.id}`}
                    className="min-w-0 truncate font-medium text-body hover:text-brand-600"
                  >
                    {episode.number}. {episode.title}
                  </Link>
                  <span className="shrink-0 text-xs text-muted tabular-nums">
                    {formatNumber(episode.downloads, lang)}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{ width: `${(episode.downloads / maxTop) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.upcoming')}</h2>
          {upcoming.length === 0 ? (
            <EmptyState
              icon="calendar-clock"
              title={t('dashboard.noUpcoming')}
              action={
                <Link
                  to="/app/episodios"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
                >
                  {t('dashboard.scheduleOne')}
                </Link>
              }
            />
          ) : (
            <ul className="mt-4 space-y-3">
              {upcoming.map((episode) => (
                <li
                  key={episode.id}
                  className="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
                      {t('episode.seasonEpisode', { season: episode.season, number: episode.number })}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-heading">{episode.title}</p>
                    <p className="mt-1 text-xs text-muted">
                      {episode.scheduledAt ? formatDateTime(episode.scheduledAt, lang) : '—'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {episode.scheduledAt && <CountdownBadge scheduledAt={episode.scheduledAt} />}
                    <Link
                      to={`/app/episodios/${episode.id}`}
                      title={t('dashboard.openEpisode')}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
                    >
                      <IconBase name="edit" size={15} />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {published.slice(0, 3).map((episode) => (
          <EpisodeCard key={episode.id} episode={episode} showStatus />
        ))}
      </div>
    </div>
  )
}
