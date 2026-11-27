import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const
export type Speed = (typeof SPEEDS)[number]

interface PlayerState {
  /** Episódio na barra do rodapé; `null` esconde o player. */
  episodeId: number | null
  /** Posição em segundos — avança por temporizador, não existe áudio real. */
  positionSec: number
  /** Duração do episódio carregado, para o temporizador saber onde parar. */
  durationSec: number
  playing: boolean
  speed: Speed
  /** 0..1 */
  volume: number
  muted: boolean

  load: (episodeId: number, durationSec: number, autoplay?: boolean) => void
  play: () => void
  pause: () => void
  toggle: () => void
  /** Chamado uma vez por segundo enquanto tocando; avança `speed` segundos. */
  tick: () => void
  seek: (sec: number) => void
  /** Pular 15s para frente ou para trás. */
  skip: (deltaSec: number) => void
  setSpeed: (speed: Speed) => void
  cycleSpeed: () => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  close: () => void
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      episodeId: null,
      positionSec: 0,
      durationSec: 0,
      playing: false,
      speed: 1,
      volume: 0.8,
      muted: false,

      load(episodeId, durationSec, autoplay = true) {
        const sameEpisode = get().episodeId === episodeId
        set({
          episodeId,
          durationSec,
          positionSec: sameEpisode ? Math.min(get().positionSec, durationSec) : 0,
          playing: autoplay,
        })
      },
      play() {
        if (get().episodeId === null) return
        set({ playing: true })
      },
      pause() {
        set({ playing: false })
      },
      toggle() {
        if (get().episodeId === null) return
        set({ playing: !get().playing })
      },
      tick() {
        const { playing, positionSec, durationSec, speed } = get()
        if (!playing || !durationSec) return
        const next = positionSec + speed
        if (next >= durationSec) {
          set({ positionSec: durationSec, playing: false })
          return
        }
        set({ positionSec: next })
      },
      seek(sec) {
        const { durationSec } = get()
        set({ positionSec: Math.max(0, Math.min(Math.round(sec), durationSec)) })
      },
      skip(deltaSec) {
        get().seek(get().positionSec + deltaSec)
      },
      setSpeed(speed) {
        set({ speed })
      },
      cycleSpeed() {
        const i = SPEEDS.indexOf(get().speed)
        set({ speed: SPEEDS[(i + 1) % SPEEDS.length] })
      },
      setVolume(volume) {
        set({ volume: Math.max(0, Math.min(1, volume)), muted: volume === 0 })
      },
      toggleMute() {
        set({ muted: !get().muted })
      },
      close() {
        set({ episodeId: null, playing: false, positionSec: 0, durationSec: 0 })
      },
    }),
    {
      name: 'pc-player',
      partialize: (s) => ({
        episodeId: s.episodeId,
        positionSec: s.positionSec,
        durationSec: s.durationSec,
        playing: s.playing,
        speed: s.speed,
        volume: s.volume,
        muted: s.muted,
      }),
    }
  )
)
