import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/player'
import type { Episode } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  episode: Episode
  size?: 'sm' | 'md' | 'lg'
  variant?: 'solid' | 'ghost'
  /** Mostra o rótulo "Ouvir" ao lado do ícone. */
  withLabel?: boolean
}

const DIM = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-14 w-14' }
const ICON = { sm: 16, md: 20, lg: 24 }

/** Botão que carrega o episódio na barra global e alterna tocar/pausar. */
export default function PlayButton({ episode, size = 'md', variant = 'solid', withLabel = false }: Props) {
  const { t } = useTranslation()
  const episodeId = usePlayerStore((s) => s.episodeId)
  const playing = usePlayerStore((s) => s.playing)
  const load = usePlayerStore((s) => s.load)
  const toggle = usePlayerStore((s) => s.toggle)

  const isCurrent = episodeId === episode.id
  const isPlaying = isCurrent && playing

  const handleClick = () => {
    if (isCurrent) toggle()
    else load(episode.id, episode.durationSec, true)
  }

  const base =
    variant === 'solid'
      ? 'bg-brand-500 text-white hover:bg-brand-600'
      : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'

  if (withLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium transition ${base}`}
      >
        <IconBase name={isPlaying ? 'pause' : 'play'} size={18} />
        {isPlaying ? t('player.pause') : t('player.listen')}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isPlaying ? t('player.pause') : t('player.listen')}
      title={isPlaying ? t('player.pause') : t('player.listen')}
      className={`inline-flex shrink-0 items-center justify-center rounded-full transition ${DIM[size]} ${base}`}
    >
      <IconBase name={isPlaying ? 'pause' : 'play'} size={ICON[size]} />
    </button>
  )
}
