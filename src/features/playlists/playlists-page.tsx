import { useState } from "react"
import { Button } from "../../components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog"
import { Input } from "../../components/ui/input"
import { toast } from "../../components/ui/sonner"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createPlaylistApi, deletePlaylistApi, getPlaylists } from "../../lib/api-playlists"
import { Skeleton } from "../../components/ui/skeleton"

export function PlaylistsPage() {
  const qc = useQueryClient()
  const { data: playlists = [], isLoading } = useQuery({ queryKey: ['playlists'], queryFn: getPlaylists })
  const create = useMutation({
    mutationFn: (name: string) => createPlaylistApi({ name }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['playlists'] }); toast.success('Playlist created') },
  })
  const remove = useMutation({
    mutationFn: (id: number) => deletePlaylistApi(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['playlists'] }); toast.success('Playlist deleted') },
  })
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")

  function onCreate(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    create.mutate(trimmed)
    setName("")
    setOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Playlists</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Create Playlist</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Playlist</DialogTitle>
            </DialogHeader>
            <form onSubmit={onCreate} className="space-y-4">
              <Input autoFocus placeholder="Playlist name" value={name} onChange={(e) => setName(e.target.value)} />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit">Create</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i} className="rounded-lg border bg-card p-3">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="mt-2 h-4 w-1/3" />
              <div className="mt-3 flex gap-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-20" />
              </div>
            </li>
          ))}
        </ul>
      )}
      {playlists.length === 0 && !isLoading && (
        <p className="text-sm text-muted-foreground">No playlists yet.</p>
      )}

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {playlists.map((p) => (
          <li key={p.id} className="rounded-lg border bg-card p-3">
            <div className="font-medium">
              <a className="hover:underline" href={`/playlists/${p.id}`}>{p.name}</a>
            </div>
            <div className="text-sm text-muted-foreground">{p.count ?? 0} tracks</div>
            <div className="mt-3 flex gap-2">
              <a href={`/playlists/${p.id}`}><Button variant="secondary">Open</Button></a>
              <Button variant="outline" onClick={() => remove.mutate(p.id)}>Delete</Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
