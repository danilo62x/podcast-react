import { useTranslation } from 'react-i18next'
import { formatClock } from '@/lib/format'
import type { Chapter } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import Waveform from './Waveform'

interface Props {
  seed: string
  durationSec: number
  positionSec: number
  chapters: Chapter[]
  onMove: (chapterId: number, startSec: number) => void
  onRename: (chapterId: number, title: string) => void
  onRemove: (chapterId: number) => void
  onAdd: () => void
  onSeek: (sec: number) => void
}

/**
 * Editor de capítulos: os marcadores são arrastáveis sobre a forma de onda e a
 * lista abaixo mostra o mesmo estado, sempre ordenada por tempo.
 */
export default function ChapterMarkers({
  seed,
  durationSec,
  positionSec,
  chapters,
  onMove,
  onRename,
  onRemove,
  onAdd,
  onSeek,
}: Props) {
  const { t } = useTranslation()
  const sorted = chapters.slice().sort((a, b) => a.startSec - b.startSec)

  return (
    <div className="space-y-5">
      <div className="surface-card rounded-xl border p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-heading">{t('editor.audio.waveTitle')}</p>
          <p className="text-xs text-muted">{t('editor.audio.dragHint')}</p>
        </div>
        <Waveform
          seed={seed}
          durationSec={durationSec}
          positionSec={positionSec}
          bars={140}
          height={96}
          onSeek={onSeek}
          markers={sorted.map((c) => ({ id: c.id, startSec: c.startSec, title: c.title }))}
          onMarkerMove={onMove}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-muted">
          <span>{formatClock(0)}</span>
          <span className="font-mono">{formatClock(positionSec)}</span>
          <span>{formatClock(durationSec)}</span>
        </div>
      </div>

      <div className="space-y-2">
        {sorted.map((chapter) => (
          <div
            key={chapter.id}
            className="surface-card flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center"
          >
            <button
              type="button"
              onClick={() => onSeek(chapter.startSec)}
              title={t('editor.audio.goTo')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-600"
            >
              <IconBase name="play" size={14} />
            </button>

            <input
              value={chapter.title}
              onChange={(e) => onRename(chapter.id, e.target.value)}
              aria-label={t('editor.audio.chapterTitle')}
              className="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            />

            <div className="flex shrink-0 items-center gap-2">
              <input
                type="range"
                min={0}
                max={Math.max(1, durationSec - 1)}
                value={chapter.startSec}
                onChange={(e) => onMove(chapter.id, Number(e.target.value))}
                aria-label={t('editor.audio.chapterStart')}
                className="h-1 w-28 cursor-pointer sm:w-36"
              />
              <span className="w-16 shrink-0 text-right font-mono text-xs text-muted tabular-nums">
                {formatClock(chapter.startSec)}
              </span>
              <button
                type="button"
                onClick={() => onRemove(chapter.id)}
                aria-label={t('common.remove')}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
              >
                <IconBase name="trash" size={16} />
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={onAdd}
          className="focus-ring inline-flex h-10 items-center gap-2 rounded-lg border border-dashed border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="plus" size={16} />
          {t('editor.audio.addChapter')}
        </button>
      </div>
    </div>
  )
}
