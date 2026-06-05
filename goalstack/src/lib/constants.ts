import type { Priority, GoalStatus, TaskStatus } from "@/types"

export const GOAL_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#f43f5e", // rose
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#3b82f6", // blue
]

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Thấp",
  medium: "Trung bình",
  high: "Cao",
  urgent: "Khẩn cấp",
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: "text-slate-500 border-slate-300",
  medium: "text-blue-600 border-blue-300",
  high: "text-amber-600 border-amber-300",
  urgent: "text-red-600 border-red-300",
}

export const PRIORITY_BG: Record<Priority, string> = {
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  medium: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  high: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  urgent: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
}

export const STATUS_LABELS: Record<GoalStatus, string> = {
  not_started: "Chưa bắt đầu",
  in_progress: "Đang thực hiện",
  paused: "Tạm dừng",
  completed: "Hoàn thành",
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "Cần làm",
  in_progress: "Đang làm",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
}

export const STATUS_COLORS: Record<GoalStatus, string> = {
  not_started: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  in_progress: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  paused: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
}

export const GOAL_CATEGORIES = [
  "Học tập",
  "Sức khỏe",
  "Sự nghiệp",
  "Tài chính",
  "Cá nhân",
  "Gia đình",
  "Kỹ năng",
  "Dự án",
  "Khác",
]
