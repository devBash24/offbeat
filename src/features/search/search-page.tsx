import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Button } from "../../components/ui/button"
import { Heart } from "lucide-react"
import { downloadTrack, searchTracks, streamUrl } from "../../lib/api"
import { usePlayerStore } from "../player/store"

export function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get("q") ?? ""
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<any[]>([])
  const setCurrent = usePlayerStore(s => s.setCurrent)
  const favorites = usePlayerStore(s => s.favorites)
  const toggleFavorite = usePlayerStore(s => s.toggleFavorite)
  // Playlist actions are disabled on Stream results; add once in Library

  useEffect(() => {
    let cancelled = false
    if (!q) { setResults([]); return }
    setLoading(true); setError(null)
    searchTracks(q).then((data) => {
      if (cancelled) return
      setResults(data)
    }).catch((e) => {
      if (cancelled) return
      setError(e.message || "Search error")
    }).finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [q])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Search Results {q && (<span className="text-muted-foreground">for "{q}"</span>)}</h2>
      {loading && <div className="text-sm text-muted-foreground">Searching…</div>}
      {error && <div className="text-sm text-destructive">{error}</div>}
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
        {results.map((t) => (
          <li key={t.id} className="rounded-lg border bg-card p-3">
            <div className="w-full overflow-hidden rounded-md bg-muted" style={{ aspectRatio: '1 / 1' }}>
              {t.artwork_url && (
                <img src={t.artwork_url} alt="art" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="mt-2 truncate font-medium" title={t.title}>{t.title}</div>
            <div className="truncate text-sm text-muted-foreground" title={t.artist}>{t.artist}</div>
            <div className="mt-3 flex gap-2 items-center">
              <Button onClick={() => setCurrent({ id: t.id, title: t.title, artist: t.artist, artworkUrl: t.artwork_url, streamUrl: streamUrl(t.id) })}>Play</Button>
              <Button variant="outline" onClick={() => downloadTrack(t.id)}>Download</Button>
              {/* Add to playlist is not available for streaming results. */}
              <button
                className="ml-auto text-muted-foreground hover:text-primary"
                aria-label="Toggle favorite"
                onClick={() => toggleFavorite({ id: t.id, title: t.title, artist: t.artist, artworkUrl: t.artwork_url, streamUrl: streamUrl(t.id) })}
              >
                <Heart className={`h-5 w-5 ${favorites[t.id] ? "fill-primary text-primary" : ""}`} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
