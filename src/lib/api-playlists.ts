const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000"

export type PlaylistSummary = {
  id: number
  name: string
  description?: string | null
  created_at: string
  count?: number
}

export type PlaylistDetail = PlaylistSummary & {
  tracks: Array<{
    id: number
    title: string
    artist?: string | null
    album?: string | null
    duration?: number | null
    artwork_url?: string | null
    position: number
  }>
}

export async function getPlaylists(): Promise<PlaylistSummary[]> {
  const r = await fetch(`${BASE_URL}/playlists`)
  if (!r.ok) throw new Error('Failed to load playlists')
  return r.json()
}

export async function getPlaylist(id: number): Promise<PlaylistDetail> {
  const r = await fetch(`${BASE_URL}/playlists/${id}`)
  if (!r.ok) throw new Error('Failed to load playlist')
  return r.json()
}

export async function createPlaylistApi(payload: { name: string, description?: string | null }) {
  const r = await fetch(`${BASE_URL}/playlists`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!r.ok) throw new Error('Failed to create playlist')
  return r.json()
}

export async function deletePlaylistApi(id: number) {
  const r = await fetch(`${BASE_URL}/playlists/${id}`, { method: 'DELETE' })
  if (!r.ok) throw new Error('Failed to delete playlist')
}

export async function updatePlaylistApi(id: number, payload: { name?: string, description?: string | null }) {
  const r = await fetch(`${BASE_URL}/playlists/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!r.ok) throw new Error('Failed to update playlist')
  return r.json()
}

export async function addTrackToPlaylistApi(pid: number, songId: number, position?: number) {
  const r = await fetch(`${BASE_URL}/playlists/${pid}/tracks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ song_id: songId, position })
  })
  if (!r.ok) throw new Error('Failed to add track')
}

export async function removeTrackFromPlaylistApi(pid: number, songId: number) {
  const r = await fetch(`${BASE_URL}/playlists/${pid}/tracks/${songId}`, { method: 'DELETE' })
  if (!r.ok) throw new Error('Failed to remove track')
}

export async function reorderPlaylistApi(pid: number, order: number[]) {
  const r = await fetch(`${BASE_URL}/playlists/${pid}/reorder`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order })
  })
  if (!r.ok) throw new Error('Failed to reorder playlist')
}
