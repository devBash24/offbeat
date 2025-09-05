// Basic API client for a FastAPI backend
// Assumes backend base URL from env or default localhost:8000

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000"

export type ApiTrack = {
  id: string
  title: string
  artist: string
  artwork_url?: string
  duration?: number
}

export async function searchTracks(q: string): Promise<ApiTrack[]> {
  const r = await fetch(`${BASE_URL}/search?q=${encodeURIComponent(q)}`)
  if (!r.ok) throw new Error("Search failed")
  return r.json()
}

export async function searchTracksPage(q: string, page: number, pageSize: number) {
  const url = `${BASE_URL}/search?q=${encodeURIComponent(q)}&page=${page}&page_size=${pageSize}`
  const r = await fetch(url)
  if (!r.ok) throw new Error('Search failed')
  return r.json() as Promise<{ items: ApiTrack[]; next_page: number | null }>
}

export function streamUrl(id: string) {
  return `${BASE_URL}/stream/${id}`
}

export async function downloadTrack(id: string) {
  // Legacy local download (kept for reference). Not used now.
  const r = await fetch(`${BASE_URL}/download/${id}`)
  if (!r.ok) throw new Error("Download failed")
  await r.blob()
}

// New: server-side download request
export async function requestServerDownload(payload: { source: 'youtube' | 'library', id: string }) {
  // Adjust to your backend when implemented
  const r = await fetch(`${BASE_URL}/queue-download`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!r.ok) throw new Error('Download request failed')
}

export async function checkLibraryByYoutube(ids: string[]): Promise<Record<string, number>> {
  const r = await fetch(`${BASE_URL}/library/exists`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ youtube_ids: ids })
  })
  if (!r.ok) throw new Error('exists check failed')
  const data = await r.json()
  return data.existing || {}
}
