import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { TrackCard } from "../../components/tracks/track-card"
import { TrackCardSkeleton } from "../../components/tracks/track-card-skeleton"
import { searchTracksPage, streamUrl, requestServerDownload, checkLibraryByYoutube } from "../../lib/api"
import { usePlayerStore } from "../player/store"

export function StreamPage() {
  const [params] = useSearchParams()
  const q = params.get("q") ?? ""
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<any[]>([])
  const [nextPage, setNextPage] = useState<number | null>(null)
  const [existingMap, setExistingMap] = useState<Record<string, number>>({})
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const loadingMoreRef = useRef(false)
  const setCurrent = usePlayerStore(s => s.setCurrent)

  useEffect(() => {
    let cancelled = false
    if (!q) { setResults([]); setExistingMap({}); return }
    setLoading(true); setError(null)
    searchTracksPage(q, 1, 24).then(async (res) => {
      if (cancelled) return
      setResults(res.items)
      setNextPage(res.next_page)
      try {
        const map = await checkLibraryByYoutube(res.items.map((x:any)=>x.id))
        if (!cancelled) setExistingMap(map)
      } catch { /* ignore */ }
    }).catch((e) => {
      if (cancelled) return
      setError(e.message || "Search error")
    }).finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [q])

  async function loadMore() {
    if (!nextPage) return
    if (loadingMoreRef.current) return
    loadingMoreRef.current = true
    setLoading(true)
    try {
      const res = await searchTracksPage(q, nextPage, 24)
      setResults(prev => [...prev, ...res.items])
      setNextPage(res.next_page)
      try {
        const map = await checkLibraryByYoutube(res.items.map((x:any)=>x.id))
        setExistingMap(prev => ({ ...prev, ...map }))
      } catch {}
    } finally { setLoading(false); loadingMoreRef.current = false }
  }

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          loadMore()
        }
      }
    }, { rootMargin: '120px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [sentinelRef.current, nextPage, q])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Stream {q && (<span className="text-muted-foreground">results for "{q}"</span>)}</h2>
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
            track={{ id: t.id, title: t.title, artist: t.artist, artworkUrl: t.artwork_url, streamUrl: streamUrl(t.id) }}
            onPlay={(track) => setCurrent(track)}
            onDownload={!existingMap[t.id] ? (track) => requestServerDownload({ source: 'youtube', id: track.id }) : undefined}
            badge={existingMap[t.id] ? 'In Library' : undefined}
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
