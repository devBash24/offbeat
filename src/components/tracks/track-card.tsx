import { Button } from "../ui/button"
import { Heart, ListPlus, Download, Play, MoreHorizontal } from "lucide-react"
import * as React from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { usePlayerStore, type Track } from "../../features/player/store"
import { toast } from "../ui/sonner"

export type TrackCardProps = {
  track: Track
  artworkUrl?: string
  onPlay: (t: Track) => void
  onDownload?: (t: Track) => Promise<void> | void
  // Optional playlist integration
  showPlaylistMenu?: boolean
  playlists?: Array<{ id: number; name: string }>
  onAddToPlaylist?: (playlistId: number, t: Track) => void
  onCreatePlaylist?: () => void
  badge?: React.ReactNode
  showQueueActions?: boolean
}

export function TrackCard({ track, artworkUrl, onPlay, onDownload, showPlaylistMenu, playlists, onAddToPlaylist, onCreatePlaylist, badge, showQueueActions = true }: TrackCardProps) {
  const favorites = usePlayerStore(s => s.favorites)
  const toggleFavorite = usePlayerStore(s => s.toggleFavorite)
  const addToQueue = usePlayerStore(s => s.addToQueue)
  const addToQueueNext = usePlayerStore(s => s.addToQueueNext)

  return (
    <li className="rounded-lg border bg-card p-3 h-full flex flex-col">
      <div className="relative w-full overflow-hidden rounded-md bg-muted" style={{ aspectRatio: '1 / 1' }}>
        {artworkUrl && (
          <img src={artworkUrl} alt="art" className="h-full w-full object-cover" />
        )}
        {badge && (
          <div className="absolute left-2 top-2 rounded-md bg-background/80 backdrop-blur px-2 py-0.5 text-xs border">
            {badge}
          </div>
        )}
      </div>
      <div className="mt-2 min-h-[3.5rem]">
        <div className="truncate font-medium" title={track.title}>{track.title}</div>
        <div className="truncate text-sm text-muted-foreground" title={track.artist}>{track.artist}</div>
      </div>
      <div className="mt-auto flex gap-2 items-center">
        <Button onClick={() => onPlay(track)}><Play className="h-4 w-4 mr-2"/>Play</Button>
        {onDownload && (
          <Button variant="outline" onClick={async () => { await onDownload(track); toast.success("Download requested") }}>
            <Download className="h-4 w-4 mr-2"/>Download
          </Button>
        )}
        {showPlaylistMenu && playlists && onAddToPlaylist && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Add to playlist"><ListPlus className="h-5 w-5" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {playlists.map(p => (
                <DropdownMenuItem key={p.id} onClick={() => { onAddToPlaylist(p.id, track); toast.success(`Added to ${p.name}`) }}>{p.name}</DropdownMenuItem>
              ))}
              {onCreatePlaylist && (<>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onCreatePlaylist?.()}>New playlist…</DropdownMenuItem>
              </>)}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {showQueueActions && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="More"><MoreHorizontal className="h-5 w-5" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => addToQueueNext(track)}>Play next</DropdownMenuItem>
              <DropdownMenuItem onClick={() => addToQueue(track)}>Add to queue</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <button
          className="ml-auto text-muted-foreground hover:text-primary"
          aria-label="Toggle favorite"
          onClick={() => toggleFavorite(track)}
        >
          <Heart className={`h-5 w-5 ${favorites[track.id] ? "fill-primary text-primary" : ""}`} />
        </button>
      </div>
    </li>
  )
}
