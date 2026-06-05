"use client"

import { useMemo } from "react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { Clock, CheckCircle2, XCircle } from "lucide-react"
import { useTimerStore } from "@/stores/timerStore"
import { useGoalStore } from "@/stores/goalStore"
import { formatMinutes } from "@/lib/countdown"

export default function SessionHistory() {
  const sessions = useTimerStore((s) => s.sessions)
  const goals = useGoalStore((s) => s.goals)

  const today = new Date().toISOString().slice(0, 10)

  const todaySessions = useMemo(
    () => sessions.filter((s) => s.startTime.startsWith(today)).reverse(),
    [sessions, today]
  )

  if (todaySessions.length === 0) return null

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Phiên hôm nay ({todaySessions.length})</h3>
      <div className="space-y-2">
        {todaySessions.map((session) => {
          const goal = goals.find((g) => g.id === session.goalId)
          const startTime = format(new Date(session.startTime), "HH:mm", { locale: vi })
          const modeName =
            session.type === "pomodoro" ? "Pomodoro" : session.type === "deep_focus" ? "Deep Focus" : "Tùy chỉnh"

          return (
            <div key={session.id} className="flex items-center gap-3 text-sm">
              {session.completed ? (
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="size-4 text-muted-foreground shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{modeName}</span>
                  <span className="text-muted-foreground text-xs">{startTime}</span>
                  {goal && (
                    <span className="text-xs text-muted-foreground truncate">· {goal.title}</span>
                  )}
                </div>
              </div>
              <span className="text-xs text-muted-foreground shrink-0">
                {formatMinutes(session.actualMinutes)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
