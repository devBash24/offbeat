import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "../../components/ui/dialog"
import { usePlayerStore } from "./store"
import { Button } from "../../components/ui/button"
import { Heart, Pause, Play, Volume2, Shuffle, Repeat, Repeat1, SkipBack, SkipForward, ListMusic, X } from "lucide-react"
import { Slider } from "../../components/ui/slider"
import { formatTime } from "../../lib/utils"
import * as React from "react"
// no-op

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void
  audioRef: React.MutableRefObject<HTMLAudioElement | null>
}

export function NowPlaying({ open, onOpenChange, audioRef }: Props) {
  const { current, playing, play, pause, volume, setVolume, currentTime, duration, toggleFavorite, favorites, seekTo, shuffle, repeatMode, toggleShuffle, cycleRepeat, next, prev } = usePlayerStore()
  const queue = usePlayerStore(s => s.queue)
  const setCurrent = usePlayerStore(s => s.setCurrent)
  const [showQueue, setShowQueue] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="sm:max-w-2xl sm:w-[92vw]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Now Playing</DialogTitle>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" aria-label="Close"><X className="h-5 w-5" /></Button>
            </DialogClose>
          </div>
        </DialogHeader>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="relative rounded-lg overflow-hidden bg-muted" style={{ aspectRatio: '1 / 1' }}>
            {current?.artworkUrl && (
              <img src={current.artworkUrl} alt="art" className="h-full w-full object-cover" />
            )}
            {showQueue && (
              <div className="absolute inset-0 m-2 rounded-lg bg-background/70 backdrop-blur-xl border border-white/10 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
                  <div className="text-sm font-medium">Current Playlist</div>
                  <Button variant="ghost" size="icon" aria-label="Close queue" onClick={() => setShowQueue(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <div className="flex-1 overflow-auto">
                  {queue.length === 0 && (
                    <div className="p-3 text-sm text-muted-foreground">Queue is empty.</div>
                  )}
                  <ul>
                    {queue.map((t) => (
                      <li
                        key={t.id}
                        className={`flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-black/10 ${current?.id === t.id ? 'bg-black/10' : ''}`}
                        onClick={() => { setCurrent(t); setShowQueue(false) }}
                      >
                        <div className="h-8 w-8 rounded bg-muted overflow-hidden shrink-0">
                          {t.artworkUrl && <img src={t.artworkUrl} alt="art" className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs truncate">{t.title}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{t.artist}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-4">
            <div>
              <div className="text-xl font-semibold leading-tight truncate">{current?.title}</div>
              <div className="text-sm text-muted-foreground truncate">{current?.artist}</div>
            </div>
            {/* Transport controls */}
            <div className="flex items-center gap-3 flex-wrap">
              <Button variant={shuffle ? "secondary" : "ghost"} size="icon" aria-label="Shuffle" onClick={toggleShuffle}>
                <Shuffle className="h-5 w-5" />
              </Button>
              <Button size="icon" variant="ghost" aria-label="Previous" onClick={prev}><SkipBack className="h-6 w-6" /></Button>
              {playing ? (
                <Button size="icon" onClick={pause}><Pause className="h-7 w-7" /></Button>
              ) : (
                <Button size="icon" onClick={play}><Play className="h-7 w-7" /></Button>
              )}
              <Button size="icon" variant="ghost" aria-label="Next" onClick={next}><SkipForward className="h-6 w-6" /></Button>
              <Button variant={repeatMode !== 'off' ? "secondary" : "ghost"} size="icon" aria-label="Repeat" onClick={cycleRepeat}>
                {repeatMode === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
              </Button>
              {current && (
                <Button variant="ghost" size="icon" aria-label="Favorite" onClick={() => toggleFavorite(current)}>
                  <Heart className={`h-5 w-5 ${current && favorites[current.id] ? "fill-primary text-primary" : ""}`} />
                </Button>
              )}
              <div className="ml-auto">
                <Button variant={showQueue ? "secondary" : "ghost"} size="icon" aria-label="Open current playlist" onClick={() => setShowQueue(v => !v)}>
                  <ListMusic className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Progress */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs tabular-nums text-muted-foreground w-10 text-right">{formatTime(currentTime)}</span>
              <Slider
                min={0}
                max={Math.max(1, Math.round(duration || 0))}
                value={[Math.min(Math.round(currentTime || 0), Math.max(1, Math.round(duration || 0)))]}
                onValueChange={(v) => {
                  const t = v?.[0] ?? 0
                  const audio = audioRef.current
                  if (!audio) return
                  audio.currentTime = t
                  seekTo(t)
                }}
              />
              <span className="text-xs tabular-nums text-muted-foreground w-10">{formatTime((duration || 0) - (currentTime || 0))}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Volume2 className="h-4 w-4 text-muted-foreground" />
              <Slider value={[Math.round(volume * 100)]} onValueChange={(v) => setVolume((v?.[0] ?? 80) / 100)} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
