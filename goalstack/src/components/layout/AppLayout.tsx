"use client"

import Sidebar from "./Sidebar"
import { ScrollArea } from "@/components/ui/scroll-area"

/**
 * AppLayout: Full-height flex layout with collapsible sidebar on the left
 * and a scrollable main content area on the right.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-6 min-h-full">{children}</div>
        </ScrollArea>
      </main>
    </div>
  )
}
