import { useTranslation } from 'react-i18next'
import { sponsorRevenue } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatCompact, formatCurrency, formatNumber } from '@/lib/format'
import type { Sponsor } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import { AdSlotPill } from './StatusPill'

interface Props {
  sponsor: Sponsor
  onEdit?: (sponsor: Sponsor) => void
}

/** Linha de patrocinador com o espaço do anúncio e o faturamento estimado. */
export default function SponsorRow({ sponsor, onEdit }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  return (
    <div className="surface-card flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
      <img
        src={pcImage(sponsor.logoSeed, 120, 120)}
        alt=""
        className="h-12 w-12 shrink-0 rounded-lg object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-semibold text-heading">{sponsor.name}</p>
          <AdSlotPill slot={sponsor.slot} />
        </div>
        <p className="mt-1 text-xs text-muted">
          {t('sponsors.inEpisodes', { count: sponsor.episodeIds.length })}
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-4 text-right sm:w-72">
        <div className="min-w-0">
          <dt className="truncate text-[11px] text-muted">{t('sponsors.impressions')}</dt>
          <dd className="text-sm font-semibold text-heading">
            {formatCompact(sponsor.impressions, lang)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="truncate text-[11px] text-muted">{t('sponsors.cpm')}</dt>
          <dd className="text-sm font-semibold text-heading">{formatNumber(sponsor.cpm, lang)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="truncate text-[11px] text-muted">{t('sponsors.revenue')}</dt>
          <dd className="text-sm font-semibold text-success-600">
            {formatCurrency(sponsorRevenue(sponsor), lang)}
          </dd>
        </div>
      </dl>

      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(sponsor)}
          className="focus-ring inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="edit" size={14} />
          {t('common.edit')}
        </button>
      )}
    </div>
  )
}
