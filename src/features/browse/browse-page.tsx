import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { StreamPage } from '../stream/stream-page'
import { LibraryPage } from '../library/library-page'

export function BrowsePage() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'library' ? 'library' : 'stream'

  function setTab(next: 'stream' | 'library') {
    const nextParams = new URLSearchParams(params)
    nextParams.set('tab', next)
    setParams(nextParams, { replace: true })
    try { localStorage.setItem('offbeat.lastTab', next) } catch {}
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant={tab === 'stream' ? 'default' : 'outline'} onClick={() => setTab('stream')}>Stream</Button>
        <Button variant={tab === 'library' ? 'default' : 'outline'} onClick={() => setTab('library')}>Library</Button>
      </div>
      {tab === 'stream' ? <StreamPage /> : <LibraryPage />}
    </div>
  )
}
