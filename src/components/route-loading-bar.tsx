import { useNavigation } from "react-router-dom"

export function RouteLoadingBar() {
  const navigation = useNavigation()
  const loading = navigation.state !== 'idle'
  if (!loading) return null
  return <div className="route-loading-bar" />
}

