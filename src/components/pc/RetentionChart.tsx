import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { biggestRetentionDrop } from '@/data/query'
import { formatClock, formatPercent } from '@/lib/format'

interface Props {
  /** 20 pontos, 0..1, decrescentes. */
  retention: number[]
  durationSec: number
  height?: number
}

const W = 100
const H = 40

/**
 * Curva de retenção dentro do episódio como gráfico de área, com o ponto de
 * maior queda anotado — é ali que as pessoas param de ouvir.
 */
export default function RetentionChart({ retention, durationSec, height = 200 }: Props) {
  const { t, i18n } = useTranslation()

  const geometry = useMemo(() => {
    if (retention.length < 2) return null
    const step = W / (retention.length - 1)
    const points = retention.map((v, i) => ({ x: i * step, y: H - v * H }))
    const line = points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')
    const area = `0,${H} ${line} ${W},${H}`
    return { points, line, area }
  }, [retention])

  const drop = useMemo(
    () => biggestRetentionDrop(retention, durationSec),
    [retention, durationSec]
  )

  if (!geometry) {
    return <p className="py-10 text-center text-sm text-muted">{t('audience.noRetention')}</p>
  }

  const dropPoint = drop ? geometry.points[drop.index] : null
  const labelOnLeft = dropPoint ? dropPoint.x > W * 0.6 : false

  return (
    <div>
      <div className="relative w-full" style={{ height }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="pc-retention" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#465fff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#465fff" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line
              key={g}
              x1="0"
              x2={W}
              y1={H - g * H}
              y2={H - g * H}
              stroke="currentColor"
              strokeWidth="0.2"
              className="text-gray-300 dark:text-gray-700"
              strokeDasharray="1 1"
            />
          ))}
          <polygon points={geometry.area} fill="url(#pc-retention)" />
          <polyline
            points={geometry.line}
            fill="none"
            stroke="#465fff"
            strokeWidth="0.7"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
          {dropPoint && (
            <>
              <line
                x1={dropPoint.x}
                x2={dropPoint.x}
                y1="0"
                y2={H}
                stroke="#f04438"
                strokeWidth="0.4"
                strokeDasharray="1.5 1.5"
                vectorEffect="non-scaling-stroke"
              />
              <circle cx={dropPoint.x} cy={dropPoint.y} r="0.9" fill="#f04438" />
            </>
          )}
        </svg>

        {dropPoint && drop && (
          <div
            className="pointer-events-none absolute top-2"
            style={{
              left: `${dropPoint.x}%`,
              transform: labelOnLeft ? 'translateX(calc(-100% - 6px))' : 'translateX(6px)',
            }}
          >
            <span className="inline-block max-w-[11rem] rounded-lg bg-error-50 px-2.5 py-1.5 text-[11px] leading-tight font-medium text-error-600 shadow-theme-xs dark:bg-error-500/20 dark:text-error-400">
              {t('audience.dropAt', {
                time: formatClock(drop.atSec),
                delta: formatPercent(drop.delta, i18n.language),
              })}
            </span>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-muted">
        <span>{formatClock(0)}</span>
        <span>{formatClock(Math.round(durationSec / 2))}</span>
        <span>{formatClock(durationSec)}</span>
      </div>
    </div>
  )
}
