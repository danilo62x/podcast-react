import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  COUNTRY_STATS,
  DISTRIBUTIONS,
  EPISODES,
  GUESTS,
  MONTHLY_DOWNLOADS,
  MONTHLY_SUBSCRIBERS,
  PLATFORM_STATS,
  SEASONS,
  SPONSORS,
} from '@/data/mock'
import { slugify } from '@/data/query'
import type {
  Chapter,
  CountryStat,
  Distribution,
  Episode,
  Guest,
  PlatformStat,
  Season,
  SeriesPoint,
  Sponsor,
  TranscriptLine,
} from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

const cloneEpisode = (e: Episode): Episode => ({
  ...e,
  blocks: e.blocks.map((b) => ({ ...b, items: b.items ? [...b.items] : undefined })),
  chapters: e.chapters.map((c) => ({ ...c })),
  transcript: e.transcript.map((t) => ({ ...t })),
  guestIds: [...e.guestIds],
  tags: [...e.tags],
  retention: [...e.retention],
})

export type NewEpisodeInput = Partial<Omit<Episode, 'id'>> & { title: string }

interface PodcastState {
  episodes: Episode[]
  guests: Guest[]
  sponsors: Sponsor[]
  seasons: Season[]
  platformStats: PlatformStat[]
  countryStats: CountryStat[]
  distributions: Distribution[]
  monthlyDownloads: SeriesPoint[]
  monthlySubscribers: SeriesPoint[]

  // Episódios
  addEpisode: (data: NewEpisodeInput) => Episode
  updateEpisode: (id: number, patch: Partial<Episode>) => void
  removeEpisode: (id: number) => void
  duplicateEpisode: (id: number) => Episode | undefined
  publishEpisode: (id: number) => void
  scheduleEpisode: (id: number, isoDate: string) => void
  unpublishEpisode: (id: number) => void

  // Capítulos
  addChapter: (episodeId: number, title: string, startSec: number) => void
  updateChapter: (episodeId: number, chapterId: number, patch: Partial<Chapter>) => void
  /** Arrastar o marcador na forma de onda — mantém a ordem por `startSec`. */
  moveChapter: (episodeId: number, chapterId: number, startSec: number) => void
  removeChapter: (episodeId: number, chapterId: number) => void

  // Transcrição
  updateTranscriptLine: (episodeId: number, lineId: number, patch: Partial<TranscriptLine>) => void
  removeTranscriptLine: (episodeId: number, lineId: number) => void

  // Convidados
  addGuest: (data: Omit<Guest, 'id' | 'episodeIds'>) => Guest
  updateGuest: (id: number, patch: Partial<Guest>) => void
  removeGuest: (id: number) => void

  // Patrocinadores
  updateSponsor: (id: number, patch: Partial<Sponsor>) => void
  toggleSponsorEpisode: (sponsorId: number, episodeId: number) => void

  reset: () => void
}

const seed = () => ({
  episodes: EPISODES.map(cloneEpisode),
  guests: GUESTS.map((g) => ({ ...g, links: g.links.map((l) => ({ ...l })), episodeIds: [...g.episodeIds] })),
  sponsors: SPONSORS.map((s) => ({ ...s, episodeIds: [...s.episodeIds] })),
  seasons: SEASONS.map((s) => ({ ...s })),
  platformStats: PLATFORM_STATS.map((p) => ({ ...p })),
  countryStats: COUNTRY_STATS.map((c) => ({ ...c })),
  distributions: DISTRIBUTIONS.map((d) => ({ ...d })),
  monthlyDownloads: MONTHLY_DOWNLOADS.map((p) => ({ ...p })),
  monthlySubscribers: MONTHLY_SUBSCRIBERS.map((p) => ({ ...p })),
})

/** Mantém os convidados coerentes com os episódios depois de qualquer mudança. */
function withGuestLinks(guests: Guest[], episodes: Episode[]): Guest[] {
  return guests.map((g) => ({
    ...g,
    episodeIds: episodes.filter((e) => e.guestIds.includes(g.id)).map((e) => e.id),
  }))
}

