import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function SearchRedirect() {
  const loc = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    const params = new URLSearchParams(loc.search)
    const q = params.get('q') || ''
    // Route to Browse with last tab (or stream) by default
    const last = localStorage.getItem('offbeat.lastTab') || 'stream'
    const next = new URLSearchParams()
    if (q) next.set('q', q)
    next.set('tab', last)
    navigate(`/?${next.toString()}`, { replace: true })
    // Focus the global search input shortly after navigation
    setTimeout(() => {
      const el = document.getElementById('global-search') as HTMLInputElement | null
      el?.focus()
      if (q) {
        el!.setSelectionRange(el!.value.length, el!.value.length)
      }
    }, 0)
  }, [loc.search, navigate])
  return null
}
