import { NavLink } from 'react-router-dom'
import { Home, ListMusic, Heart, Clock } from 'lucide-react'
import { usePlayerStore } from '../../features/player/store'

const itemCls = (active: boolean) =>
  `flex flex-col items-center justify-center flex-1 py-2 text-xs ${active ? 'text-primary' : 'text-muted-foreground'}`

export function BottomTabs() {
  const current = usePlayerStore(s => s.current)
  const setNowPlayingOpen = usePlayerStore(s => s.setNowPlayingOpen)
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-[env(safe-area-inset-bottom)]">
      <div className="relative flex h-14">
        <NavLink to="/" className={({isActive}) => itemCls(isActive)}>
          <Home className="h-5 w-5" />
          <span>Browse</span>
        </NavLink>
        <NavLink to="/playlists" className={({isActive}) => itemCls(isActive)}>
          <ListMusic className="h-5 w-5" />
          <span>Playlists</span>
        </NavLink>
        <NavLink to="/favorites" className={({isActive}) => itemCls(isActive)}>
          <Heart className="h-5 w-5" />
          <span>Favorites</span>
        </NavLink>
        <NavLink to="/recent" className={({isActive}) => itemCls(isActive)}>
          <Clock className="h-5 w-5" />
          <span>Recent</span>
        </NavLink>
        {current && (
          <button
            className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full border bg-background/90 backdrop-blur px-2 py-1 text-xs shadow flex items-center gap-2"
            onClick={() => setNowPlayingOpen(true)}
            aria-label="Open Now Playing"
          >
            {current.artworkUrl && (
              <img src={current.artworkUrl} alt="art" className="h-5 w-5 rounded" />
            )}
            <span className="truncate max-w-[48vw]">Now Playing: <span className="font-medium">{current.title}</span></span>
          </button>
        )}
      </div>
    </nav>
  )
}
