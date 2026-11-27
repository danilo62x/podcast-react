import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Guest } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  guest: Guest
  compact?: boolean
}

export default function GuestCard({ guest, compact = false }: Props) {
  const { t } = useTranslation()

  if (compact) {
    return (
      <Link
        to={`/convidado/${guest.slug}`}
        className="surface-card flex items-center gap-3 rounded-xl border p-3 transition hover:shadow-theme-sm"
      >
        <img src={guest.avatar} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-heading">{guest.name}</span>
          <span className="block truncate text-xs text-muted">{guest.role}</span>
        </span>
      </Link>
    )
  }

  return (
    <article className="surface-card flex flex-col items-start rounded-2xl border p-5 shadow-theme-sm">
      <img src={guest.avatar} alt={guest.name} className="h-16 w-16 rounded-full object-cover" loading="lazy" />
      <h3 className="mt-4 text-base font-semibold text-heading">
        <Link to={`/convidado/${guest.slug}`} className="hover:text-brand-600">
          {guest.name}
        </Link>
      </h3>
      <p className="text-sm text-brand-600 dark:text-brand-400">{guest.role}</p>
      <p className="mt-3 line-clamp-3 text-sm text-muted">{guest.bio}</p>
      <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted">
        <IconBase name="mic" size={14} />
        {t('guest.episodeCount', { count: guest.episodeIds.length })}
      </p>
    </article>
  )
}
