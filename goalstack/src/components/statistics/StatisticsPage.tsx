"use client"

import { useMemo } from "react"
import { format, subDays, eachDayOfInterval } from "date-fns"
import { vi } from "date-fns/locale"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import { useGoalStore } from "@/stores/goalStore"
import { useTimerStore } from "@/stores/timerStore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { formatMinutes } from "@/lib/countdown"
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants"

export default function StatisticsPage() {
  const goals = useGoalStore((s) => s.goals)
  const tasks = useGoalStore((s) => s.tasks)
  const sessions = useTimerStore((s) => s.sessions)

  const today = new Date()
  const todayStr = format(today, "yyyy-MM-dd")

  // ── Summary stats ──────────────────────────────────────────────────────────

  const totalCompleted = tasks.filter((t) => t.status === "completed").length
  const totalTasks = tasks.filter((t) => t.status !== "cancelled").length
  const completionRate = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0

  const totalFocusMinutes = sessions.filter((s) => s.completed).reduce((sum, s) => sum + s.actualMinutes, 0)
  const totalSessions = sessions.filter((s) => s.completed).length

  // ── Focus chart: last 7 days ───────────────────────────────────────────────

  const focusChartData = useMemo(() => {
    return eachDayOfInterval({ start: subDays(today, 6), end: today }).map((date) => {
      const dateStr = format(date, "yyyy-MM-dd")
      const minutes = sessions
        .filter((s) => s.startTime.startsWith(dateStr) && s.completed)
        .reduce((sum, s) => sum + s.actualMinutes, 0)
      return {
        day: format(date, "dd/MM"),
        minutes,
        hours: +(minutes / 60).toFixed(1),
      }
    })
  }, [sessions])

  // ── Task completion chart: last 7 days ────────────────────────────────────

  const taskChartData = useMemo(() => {
    return eachDayOfInterval({ start: subDays(today, 6), end: today }).map((date) => {
      const dateStr = format(date, "yyyy-MM-dd")
      const completed = tasks.filter((t) => t.completedAt?.startsWith(dateStr)).length
      return { day: format(date, "dd/MM"), completed }
    })
  }, [tasks])

  // ── Streak ────────────────────────────────────────────────────────────────

  const streak = useMemo(() => {
    let count = 0
    let current = today
    while (true) {
      const dateStr = format(current, "yyyy-MM-dd")
      const hasActivity =
        sessions.some((s) => s.startTime.startsWith(dateStr) && s.completed) ||
        tasks.some((t) => t.completedAt?.startsWith(dateStr))
      if (!hasActivity) break
      count++
      current = subDays(current, 1)
    }
    return count
  }, [sessions, tasks])

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Thống kê</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Tổng quan năng suất của bạn</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryCard label="Đã hoàn thành" value={totalCompleted} sub="công việc" />
        <SummaryCard label="Tỷ lệ hoàn thành" value={`${completionRate}%`} sub={`${totalCompleted}/${totalTasks}`} />
        <SummaryCard label="Tổng thời gian" value={formatMinutes(totalFocusMinutes)} sub={`${totalSessions} phiên`} />
        <SummaryCard label="Chuỗi ngày liên tục" value={streak} sub={streak === 0 ? "ngày" : streak === 1 ? "ngày 🔥" : "ngày 🔥"} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Thời gian tập trung (7 ngày)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={focusChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [`${value} giờ`, "Tập trung"]}
                  contentStyle={{ fontSize: 12 }}
                />
                <Bar dataKey="hours" fill="var(--color-primary)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Công việc hoàn thành (7 ngày)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={taskChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  formatter={(value) => [value, "Công việc"]}
                  contentStyle={{ fontSize: 12 }}
                />
                <Bar dataKey="completed" fill="var(--color-primary)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Goal progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Tiến độ theo mục tiêu</CardTitle>
        </CardHeader>
        <CardContent>
          {goals.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">Chưa có mục tiêu nào.</p>
          ) : (
            <div className="space-y-4">
              {goals.map((goal) => (
                <div key={goal.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="size-2 rounded-full shrink-0" style={{ backgroundColor: goal.color }} />
                      <span className="font-medium truncate">{goal.title}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${STATUS_COLORS[goal.status]}`}>
                        {STATUS_LABELS[goal.status]}
                      </span>
                      <span className="text-xs font-medium w-10 text-right">{goal.progress}%</span>
                    </div>
                  </div>
                  <Progress value={goal.progress} className="h-1.5" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function SummaryCard({ label, value, sub }: { label: string; value: string | number; sub: string }) {
  return (
    <Card>
      <CardContent className="pt-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </CardContent>
    </Card>
  )
}
