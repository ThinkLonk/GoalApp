"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Target,
  CheckSquare,
  Timer,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Monitor,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSettingsStore } from "@/stores/settingsStore"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import type { Theme } from "@/types"

const NAV_ITEMS = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/goals", icon: Target, label: "Mục tiêu" },
  { href: "/today", icon: CheckSquare, label: "Hôm nay" },
  { href: "/timer", icon: Timer, label: "Tập trung" },
  { href: "/statistics", icon: BarChart3, label: "Thống kê" },
] as const

const THEME_ICONS: Record<Theme, React.ElementType> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
}

const THEME_CYCLE: Record<Theme, Theme> = {
  system: "light",
  light: "dark",
  dark: "system",
}

const THEME_LABELS: Record<Theme, string> = {
  light: "Sáng",
  dark: "Tối",
  system: "Hệ thống",
}

export default function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar, theme, setTheme } = useSettingsStore()

  const ThemeIcon = THEME_ICONS[theme]

  function cycleTheme() {
    setTheme(THEME_CYCLE[theme])
  }

  return (
    <aside
      className={cn(
        "flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border",
        "transition-all duration-200 shrink-0 select-none",
        sidebarCollapsed ? "w-14" : "w-52"
      )}
    >
      {/* Logo / App Name */}
      <div
        className={cn(
          "flex items-center gap-2.5 px-3 h-14 border-b border-sidebar-border",
          sidebarCollapsed && "justify-center px-0"
        )}
      >
        <div className="size-7 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <Target className="size-4 text-primary-foreground" />
        </div>
        {!sidebarCollapsed && (
          <span className="font-semibold text-sm tracking-tight">GoalStack</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-0.5 p-2 flex-1">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href)
          return (
            <NavItem
              key={href}
              href={href}
              icon={Icon}
              label={label}
              isActive={isActive}
              collapsed={sidebarCollapsed}
            />
          )
        })}
      </nav>

      {/* Bottom: Theme + Settings + Collapse */}
      <div className="flex flex-col gap-0.5 p-2 border-t border-sidebar-border">
        {/* Theme toggle */}
        <NavButton
          icon={ThemeIcon}
          label={`Giao diện: ${THEME_LABELS[theme]}`}
          collapsed={sidebarCollapsed}
          onClick={cycleTheme}
        />

        {/* Settings */}
        <NavItem
          href="/settings"
          icon={Settings}
          label="Cài đặt"
          isActive={pathname.startsWith("/settings")}
          collapsed={sidebarCollapsed}
        />

        {/* Collapse toggle */}
        <button
          onClick={toggleSidebar}
          className={cn(
            "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm",
            "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            "transition-colors w-full",
            sidebarCollapsed && "justify-center px-0"
          )}
          title={sidebarCollapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="size-4 shrink-0" />
          ) : (
            <>
              <ChevronLeft className="size-4 shrink-0" />
              <span>Thu gọn</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}

// ─── Sub-components ─────────────────────────────────────────────────────────

interface NavItemProps {
  href: string
  icon: React.ElementType
  label: string
  isActive: boolean
  collapsed: boolean
}

function NavItem({ href, icon: Icon, label, isActive, collapsed }: NavItemProps) {
  const button = (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm",
        "transition-colors w-full",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        collapsed && "justify-center px-0"
      )}
    >
      <Icon className="size-4 shrink-0" />
      {!collapsed && <span>{label}</span>}
    </Link>
  )

  if (!collapsed) return button

  return (
    <Tooltip>
      <TooltipTrigger className="block w-full">{button}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

interface NavButtonProps {
  icon: React.ElementType
  label: string
  collapsed: boolean
  onClick: () => void
}

function NavButton({ icon: Icon, label, collapsed, onClick }: NavButtonProps) {
  const button = (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm",
        "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        "transition-colors w-full",
        collapsed && "justify-center px-0"
      )}
    >
      <Icon className="size-4 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </button>
  )

  if (!collapsed) return button

  return (
    <Tooltip>
      <TooltipTrigger className="block w-full">{button}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}
