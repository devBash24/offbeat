import { Outlet } from "react-router-dom"
import { AppHeader } from "./components/app-header"
import { PlayerBar } from "./features/player/player-bar"
import { Toaster } from "./components/ui/sonner"
import { RouteLoadingBar } from "./components/route-loading-bar"
import { BottomTabs } from "./components/navigation/bottom-tabs"
import { SidebarNav } from "./components/navigation/sidebar-nav"

export default function App() {
  return (
    <div className="min-h-dvh flex flex-col">
      <RouteLoadingBar />
      <AppHeader />
      <SidebarNav />
      <main className="flex-1 px-4 py-4 md:ml-56 md:px-6 pb-40 md:pb-28">
        <Outlet />
      </main>
      <Toaster richColors position="top-right" />
      <BottomTabs />
      <PlayerBar />
    </div>
  )
}
