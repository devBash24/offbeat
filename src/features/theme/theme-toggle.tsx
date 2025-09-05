import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "../../components/ui/button"

const THEME_KEY = "offbeat.theme"

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    (localStorage.getItem(THEME_KEY) as "light" | "dark") ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  )

  useEffect(() => {
    const root = document.documentElement
    if (theme === "dark") root.classList.add("dark")
    else root.classList.remove("dark")
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  return (
    <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={() => setTheme(t => t === "dark" ? "light" : "dark")}> 
      {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  )
}

