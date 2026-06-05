"use client"

import { useState, useEffect } from "react"
import { Plus, X } from "lucide-react"
import { useGoalStore } from "@/stores/goalStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PRIORITY_LABELS } from "@/lib/constants"
import type { Task, Priority, TaskStatus } from "@/types"

interface TaskFormProps {
  open: boolean
  onClose: () => void
  goalId: string
  milestoneId?: string | null
  editTask?: Task
}

interface FormData {
  title: string
  description: string
  deadline: string
  estimatedMinutes: string
  priority: Priority
  status: TaskStatus
  notes: string
  links: string[]
}

const EMPTY: FormData = {
  title: "",
  description: "",
  deadline: "",
  estimatedMinutes: "",
  priority: "medium",
  status: "todo",
  notes: "",
  links: [],
}

export default function TaskForm({ open, onClose, goalId, milestoneId, editTask }: TaskFormProps) {
  const addTask = useGoalStore((s) => s.addTask)
  const updateTask = useGoalStore((s) => s.updateTask)
  const [form, setForm] = useState<FormData>(EMPTY)
  const [newLink, setNewLink] = useState("")

  useEffect(() => {
    if (editTask) {
      setForm({
        title: editTask.title,
        description: editTask.description,
        deadline: editTask.deadline?.slice(0, 16) ?? "",
        estimatedMinutes: editTask.estimatedMinutes?.toString() ?? "",
        priority: editTask.priority,
        status: editTask.status,
        notes: editTask.notes,
        links: [...editTask.links],
      })
    } else {
      setForm(EMPTY)
    }
  }, [editTask, open])

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function addLink() {
    if (!newLink.trim()) return
    set("links", [...form.links, newLink.trim()])
    setNewLink("")
  }

  function removeLink(index: number) {
    set("links", form.links.filter((_, i) => i !== index))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return

    const data = {
      goalId,
      milestoneId: milestoneId ?? editTask?.milestoneId ?? null,
      title: form.title.trim(),
      description: form.description,
      deadline: form.deadline || null,
      estimatedMinutes: form.estimatedMinutes ? parseInt(form.estimatedMinutes) : null,
      priority: form.priority,
      status: form.status,
      notes: form.notes,
      links: form.links,
    }

    if (editTask) {
      updateTask(editTask.id, data)
    } else {
      addTask(data)
    }
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editTask ? "Chỉnh sửa công việc" : "Thêm công việc mới"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Tên công việc *</Label>
            <Input
              id="task-title"
              placeholder="Ví dụ: Đọc Unit 5 trong sách ngữ pháp"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="task-desc">Mô tả</Label>
            <Textarea
              id="task-desc"
              placeholder="Mô tả chi tiết (tùy chọn)"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
            />
          </div>

          {/* Deadline + Estimate */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="task-deadline">Hạn hoàn thành</Label>
              <Input
                id="task-deadline"
                type="datetime-local"
                value={form.deadline}
                onChange={(e) => set("deadline", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-est">Thời gian ước tính (phút)</Label>
              <Input
                id="task-est"
                type="number"
                placeholder="60"
                min={1}
                value={form.estimatedMinutes}
                onChange={(e) => set("estimatedMinutes", e.target.value)}
              />
            </div>
          </div>

          {/* Priority + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Mức độ ưu tiên</Label>
              <Select value={form.priority} onValueChange={(v) => v && set("priority", v as Priority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["urgent", "high", "medium", "low"] as Priority[]).map((p) => (
                    <SelectItem key={p} value={p}>{PRIORITY_LABELS[p]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Trạng thái</Label>
              <Select value={form.status} onValueChange={(v) => v && set("status", v as TaskStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">Cần làm</SelectItem>
                  <SelectItem value="in_progress">Đang làm</SelectItem>
                  <SelectItem value="completed">Hoàn thành</SelectItem>
                  <SelectItem value="cancelled">Đã hủy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="task-notes">Ghi chú</Label>
            <Textarea
              id="task-notes"
              placeholder="Ghi chú thêm..."
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={2}
            />
          </div>

          {/* Links */}
          <div className="space-y-1.5">
            <Label>Liên kết</Label>
            <div className="flex gap-2">
              <Input
                placeholder="https://..."
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLink())}
              />
              <Button type="button" variant="outline" size="sm" onClick={addLink}>
                <Plus className="size-3.5" />
              </Button>
            </div>
            {form.links.length > 0 && (
              <div className="space-y-1 mt-1">
                {form.links.map((link, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="flex-1 truncate text-muted-foreground">{link}</span>
                    <button type="button" onClick={() => removeLink(i)} className="text-muted-foreground hover:text-destructive">
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
            <Button type="submit">{editTask ? "Lưu thay đổi" : "Thêm công việc"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
