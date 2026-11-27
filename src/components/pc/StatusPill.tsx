import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { countdownTo } from '@/data/query'
import type { AdSlot, EpisodeStatus, FeedState } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const STATUS_COLOR: Record<EpisodeStatus, Color> = {
  rascunho: 'gray',
  agendado: 'warning',
  publicado: 'success',
}

export function EpisodeStatusPill({ status }: { status: EpisodeStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={STATUS_COLOR[status]} dot>
      {t(`episodeStatuses.${status}`)}
    </Badge>
  )
}

const SLOT_COLOR: Record<AdSlot, Color> = {
  'pre-roll': 'brand',
  'mid-roll': 'warning',
  'pos-roll': 'gray',
}

export function AdSlotPill({ slot }: { slot: AdSlot }) {
  const { t } = useTranslation()
  return <Badge color={SLOT_COLOR[slot]}>{t(`adSlots.${slot}`)}</Badge>
}

const FEED_COLOR: Record<FeedState, Color> = {
  ativo: 'success',
  pendente: 'warning',
  erro: 'error',
}

export function FeedStatePill({ state }: { state: FeedState }) {
  const { t } = useTranslation()
  return (
    <Badge color={FEED_COLOR[state]} dot>
      {t(`feedStates.${state}`)}
    </Badge>
  )
}

export function ExplicitPill() {
  const { t } = useTranslation()
  return (
    <Badge color="error" icon="alert-triangle">
      {t('episode.explicit')}
    </Badge>
  )
}

/**
 * Contagem regressiva derivada de `scheduledAt` — atualiza a cada minuto e
 * limpa o temporizador ao desmontar.
 */
export function CountdownBadge({ scheduledAt }: { scheduledAt: string }) {
  const { t } = useTranslation()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(id)
  }, [])

  const c = countdownTo(scheduledAt, now)
  const label =
    c.total <= 0
      ? t('episode.countdownNow')
      : c.days > 0
        ? t('episode.countdownDays', { days: c.days, hours: c.hours })
        : t('episode.countdownHours', { hours: c.hours, minutes: c.minutes })

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-50 px-2.5 py-1 text-xs font-medium text-warning-700 dark:bg-warning-500/15 dark:text-warning-500">
      <IconBase name="calendar-clock" size={13} />
      {label}
    </span>
  )
}
