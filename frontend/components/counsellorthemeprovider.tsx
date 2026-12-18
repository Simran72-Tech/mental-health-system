"use client"

import * as React from "react"

type Theme = "light" | "dark" | "system"

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: "light" | "dark"
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined)

export function useTheme() {
  const context = React.useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

interface ThemeProviderProps {
  children: React.ReactNode
  attribute?: string
  defaultTheme?: Theme
  enableSystem?: boolean
  disableTransitionOnChange?: boolean
}

export function ThemeProvider({ children, defaultTheme = "system", ...props }: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme)
  const [mounted, setMounted] = React.useState(false)

  const getSystemTheme = React.useCallback((): "light" | "dark" => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
    }
    return "light"
  }, [])

  const resolvedTheme = React.useMemo(() => {
    if (!mounted) return "light" // Default during SSR
    if (theme === "system") {
      return getSystemTheme()
    }
    return theme as "light" | "dark"
  }, [theme, getSystemTheme, mounted])

  const setTheme = React.useCallback(
    (newTheme: Theme) => {
      setThemeState(newTheme)
      if (typeof window !== "undefined") {
        localStorage.setItem("theme", newTheme)

        // Apply theme to document
        const root = document.documentElement
        root.classList.remove("light", "dark")

        if (newTheme === "system") {
          root.classList.add(getSystemTheme())
        } else {
          root.classList.add(newTheme)
        }
      }
    },
    [getSystemTheme],
  )

  React.useEffect(() => {
    setMounted(true)

    if (typeof window !== "undefined") {
      const savedTheme = (localStorage.getItem("theme") as Theme) || defaultTheme
      setThemeState(savedTheme)

      // Apply initial theme
      const root = document.documentElement
      root.classList.remove("light", "dark")

      if (savedTheme === "system") {
        root.classList.add(getSystemTheme())
      } else {
        root.classList.add(savedTheme)
      }
    }
  }, [defaultTheme, getSystemTheme])

  React.useEffect(() => {
    if (typeof window !== "undefined" && theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")

      const handleChange = () => {
        const root = document.documentElement
        root.classList.remove("light", "dark")
        root.classList.add(getSystemTheme())
      }

      mediaQuery.addEventListener("change", handleChange)
      return () => mediaQuery.removeEventListener("change", handleChange)
    }
  }, [theme, getSystemTheme])

  return <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>{children}</ThemeContext.Provider>
}
