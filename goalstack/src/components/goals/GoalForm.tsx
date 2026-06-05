"use client"

import { useState, useEffect } from "react"
import { useGoalStore } from "@/stores/goalStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { GOAL_COLORS, GOAL_CATEGORIES, PRIORITY_LABELS, STATUS_LABELS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Goal, Priority, GoalStatus } from "@/types"

interface GoalFormProps {
  open: boolean
  onClose: () => void
  editGoal?: Goal
}

interface FormData {
  title: string
  description: string
  category: string
  startDate: string
  deadline: string
  priority: Priority
  status: GoalStatus
  color: string
}

const EMPTY_FORM: FormData = {
  title: "",
  description: "",
  category: "",
  startDate: new Date().toISOString().slice(0, 10),
  deadline: "",
  priority: "medium",
  status: "not_started",
  color: GOAL_COLORS[0],
}

export default function GoalForm({ open, onClose, editGoal }: GoalFormProps) {
  const addGoal = useGoalStore((s) => s.addGoal)
  const updateGoal = useGoalStore((s) => s.updateGoal)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)

  useEffect(() => {
    if (editGoal) {
      setForm({
        title: editGoal.title,
        description: editGoal.description,
        category: editGoal.category,
        startDate: editGoal.startDate,
        deadline: editGoal.deadline ?? "",
        priority: editGoal.priority,
        status: editGoal.status,
        color: editGoal.color,
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [editGoal, open])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return

    const data = {
      title: form.title.trim(),
      description: form.description,
      category: form.category,
      startDate: form.startDate,
      deadline: form.deadline || null,
      durationDays: null,
      priority: form.priority,
      status: form.status,
      color: form.color,
      progress: editGoal?.progress ?? 0,
    }

    if (editGoal) {
      updateGoal(editGoal.id, data)
    } else {
      addGoal(data)
    }
    onClose()
  }

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editGoal ? "Chỉnh sửa mục tiêu" : "Tạo mục tiêu mới"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">Tên mục tiêu *</Label>
            <Input
              id="title"
              placeholder="Ví dụ: Học IELTS đạt 7.0"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="desc">Mô tả</Label>
            <Textarea
              id="desc"
              placeholder="Mô tả chi tiết về mục tiêu..."
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
            />
          </div>

          {/* Category + Color */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Danh mục</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn danh mục" />
                </SelectTrigger>
                <SelectContent>
                  {GOAL_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Màu sắc</Label>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {GOAL_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={cn(
                      "size-6 rounded-full transition-transform",
                      form.color === color && "ring-2 ring-offset-2 ring-foreground scale-110"
                    )}
                    style={{ backgroundColor: color }}
                    onClick={() => set("color", color)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="start">Ngày bắt đầu</Label>
              <Input
                id="start"
                type="date"
                value={form.startDate}
                onChange={(e) => set("startDate", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deadline">Deadline</Label>
              <Input
                id="deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => set("deadline", e.target.value)}
                min={form.startDate}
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
              <Select value={form.status} onValueChange={(v) => v && set("status", v as GoalStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["not_started", "in_progress", "paused", "completed"] as GoalStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
            <Button type="submit">{editGoal ? "Lưu thay đổi" : "Tạo mục tiêu"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