export const usePodcastStore = create<PodcastState>()(
  persist(
    (set, get) => ({
      ...seed(),

      // ---- Episódios ----
      addEpisode(data) {
        const episodes = get().episodes
        const season = data.season ?? Math.max(...get().seasons.map((s) => s.number))
        const episode: Episode = {
          id: nextId(episodes),
          slug: data.slug || slugify(data.title),
          number: data.number ?? Math.max(0, ...episodes.map((e) => e.number)) + 1,
          season,
          title: data.title,
          subtitle: data.subtitle ?? '',
          coverSeed: data.coverSeed ?? (slugify(data.title) || 'novo-episodio'),
          durationSec: data.durationSec ?? 1800,
          publishedAt: data.publishedAt ?? new Date().toISOString(),
          scheduledAt: data.scheduledAt ?? null,
          status: data.status ?? 'rascunho',
          blocks: data.blocks ?? [{ type: 'paragraph', text: '' }],
          chapters: data.chapters ?? [{ id: 1, title: 'Abertura', startSec: 0 }],
          transcript: data.transcript ?? [],
          guestIds: data.guestIds ?? [],
          tags: data.tags ?? [],
          explicit: data.explicit ?? false,
          downloads: 0,
          uniqueListeners: 0,
          completionRate: 0,
          retention: [],
        }
        const next = [...episodes, episode]
        set({ episodes: next, guests: withGuestLinks(get().guests, next) })
        return episode
      },
      updateEpisode(id, patch) {
        const episodes = get().episodes.map((e) => (e.id === id ? { ...e, ...patch } : e))
        set({ episodes, guests: withGuestLinks(get().guests, episodes) })
      },
      removeEpisode(id) {
        const episodes = get().episodes.filter((e) => e.id !== id)
        set({
          episodes,
          guests: withGuestLinks(get().guests, episodes),
          sponsors: get().sponsors.map((s) => ({
            ...s,
            episodeIds: s.episodeIds.filter((eid) => eid !== id),
          })),
        })
      },
      duplicateEpisode(id) {
        const original = get().episodes.find((e) => e.id === id)
        if (!original) return undefined
        const episodes = get().episodes
        const copy: Episode = {
          ...cloneEpisode(original),
          id: nextId(episodes),
          number: Math.max(0, ...episodes.map((e) => e.number)) + 1,
          slug: `${original.slug}-copia`,
          title: `${original.title} (cópia)`,
          status: 'rascunho',
          scheduledAt: null,
          publishedAt: new Date().toISOString(),
          downloads: 0,
          uniqueListeners: 0,
          completionRate: 0,
          retention: [],
        }
        const next = [...episodes, copy]
        set({ episodes: next, guests: withGuestLinks(get().guests, next) })
        return copy
      },
      publishEpisode(id) {
        get().updateEpisode(id, {
          status: 'publicado',
          scheduledAt: null,
          publishedAt: new Date().toISOString(),
        })
      },
      scheduleEpisode(id, isoDate) {
        get().updateEpisode(id, { status: 'agendado', scheduledAt: isoDate, publishedAt: isoDate })
      },
      unpublishEpisode(id) {
        get().updateEpisode(id, { status: 'rascunho', scheduledAt: null })
      },

      // ---- Capítulos ----
      addChapter(episodeId, title, startSec) {
        const episode = get().episodes.find((e) => e.id === episodeId)
        if (!episode) return
        const chapter: Chapter = {
          id: nextId(episode.chapters),
          title,
          startSec: Math.max(0, Math.min(Math.round(startSec), episode.durationSec)),
        }
        get().updateEpisode(episodeId, {
          chapters: [...episode.chapters, chapter].sort((a, b) => a.startSec - b.startSec),
        })
      },
      updateChapter(episodeId, chapterId, patch) {
        const episode = get().episodes.find((e) => e.id === episodeId)
        if (!episode) return
        get().updateEpisode(episodeId, {
          chapters: episode.chapters.map((c) => (c.id === chapterId ? { ...c, ...patch } : c)),
        })
      },
      moveChapter(episodeId, chapterId, startSec) {
        const episode = get().episodes.find((e) => e.id === episodeId)
        if (!episode) return
        const clamped = Math.max(0, Math.min(Math.round(startSec), episode.durationSec - 1))
        get().updateEpisode(episodeId, {
          chapters: episode.chapters
            .map((c) => (c.id === chapterId ? { ...c, startSec: clamped } : c))
            .sort((a, b) => a.startSec - b.startSec),
        })
      },
      removeChapter(episodeId, chapterId) {
        const episode = get().episodes.find((e) => e.id === episodeId)
        if (!episode) return
        get().updateEpisode(episodeId, {
          chapters: episode.chapters.filter((c) => c.id !== chapterId),
        })
      },

      // ---- Transcrição ----
      updateTranscriptLine(episodeId, lineId, patch) {
        const episode = get().episodes.find((e) => e.id === episodeId)
        if (!episode) return
        get().updateEpisode(episodeId, {
          transcript: episode.transcript.map((l) => (l.id === lineId ? { ...l, ...patch } : l)),
        })
      },
      removeTranscriptLine(episodeId, lineId) {
        const episode = get().episodes.find((e) => e.id === episodeId)
        if (!episode) return
        get().updateEpisode(episodeId, {
          transcript: episode.transcript.filter((l) => l.id !== lineId),
        })
      },

      // ---- Convidados ----
      addGuest(data) {
        const guest: Guest = {
          ...data,
          id: nextId(get().guests),
          slug: data.slug || slugify(data.name),
          episodeIds: [],
        }
        set({ guests: [...get().guests, guest] })
        return guest
      },
      updateGuest(id, patch) {
        set({ guests: get().guests.map((g) => (g.id === id ? { ...g, ...patch } : g)) })
      },
      removeGuest(id) {
        const episodes = get().episodes.map((e) => ({
          ...e,
          guestIds: e.guestIds.filter((gid) => gid !== id),
        }))
        set({ episodes, guests: get().guests.filter((g) => g.id !== id) })
      },

      // ---- Patrocinadores ----
      updateSponsor(id, patch) {
        set({ sponsors: get().sponsors.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
      },
      toggleSponsorEpisode(sponsorId, episodeId) {
        set({
          sponsors: get().sponsors.map((s) =>
            s.id === sponsorId
              ? {
                  ...s,
                  episodeIds: s.episodeIds.includes(episodeId)
                    ? s.episodeIds.filter((id) => id !== episodeId)
                    : [...s.episodeIds, episodeId].sort((a, b) => a - b),
                }
              : s
          ),
        })
      },

      reset() {
        set({ ...seed() })
      },
    }),
    { name: 'pc-data' }
  )
)
