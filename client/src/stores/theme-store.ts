import { create } from 'zustand'

export type ThemeMode = 'light' | 'dark'

const STORAGE_KEY = 'devflow-theme'

const readStored = (): ThemeMode | null => {
    try {
        const value = localStorage.getItem(STORAGE_KEY)
        return value === 'light' || value === 'dark' ? value : null
    } catch {
        return null
    }
}

const systemPrefersDark = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches

// Applies the theme to <html>. The same logic runs inline in index.html before first paint (no flash).
const apply = (mode: ThemeMode) => {
    document.documentElement.classList.toggle('dark', mode === 'dark')
}

type ThemeStore = {
    mode: ThemeMode
    toggle: () => void
    set: (mode: ThemeMode) => void
}

const initial: ThemeMode = readStored() ?? (systemPrefersDark() ? 'dark' : 'light')
apply(initial)

export const useThemeStore = create<ThemeStore>((set, get) => ({
    mode: initial,
    set: (mode) => {
        apply(mode)
        try { localStorage.setItem(STORAGE_KEY, mode) } catch { /* private mode: theme still applies for this session */ }
        set({ mode })
    },
    toggle: () => get().set(get().mode === 'dark' ? 'light' : 'dark'),
}))

// Follow the OS setting until the person has chosen explicitly.
if (typeof window !== 'undefined') {
    window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
        if (readStored() === null) {
            const mode: ThemeMode = event.matches ? 'dark' : 'light'
            apply(mode)
            useThemeStore.setState({ mode })
        }
    })
}
