import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

interface UiPreferencesValue {
  dramaticMode: boolean
  toggleDramaticMode: () => void
}

const STORAGE_KEY = 'arena-dramatic-mode'

const UiPreferencesContext = createContext<UiPreferencesValue | null>(null)

export function UiPreferencesProvider({ children }: { children: ReactNode }) {
  const [dramaticMode, setDramaticMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dramatic-mode', dramaticMode)
    try {
      localStorage.setItem(STORAGE_KEY, dramaticMode ? '1' : '0')
    } catch {
      // ignore storage failures
    }
  }, [dramaticMode])

  const toggleDramaticMode = useCallback(() => {
    setDramaticMode((prev) => !prev)
  }, [])

  const value = useMemo(
    () => ({ dramaticMode, toggleDramaticMode }),
    [dramaticMode, toggleDramaticMode],
  )

  return (
    <UiPreferencesContext.Provider value={value}>{children}</UiPreferencesContext.Provider>
  )
}

export function useUiPreferences(): UiPreferencesValue {
  const ctx = useContext(UiPreferencesContext)
  if (!ctx) {
    throw new Error('useUiPreferences must be used within UiPreferencesProvider')
  }
  return ctx
}
