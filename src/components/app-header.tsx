import { Link } from "react-router-dom"
import { ThemeToggle } from "../features/theme/theme-toggle"
import { Input } from "./ui/input"
import { useNavigate, useSearchParams } from "react-router-dom"

export function AppHeader() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const q = String(fd.get("q") || "")
    const last = localStorage.getItem('offbeat.lastTab') || 'stream'
    const sp = new URLSearchParams()
    if (q) sp.set('q', q)
    sp.set('tab', last)
    navigate(`/?${sp.toString()}`)
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center px-4 gap-3">
        <Link to="/" className="font-semibold tracking-tight text-xl">Offbeat</Link>
        <form onSubmit={onSubmit} className="ml-auto w-full max-w-md">
          <Input id="global-search" name="q" placeholder="Search songs, artists..." defaultValue={params.get("q") ?? ""} />
        </form>
        <ThemeToggle />
      </div>
    </header>
  )
}
