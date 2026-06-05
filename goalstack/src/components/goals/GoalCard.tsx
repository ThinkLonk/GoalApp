"use client"

import Link from "next/link"
import { Trash2, Pencil } from "lucide-react"
import { useShallow } from "zustand/react/shallow"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { useGoalStore } from "@/stores/goalStore"
import { getCountdown } from "@/lib/countdown"
import { PRIORITY_LABELS, PRIORITY_BG, STATUS_LABELS, STATUS_COLORS } from "@/lib/constants"
import { useState } from "react"
import type { Goal } from "@/types"
import GoalForm from "./GoalForm"

export default function GoalCard({ goal }: { goal: Goal }) {
  const deleteGoal = useGoalStore((s) => s.deleteGoal)
  const updateGoal = useGoalStore((s) => s.updateGoal)
  const tasks = useGoalStore(
    useShallow((s) => s.tasks.filter((t) => t.goalId === goal.id && t.status !== "cancelled"))
  )
  const completedTasks = tasks.filter((t) => t.status === "completed").length

  const [showDelete, setShowDelete] = useState(false)
  const [showEdit, setShowEdit] = useState(false)

  const countdown = getCountdown(goal.deadline)

  return (
    <>
      <Card className="group/card relative hover:ring-2 hover:ring-primary/20 transition-all">
        {/* Color accent top border */}
        <div className="h-1 rounded-t-xl" style={{ backgroundColor: goal.color }} />

        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <Link href={`/goals?id=${goal.id}`} className="flex-1 min-w-0">
              <h3 className="font-medium text-sm leading-snug hover:underline line-clamp-2">{goal.title}</h3>
            </Link>
            {/* Actions — visible on hover */}
            <div className="flex gap-0.5 opacity-0 group-hover/card:opacity-100 transition-opacity shrink-0">
              <Button variant="ghost" size="icon-xs" onClick={() => setShowEdit(true)} title="Chỉnh sửa">
                <Pencil className="size-3" />
              </Button>
              <Button variant="ghost" size="icon-xs" onClick={() => setShowDelete(true)} title="Xóa" className="hover:text-destructive">
                <Trash2 className="size-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Category */}
          {goal.category && (
            <p className="text-xs text-muted-foreground">{goal.category}</p>
          )}

          {/* Badges */}
          <div className="flex flex-wrap gap-1.5">
            <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium ${STATUS_COLORS[goal.status]}`}>
              {STATUS_LABELS[goal.status]}
            </span>
            <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium ${PRIORITY_BG[goal.priority]}`}>
              {PRIORITY_LABELS[goal.priority]}
            </span>
          </div>

          {/* Progress */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{completedTasks}/{tasks.length} công việc</span>
              <span className="font-medium text-foreground">{goal.progress}%</span>
            </div>
            <Progress value={goal.progress} className="h-1.5" />
          </div>

          {/* Deadline countdown */}
          {countdown && (
            <p className={`text-xs font-medium ${
              countdown.isOverdue ? "text-destructive" : countdown.urgency === "soon" ? "text-amber-500" : "text-muted-foreground"
            }`}>
              {countdown.label}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa mục tiêu?</DialogTitle>
            <DialogDescription>
              Xóa <strong>"{goal.title}"</strong> sẽ xóa toàn bộ cột mốc và công việc liên quan. Thao tác này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setShowDelete(false)}>Hủy</Button>
            <Button variant="destructive" onClick={() => { deleteGoal(goal.id); setShowDelete(false) }}>
              Xóa
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit form */}
      <GoalForm open={showEdit} onClose={() => setShowEdit(false)} editGoal={goal} />
    </>
  )
}
