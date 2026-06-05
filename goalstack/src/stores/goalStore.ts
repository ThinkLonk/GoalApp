"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { format } from "date-fns"
import type { Goal, Milestone, Task, GoalStatus, Priority, TaskStatus } from "@/types"

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function now(): string {
  return new Date().toISOString()
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface GoalStore {
  goals: Goal[]
  milestones: Milestone[]
  tasks: Task[]

  // Goal CRUD
  addGoal: (goal: Omit<Goal, "id" | "createdAt" | "updatedAt">) => Goal
  updateGoal: (id: string, updates: Partial<Goal>) => void
  deleteGoal: (id: string) => void
  setGoalProgress: (id: string, progress: number) => void
  recalcGoalProgress: (goalId: string) => void

  // Milestone CRUD
  addMilestone: (ms: Omit<Milestone, "id" | "createdAt" | "updatedAt">) => Milestone
  updateMilestone: (id: string, updates: Partial<Milestone>) => void
  deleteMilestone: (id: string) => void

  // Task CRUD
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt" | "completedAt">) => Task
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTaskComplete: (id: string) => void

  // Selectors
  getGoalById: (id: string) => Goal | undefined
  getMilestonesForGoal: (goalId: string) => Milestone[]
  getTasksForGoal: (goalId: string) => Task[]
  getTasksForMilestone: (milestoneId: string) => Task[]
  getTodayTasks: () => Task[]
  getOverdueTasks: () => Task[]
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useGoalStore = create<GoalStore>()(
  persist(
    (set, get) => ({
      goals: [],
      milestones: [],
      tasks: [],

      // ── Goals ──────────────────────────────────────────────────────────────

      addGoal: (goalData) => {
        const goal: Goal = {
          ...goalData,
          id: generateId(),
          createdAt: now(),
          updatedAt: now(),
        }
        set((state) => ({ goals: [...state.goals, goal] }))
        return goal
      },

      updateGoal: (id, updates) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, ...updates, updatedAt: now() } : g
          ),
        })),

      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
          milestones: state.milestones.filter((m) => m.goalId !== id),
          tasks: state.tasks.filter((t) => t.goalId !== id),
        })),

      setGoalProgress: (id, progress) =>
        get().updateGoal(id, { progress: Math.min(100, Math.max(0, progress)) }),

      recalcGoalProgress: (goalId) => {
        const tasks = get().tasks.filter((t) => t.goalId === goalId && t.status !== "cancelled")
        if (tasks.length === 0) return
        const completed = tasks.filter((t) => t.status === "completed").length
        const progress = Math.round((completed / tasks.length) * 100)
        get().updateGoal(goalId, { progress })
      },

      // ── Milestones ─────────────────────────────────────────────────────────

      addMilestone: (data) => {
        const ms: Milestone = {
          ...data,
          id: generateId(),
          createdAt: now(),
          updatedAt: now(),
        }
        set((state) => ({ milestones: [...state.milestones, ms] }))
        return ms
      },

      updateMilestone: (id, updates) =>
        set((state) => ({
          milestones: state.milestones.map((m) =>
            m.id === id ? { ...m, ...updates, updatedAt: now() } : m
          ),
        })),

      deleteMilestone: (id) =>
        set((state) => ({
          milestones: state.milestones.filter((m) => m.id !== id),
          tasks: state.tasks.map((t) =>
            t.milestoneId === id ? { ...t, milestoneId: null } : t
          ),
        })),

      // ── Tasks ──────────────────────────────────────────────────────────────

      addTask: (data) => {
        const task: Task = {
          ...data,
          id: generateId(),
          completedAt: null,
          createdAt: now(),
          updatedAt: now(),
        }
        set((state) => ({ tasks: [...state.tasks, task] }))
        get().recalcGoalProgress(data.goalId)
        return task
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, ...updates, updatedAt: now() } : t
          ),
        }))
        const task = get().tasks.find((t) => t.id === id)
        if (task) get().recalcGoalProgress(task.goalId)
      },

      deleteTask: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }))
        if (task) get().recalcGoalProgress(task.goalId)
      },

      toggleTaskComplete: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        if (!task) return
        const newStatus: TaskStatus = task.status === "completed" ? "todo" : "completed"
        const completedAt = newStatus === "completed" ? now() : null
        get().updateTask(id, { status: newStatus, completedAt })
      },

      // ── Selectors ──────────────────────────────────────────────────────────

      getGoalById: (id) => get().goals.find((g) => g.id === id),

      getMilestonesForGoal: (goalId) =>
        get()
          .milestones.filter((m) => m.goalId === goalId)
          .sort((a, b) => a.order - b.order),

      getTasksForGoal: (goalId) =>
        get().tasks.filter((t) => t.goalId === goalId),

      getTasksForMilestone: (milestoneId) =>
        get().tasks.filter((t) => t.milestoneId === milestoneId),

      getTodayTasks: () => {
        const todayStr = format(new Date(), "yyyy-MM-dd")
        return get().tasks.filter((t) => {
          if (t.status === "completed" || t.status === "cancelled") return false
          if (!t.deadline) return false
          return t.deadline.startsWith(todayStr)
        })
      },

      getOverdueTasks: () => {
        const now = new Date()
        return get().tasks.filter((t) => {
          if (t.status === "completed" || t.status === "cancelled") return false
          if (!t.deadline) return false
          return new Date(t.deadline) < now && !t.deadline.startsWith(format(now, "yyyy-MM-dd"))
        })
      },
    }),
    { name: "goalstack-goals" }
  )
)
