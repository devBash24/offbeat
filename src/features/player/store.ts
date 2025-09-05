import { create } from "zustand"

export type Track = {
  id: string
  title: string
  artist: string
  artworkUrl?: string
  streamUrl: string
  duration?: number
}

type PlayerState = {
  current?: Track
  queue: Track[]
  volume: number
  playing: boolean
  currentTime: number
  duration: number
  shuffle: boolean
  repeatMode: 'off' | 'one' | 'all'
  nowPlayingOpen: boolean
  recently: Track[]
  favorites: Record<string, Track>
  setCurrent: (t: Track) => void
  setQueue: (q: Track[], startIndex?: number) => void
  addToQueue: (t: Track) => void
  addToQueueNext: (t: Track) => void
  removeFromQueue: (id: string) => void
  moveQueueItem: (id: string, delta: number) => void
  play: () => void
  pause: () => void
  setVolume: (v: number) => void
  setProgress: (time: number, duration?: number) => void
  seekTo: (time: number) => void
  next: () => void
  prev: () => void
  toggleShuffle: () => void
  cycleRepeat: () => void
  setNowPlayingOpen: (open: boolean) => void
  toggleFavorite: (t: Track) => void
  addRecent: (t: Track) => void
}

const RECENT_KEY = "offbeat.recent"
const FAV_KEY = "offbeat.favorites"

function loadRecent(): Track[] {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]") } catch { return [] }
}
function saveRecent(list: Track[]) { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 50))) }
function loadFav(): Record<string, Track> { try { return JSON.parse(localStorage.getItem(FAV_KEY) || "{}") } catch { return {} } }
function saveFav(map: Record<string, Track>) { localStorage.setItem(FAV_KEY, JSON.stringify(map)) }

export const usePlayerStore = create<PlayerState>((set, get) => ({
  current: undefined,
  queue: [],
  volume: 0.8,
  playing: false,
  currentTime: 0,
  duration: 0,
  shuffle: false,
  repeatMode: 'off',
  nowPlayingOpen: false,
  recently: loadRecent(),
  favorites: loadFav(),
  setCurrent: (t) => {
    set({ current: t, playing: true })
    get().addRecent(t)
    // ensure in queue
    const s = get()
    const exists = s.queue.find(x => x.id === t.id)
    if (!exists) set({ queue: [t, ...s.queue] })
  },
  setQueue: (q, startIndex) => {
    const list = q.slice()
    let current = startIndex != null ? list[startIndex] : get().current
    if (!current && list.length) current = list[0]
    set({ queue: list, current, playing: true })
  },
  addToQueue: (t) => set((s) => ({ queue: [...s.queue, t] })),
  addToQueueNext: (t) => set((s) => {
    if (!s.current) return { queue: [t, ...s.queue] }
    const idx = s.queue.findIndex(x => x.id === s.current?.id)
    const without = s.queue.filter(x => x.id !== t.id)
    without.splice(idx + 1, 0, t)
    return { queue: without }
  }),
  removeFromQueue: (id) => set((s) => ({ queue: s.queue.filter(x => x.id !== id) })),
  moveQueueItem: (id, delta) => set((s) => {
    const arr = [...s.queue]
    const from = arr.findIndex(x => x.id === id)
    if (from < 0) return {}
    const to = Math.max(0, Math.min(arr.length - 1, from + delta))
    if (to === from) return {}
    const [m] = arr.splice(from, 1)
    arr.splice(to, 0, m)
    return { queue: arr }
  }),
  play: () => set({ playing: true }),
  pause: () => set({ playing: false }),
  setVolume: (v) => set({ volume: Math.max(0, Math.min(1, v)) }),
  setProgress: (time, duration) => set((s) => ({ currentTime: Math.max(0, time), duration: duration ?? s.duration })),
  seekTo: (time) => {
    // No-op here; PlayerBar owns the <audio> element and performs the actual seek.
    set({ currentTime: Math.max(0, time) })
  },
  next: () => set((s) => {
    if (!s.current) return {}
    const idx = s.queue.findIndex(x => x.id === s.current?.id)
    let nextIdx = idx + 1
    if (s.shuffle && s.queue.length > 1) {
      const rand = Math.floor(Math.random() * s.queue.length)
      nextIdx = rand === idx ? (rand + 1) % s.queue.length : rand
    }
    if (nextIdx >= s.queue.length) {
      if (s.repeatMode === 'all') nextIdx = 0
      else return { playing: false }
    }
    const next = s.queue[nextIdx]
    return { current: next, playing: true, currentTime: 0 }
  }),
  prev: () => set((s) => {
    if (!s.current) return {}
    const idx = s.queue.findIndex(x => x.id === s.current?.id)
    let prevIdx = idx - 1
    if (prevIdx < 0) {
      if (s.repeatMode === 'all') prevIdx = Math.max(0, s.queue.length - 1)
      else prevIdx = 0
    }
    const prev = s.queue[prevIdx]
    return { current: prev, playing: true, currentTime: 0 }
  }),
  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
  cycleRepeat: () => set((s) => ({ repeatMode: s.repeatMode === 'off' ? 'all' : s.repeatMode === 'all' ? 'one' : 'off' })),
  setNowPlayingOpen: (open) => set({ nowPlayingOpen: open }),
  toggleFavorite: (t) => set((s) => {
    const next = { ...s.favorites }
    if (next[t.id]) delete next[t.id]
    else next[t.id] = t
    saveFav(next)
    return { favorites: next }
  }),
  addRecent: (t) => set((s) => {
    const existing = s.recently.filter(x => x.id !== t.id)
    const list = [t, ...existing]
    saveRecent(list)
    return { recently: list }
  })
}))
