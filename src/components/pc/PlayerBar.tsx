import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/player'
import { usePodcastStore } from '@/stores/podcast'
import { chapterAt, episodeById } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatClock } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import Waveform from './Waveform'

/**
 * Barra fixa no rodapé do site público. Não existe arquivo de áudio: a posição
 * avança por um `setInterval` de 1s enquanto tocando, multiplicado pela
 * velocidade escolhida. O intervalo é limpo ao pausar e ao desmontar.
 */
export default function PlayerBar() {
  const { t } = useTranslation()
  const episodes = usePodcastStore((s) => s.episodes)

  const episodeId = usePlayerStore((s) => s.episodeId)
  const positionSec = usePlayerStore((s) => s.positionSec)
  const playing = usePlayerStore((s) => s.playing)
  const speed = usePlayerStore((s) => s.speed)
  const volume = usePlayerStore((s) => s.volume)
  const muted = usePlayerStore((s) => s.muted)
  const toggle = usePlayerStore((s) => s.toggle)
  const tick = usePlayerStore((s) => s.tick)
  const seek = usePlayerStore((s) => s.seek)
  const skip = usePlayerStore((s) => s.skip)
  const cycleSpeed = usePlayerStore((s) => s.cycleSpeed)
  const setVolume = usePlayerStore((s) => s.setVolume)
  const toggleMute = usePlayerStore((s) => s.toggleMute)
  const close = usePlayerStore((s) => s.close)

  const episode = useMemo(
    () => (episodeId === null ? undefined : episodeById(episodes, episodeId)),
    [episodes, episodeId]
  )

  // O temporizador é o "áudio" do template.
  useEffect(() => {
    if (!playing || !episode) return
    const id = window.setInterval(() => tick(), 1000)
    return () => window.clearInterval(id)
  }, [playing, episode, tick])

  if (!episode) return null

  const chapter = chapterAt(episode.chapters, positionSec)
  const progress = episode.durationSec ? (positionSec / episode.durationSec) * 100 : 0

  return (
    <div className="surface-header fixed inset-x-0 bottom-0 z-50 border-t shadow-theme-lg">
      {/* Progresso fino — é o que aparece no celular no lugar da onda. */}
      <div className="h-[3px] w-full bg-gray-200 sm:hidden dark:bg-gray-800">
        <div className="h-full bg-brand-500" style={{ width: `${progress}%` }} />
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2.5 sm:px-6 lg:px-8">
        <Link to={`/episodio/${episode.slug}`} className="flex min-w-0 items-center gap-3">
          <img
            src={pcImage(episode.coverSeed, 96, 96)}
            alt=""
            className="h-11 w-11 shrink-0 rounded-lg object-cover"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-heading">{episode.title}</span>
            <span className="block truncate text-xs text-muted">
              {chapter ? chapter.title : t('player.noChapter')}
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => skip(-15)}
            aria-label={t('player.back15')}
            title={t('player.back15')}
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 sm:flex dark:hover:bg-gray-800"
          >
            <IconBase name="skip-back" size={18} />
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? t('player.pause') : t('player.play')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600"
          >
            <IconBase name={playing ? 'pause' : 'play'} size={20} />
          </button>
          <button
            type="button"
            onClick={() => skip(15)}
            aria-label={t('player.forward15')}
            title={t('player.forward15')}
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 sm:flex dark:hover:bg-gray-800"
          >
            <IconBase name="skip-forward" size={18} />
          </button>
        </div>

        <div className="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
          <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
            {formatClock(positionSec)}
          </span>
          <Waveform
            seed={episode.slug}
            durationSec={episode.durationSec}
            positionSec={positionSec}
            bars={72}
            height={28}
            onSeek={seek}
            className="min-w-0 flex-1"
          />
          <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
            {formatClock(episode.durationSec)}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={cycleSpeed}
            title={t('player.speed')}
            aria-label={t('player.speed')}
            className="flex h-9 min-w-11 items-center justify-center gap-1 rounded-lg border border-themed px-2 text-xs font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="gauge" size={14} />
            {speed}x
          </button>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={t('player.volume')}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:text-heading"
            >
              <IconBase name={muted || volume === 0 ? 'volume-x' : 'volume'} size={18} />
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((muted ? 0 : volume) * 100)}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              aria-label={t('player.volume')}
              className="h-1 w-20 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={close}
            aria-label={t('player.close')}
            title={t('player.close')}
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:text-heading"
          >
            <IconBase name="x" size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
