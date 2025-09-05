import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// Unified search uses SearchRedirect to Browse
import SearchRedirect from './routes/search-redirect'
// Stream and Library are surfaced via BrowsePage
import { BrowsePage } from './features/browse/browse-page'
import { PlaylistDetail } from './features/playlists/playlist-detail'
import { FavoritesPage } from './features/favorites/favorites-page'
import { PlaylistsPage } from './features/playlists/playlists-page'
import { RecentPage } from './features/recent/recent-page'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <BrowsePage /> },
      { path: 'search', element: <SearchRedirect /> },
      // legacy routes removed: stream & library handled by Browse
      { path: 'favorites', element: <FavoritesPage /> },
      { path: 'playlists', element: <PlaylistsPage /> },
      { path: 'playlists/:id', element: <PlaylistDetail /> },
      { path: 'recent', element: <RecentPage /> },
    ],
  },
])

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
)
