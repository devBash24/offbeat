import { NavLink } from 'react-router-dom'
import { Home, ListMusic, Heart, Clock } from 'lucide-react'

const linkCls = (active: boolean) =>
  `flex items-center gap-2 rounded-md px-3 py-2 text-sm ${active ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/50'}`

export function SidebarNav() {
  return (
    <aside className="hidden md:flex fixed left-0 top-14 bottom-0 w-56 border-r bg-background/80 backdrop-blur-sm supports-[backdrop-filter]:bg-background/60">
      <nav className="p-3 w-full space-y-1">
        <NavLink to="/" className={({isActive}) => linkCls(isActive)}>
          <Home className="h-4 w-4" /> Browse
        </NavLink>
        <NavLink to="/playlists" className={({isActive}) => linkCls(isActive)}>
          <ListMusic className="h-4 w-4" /> Playlists
        </NavLink>
        <NavLink to="/favorites" className={({isActive}) => linkCls(isActive)}>
          <Heart className="h-4 w-4" /> Favorites
        </NavLink>
        <NavLink to="/recent" className={({isActive}) => linkCls(isActive)}>
          <Clock className="h-4 w-4" /> Recent
        </NavLink>
      </nav>
    </aside>
  )
}

