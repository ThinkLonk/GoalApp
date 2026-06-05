"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import GoalsPage from "./GoalsPage"
import GoalDetailPage from "./GoalDetailPage"

function GoalsRouterInner() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")

  if (id) {
    return <GoalDetailPage goalId={id} />
  }
  return <GoalsPage />
}

// Suspense required for useSearchParams with static export
export default function GoalsRouter() {
  return (
    <Suspense fallback={<div className="p-6 text-muted-foreground text-sm">Đang tải...</div>}>
      <GoalsRouterInner />
    </Suspense>
  )
}
