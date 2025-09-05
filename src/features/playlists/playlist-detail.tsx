import { useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPlaylist, removeTrackFromPlaylistApi, reorderPlaylistApi, updatePlaylistApi } from '../../lib/api-playlists'
import { Button } from '../../components/ui/button'
import { usePlayerStore } from '../player/store'
import { GripVertical, Play, Trash2, Pencil, ChevronUp, ChevronDown } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { Input } from '../../components/ui/input'
import * as React from 'react'
import { Skeleton } from '../../components/ui/skeleton'

export function PlaylistDetail() {
  const params = useParams()
  const id = Number(params.id)
  const qc = useQueryClient()
  const { data, isLoading, isError } = useQuery({ queryKey: ['playlist', id], queryFn: () => getPlaylist(id), enabled: Number.isFinite(id) })
  const setQueue = usePlayerStore(s => s.setQueue)
  const setCurrent = usePlayerStore(s => s.setCurrent)

  const removeTrack = useMutation({
    mutationFn: (songId: number) => removeTrackFromPlaylistApi(id, songId),
    onMutate: async (songId) => {
      await qc.cancelQueries({ queryKey: ['playlist', id] })
      const prev = qc.getQueryData<any>(['playlist', id])
      if (prev) {
        qc.setQueryData(['playlist', id], { ...prev, tracks: prev.tracks.filter((t: any) => t.id !== songId) })
      }
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['playlist', id], ctx.prev)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['playlist', id] }),
  })

  const reorder = useMutation({
    mutationFn: (order: number[]) => reorderPlaylistApi(id, order),
    onMutate: async (order) => {
      await qc.cancelQueries({ queryKey: ['playlist', id] })
      const prev = qc.getQueryData<any>(['playlist', id])
      if (prev) {
        const byId: Record<number, any> = {}
        prev.tracks.forEach((t: any) => { byId[t.id] = t })
        const nextTracks = order.map((sid, idx) => ({ ...byId[sid], position: idx + 1 }))
        qc.setQueryData(['playlist', id], { ...prev, tracks: nextTracks })
      }
      return { prev }
    },
    onError: (_err, _vars, ctx) => { if (ctx?.prev) qc.setQueryData(['playlist', id], ctx.prev) },
    onSettled: () => qc.invalidateQueries({ queryKey: ['playlist', id] }),
  })

  const updateMeta = useMutation({
    mutationFn: (payload: { name?: string, description?: string | null }) => updatePlaylistApi(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['playlist', id] }); qc.invalidateQueries({ queryKey: ['playlists'] }) }
  })

  const [renameOpen, setRenameOpen] = React.useState(false)
  const [newName, setNewName] = React.useState('')
  React.useEffect(() => { if (data?.name) setNewName(data.name) }, [data?.name])

  function onPlayAll() {
    if (!data?.tracks?.length) return
    const queue = data.tracks.map(t => ({ id: String(t.id), title: t.title, artist: t.artist ?? '', artworkUrl: t.artwork_url ?? undefined, streamUrl: `/library/stream/${t.id}` }))
    setQueue(queue, 0)
  }

  function onDragStart(e: React.DragEvent<HTMLLIElement>, index: number) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(index))
  }

  function onDrop(e: React.DragEvent<HTMLLIElement>, toIndex: number) {
    e.preventDefault()
    const fromIndex = Number(e.dataTransfer.getData('text/plain'))
    if (!data?.tracks || Number.isNaN(fromIndex)) return
    const arr = [...data.tracks]
    const [moved] = arr.splice(fromIndex, 1)
    arr.splice(toIndex, 0, moved)
    reorder.mutate(arr.map(t => t.id))
  }

  if (isLoading) return (
    <div className="space-y-4">
      <Link to="/playlists" className="text-sm text-muted-foreground">← Back</Link>
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      </div>
      <ul className="divide-y rounded-md border">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i} className="flex items-center gap-3 p-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-12 w-12" />
            <div className="flex-1">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="mt-2 h-3 w-32" />
            </div>
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
          </li>
        ))}
      </ul>
    </div>
  )
  if (isError || !data) return <div className="space-y-2"><Link to="/playlists" className="text-sm text-muted-foreground">← Back</Link><div>Playlist not found.</div></div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <Link to="/playlists" className="text-sm text-muted-foreground">← Back</Link>
          <h2 className="text-xl font-semibold">{data.name}</h2>
          {data.description && <p className="text-sm text-muted-foreground">{data.description}</p>}
        </div>
        <div className="flex gap-2">
          <Button onClick={onPlayAll}><Play className="h-4 w-4 mr-2"/>Play All</Button>
          <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary"><Pencil className="h-4 w-4 mr-2"/>Rename</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Rename Playlist</DialogTitle>
              </DialogHeader>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); updateMeta.mutate({ name: newName.trim() }); setRenameOpen(false) }}>
                <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Playlist name" />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" onClick={() => setRenameOpen(false)}>Cancel</Button>
                  <Button type="submit">Save</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <ul className="divide-y rounded-md border">
        {data.tracks.map((t, idx) => (
          <li
            key={t.id}
            className="flex items-center gap-3 p-2 select-none hover:bg-muted/40"
            draggable
            onDragStart={(e) => onDragStart(e, idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDrop(e, idx)}
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
            <div className="h-12 w-12 rounded bg-muted overflow-hidden">
              {t.artwork_url && <img src={t.artwork_url} alt="art" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{t.title}</div>
              <div className="truncate text-sm text-muted-foreground">{t.artist}</div>
            </div>
            {/* Mobile-friendly reorder controls */}
            <div className="flex sm:hidden items-center gap-1 mr-1">
              <Button variant="ghost" size="icon" onClick={() => {
                const arr = [...data.tracks]; if (idx <= 0) return; const [m] = arr.splice(idx,1); arr.splice(idx-1,0,m); reorder.mutate(arr.map(x=>x.id))
              }}><ChevronUp className="h-4 w-4"/></Button>
              <Button variant="ghost" size="icon" onClick={() => {
                const arr = [...data.tracks]; if (idx >= arr.length-1) return; const [m] = arr.splice(idx,1); arr.splice(idx+1,0,m); reorder.mutate(arr.map(x=>x.id))
              }}><ChevronDown className="h-4 w-4"/></Button>
            </div>
            <Button variant="ghost" size="icon" title="Play" onClick={() => setCurrent({ id: String(t.id), title: t.title, artist: t.artist ?? '', artworkUrl: t.artwork_url ?? undefined, streamUrl: `/library/stream/${t.id}` })}>
              <Play className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" title="Remove" onClick={() => removeTrack.mutate(t.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
