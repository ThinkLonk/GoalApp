"use client"

import { useMemo } from "react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { CheckCircle2, Clock, Flame, Target, AlertCircle } from "lucide-react"
import { useGoalStore } from "@/stores/goalStore"
import { useTimerStore } from "@/stores/timerStore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { getCountdown } from "@/lib/countdown"
import { formatMinutes } from "@/lib/countdown"
import { GOAL_COLORS, PRIORITY_LABELS, PRIORITY_COLORS, STATUS_LABELS } from "@/lib/constants"
import Link from "next/link"

export default function DashboardPage() {
  const goals = useGoalStore((s) => s.goals)
  const tasks = useGoalStore((s) => s.tasks)
  const sessions = useTimerStore((s) => s.sessions)
  const getTodayTasks = useGoalStore((s) => s.getTodayTasks)
  const getOverdueTasks = useGoalStore((s) => s.getOverdueTasks)

  const today = format(new Date(), "EEEE, dd/MM/yyyy", { locale: vi })
  const todayStr = format(new Date(), "yyyy-MM-dd")
  const weekAgoStr = format(new Date(Date.now() - 7 * 24 * 3600 * 1000), "yyyy-MM-dd")

  // ── Stats ──────────────────────────────────────────────────────────────────

  const todayTasks = useMemo(() => getTodayTasks(), [tasks])
  const overdueTasks = useMemo(() => getOverdueTasks(), [tasks])
  const activeGoals = useMemo(() => goals.filter((g) => g.status === "in_progress"), [goals])

  const todayCompleted = useMemo(
    () => tasks.filter((t) => t.completedAt?.startsWith(todayStr)).length,
    [tasks, todayStr]
  )

  const todayFocusMinutes = useMemo(
    () =>
      sessions
        .filter((s) => s.startTime.startsWith(todayStr) && s.completed)
        .reduce((sum, s) => sum + s.actualMinutes, 0),
    [sessions, todayStr]
  )

  const weekFocusMinutes = useMemo(
    () =>
      sessions
        .filter((s) => s.startTime >= weekAgoStr && s.completed)
        .reduce((sum, s) => sum + s.actualMinutes, 0),
    [sessions, weekAgoStr]
  )

  // Upcoming deadlines (goals + tasks) within 7 days
  const upcomingDeadlines = useMemo(() => {
    const items: Array<{ label: string; deadline: string; countdown: ReturnType<typeof getCountdown> }> = []
    goals.forEach((g) => {
      if (g.deadline && g.status !== "completed") {
        const cd = getCountdown(g.deadline)
        if (cd && !cd.isOverdue && cd.urgency !== "normal") {
          items.push({ label: g.title, deadline: g.deadline, countdown: cd })
        }
      }
    })
    tasks.forEach((t) => {
      if (t.deadline && t.status !== "completed" && t.status !== "cancelled") {
        const cd = getCountdown(t.deadline)
        if (cd && !cd.isOverdue && cd.urgency !== "normal") {
          items.push({ label: t.title, deadline: t.deadline, countdown: cd })
        }
      }
    })
    return items.sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 5)
  }, [goals, tasks])

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <p className="text-sm text-muted-foreground capitalize">{today}</p>
        <h1 className="text-2xl font-bold mt-0.5">Dashboard</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<CheckCircle2 className="size-4 text-emerald-500" />}
          label="Đã hoàn thành hôm nay"
          value={todayCompleted}
          sub={`${todayTasks.length + todayCompleted} tổng`}
        />
        <StatCard
          icon={<Clock className="size-4 text-blue-500" />}
          label="Tập trung hôm nay"
          value={formatMinutes(todayFocusMinutes)}
          sub={`Tuần: ${formatMinutes(weekFocusMinutes)}`}
        />
        <StatCard
          icon={<Target className="size-4 text-violet-500" />}
          label="Mục tiêu đang làm"
          value={activeGoals.length}
          sub={`${goals.length} tổng`}
        />
        <StatCard
          icon={<AlertCircle className="size-4 text-amber-500" />}
          label="Quá hạn"
          value={overdueTasks.length}
          sub="công việc"
          highlight={overdueTasks.length > 0}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Active goals + Today tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Goals */}
          <Card>
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Mục tiêu đang thực hiện</CardTitle>
                <Link href="/goals" className="text-xs text-muted-foreground hover:text-foreground">
                  Xem tất cả →
                </Link>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {activeGoals.length === 0 ? (
                <EmptyState message="Chưa có mục tiêu nào đang thực hiện." linkHref="/goals" linkLabel="Tạo mục tiêu mới" />
              ) : (
                <div className="space-y-4">
                  {activeGoals.slice(0, 4).map((goal) => (
                    <GoalProgressRow key={goal.id} goal={goal} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Today Tasks */}
          <Card>
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Công việc hôm nay</CardTitle>
                <Link href="/today" className="text-xs text-muted-foreground hover:text-foreground">
                  Xem tất cả →
                </Link>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {todayTasks.length === 0 ? (
                <EmptyState message="Không có công việc nào cho hôm nay." linkHref="/today" linkLabel="Xem danh sách" />
              ) : (
                <div className="space-y-2">
                  {todayTasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="flex items-center gap-2 text-sm">
                      <div className="size-1.5 rounded-full bg-primary shrink-0" />
                      <span className="flex-1 truncate">{task.title}</span>
                      <Badge variant="outline" className={`text-[10px] shrink-0 ${PRIORITY_COLORS[task.priority]}`}>
                        {PRIORITY_LABELS[task.priority]}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Upcoming deadlines */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="text-base">Deadline sắp tới</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {upcomingDeadlines.length === 0 ? (
                <p className="text-sm text-muted-foreground">Không có deadline nào sắp tới.</p>
              ) : (
                <div className="space-y-3">
                  {upcomingDeadlines.map((item, i) => (
                    <div key={i} className="space-y-0.5">
                      <p className="text-sm font-medium truncate">{item.label}</p>
                      <p className={`text-xs ${item.countdown?.urgency === "soon" ? "text-amber-500" : "text-muted-foreground"}`}>
                        {item.countdown?.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Overdue */}
          {overdueTasks.length > 0 && (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardHeader className="border-b border-destructive/20">
                <CardTitle className="text-base text-destructive">Quá hạn ({overdueTasks.length})</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  {overdueTasks.slice(0, 4).map((task) => (
                    <div key={task.id} className="flex items-start gap-2 text-sm">
                      <AlertCircle className="size-3.5 text-destructive shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="truncate">{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {getCountdown(task.deadline)?.label}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  sub,
  highlight,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  sub: string
  highlight?: boolean
}) {
  return (
    <Card className={highlight ? "border-amber-500/30 bg-amber-500/5" : ""}>
      <CardContent className="pt-4">
        <div className="flex items-center gap-2 mb-2">
          {icon}
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </CardContent>
    </Card>
  )
}

function GoalProgressRow({ goal }: { goal: import("@/types").Goal }) {
  const countdown = getCountdown(goal.deadline)
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 min-w-0">
          <div className="size-2 rounded-full shrink-0" style={{ backgroundColor: goal.color }} />
          <Link href={`/goals?id=${goal.id}`} className="font-medium truncate hover:underline">
            {goal.title}
          </Link>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {countdown && (
            <span className={`text-xs ${countdown.urgency === "soon" ? "text-amber-500" : countdown.isOverdue ? "text-destructive" : "text-muted-foreground"}`}>
              {countdown.label}
            </span>
          )}
          <span className="text-xs font-medium">{goal.progress}%</span>
        </div>
      </div>
      <Progress value={goal.progress} className="h-1.5" />
    </div>
  )
}

function EmptyState({ message, linkHref, linkLabel }: { message: string; linkHref: string; linkLabel: string }) {
  return (
    <div className="text-center py-4">
      <p className="text-sm text-muted-foreground mb-2">{message}</p>
      <Link href={linkHref} className="text-sm text-primary hover:underline">
        {linkLabel}
      </Link>
    </div>
  )
}
