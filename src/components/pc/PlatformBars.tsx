import { useTranslation } from 'react-i18next'
import { downloadsByPlatform } from '@/data/query'
import { formatNumber, formatPercent } from '@/lib/format'
import type { PlatformName, PlatformStat } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  stats: PlatformStat[]
}

export const PLATFORM_ICON: Record<PlatformName, string> = {
  Spotify: 'spotify',
  Apple: 'apple',
  Google: 'globe',
  YouTube: 'youtube',
  Site: 'rss',
}

const PLATFORM_COLOR: Record<PlatformName, string> = {
  Spotify: 'bg-success-500',
  Apple: 'bg-gray-500',
  Google: 'bg-blue-light-500',
  YouTube: 'bg-error-500',
  Site: 'bg-brand-500',
}

/** Downloads por plataforma como barras horizontais. */
export default function PlatformBars({ stats }: Props) {
  const { i18n } = useTranslation()
  const rows = downloadsByPlatform(stats)
  const max = Math.max(1, ...rows.map((r) => r.downloads))

  return (
    <ul className="flex flex-col gap-4">
      {rows.map((row) => (
        <li key={row.platform}>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex min-w-0 items-center gap-2 text-body">
              <IconBase name={PLATFORM_ICON[row.platform]} size={16} className="text-muted" />
              <span className="truncate font-medium">{row.platform}</span>
            </span>
            <span className="shrink-0 text-xs text-muted">
              {formatNumber(row.downloads, i18n.language)} · {formatPercent(row.share, i18n.language)}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className={`h-full rounded-full ${PLATFORM_COLOR[row.platform]}`}
              style={{ width: `${(row.downloads / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
