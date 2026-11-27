import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { episodesOfGuest, guestBySlug } from '@/data/query'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import EpisodeCard from '@/components/pc/EpisodeCard'

export default function GuestPage() {
  const { t } = useTranslation()
  const { slug = '' } = useParams()

  const episodes = usePodcastStore((s) => s.episodes)
  const guests = usePodcastStore((s) => s.guests)

  const guest = useMemo(() => guestBySlug(guests, slug), [guests, slug])
  usePageTitle(guest?.name)

  const guestEpisodes = useMemo(
    () => (guest ? episodesOfGuest(episodes, guest.id) : []),
    [episodes, guest]
  )

  if (!guest) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon="users"
          title={t('guest.notFoundTitle')}
          description={t('guest.notFoundDesc')}
          action={
            <Link
              to="/episodios"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="arrow-right" size={16} />
              {t('guest.back')}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="min-w-0">
          <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
            <img
              src={guest.avatar}
              alt={guest.name}
              className="h-24 w-24 rounded-full object-cover"
            />
            <p className="mt-5 text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
              {t('guest.eyebrow')}
            </p>
            <h1 className="mt-1 text-xl font-bold text-heading">{guest.name}</h1>
            <p className="text-sm text-muted">{guest.role}</p>
            <p className="mt-4 text-sm leading-relaxed text-body">{guest.bio}</p>

            {guest.links.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">
                  {t('guest.links')}
                </h2>
                <div className="mt-3 flex flex-col gap-2">
                  {guest.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                    >
                      <IconBase name="external-link" size={15} className="shrink-0" />
                      <span className="truncate">{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted">
              <IconBase name="mic" size={14} />
              {t('guest.episodeCount', { count: guestEpisodes.length })}
            </p>
          </div>
        </aside>

        <section className="min-w-0">
          <h2 className="text-lg font-semibold text-heading">{t('guest.episodes')}</h2>
          {guestEpisodes.length === 0 ? (
            <div className="surface-card mt-4 rounded-2xl border">
              <EmptyState icon="mic" title={t('episodes.emptyTitle')} description={t('episodes.emptyDesc')} />
            </div>
          ) : (
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {guestEpisodes.map((episode) => (
                <EpisodeCard key={episode.id} episode={episode} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
