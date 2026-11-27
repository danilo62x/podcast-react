import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { averageCompletion, publishedEpisodes, totalDownloads, totalUniqueListeners } from '@/data/query'
import { formatCompact, formatNumber, formatPercent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/pc/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import EmptyState from '@/components/ui/EmptyState'
import PlatformBars from '@/components/pc/PlatformBars'
import CountryList from '@/components/pc/CountryList'
import RetentionChart from '@/components/pc/RetentionChart'

export default function AudiencePage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('audience.title'))

  const episodes = usePodcastStore((s) => s.episodes)
  const platformStats = usePodcastStore((s) => s.platformStats)
  const countryStats = usePodcastStore((s) => s.countryStats)

  const published = useMemo(() => publishedEpisodes(episodes), [episodes])
  const byDownloads = useMemo(
    () => published.slice().sort((a, b) => b.downloads - a.downloads).slice(0, 10),
    [published]
  )

  const [selectedId, setSelectedId] = useState<number | null>(published[0]?.id ?? null)

  useEffect(() => {
    if (selectedId === null && published.length) setSelectedId(published[0].id)
    if (selectedId !== null && !published.some((e) => e.id === selectedId)) {
      setSelectedId(published[0]?.id ?? null)
    }
  }, [published, selectedId])

  const selected = published.find((e) => e.id === selectedId)

  if (published.length === 0) {
    return (
      <div>
        <PageHeader title={t('audience.title')} subtitle={t('audience.subtitle')} />
        <div className="surface-card rounded-2xl border">
          <EmptyState icon="chart" title={t('audience.emptyTitle')} description={t('audience.emptyDesc')} />
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={t('audience.title')} subtitle={t('audience.subtitle')} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={t('audience.kpi.downloads')}
          value={formatCompact(totalDownloads(published), lang)}
          icon="download"
          accent="brand"
        />
        <KpiCard
          title={t('audience.kpi.listeners')}
          value={formatCompact(totalUniqueListeners(published), lang)}
          icon="headphones"
          accent="info"
        />
        <KpiCard
          title={t('audience.kpi.completion')}
          value={formatPercent(averageCompletion(published), lang)}
          icon="activity"
          accent="success"
        />
        <KpiCard
          title={t('audience.kpi.episodes')}
          value={formatNumber(published.length, lang)}
          icon="mic"
          accent="warning"
        />
      </div>

      <div className="mt-6 surface-card rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-heading">{t('audience.byEpisode')}</h2>
          <p className="text-xs text-muted">{t('audience.byEpisodeHint')}</p>
        </div>
        <div className="mt-4">
          <ApexChart
            type="bar"
            height={360}
            series={[{ name: t('audience.downloads'), data: byDownloads.map((e) => e.downloads) }]}
            options={{
              plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '65%' } },
              xaxis: { categories: byDownloads.map((e) => `${e.number}. ${e.title}`) },
              yaxis: { labels: { maxWidth: 220 } },
            }}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="surface-card rounded-2xl border p-5">
          <h2 className="mb-5 text-base font-semibold text-heading">{t('audience.byPlatform')}</h2>
          <PlatformBars stats={platformStats} />
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <h2 className="mb-3 text-base font-semibold text-heading">{t('audience.byCountry')}</h2>
          <CountryList stats={countryStats} />
        </div>
      </div>

      <div className="mt-6 surface-card rounded-2xl border p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-heading">{t('audience.retention')}</h2>
            <p className="mt-1 text-xs text-muted">{t('audience.retentionHint')}</p>
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm text-muted">
            <span className="whitespace-nowrap">{t('audience.selectEpisode')}</span>
            <select
              value={selectedId ?? ''}
              onChange={(e) => setSelectedId(Number(e.target.value))}
              className="focus-ring max-w-[16rem] rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            >
              {published.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.number}. {e.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        {selected && (
          <>
            <div className="mt-6">
              <RetentionChart retention={selected.retention} durationSec={selected.durationSec} />
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-themed p-4">
                <dt className="text-xs text-muted">{t('audience.downloads')}</dt>
                <dd className="mt-1 text-lg font-semibold text-heading">
                  {formatNumber(selected.downloads, lang)}
                </dd>
              </div>
              <div className="rounded-xl border border-themed p-4">
                <dt className="text-xs text-muted">{t('audience.listeners')}</dt>
                <dd className="mt-1 text-lg font-semibold text-heading">
                  {formatNumber(selected.uniqueListeners, lang)}
                </dd>
              </div>
              <div className="rounded-xl border border-themed p-4">
                <dt className="text-xs text-muted">{t('audience.completion')}</dt>
                <dd className="mt-1 text-lg font-semibold text-heading">
                  {formatPercent(selected.completionRate, lang)}
                </dd>
              </div>
            </dl>
          </>
        )}
      </div>
    </div>
  )
}
