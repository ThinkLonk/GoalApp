"use client"

import { useState, useMemo } from "react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { AlertCircle, CheckCircle2, Clock } from "lucide-react"
import { useGoalStore } from "@/stores/goalStore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import TaskCard from "@/components/tasks/TaskCard"
import type { Priority, TaskStatus } from "@/types"

type FilterPriority = Priority | "all"

export default function TodayPage() {
  const goals = useGoalStore((s) => s.goals)
  const tasks = useGoalStore((s) => s.tasks)
  const getTodayTasks = useGoalStore((s) => s.getTodayTasks)
  const getOverdueTasks = useGoalStore((s) => s.getOverdueTasks)

  const [filterGoal, setFilterGoal] = useState<string>("all")
  const [filterPriority, setFilterPriority] = useState<FilterPriority>("all")
  const [showCompleted, setShowCompleted] = useState(false)

  const todayStr = format(new Date(), "EEEE, dd/MM/yyyy", { locale: vi })
  const today = format(new Date(), "yyyy-MM-dd")

  const todayTasks = useMemo(() => getTodayTasks(), [tasks])
  const overdueTasks = useMemo(() => getOverdueTasks(), [tasks])
  const completedToday = useMemo(
    () => tasks.filter((t) => t.completedAt?.startsWith(today) && t.status === "completed"),
    [tasks, today]
  )

  const allRelevant = useMemo(() => {
    let list = [...overdueTasks, ...todayTasks]
    if (showCompleted) list = [...list, ...completedToday]
    // Apply filters
    if (filterGoal !== "all") list = list.filter((t) => t.goalId === filterGoal)
    if (filterPriority !== "all") list = list.filter((t) => t.priority === filterPriority)
    return list
  }, [todayTasks, overdueTasks, completedToday, showCompleted, filterGoal, filterPriority])

  // Group by goal
  const grouped = useMemo(() => {
    const map = new Map<string, { goalTitle: string; goalColor: string; tasks: typeof allRelevant }>()
    allRelevant.forEach((task) => {
      const goal = goals.find((g) => g.id === task.goalId)
      const key = task.goalId
      if (!map.has(key)) {
        map.set(key, {
          goalTitle: goal?.title ?? "Không có mục tiêu",
          goalColor: goal?.color ?? "#6366f1",
          tasks: [],
        })
      }
      map.get(key)!.tasks.push(task)
    })
    return Array.from(map.entries())
  }, [allRelevant, goals])

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Hôm nay</h1>
        <p className="text-sm text-muted-foreground capitalize mt-0.5">{todayStr}</p>
      </div>

      {/* Summary */}
      <div className="flex gap-4 text-sm">
        <div className="flex items-center gap-1.5">
          <AlertCircle className="size-3.5 text-destructive" />
          <span><strong>{overdueTasks.length}</strong> quá hạn</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="size-3.5 text-amber-500" />
          <span><strong>{todayTasks.length}</strong> cần làm hôm nay</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="size-3.5 text-emerald-500" />
          <span><strong>{completedToday.length}</strong> đã xong</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Select value={filterGoal} onValueChange={(v) => v && setFilterGoal(v)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Lọc theo mục tiêu" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả mục tiêu</SelectItem>
            {goals.map((g) => (
              <SelectItem key={g.id} value={g.id}>{g.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterPriority} onValueChange={(v) => v && setFilterPriority(v as FilterPriority)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Ưu tiên" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="urgent">Khẩn cấp</SelectItem>
            <SelectItem value="high">Cao</SelectItem>
            <SelectItem value="medium">Trung bình</SelectItem>
            <SelectItem value="low">Thấp</SelectItem>
          </SelectContent>
        </Select>

        <button
          onClick={() => setShowCompleted(!showCompleted)}
          className={`text-sm px-3 py-1.5 rounded-md border transition-colors ${
            showCompleted ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"
          }`}
        >
          {showCompleted ? "Ẩn đã hoàn thành" : "Hiện đã hoàn thành"}
        </button>
      </div>

      {/* Tasks */}
      {grouped.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle2 className="size-12 text-emerald-500 mx-auto mb-3" />
          <p className="text-lg font-medium">Không có công việc nào!</p>
          <p className="text-sm text-muted-foreground mt-1">Hôm nay bạn không có task nào cần làm.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([goalId, { goalTitle, goalColor, tasks: groupTasks }]) => (
            <div key={goalId} className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full shrink-0" style={{ backgroundColor: goalColor }} />
                <h3 className="text-sm font-semibold">{goalTitle}</h3>
                <span className="text-xs text-muted-foreground">({groupTasks.length})</span>
              </div>
              <div className="space-y-2 pl-4">
                {groupTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
