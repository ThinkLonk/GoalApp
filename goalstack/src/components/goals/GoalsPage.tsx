"use client"

import { useState, useMemo } from "react"
import { Plus, Search, SlidersHorizontal } from "lucide-react"
import { useGoalStore } from "@/stores/goalStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import GoalCard from "./GoalCard"
import GoalForm from "./GoalForm"
import type { GoalStatus, Priority } from "@/types"

type FilterStatus = GoalStatus | "all"
type FilterPriority = Priority | "all"

export default function GoalsPage() {
  const goals = useGoalStore((s) => s.goals)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all")
  const [filterPriority, setFilterPriority] = useState<FilterPriority>("all")
  const [isFormOpen, setIsFormOpen] = useState(false)

  const filtered = useMemo(() => {
    return goals.filter((g) => {
      if (filterStatus !== "all" && g.status !== filterStatus) return false
      if (filterPriority !== "all" && g.priority !== filterPriority) return false
      if (search && !g.title.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [goals, search, filterStatus, filterPriority])

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mục tiêu</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{goals.length} mục tiêu</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="size-4" />
          Tạo mục tiêu
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm mục tiêu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={filterStatus} onValueChange={(v) => v && setFilterStatus(v as FilterStatus)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả trạng thái</SelectItem>
            <SelectItem value="not_started">Chưa bắt đầu</SelectItem>
            <SelectItem value="in_progress">Đang thực hiện</SelectItem>
            <SelectItem value="paused">Tạm dừng</SelectItem>
            <SelectItem value="completed">Hoàn thành</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={(v) => v && setFilterPriority(v as FilterPriority)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Ưu tiên" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả mức độ</SelectItem>
            <SelectItem value="urgent">Khẩn cấp</SelectItem>
            <SelectItem value="high">Cao</SelectItem>
            <SelectItem value="medium">Trung bình</SelectItem>
            <SelectItem value="low">Thấp</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Goals Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          {goals.length === 0 ? (
            <>
              <p className="text-lg font-medium mb-2">Chưa có mục tiêu nào</p>
              <p className="text-sm mb-4">Hãy tạo mục tiêu đầu tiên để bắt đầu!</p>
              <Button onClick={() => setIsFormOpen(true)}>
                <Plus className="size-4" />
                Tạo mục tiêu đầu tiên
              </Button>
            </>
          ) : (
            <p>Không tìm thấy mục tiêu phù hợp.</p>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}

      {/* Goal Form Drawer */}
      <GoalForm open={isFormOpen} onClose={() => setIsFormOpen(false)} />
    </div>
  )
}
