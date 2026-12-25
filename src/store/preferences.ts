import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { detectLanguage, messagesByLanguage, type Language, type Messages } from '../i18n'

export type Theme = 'light' | 'dark'

type Preferences = {
  language: Language
  theme: Theme | null
  isInstallHintDismissed: boolean
  setLanguage: (language: Language) => void
  setTheme: (theme: Theme) => void
  dismissInstallHint: () => void
}

export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      language: detectLanguage(navigator.languages),
      theme: null,
      isInstallHintDismissed: false,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      dismissInstallHint: () => set({ isInstallHintDismissed: true }),
    }),
    { name: 'jyn-siatka-preferences', version: 1 },
  ),
)

export const useMessages = (): Messages => messagesByLanguage[usePreferences((state) => state.language)]
