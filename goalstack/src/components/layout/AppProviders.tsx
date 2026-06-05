"use client"

import { useEffect } from "react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useSettingsStore, applyTheme } from "@/stores/settingsStore"
import AppLayout from "./AppLayout"

/**
 * AppProviders:
 * - Applies the saved theme on first render (before hydration flash)
 * - Wraps the app in TooltipProvider (required by shadcn/ui Tooltip)
 * - Renders AppLayout which includes the sidebar + main content area
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = useSettingsStore((s) => s.theme)

  // Apply theme whenever it changes (including on first hydration)
  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  return (
    <TooltipProvider delay={300}>
      <AppLayout>{children}</AppLayout>
    </TooltipProvider>
  )
}
