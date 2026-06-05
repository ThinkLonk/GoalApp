"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Plus, Pencil, Trash2, ChevronDown, ChevronRight, CheckCircle2, Circle } from "lucide-react"
import { useShallow } from "zustand/react/shallow"
import { useGoalStore } from "@/stores/goalStore"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { getCountdown } from "@/lib/countdown"
import { PRIORITY_LABELS, PRIORITY_BG, STATUS_LABELS, STATUS_COLORS } from "@/lib/constants"
import GoalForm from "./GoalForm"
import MilestoneList from "./MilestoneList"
import TaskForm from "@/components/tasks/TaskForm"
import TaskCard from "@/components/tasks/TaskCard"
import type { Goal } from "@/types"

export default function GoalDetailPage({ goalId }: { goalId: string }) {
  const router = useRouter()
  const goal = useGoalStore((s) => s.getGoalById(goalId))
  const tasks = useGoalStore(useShallow((s) => s.getTasksForGoal(goalId)))
  const deleteGoal = useGoalStore((s) => s.deleteGoal)

  const [showEdit, setShowEdit] = useState(false)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [activeTab, setActiveTab] = useState<"milestones" | "tasks">("milestones")

  if (!goal) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Không tìm thấy mục tiêu.</p>
        <Button variant="ghost" className="mt-4" onClick={() => router.push("/goals")}>
          <ArrowLeft className="size-4" /> Quay lại
        </Button>
      </div>
    )
  }

  const countdown = getCountdown(goal.deadline)
  const completedTasks = tasks.filter((t) => t.status === "completed").length
  const unlinkedTasks = tasks.filter((t) => !t.milestoneId)

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back */}
      <Button variant="ghost" size="sm" onClick={() => router.push("/goals")} className="-ml-2 text-muted-foreground">
        <ArrowLeft className="size-4" /> Mục tiêu
      </Button>

      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="size-3 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: goal.color }} />
            <h1 className="text-2xl font-bold leading-tight">{goal.title}</h1>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>
              <Pencil className="size-3.5" /> Sửa
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => { deleteGoal(goal.id); router.push("/goals") }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {goal.category && <Badge variant="outline">{goal.category}</Badge>}
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[goal.status]}`}>
            {STATUS_LABELS[goal.status]}
          </span>
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${PRIORITY_BG[goal.priority]}`}>
            {PRIORITY_LABELS[goal.priority]}
          </span>
          {countdown && (
            <span className={`text-xs font-medium ${countdown.isOverdue ? "text-destructive" : countdown.urgency === "soon" ? "text-amber-500" : "text-muted-foreground"}`}>
              {countdown.label}
            </span>
          )}
        </div>

        {goal.description && (
          <p className="text-sm text-muted-foreground">{goal.description}</p>
        )}

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{completedTasks}/{tasks.length} công việc hoàn thành</span>
            <span className="font-medium">{goal.progress}%</span>
          </div>
          <Progress value={goal.progress} className="h-2" />
        </div>
      </div>

      <Separator />

      {/* Tab Navigation */}
      <div className="flex gap-4">
        <button
          onClick={() => setActiveTab("milestones")}
          className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
            activeTab === "milestones" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Cột mốc & Công việc
        </button>
        <button
          onClick={() => setActiveTab("tasks")}
          className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
            activeTab === "tasks" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Tất cả công việc ({tasks.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "milestones" ? (
        <MilestoneList goalId={goalId} />
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">{tasks.length} công việc</p>
            <Button size="sm" onClick={() => setShowTaskForm(true)}>
              <Plus className="size-3.5" /> Thêm công việc
            </Button>
          </div>
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">Chưa có công việc nào.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Forms */}
      <GoalForm open={showEdit} onClose={() => setShowEdit(false)} editGoal={goal} />
      <TaskForm
        open={showTaskForm}
        onClose={() => setShowTaskForm(false)}
        goalId={goalId}
      />
    </div>
  )
}
