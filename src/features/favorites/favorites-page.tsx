import { usePlayerStore } from "../player/store"

export function FavoritesPage() {
  const favorites = usePlayerStore(s => s.favorites)
  const list = Object.values(favorites)
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Favorites</h2>
      {list.length === 0 && (
        <div className="text-sm text-muted-foreground">No favorites yet.</div>
      )}
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
        {list.map((t) => (
          <li key={t.id} className="rounded-lg border bg-card p-3">
            <div className="w-full overflow-hidden rounded-md bg-muted" style={{ aspectRatio: '1 / 1' }}>
              {t.artworkUrl && (
                <img src={t.artworkUrl} alt="art" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="mt-2 truncate font-medium" title={t.title}>{t.title}</div>
            <div className="truncate text-sm text-muted-foreground" title={t.artist}>{t.artist}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}
