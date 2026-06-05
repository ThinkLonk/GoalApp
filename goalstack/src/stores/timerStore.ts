"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { TimerState, FocusSession, TimerType, TimerPhase } from "@/types"

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function now(): string {
  return new Date().toISOString()
}

interface TimerStore {
  // Current timer state
  timer: TimerState
  // Session history (all time)
  sessions: FocusSession[]

  // Actions
  setTimerType: (type: TimerType, workMinutes?: number, breakMinutes?: number) => void
  linkToGoal: (goalId: string | null) => void
  linkToTask: (taskId: string | null) => void
  startTimer: () => void
  pauseTimer: () => void
  resumeTimer: () => void
  resetTimer: () => void
  tick: () => void          // called every second by the UI
  switchToBreak: () => void // called when work session ends
  switchToWork: () => void  // called when break ends
  completeSession: () => void // saves the current session to history
}

const DEFAULT_TIMER: TimerState = {
  isRunning: false,
  isPaused: false,
  phase: "work",
  type: "pomodoro",
  totalSeconds: 25 * 60,
  remainingSeconds: 25 * 60,
  sessionCount: 0,
  linkedGoalId: null,
  linkedTaskId: null,
  sessionStartTime: null,
  customWorkMinutes: 45,
  customBreakMinutes: 10,
}

function getWorkSeconds(type: TimerType, custom: number, settings?: { pomodoroWork: number; deepFocusWork: number }): number {
  if (type === "pomodoro") return (settings?.pomodoroWork ?? 25) * 60
  if (type === "deep_focus") return (settings?.deepFocusWork ?? 50) * 60
  return custom * 60
}

function getBreakSeconds(type: TimerType, custom: number, settings?: { pomodoroBreak: number; deepFocusBreak: number }): number {
  if (type === "pomodoro") return (settings?.pomodoroBreak ?? 5) * 60
  if (type === "deep_focus") return (settings?.deepFocusBreak ?? 10) * 60
  return custom * 60
}

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      timer: DEFAULT_TIMER,
      sessions: [],

      setTimerType: (type, workMinutes, breakMinutes) =>
        set((state) => {
          const customWork = workMinutes ?? state.timer.customWorkMinutes
          const customBreak = breakMinutes ?? state.timer.customBreakMinutes
          const totalSeconds = getWorkSeconds(type, customWork)
          return {
            timer: {
              ...state.timer,
              type,
              phase: "work",
              isRunning: false,
              isPaused: false,
              totalSeconds,
              remainingSeconds: totalSeconds,
              sessionStartTime: null,
              customWorkMinutes: customWork,
              customBreakMinutes: customBreak,
            },
          }
        }),

      linkToGoal: (goalId) =>
        set((state) => ({ timer: { ...state.timer, linkedGoalId: goalId } })),

      linkToTask: (taskId) =>
        set((state) => ({ timer: { ...state.timer, linkedTaskId: taskId } })),

      startTimer: () =>
        set((state) => ({
          timer: {
            ...state.timer,
            isRunning: true,
            isPaused: false,
            sessionStartTime: state.timer.sessionStartTime ?? now(),
          },
        })),

      pauseTimer: () =>
        set((state) => ({
          timer: { ...state.timer, isRunning: false, isPaused: true },
        })),

      resumeTimer: () =>
        set((state) => ({
          timer: { ...state.timer, isRunning: true, isPaused: false },
        })),

      resetTimer: () =>
        set((state) => {
          const { type, customWorkMinutes, phase } = state.timer
          const totalSeconds =
            phase === "work"
              ? getWorkSeconds(type, customWorkMinutes)
              : getBreakSeconds(type, state.timer.customBreakMinutes)
          return {
            timer: {
              ...state.timer,
              isRunning: false,
              isPaused: false,
              totalSeconds,
              remainingSeconds: totalSeconds,
              sessionStartTime: null,
            },
          }
        }),

      tick: () =>
        set((state) => {
          const remaining = state.timer.remainingSeconds - 1
          if (remaining <= 0) {
            // Timer finished — stop it; UI handles the completion
            return { timer: { ...state.timer, remainingSeconds: 0, isRunning: false } }
          }
          return { timer: { ...state.timer, remainingSeconds: remaining } }
        }),

      completeSession: () => {
        const { timer } = get()
        if (timer.phase !== "work" || !timer.sessionStartTime) return

        const plannedMinutes = Math.floor(timer.totalSeconds / 60)
        const elapsedSeconds = timer.totalSeconds - timer.remainingSeconds
        const actualMinutes = Math.max(1, Math.floor(elapsedSeconds / 60))

        const session: FocusSession = {
          id: generateId(),
          goalId: timer.linkedGoalId,
          taskId: timer.linkedTaskId,
          type: timer.type,
          plannedMinutes,
          actualMinutes,
          startTime: timer.sessionStartTime,
          endTime: now(),
          completed: timer.remainingSeconds === 0,
        }

        set((state) => ({
          sessions: [...state.sessions, session],
          timer: {
            ...state.timer,
            sessionCount: state.timer.sessionCount + 1,
            sessionStartTime: null,
          },
        }))
      },

      switchToBreak: () =>
        set((state) => {
          const { type, customBreakMinutes } = state.timer
          const totalSeconds = getBreakSeconds(type, customBreakMinutes)
          return {
            timer: {
              ...state.timer,
              phase: "break",
              isRunning: false,
              isPaused: false,
              totalSeconds,
              remainingSeconds: totalSeconds,
              sessionStartTime: null,
            },
          }
        }),

      switchToWork: () =>
        set((state) => {
          const { type, customWorkMinutes } = state.timer
          const totalSeconds = getWorkSeconds(type, customWorkMinutes)
          return {
            timer: {
              ...state.timer,
              phase: "work",
              isRunning: false,
              isPaused: false,
              totalSeconds,
              remainingSeconds: totalSeconds,
              sessionStartTime: null,
            },
          }
        }),
    }),
    {
      name: "goalstack-timer",
      // Don't persist running state — restart fresh on app open
      partialize: (state) => ({
        sessions: state.sessions,
        timer: {
          ...state.timer,
          isRunning: false,
          isPaused: false,
        },
      }),
    }
  )
)
