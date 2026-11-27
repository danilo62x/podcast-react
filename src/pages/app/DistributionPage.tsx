import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { useUiStore } from '@/stores/ui'
import { publishedEpisodes, totalSponsorRevenue } from '@/data/query'
import { SHOW } from '@/data/mock'
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format'
import type { AdSlot, Sponsor } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import IconBase from '@/components/ui/IconBase'
import ModalBase from '@/components/ui/ModalBase'
import RssPreview from '@/components/pc/RssPreview'
import SponsorRow from '@/components/pc/SponsorRow'
import { PLATFORM_ICON } from '@/components/pc/PlatformBars'
import { FeedStatePill } from '@/components/pc/StatusPill'

const control = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

export default function DistributionPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('distribution.title'))

  const episodes = usePodcastStore((s) => s.episodes)
  const distributions = usePodcastStore((s) => s.distributions)
  const sponsors = usePodcastStore((s) => s.sponsors)
  const updateSponsor = usePodcastStore((s) => s.updateSponsor)
  const toggleSponsorEpisode = usePodcastStore((s) => s.toggleSponsorEpisode)
  const notify = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)

  const [editing, setEditing] = useState<Sponsor | null>(null)
  const published = useMemo(() => publishedEpisodes(episodes), [episodes])

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(SHOW.feedUrl)
      notify(t('distribution.copied'))
    } catch {
      notifyError(t('distribution.copyFailed'))
    }
  }

  return (
    <div>
      <PageHeader title={t('distribution.title')} subtitle={t('distribution.subtitle')} />

      {/* ---- Feed ---- */}
      <div className="surface-card rounded-2xl border p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-warning-50 text-warning-600 dark:bg-warning-500/15">
            <IconBase name="rss" size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-heading">{t('distribution.feedTitle')}</p>
            <p className="mt-0.5 truncate font-mono text-xs text-muted">{SHOW.feedUrl}</p>
            <p className="mt-1 text-xs text-muted">{t('distribution.feedHint')}</p>
          </div>
          <button
            type="button"
            onClick={copyUrl}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="copy" size={15} />
            {t('distribution.copyUrl')}
          </button>
        </div>
      </div>

      {/* ---- Prévia do XML ---- */}
      <div className="mt-6">
        <RssPreview episodes={episodes} limit={3} />
      </div>

      {/* ---- Plataformas ---- */}
      <div className="mt-6 surface-card rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-heading">{t('distribution.platforms')}</h2>
          <p className="text-xs text-muted">{t('distribution.platformsHint')}</p>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {distributions.map((d) => (
            <div key={d.platform} className="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-body dark:bg-gray-800">
                <IconBase name={PLATFORM_ICON[d.platform]} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-heading">{d.platform}</p>
                  <FeedStatePill state={d.state} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {t('distribution.followers')}: {formatNumber(d.followers, lang)} ·{' '}
                  {t('distribution.lastSync')}: {formatDateTime(d.lastSyncAt, lang)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => notify(t('distribution.resynced'))}
                  title={t('distribution.resync')}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
                >
                  <IconBase name="refresh-cw" size={15} />
                </button>
                <a
                  href={d.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  title={t('distribution.open')}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
                >
                  <IconBase name="external-link" size={15} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- Patrocinadores ---- */}
      <div className="mt-6 surface-card rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-heading">{t('distribution.sponsors')}</h2>
            <p className="mt-1 text-xs text-muted">{t('distribution.sponsorsHint')}</p>
          </div>
          <p className="text-sm font-semibold text-success-600">
            {t('sponsors.totalRevenue')}: {formatCurrency(totalSponsorRevenue(sponsors), lang)}
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {sponsors.map((sponsor) => (
            <SponsorRow key={sponsor.id} sponsor={sponsor} onEdit={setEditing} />
          ))}
        </div>
      </div>

      {/* ---- Editar patrocinador ---- */}
      <ModalBase
        open={editing !== null}
        onClose={() => setEditing(null)}
        size="lg"
        title={t('sponsors.editTitle')}
        subtitle={editing?.name}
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
                notify(t('sponsors.saved'))
                setEditing(null)
              }}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {t('common.save')}
            </button>
          </>
        )}
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sp-name">
                  {t('sponsors.name')}
                </label>
                <input
                  id="sp-name"
                  value={editing.name}
                  onChange={(e) => {
                    updateSponsor(editing.id, { name: e.target.value })
                    setEditing({ ...editing, name: e.target.value })
                  }}
                  className={control}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sp-slot">
                  {t('sponsors.slot')}
                </label>
                <select
                  id="sp-slot"
                  value={editing.slot}
                  onChange={(e) => {
                    const slot = e.target.value as AdSlot
                    updateSponsor(editing.id, { slot })
                    setEditing({ ...editing, slot })
                  }}
                  className={control}
                >
                  {(['pre-roll', 'mid-roll', 'pos-roll'] as const).map((s) => (
                    <option key={s} value={s}>
                      {t(`adSlots.${s}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sp-cpm">
                {t('sponsors.cpmField')}
              </label>
              <input
                id="sp-cpm"
                type="number"
                min={0}
                value={editing.cpm}
                onChange={(e) => {
                  const cpm = Number(e.target.value)
                  updateSponsor(editing.id, { cpm })
                  setEditing({ ...editing, cpm })
                }}
                className={control}
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-heading">{t('sponsors.episodes')}</p>
              <div className="max-h-56 space-y-1 overflow-y-auto rounded-lg border border-themed p-2">
                {published.map((episode) => {
                  const checked = editing.episodeIds.includes(episode.id)
                  return (
                    <label
                      key={episode.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          toggleSponsorEpisode(editing.id, episode.id)
                          setEditing({
                            ...editing,
                            episodeIds: checked
                              ? editing.episodeIds.filter((id) => id !== episode.id)
                              : [...editing.episodeIds, episode.id],
                          })
                        }}
                        className="h-4 w-4 shrink-0 rounded border-themed accent-brand-500"
                      />
                      <span className="min-w-0 truncate text-body">
                        {episode.number}. {episode.title}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </ModalBase>
    </div>
  )
}
