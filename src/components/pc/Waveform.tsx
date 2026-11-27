import { useCallback, useMemo, useRef, useState } from 'react'
import { waveformBars } from '@/data/query'

export interface WaveMarker {
  id: number
  startSec: number
  title: string
}

interface Props {
  /** Seed determinístico — a mesma faixa desenha sempre a mesma forma. */
  seed: string
  durationSec: number
  positionSec: number
  bars?: number
  height?: number
  /** Clique/arraste na onda para mudar a posição. */
  onSeek?: (sec: number) => void
  /** Marcadores de capítulo desenhados por cima. */
  markers?: WaveMarker[]
  /** Quando informado, os marcadores viram alças arrastáveis. */
  onMarkerMove?: (id: number, sec: number) => void
  className?: string
}

/**
 * Forma de onda desenhada — barras verticais de um seed determinístico, sem
 * imagem e sem biblioteca. A parte já ouvida fica em cor cheia.
 */
export default function Waveform({
  seed,
  durationSec,
  positionSec,
  bars = 96,
  height = 56,
  onSeek,
  markers,
  onMarkerMove,
  className = '',
}: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const draggingRef = useRef<number | null>(null)
  const [dragId, setDragId] = useState<number | null>(null)

  const values = useMemo(() => waveformBars(seed, bars), [seed, bars])
  const progress = durationSec > 0 ? Math.min(1, Math.max(0, positionSec / durationSec)) : 0

  const secFromEvent = useCallback(
    (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect()
      if (!rect || rect.width === 0) return 0
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
      return Math.round(ratio * durationSec)
    },
    [durationSec]
  )

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeek || draggingRef.current !== null) return
    onSeek(secFromEvent(e.clientX))
  }

  const handleMarkerDown = (e: React.PointerEvent<HTMLButtonElement>, id: number) => {
    if (!onMarkerMove) return
    e.stopPropagation()
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    draggingRef.current = id
    setDragId(id)
  }

  const handleMarkerMove = (e: React.PointerEvent<HTMLButtonElement>, id: number) => {
    if (!onMarkerMove || draggingRef.current !== id) return
    onMarkerMove(id, secFromEvent(e.clientX))
  }

  const endDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (draggingRef.current === null) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* o ponteiro já foi liberado */
    }
    draggingRef.current = null
    setDragId(null)
  }

  return (
    <div className={`relative w-full ${className}`}>
      <div
        ref={trackRef}
        onClick={handleTrackClick}
        role={onSeek ? 'slider' : undefined}
        aria-valuemin={onSeek ? 0 : undefined}
        aria-valuemax={onSeek ? durationSec : undefined}
        aria-valuenow={onSeek ? Math.round(positionSec) : undefined}
        tabIndex={onSeek ? 0 : undefined}
        onKeyDown={(e) => {
          if (!onSeek) return
          if (e.key === 'ArrowRight') onSeek(Math.min(durationSec, positionSec + 15))
          if (e.key === 'ArrowLeft') onSeek(Math.max(0, positionSec - 15))
        }}
        className={`flex w-full items-end gap-[1px] ${onSeek ? 'cursor-pointer' : ''}`}
        style={{ height }}
      >
        {values.map((v, i) => {
          const played = i / values.length <= progress
          return (
            <span
              key={i}
              className={`min-w-0 flex-1 rounded-t-[1px] transition-colors ${
                played ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
              }`}
              style={{ height: `${Math.round(v * 100)}%` }}
            />
          )
        })}
      </div>

      {markers && durationSec > 0 && (
        <div className="pointer-events-none absolute inset-0">
          {markers.map((m) => {
            const left = Math.min(100, Math.max(0, (m.startSec / durationSec) * 100))
            const active = dragId === m.id
            return (
              <button
                key={m.id}
                type="button"
                title={m.title}
                aria-label={m.title}
                onPointerDown={(e) => handleMarkerDown(e, m.id)}
                onPointerMove={(e) => handleMarkerMove(e, m.id)}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className={`absolute top-0 bottom-0 w-3 -translate-x-1/2 ${
                  onMarkerMove ? 'pointer-events-auto cursor-ew-resize' : ''
                }`}
                style={{ left: `${left}%`, touchAction: 'none' }}
              >
                <span
                  className={`absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 ${
                    active ? 'bg-warning-500' : 'bg-gray-900/70 dark:bg-white/70'
                  }`}
                />
                <span
                  className={`absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white shadow-theme-xs dark:border-gray-dark ${
                    active ? 'bg-warning-500' : 'bg-brand-600'
                  }`}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
