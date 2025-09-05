import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { TrackCard } from "../../components/tracks/track-card"
import { TrackCardSkeleton } from "../../components/tracks/track-card-skeleton"
import { searchLibraryPage, libraryStreamUrl } from "../../lib/api-library"
import { usePlayerStore } from "../player/store"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { addTrackToPlaylistApi, createPlaylistApi, getPlaylists } from "../../lib/api-playlists"

export function LibraryPage() {
  const [params] = useSearchParams()
  const q = params.get("q") ?? ""
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<any[]>([])
  const [nextPage, setNextPage] = useState<number | null>(null)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const loadingMoreRef = useRef(false)
  const setCurrent = usePlayerStore(s => s.setCurrent)
  const qc = useQueryClient()
  const { data: playlists } = useQuery({ queryKey: ['playlists'], queryFn: getPlaylists })
  const createPlaylist = useMutation({
    mutationFn: (name: string) => createPlaylistApi({ name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['playlists'] })
  })
  const addToPlaylist = useMutation({
    mutationFn: ({ pid, songId }: { pid: number, songId: number }) => addTrackToPlaylistApi(pid, songId),
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ['playlist', vars.pid] })
  })

  async function load(page: number) {
    setLoading(true); setError(null)
    try {
      const res = await searchLibraryPage(page, 24, q || undefined)
      if (page === 1) setResults(res.items)
      else setResults(prev => [...prev, ...res.items])
      setNextPage(res.next_page)
    } catch (e: any) {
      setError(String(e.message || e))
    } finally { setLoading(false) }
  }

  useEffect(() => { load(1) }, [q])
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          if (nextPage && !loadingMoreRef.current) {
            loadingMoreRef.current = true
            load(nextPage).finally(() => { loadingMoreRef.current = false })
          }
        }
      }
    }, { rootMargin: '120px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [sentinelRef.current, nextPage, q])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Library {q && (<span className="text-muted-foreground">results for "{q}"</span>)}</h2>
      {loading && results.length === 0 && (
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (<TrackCardSkeleton key={i} />))}
        </ul>
      )}
      {error && <div className="text-sm text-destructive">{error}</div>}
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
        {results.map((t) => (
          <TrackCard
            key={t.id}
            artworkUrl={t.artwork_url}
            track={{ id: String(t.id), title: t.title, artist: t.artist, artworkUrl: t.artwork_url, streamUrl: libraryStreamUrl(t.id) }}
            onPlay={(track) => setCurrent(track)}
            // No download button for library items
            showPlaylistMenu
            playlists={(playlists || []).map(p => ({ id: p.id, name: p.name }))}
            onAddToPlaylist={(pid, track) => addToPlaylist.mutate({ pid, songId: Number(track.id) })}
            onCreatePlaylist={() => {
              const name = window.prompt('New playlist name')?.trim()
              if (!name) return
              createPlaylist.mutate(name)
            }}
            showQueueActions
          />
        ))}
      </ul>
      <div ref={sentinelRef} className="h-12 w-full flex items-center justify-center">
        {loading && results.length > 0 && <div className="animate-pulse text-xs text-muted-foreground">Loading more…</div>}
      </div>
    </div>
  )
}
