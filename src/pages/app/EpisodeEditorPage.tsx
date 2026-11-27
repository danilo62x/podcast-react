import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { useUiStore } from '@/stores/ui'
import { episodeById, slugify } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatClock, formatDurationLong } from '@/lib/format'
import type { Block, Chapter, Episode, EpisodeStatus, TranscriptLine } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import IconBase from '@/components/ui/IconBase'
import SwitchToggle from '@/components/ui/SwitchToggle'
import EmptyState from '@/components/ui/EmptyState'
import ChapterMarkers from '@/components/pc/ChapterMarkers'
import BlockEditor from '@/components/pc/BlockEditor'
import Waveform from '@/components/pc/Waveform'

const control = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`
}

const emptyDraft = (season: number): Episode => ({
  id: 0,
  slug: '',
  number: 0,
  season,
  title: '',
  subtitle: '',
  coverSeed: 'novo-episodio',
  durationSec: 2400,
  publishedAt: new Date().toISOString(),
  scheduledAt: null,
  status: 'rascunho',
  blocks: [{ type: 'paragraph', text: '' }],
  chapters: [{ id: 1, title: 'Abertura', startSec: 0 }],
  transcript: [],
  guestIds: [],
  tags: [],
  explicit: false,
  downloads: 0,
  uniqueListeners: 0,
  completionRate: 0,
  retention: [],
})

export default function EpisodeEditorPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const navigate = useNavigate()

  const episodes = usePodcastStore((s) => s.episodes)
  const guests = usePodcastStore((s) => s.guests)
  const seasons = usePodcastStore((s) => s.seasons)
  const addEpisode = usePodcastStore((s) => s.addEpisode)
  const updateEpisode = usePodcastStore((s) => s.updateEpisode)
  const notify = useUiStore((s) => s.notifySuccess)

  const isNew = id === 'novo'
  const existing = useMemo(() => (isNew ? undefined : episodeById(episodes, Number(id))), [episodes, id, isNew])

  const [draft, setDraft] = useState<Episode>(() =>
    existing ? { ...existing } : emptyDraft(seasons[seasons.length - 1]?.number ?? 1)
  )
  const [tab, setTab] = useState(0)
  const [previewSec, setPreviewSec] = useState(0)
  const [tagInput, setTagInput] = useState('')
  const [trim, setTrim] = useState<[number, number]>([0, draft.durationSec])

  useEffect(() => {
    if (existing) {
      setDraft({ ...existing })
      setTrim([0, existing.durationSec])
      setPreviewSec(0)
    }
  }, [existing])

  usePageTitle(isNew ? t('editor.newTitle') : draft.title || t('editor.untitled'))

  const patch = (next: Partial<Episode>) => setDraft((d) => ({ ...d, ...next }))

  const save = () => {
    if (isNew) {
      const created = addEpisode({
        ...draft,
        title: draft.title || t('editor.untitled'),
        slug: draft.slug || slugify(draft.title || 'novo-episodio'),
      })
      notify(t('editor.created'))
      navigate(`/app/episodios/${created.id}`)
      return
    }
    updateEpisode(draft.id, draft)
    notify(t('editor.saved'))
  }

  // ---- Capítulos ----
  const moveChapter = (chapterId: number, startSec: number) =>
    patch({
      chapters: draft.chapters
        .map((c) =>
          c.id === chapterId
            ? { ...c, startSec: Math.max(0, Math.min(Math.round(startSec), draft.durationSec - 1)) }
            : c
        )
        .sort((a, b) => a.startSec - b.startSec),
    })

  const renameChapter = (chapterId: number, title: string) =>
    patch({ chapters: draft.chapters.map((c) => (c.id === chapterId ? { ...c, title } : c)) })

  const removeChapter = (chapterId: number) =>
    patch({ chapters: draft.chapters.filter((c) => c.id !== chapterId) })

  const addChapter = () => {
    const nextId = draft.chapters.length ? Math.max(...draft.chapters.map((c) => c.id)) + 1 : 1
    const chapter: Chapter = {
      id: nextId,
      title: t('editor.audio.chapterTitle'),
      startSec: Math.min(previewSec, draft.durationSec - 1),
    }
    patch({ chapters: [...draft.chapters, chapter].sort((a, b) => a.startSec - b.startSec) })
  }

  // ---- Transcrição ----
  const patchLine = (lineId: number, next: Partial<TranscriptLine>) =>
    patch({ transcript: draft.transcript.map((l) => (l.id === lineId ? { ...l, ...next } : l)) })

  const removeLine = (lineId: number) =>
    patch({ transcript: draft.transcript.filter((l) => l.id !== lineId) })

  // ---- Tags ----
  const addTag = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const value = tagInput.trim()
    if (!value || draft.tags.includes(value)) return
    patch({ tags: [...draft.tags, value] })
    setTagInput('')
  }

  const speakers = useMemo(
    () => Array.from(new Set(draft.transcript.map((l) => l.speaker))).sort(),
    [draft.transcript]
  )

  if (!isNew && !existing) {
    return (
      <EmptyState
        icon="mic"
        title={t('episode.notFoundTitle')}
        description={t('episode.notFoundDesc')}
        action={
          <Link
            to="/app/episodios"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {t('editor.backToList')}
          </Link>
        }
      />
    )
  }

  const trimmed = Math.max(0, trim[1] - trim[0])

  // ---- Abas ----
  const audioTab = (
    <div className="space-y-6">
      <ChapterMarkers
        seed={draft.slug || 'novo-episodio'}
        durationSec={draft.durationSec}
        positionSec={previewSec}
        chapters={draft.chapters}
        onMove={moveChapter}
        onRename={renameChapter}
        onRemove={removeChapter}
        onAdd={addChapter}
        onSeek={setPreviewSec}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="surface-card rounded-xl border p-4">
          <p className="text-sm font-medium text-heading">{t('editor.audio.durationTitle')}</p>
          <p className="mt-1 text-xs text-muted">{t('editor.audio.durationHint')}</p>
          <div className="mt-4 flex items-center gap-3">
            <input
              type="range"
              min={300}
              max={7200}
              step={30}
              value={draft.durationSec}
              onChange={(e) => {
                const value = Number(e.target.value)
                patch({ durationSec: value })
                setTrim(([a, b]) => [Math.min(a, value), Math.min(b, value)])
              }}
              aria-label={t('editor.audio.durationTitle')}
              className="h-1 min-w-0 flex-1 cursor-pointer"
            />
            <span className="w-24 shrink-0 text-right font-mono text-sm text-heading tabular-nums">
              {formatDurationLong(draft.durationSec)}
            </span>
          </div>
        </div>

        <div className="surface-card rounded-xl border p-4">
          <p className="text-sm font-medium text-heading">{t('editor.audio.trimTitle')}</p>
          <p className="mt-1 text-xs text-muted">{t('editor.audio.trimHint')}</p>

          <div className="relative mt-4 h-10 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
            <div
              className="absolute inset-y-0 bg-brand-500/25"
              style={{
                left: `${(trim[0] / draft.durationSec) * 100}%`,
                width: `${(trimmed / draft.durationSec) * 100}%`,
              }}
            />
            <div className="absolute inset-0 px-1 py-1 opacity-70">
              <Waveform
                seed={draft.slug || 'novo-episodio'}
                durationSec={draft.durationSec}
                positionSec={trim[1]}
                bars={64}
                height={32}
              />
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-muted">
              {t('editor.audio.trimStart')}
              <input
                type="range"
                min={0}
                max={draft.durationSec}
                step={5}
                value={trim[0]}
                onChange={(e) => setTrim(([, b]) => [Math.min(Number(e.target.value), b), b])}
                className="mt-1 h-1 w-full cursor-pointer"
              />
              <span className="font-mono">{formatClock(trim[0])}</span>
            </label>
            <label className="text-xs text-muted">
              {t('editor.audio.trimEnd')}
              <input
                type="range"
                min={0}
                max={draft.durationSec}
                step={5}
                value={trim[1]}
                onChange={(e) => setTrim(([a]) => [a, Math.max(Number(e.target.value), a)])}
                className="mt-1 h-1 w-full cursor-pointer"
              />
              <span className="font-mono">{formatClock(trim[1])}</span>
            </label>
          </div>

          <p className="mt-3 text-xs font-medium text-body">
            {t('editor.audio.trimResult', { duration: formatDurationLong(trimmed) })}
          </p>
        </div>
      </div>
    </div>
  )

  const notesTab = (
    <div>
      <p className="text-sm font-medium text-heading">{t('editor.notes.title')}</p>
      <p className="mt-1 mb-4 text-xs text-muted">{t('editor.notes.hint')}</p>
      <BlockEditor blocks={draft.blocks} onChange={(blocks: Block[]) => patch({ blocks })} />
    </div>
  )

  const guestsTab = (
    <div>
      <p className="text-sm font-medium text-heading">{t('editor.guests.title')}</p>
      <p className="mt-1 text-xs text-muted">{t('editor.guests.hint')}</p>
      <p className="mt-3 text-xs font-medium text-brand-600 dark:text-brand-400">
        {t('editor.guests.selected', { count: draft.guestIds.length })}
      </p>

      {guests.length === 0 ? (
        <EmptyState icon="users" title={t('editor.guests.empty')} />
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {guests.map((guest) => {
            const checked = draft.guestIds.includes(guest.id)
            return (
              <label
                key={guest.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                  checked ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    patch({
                      guestIds: checked
                        ? draft.guestIds.filter((g) => g !== guest.id)
                        : [...draft.guestIds, guest.id],
                    })
                  }
                  className="h-4 w-4 shrink-0 rounded border-themed accent-brand-500"
                />
                <img src={guest.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-heading">{guest.name}</span>
                  <span className="block truncate text-xs text-muted">{guest.role}</span>
                </span>
              </label>
            )
          })}
        </div>
      )}
    </div>
  )

  const transcriptTab = (
    <div>
      <p className="text-sm font-medium text-heading">{t('editor.transcriptTab.title')}</p>
      <p className="mt-1 mb-4 text-xs text-muted">{t('editor.transcriptTab.hint')}</p>

      {draft.transcript.length === 0 ? (
        <EmptyState icon="book-open" title={t('editor.transcriptTab.empty')} />
      ) : (
        <div className="space-y-2">
          {draft.transcript.map((line) => (
            <div key={line.id} className="surface-card rounded-xl border p-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewSec(line.startSec)}
                  title={t('editor.audio.goTo')}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-600"
                >
                  <IconBase name="play" size={13} />
                </button>
                <span className="font-mono text-xs text-muted tabular-nums">
                  {formatClock(line.startSec)} – {formatClock(line.endSec)}
                </span>
                <input
                  list="pc-speakers"
                  value={line.speaker}
                  onChange={(e) => patchLine(line.id, { speaker: e.target.value })}
                  aria-label={t('editor.transcriptTab.speaker')}
                  className="focus-ring w-32 rounded-lg border border-themed bg-transparent px-2 py-1 text-xs font-semibold text-body"
                />
                <button
                  type="button"
                  onClick={() => removeLine(line.id)}
                  aria-label={t('common.remove')}
                  className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                >
                  <IconBase name="trash" size={14} />
                </button>
              </div>
              <textarea
                value={line.text}
                onChange={(e) => patchLine(line.id, { text: e.target.value })}
                rows={2}
                aria-label={t('editor.transcriptTab.text')}
                className={`${control} mt-2`}
              />
            </div>
          ))}
          <datalist id="pc-speakers">
            {speakers.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
      )}
    </div>
  )

  const publishTab = (
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <div className="min-w-0 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-title">
            {t('editor.publish.title')}
          </label>
          <input
            id="ep-title"
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder={t('editor.publish.titlePlaceholder')}
            className={control}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-subtitle">
            {t('editor.publish.subtitle')}
          </label>
          <input
            id="ep-subtitle"
            value={draft.subtitle}
            onChange={(e) => patch({ subtitle: e.target.value })}
            placeholder={t('editor.publish.subtitlePlaceholder')}
            className={control}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-slug">
              {t('editor.publish.slug')}
            </label>
            <input
              id="ep-slug"
              value={draft.slug}
              onChange={(e) => patch({ slug: slugify(e.target.value) })}
              className={control}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-cover">
              {t('editor.publish.cover')}
            </label>
            <input
              id="ep-cover"
              value={draft.coverSeed}
              onChange={(e) => patch({ coverSeed: e.target.value })}
              className={control}
            />
            <p className="mt-1 text-xs text-muted">{t('editor.publish.coverHint')}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-season">
              {t('editor.publish.season')}
            </label>
            <select
              id="ep-season"
              value={draft.season}
              onChange={(e) => patch({ season: Number(e.target.value) })}
              className={control}
            >
              {seasons.map((s) => (
                <option key={s.number} value={s.number}>
                  {t('episode.season', { season: s.number })}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-number">
              {t('editor.publish.number')}
            </label>
            <input
              id="ep-number"
              type="number"
              min={1}
              value={draft.number}
              onChange={(e) => patch({ number: Number(e.target.value) })}
              className={control}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-status">
              {t('editor.publish.status')}
            </label>
            <select
              id="ep-status"
              value={draft.status}
              onChange={(e) => patch({ status: e.target.value as EpisodeStatus })}
              className={control}
            >
              {(['rascunho', 'agendado', 'publicado'] as const).map((s) => (
                <option key={s} value={s}>
                  {t(`episodeStatuses.${s}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-date">
              {t('editor.publish.date')}
            </label>
            <input
              id="ep-date"
              type="datetime-local"
              value={toLocalInput(draft.publishedAt)}
              onChange={(e) => patch({ publishedAt: new Date(e.target.value).toISOString() })}
              className={control}
            />
          </div>
          {draft.status === 'agendado' && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-sched">
                {t('editor.publish.scheduledAt')}
              </label>
              <input
                id="ep-sched"
                type="datetime-local"
                value={toLocalInput(draft.scheduledAt ?? draft.publishedAt)}
                onChange={(e) =>
                  patch({
                    scheduledAt: new Date(e.target.value).toISOString(),
                    publishedAt: new Date(e.target.value).toISOString(),
                  })
                }
                className={control}
              />
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="ep-tags">
            {t('editor.publish.tags')}
          </label>
          <input
            id="ep-tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={addTag}
            placeholder={t('editor.publish.tagsPlaceholder')}
            className={control}
          />
          {draft.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {draft.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-body dark:bg-gray-800"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => patch({ tags: draft.tags.filter((x) => x !== tag) })}
                    aria-label={t('common.remove')}
                    className="text-muted hover:text-error-500"
                  >
                    <IconBase name="x" size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-heading">{t('editor.publish.explicit')}</p>
            <p className="mt-0.5 text-xs text-muted">{t('editor.publish.explicitHint')}</p>
          </div>
          <SwitchToggle checked={draft.explicit} onChange={(v) => patch({ explicit: v })} />
        </div>
      </div>

      <aside className="min-w-0">
        <div className="surface-card rounded-xl border p-4">
          <img
            src={pcImage(draft.coverSeed || 'novo-episodio', 480, 480)}
            alt=""
            className="aspect-square w-full rounded-lg object-cover"
          />
          <p className="mt-3 truncate text-sm font-semibold text-heading">
            {draft.title || t('editor.untitled')}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {t('episode.seasonEpisode', { season: draft.season, number: draft.number })} ·{' '}
            {formatDurationLong(draft.durationSec)}
          </p>
        </div>
      </aside>
    </div>
  )

  return (
    <div>
      <PageHeader
        title={isNew ? t('editor.newTitle') : t('editor.editTitle')}
        subtitle={isNew ? t('editor.newSubtitle') : draft.title || t('editor.untitled')}
        crumbs={[
          { label: t('appNav.episodes'), href: '/app/episodios', icon: 'mic' },
          { label: isNew ? t('editor.newTitle') : draft.title || t('editor.untitled') },
        ]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {!isNew && draft.status === 'publicado' && (
              <Link
                to={`/episodio/${draft.slug}`}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="external-link" size={15} />
                {t('editor.viewPublic')}
              </Link>
            )}
            <button
              type="button"
              onClick={save}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="save" size={16} />
              {t('common.save')}
            </button>
          </div>
        }
      />

      <div className="surface-card rounded-2xl border p-5">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('editor.tabs.audio'), icon: 'waveform', content: audioTab },
            { label: t('editor.tabs.notes'), icon: 'file-text', content: notesTab },
            { label: t('editor.tabs.guests'), icon: 'users', content: guestsTab },
            { label: t('editor.tabs.transcript'), icon: 'book-open', content: transcriptTab },
            { label: t('editor.tabs.publish'), icon: 'upload', content: publishTab },
          ]}
        />
      </div>
    </div>
  )
}
