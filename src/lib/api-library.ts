const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000"

export type LibraryTrack = {
  id: string
  title: string
  artist: string
  artwork_url?: string
}

export async function searchLibraryPage(page: number, pageSize: number, q?: string): Promise<{ items: LibraryTrack[]; next_page: number | null }> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
  if (q) params.set('q', q)
  const url = q ? `${BASE_URL}/library/search?${params}` : `${BASE_URL}/library/list?${params}`
  const r = await fetch(url)
  if (!r.ok) throw new Error("Library fetch failed")
  return r.json()
}

export function libraryStreamUrl(id: string) {
  return `${BASE_URL}/library/stream/${id}`
}

export async function requestLibraryDownload(id: string) {
  // Server-side download request. No file is saved on device.
  const r = await fetch(`${BASE_URL}/library/download/${id}`, { method: 'POST' })
  if (!r.ok) throw new Error("Download request failed")
}
