import { useTranslation } from 'react-i18next'
import { chapterAt, chapterEnd } from '@/data/query'
import { formatClock } from '@/lib/format'
import type { Chapter } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  chapters: Chapter[]
  durationSec: number
  positionSec: number
  /** Clicar num capítulo salta a posição do player. */
  onSelect: (startSec: number) => void
}

/** Capítulos clicáveis — o que contém o segundo atual fica destacado. */
export default function ChapterList({ chapters, durationSec, positionSec, onSelect }: Props) {
  const { t } = useTranslation()
  const sorted = chapters.slice().sort((a, b) => a.startSec - b.startSec)
  const current = chapterAt(sorted, positionSec)

  if (!sorted.length) {
    return <p className="text-sm text-muted">{t('episode.noChapters')}</p>
  }

  return (
    <ol className="flex flex-col gap-1">
      {sorted.map((chapter) => {
        const active = current?.id === chapter.id
        const end = chapterEnd(sorted, chapter, durationSec)
        return (
          <li key={chapter.id}>
            <button
              type="button"
              onClick={() => onSelect(chapter.startSec)}
              aria-current={active ? 'true' : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                active
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400'
                  : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  active ? 'bg-brand-500 text-white' : 'bg-gray-100 text-muted dark:bg-gray-800'
                }`}
              >
                <IconBase name={active ? 'play' : 'clock'} size={13} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{chapter.title}</span>
                <span className="block text-xs text-muted">
                  {formatClock(chapter.startSec)} – {formatClock(end)}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
