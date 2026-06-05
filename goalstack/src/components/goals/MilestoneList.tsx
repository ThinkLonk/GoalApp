"use client"

import { useState } from "react"
import { Plus, ChevronDown, ChevronRight, Pencil, Trash2, CheckCircle2, Circle } from "lucide-react"
import { useShallow } from "zustand/react/shallow"
import { useGoalStore } from "@/stores/goalStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import TaskCard from "@/components/tasks/TaskCard"
import TaskForm from "@/components/tasks/TaskForm"
import { cn } from "@/lib/utils"
import type { Milestone } from "@/types"

export default function MilestoneList({ goalId }: { goalId: string }) {
  const milestones = useGoalStore(useShallow((s) => s.getMilestonesForGoal(goalId)))
  const addMilestone = useGoalStore((s) => s.addMilestone)
  const [showForm, setShowForm] = useState(false)
  const [showTaskForm, setShowTaskForm] = useState<string | null>(null) // milestoneId

  return (
    <div className="space-y-3">
      {/* Milestone list */}
      {milestones.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm mb-3">Chưa có cột mốc nào. Thêm cột mốc để chia nhỏ mục tiêu.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {milestones.map((ms, index) => (
            <MilestoneItem
              key={ms.id}
              milestone={ms}
              index={index}
              onAddTask={() => setShowTaskForm(ms.id)}
            />
          ))}
        </div>
      )}

      {/* Add Milestone button */}
      <Button variant="outline" size="sm" onClick={() => setShowForm(true)} className="w-full border-dashed">
        <Plus className="size-3.5" /> Thêm cột mốc
      </Button>

      {/* Milestone form */}
      <MilestoneForm
        open={showForm}
        onClose={() => setShowForm(false)}
        goalId={goalId}
        order={milestones.length}
      />

      {/* Task form for a specific milestone */}
      {showTaskForm && (
        <TaskForm
          open={!!showTaskForm}
          onClose={() => setShowTaskForm(null)}
          goalId={goalId}
          milestoneId={showTaskForm}
        />
      )}
    </div>
  )
}

// ─── Milestone Item ──────────────────────────────────────────────────────────

function MilestoneItem({
  milestone,
  index,
  onAddTask,
}: {
  milestone: Milestone
  index: number
  onAddTask: () => void
}) {
  const tasks = useGoalStore(useShallow((s) => s.getTasksForMilestone(milestone.id)))
  const updateMilestone = useGoalStore((s) => s.updateMilestone)
  const deleteMilestone = useGoalStore((s) => s.deleteMilestone)
  const [expanded, setExpanded] = useState(true)
  const [showEdit, setShowEdit] = useState(false)

  const completedCount = tasks.filter((t) => t.status === "completed").length

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Milestone header */}
      <div
        className="flex items-center gap-2 px-3 py-2.5 bg-muted/40 hover:bg-muted/60 cursor-pointer transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <button className="text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); setExpanded(!expanded) }}>
          {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </button>

        <span className="text-xs font-medium text-muted-foreground w-5 shrink-0">#{index + 1}</span>

        <span className="flex-1 text-sm font-medium">{milestone.title}</span>

        {tasks.length > 0 && (
          <span className="text-xs text-muted-foreground">{completedCount}/{tasks.length}</span>
        )}

        {/* Status indicator */}
        <span className={cn(
          "inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium",
          milestone.status === "completed"
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
            : milestone.status === "in_progress"
            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
            : "bg-muted text-muted-foreground"
        )}>
          {milestone.status === "completed" ? "Xong" : milestone.status === "in_progress" ? "Đang làm" : "Chưa bắt đầu"}
        </span>

        {/* Actions */}
        <div className="flex gap-0.5" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon-xs" onClick={() => setShowEdit(true)}><Pencil className="size-3" /></Button>
          <Button variant="ghost" size="icon-xs" className="hover:text-destructive" onClick={() => deleteMilestone(milestone.id)}><Trash2 className="size-3" /></Button>
        </div>
      </div>

      {/* Tasks */}
      {expanded && (
        <div className="p-3 space-y-2">
          {milestone.description && (
            <p className="text-xs text-muted-foreground mb-2">{milestone.description}</p>
          )}
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
          <Button variant="ghost" size="sm" onClick={onAddTask} className="w-full border border-dashed text-muted-foreground hover:text-foreground">
            <Plus className="size-3.5" /> Thêm công việc
          </Button>
        </div>
      )}

      {/* Edit form */}
      <MilestoneForm
        open={showEdit}
        onClose={() => setShowEdit(false)}
        goalId={milestone.goalId}
        order={milestone.order}
        editMilestone={milestone}
      />
    </div>
  )
}

// ─── Milestone Form ──────────────────────────────────────────────────────────

function MilestoneForm({
  open,
  onClose,
  goalId,
  order,
  editMilestone,
}: {
  open: boolean
  onClose: () => void
  goalId: string
  order: number
  editMilestone?: Milestone
}) {
  const addMilestone = useGoalStore((s) => s.addMilestone)
  const updateMilestone = useGoalStore((s) => s.updateMilestone)
  const [title, setTitle] = useState(editMilestone?.title ?? "")
  const [description, setDescription] = useState(editMilestone?.description ?? "")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    if (editMilestone) {
      updateMilestone(editMilestone.id, { title: title.trim(), description })
    } else {
      addMilestone({
        goalId,
        title: title.trim(),
        description,
        deadline: null,
        status: "not_started",
        order,
      })
      setTitle("")
      setDescription("")
    }
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editMilestone ? "Sửa cột mốc" : "Thêm cột mốc"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="ms-title">Tên cột mốc *</Label>
            <Input
              id="ms-title"
              placeholder="Ví dụ: Hoàn thành chương 1-5"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ms-desc">Mô tả</Label>
            <Input
              id="ms-desc"
              placeholder="Mô tả ngắn (tùy chọn)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
            <Button type="submit">{editMilestone ? "Lưu" : "Thêm"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
