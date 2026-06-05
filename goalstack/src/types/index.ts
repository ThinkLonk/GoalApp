// ─── Primitive Types ────────────────────────────────────────────────────────

export type Priority = "low" | "medium" | "high" | "urgent"
export type GoalStatus = "not_started" | "in_progress" | "paused" | "completed"
export type TaskStatus = "todo" | "in_progress" | "completed" | "cancelled"
export type TimerType = "pomodoro" | "deep_focus" | "custom"
export type TimerPhase = "work" | "break"
export type Theme = "light" | "dark" | "system"

// ─── Goal ───────────────────────────────────────────────────────────────────

export interface Goal {
  id: string
  title: string
  description: string
  category: string
  startDate: string       // ISO date "YYYY-MM-DD"
  deadline: string | null // ISO date "YYYY-MM-DD"
  durationDays: number | null
  priority: Priority
  status: GoalStatus
  progress: number        // 0-100
  color: string           // hex color e.g. "#6366f1"
  createdAt: string       // ISO datetime
  updatedAt: string
}

// ─── Milestone ───────────────────────────────────────────────────────────────

export interface Milestone {
  id: string
  goalId: string
  title: string
  description: string
  deadline: string | null // ISO date
  status: "not_started" | "in_progress" | "completed"
  order: number
  createdAt: string
  updatedAt: string
}

// ─── Task ────────────────────────────────────────────────────────────────────

export interface Task {
  id: string
  goalId: string
  milestoneId: string | null
  title: string
  description: string
  deadline: string | null       // ISO datetime (can include time)
  estimatedMinutes: number | null
  priority: Priority
  status: TaskStatus
  notes: string
  links: string[]
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

// ─── Focus Session ───────────────────────────────────────────────────────────

export interface FocusSession {
  id: string
  goalId: string | null
  taskId: string | null
  type: TimerType
  plannedMinutes: number
  actualMinutes: number
  startTime: string         // ISO datetime
  endTime: string | null
  completed: boolean
}

// ─── App Settings ────────────────────────────────────────────────────────────

export interface TimerSettings {
  pomodoroWork: number        // default 25
  pomodoroBreak: number       // default 5
  deepFocusWork: number       // default 50
  deepFocusBreak: number      // default 10
  soundEnabled: boolean
}

export interface AppSettings {
  theme: Theme
  sidebarCollapsed: boolean
  backupFolderPath: string
  backupIntervalMinutes: number
  timer: TimerSettings
}

// ─── Timer State ─────────────────────────────────────────────────────────────

export interface TimerState {
  isRunning: boolean
  isPaused: boolean
  phase: TimerPhase
  type: TimerType
  totalSeconds: number       // total seconds for current phase
  remainingSeconds: number   // seconds remaining
  sessionCount: number       // how many work sessions done today
  linkedGoalId: string | null
  linkedTaskId: string | null
  sessionStartTime: string | null  // ISO datetime when work session started
  customWorkMinutes: number        // for custom mode
  customBreakMinutes: number
}

// ─── Dashboard Summary ───────────────────────────────────────────────────────

export interface DashboardStats {
  todayTasks: Task[]
  overdueTasks: Task[]
  activeGoals: Goal[]
  upcomingDeadlines: Array<{ type: "goal" | "task"; item: Goal | Task; daysLeft: number }>
  todayFocusMinutes: number
  weekFocusMinutes: number
  todayCompletedTasks: number
}
