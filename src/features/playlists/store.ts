import { create } from "zustand"
import type { Track } from "../player/store"

export type Playlist = {
  id: string
  name: string
  tracks: Track[]
}

type State = {
  playlists: Playlist[]
  create: (name: string) => void
  rename: (id: string, name: string) => void
  remove: (id: string) => void
  addTrack: (id: string, t: Track) => void
  removeTrack: (id: string, trackId: string) => void
}

const KEY = "offbeat.playlists"
function load(): Playlist[] { try { return JSON.parse(localStorage.getItem(KEY) || "[]") } catch { return [] } }
function save(list: Playlist[]) { localStorage.setItem(KEY, JSON.stringify(list)) }

export const usePlaylists = create<State>((set) => ({
  playlists: load(),
  create: (name) => set((s) => {
    const p: Playlist = { id: crypto.randomUUID(), name, tracks: [] }
    const list = [p, ...s.playlists]
    save(list)
    return { playlists: list }
  }),
  rename: (id, name) => set((s) => {
    const list = s.playlists.map(p => p.id === id ? { ...p, name } : p)
    save(list); return { playlists: list }
  }),
  remove: (id) => set((s) => {
    const list = s.playlists.filter(p => p.id !== id)
    save(list); return { playlists: list }
  }),
  addTrack: (id, t) => set((s) => {
    const list = s.playlists.map(p => p.id === id ? { ...p, tracks: [t, ...p.tracks.filter(x => x.id !== t.id)] } : p)
    save(list); return { playlists: list }
  }),
  removeTrack: (id, trackId) => set((s) => {
    const list = s.playlists.map(p => p.id === id ? { ...p, tracks: p.tracks.filter(x => x.id !== trackId) } : p)
    save(list); return { playlists: list }
  }),
}))
