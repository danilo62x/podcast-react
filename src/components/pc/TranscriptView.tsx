import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { lineAt } from '@/data/query'
import { formatClock } from '@/lib/format'
import type { TranscriptLine } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import SwitchToggle from '@/components/ui/SwitchToggle'

interface Props {
  transcript: TranscriptLine[]
  positionSec: number
  /** Clicar numa linha salta a posição do player. */
  onSelect: (startSec: number) => void
  height?: number
  searchable?: boolean
}

/**
 * Transcrição sincronizada: a linha correspondente ao segundo atual fica
 * destacada e o painel rola sozinho até ela (sem arrastar a página junto).
 */
export default function TranscriptView({
  transcript,
  positionSec,
  onSelect,
  height = 420,
  searchable = true,
}: Props) {
  const { t } = useTranslation()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rowRefs = useRef<Record<number, HTMLButtonElement | null>>({})
  const [follow, setFollow] = useState(true)
  const [term, setTerm] = useState('')

  const current = useMemo(() => lineAt(transcript, positionSec), [transcript, positionSec])

  const rows = useMemo(() => {
    const q = term.trim().toLowerCase()
    if (!q) return transcript
    return transcript.filter((l) => l.text.toLowerCase().includes(q) || l.speaker.toLowerCase().includes(q))
  }, [transcript, term])

  useEffect(() => {
    if (!follow || !current) return
    const container = containerRef.current
    const row = rowRefs.current[current.id]
    if (!container || !row) return
    // Rolagem manual do contêiner — `scrollIntoView` arrastaria a página toda.
    const target = row.offsetTop - container.clientHeight / 2 + row.clientHeight / 2
    container.scrollTo({ top: Math.max(0, target), behavior: 'smooth' })
  }, [current, follow])

  if (!transcript.length) {
    return (
      <EmptyState
        icon="book-open"
        title={t('transcript.emptyTitle')}
        description={t('transcript.emptyDesc')}
      />
    )
  }

  return (
    <div>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {searchable && (
          <div className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
              <IconBase name="search" size={16} />
            </span>
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={t('transcript.searchPlaceholder')}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
            />
          </div>
        )}
        <label className="flex shrink-0 items-center gap-2 text-xs text-muted">
          <SwitchToggle checked={follow} onChange={setFollow} size="sm" />
          {t('transcript.follow')}
        </label>
      </div>

      <div
        ref={containerRef}
        className="no-scrollbar overflow-y-auto rounded-xl border border-themed p-2"
        style={{ maxHeight: height }}
      >
        {rows.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted">{t('common.noResults')}</p>}
        {rows.map((line) => {
          const active = current?.id === line.id
          return (
            <button
              key={line.id}
              type="button"
              ref={(el) => {
                rowRefs.current[line.id] = el
              }}
              onClick={() => onSelect(line.startSec)}
              className={`flex w-full gap-3 rounded-lg px-3 py-2 text-left transition ${
                active ? 'bg-brand-50 dark:bg-brand-500/15' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <span
                className={`shrink-0 font-mono text-xs tabular-nums ${
                  active ? 'text-brand-600 dark:text-brand-400' : 'text-muted'
                }`}
              >
                {formatClock(line.startSec)}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-xs font-semibold ${
                    active ? 'text-brand-600 dark:text-brand-400' : 'text-muted'
                  }`}
                >
                  {line.speaker}
                </span>
                <span className={`block text-sm ${active ? 'text-heading' : 'text-body'}`}>{line.text}</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
