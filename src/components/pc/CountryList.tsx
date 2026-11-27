import { useTranslation } from 'react-i18next'
import { downloadsByCountry } from '@/data/query'
import { formatNumber, formatPercent } from '@/lib/format'
import type { CountryStat } from '@/data/types'

interface Props {
  stats: CountryStat[]
  limit?: number
}

/** Downloads por país, com a barra proporcional atrás do nome. */
export default function CountryList({ stats, limit }: Props) {
  const { i18n } = useTranslation()
  const rows = downloadsByCountry(stats).slice(0, limit ?? stats.length)
  const max = Math.max(1, ...rows.map((r) => r.downloads))

  return (
    <ul className="flex flex-col gap-1">
      {rows.map((row) => (
        <li key={row.country} className="relative overflow-hidden rounded-lg">
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 bg-brand-50 dark:bg-brand-500/10"
            style={{ width: `${(row.downloads / max) * 100}%` }}
          />
          <div className="relative flex items-center justify-between gap-3 px-3 py-2 text-sm">
            <span className="min-w-0 truncate font-medium text-body">{row.country}</span>
            <span className="shrink-0 text-xs text-muted tabular-nums">
              {formatNumber(row.downloads, i18n.language)} · {formatPercent(row.share, i18n.language)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
