"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { AppSettings, Theme } from "@/types"

interface SettingsStore extends AppSettings {
  setTheme: (theme: Theme) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  updateTimerSettings: (settings: Partial<AppSettings["timer"]>) => void
  setBackupPath: (path: string) => void
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  sidebarCollapsed: false,
  backupFolderPath: "",
  backupIntervalMinutes: 30,
  timer: {
    pomodoroWork: 25,
    pomodoroBreak: 5,
    deepFocusWork: 50,
    deepFocusBreak: 10,
    soundEnabled: true,
  },
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setTheme: (theme) => {
        set({ theme })
        applyTheme(theme)
      },

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      updateTimerSettings: (settings) =>
        set((state) => ({ timer: { ...state.timer, ...settings } })),

      setBackupPath: (path) => set({ backupFolderPath: path }),
    }),
    { name: "goalstack-settings" }
  )
)

/**
 * Applies the theme to the document root element.
 * Called on store hydration and when the user changes the theme.
 */
export function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return

  const root = document.documentElement
  root.classList.remove("light", "dark")

  if (theme === "system") {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    root.classList.add(prefersDark ? "dark" : "light")
  } else {
    root.classList.add(theme)
  }
}
