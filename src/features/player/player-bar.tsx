import { useEffect, useRef } from "react"
import { usePlayerStore } from "./store"
import { Button } from "../../components/ui/button"
import { Slider } from "../../components/ui/slider"
import { Heart, Pause, Play, Volume2, Maximize2, SkipBack, SkipForward, ListMusic, ChevronUp, ChevronDown, X } from "lucide-react"
import { formatTime } from "../../lib/utils"
import { NowPlaying } from "./now-playing"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../../components/ui/dropdown-menu"

export function PlayerBar() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const { current, playing, volume, play, pause, setVolume, toggleFavorite, favorites, setProgress, currentTime, duration, seekTo, next, prev, repeatMode, nowPlayingOpen, setNowPlayingOpen } = usePlayerStore()
  const queue = usePlayerStore(s => s.queue)
  const setCurrent = usePlayerStore(s => s.setCurrent)
  const moveQueueItem = usePlayerStore(s => s.moveQueueItem)
  const removeFromQueue = usePlayerStore(s => s.removeFromQueue)

  useEffect(() => {
    if (!audioRef.current) return
    audioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) audio.play().catch(() => {/* ignore */})
    else audio.pause()
  }, [playing, current])

  function onTimeUpdate() {
    const audio = audioRef.current
    if (!audio) return
    setProgress(audio.currentTime, isFinite(audio.duration) ? audio.duration : undefined)
  }

  function onLoadedMeta() {
    const audio = audioRef.current
    if (!audio) return
    setProgress(audio.currentTime, isFinite(audio.duration) ? audio.duration : undefined)
  }

  return (
    <div className="sticky bottom-14 md:bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]">
      <div className="container mx-auto flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-2 sm:p-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-md bg-muted overflow-hidden">
            {current?.artworkUrl && (
              <img src={current.artworkUrl} alt="art" className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{current ? current.title : "Nothing playing"}</div>
            <div className="text-xs text-muted-foreground truncate">{current?.artist}</div>
          </div>
          {current && (
            <Button className="hidden sm:inline-flex" variant="ghost" size="icon" aria-label="Favorite" onClick={() => toggleFavorite(current)}>
              <Heart className={`h-5 w-5 ${favorites[current.id] ? "fill-primary text-primary" : ""}`} />
            </Button>
          )}
          {current && (
            <Button className="hidden sm:inline-flex" variant="ghost" size="icon" aria-label="Now playing" onClick={() => setNowPlayingOpen(true)}>
              <Maximize2 className="h-5 w-5" />
            </Button>
          )}
        </div>
        <div className="flex items-center justify-center gap-4 sm:gap-2 mx-auto">
          <Button onClick={prev} variant="ghost" size="icon" aria-label="Previous">
            <SkipBack className="h-5 w-5" />
          </Button>
          {playing ? (
            <Button onClick={pause} variant="secondary" size="icon" aria-label="Pause">
              <Pause className="h-5 w-5" />
            </Button>
          ) : (
            <Button onClick={play} variant="secondary" size="icon" aria-label="Play">
              <Play className="h-5 w-5" />
            </Button>
          )}
          <Button onClick={next} variant="ghost" size="icon" aria-label="Next">
            <SkipForward className="h-5 w-5" />
          </Button>
        </div>
        {/* Progress/seek */}
        <div className="hidden md:flex items-center gap-3 w-[40%] mx-4">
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
        <div className="hidden md:flex items-center gap-2 w-56">
          <Volume2 className="h-4 w-4 text-muted-foreground" />
          <Slider value={[Math.round(volume * 100)]} onValueChange={(v) => setVolume((v?.[0] ?? 80) / 100)} />
        </div>
        {/* Mini queue popover (hidden on mobile to declutter) */}
        <div className="hidden sm:block">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Queue"><ListMusic className="h-5 w-5"/></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-80 max-h-80 overflow-auto">
            {queue.length === 0 && (
              <div className="px-3 py-2 text-sm text-muted-foreground">Queue is empty.</div>
            )}
            {queue.map((t) => (
              <div key={t.id} className={`flex items-center gap-2 px-2 py-1 ${current?.id === t.id ? 'bg-muted/60' : ''}`}>
                <div className="h-8 w-8 rounded bg-muted overflow-hidden shrink-0">
                  {t.artworkUrl && <img src={t.artworkUrl} className="h-full w-full object-cover" />}
                </div>
                <button className="min-w-0 flex-1 text-left" onClick={() => setCurrent(t)}>
                  <div className="truncate text-xs font-medium">{t.title}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{t.artist}</div>
                </button>
                <Button variant="ghost" size="icon" aria-label="Up" onClick={() => moveQueueItem(t.id, -1)}><ChevronUp className="h-4 w-4"/></Button>
                <Button variant="ghost" size="icon" aria-label="Down" onClick={() => moveQueueItem(t.id, 1)}><ChevronDown className="h-4 w-4"/></Button>
                <Button variant="ghost" size="icon" aria-label="Remove" onClick={() => removeFromQueue(t.id)}><X className="h-4 w-4"/></Button>
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
        <audio ref={audioRef} src={current?.streamUrl} preload="none" onTimeUpdate={onTimeUpdate} onLoadedMetadata={onLoadedMeta} onEnded={() => {
          const audio = audioRef.current
          if (!audio) return
          if (repeatMode === 'one') {
            audio.currentTime = 0
            audio.play().catch(()=>{})
          } else {
            next()
          }
        }} />
        <NowPlaying open={nowPlayingOpen} onOpenChange={setNowPlayingOpen} audioRef={audioRef} />
      </div>
    </div>
  )
}
