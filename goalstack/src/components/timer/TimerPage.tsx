"use client"

import { useEffect, useRef, useCallback } from "react"
import { Play, Pause, RotateCcw, Coffee, Zap } from "lucide-react"
import { useTimerStore } from "@/stores/timerStore"
import { useSettingsStore } from "@/stores/settingsStore"
import { useGoalStore } from "@/stores/goalStore"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { formatTimerSeconds, formatMinutes } from "@/lib/countdown"
import { cn } from "@/lib/utils"
import SessionHistory from "./SessionHistory"

export default function TimerPage() {
  const { timer, sessions, startTimer, pauseTimer, resumeTimer, resetTimer, tick, completeSession, switchToBreak, switchToWork, setTimerType, linkToGoal, linkToTask } = useTimerStore()
  const timerSettings = useSettingsStore((s) => s.timer)
  const goals = useGoalStore((s) => s.goals)
  const tasks = useGoalStore((s) => s.tasks)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const audioRef = useRef<AudioContext | null>(null)

  // ── Tick interval ──────────────────────────────────────────────────────────

  useEffect(() => {
    if (timer.isRunning) {
      intervalRef.current = setInterval(() => {
        tick()
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [timer.isRunning, tick])

  // ── Handle timer completion ────────────────────────────────────────────────

  useEffect(() => {
    if (!timer.isRunning && timer.remainingSeconds === 0) {
      handleTimerComplete()
    }
  }, [timer.isRunning, timer.remainingSeconds])

  function handleTimerComplete() {
    if (timerSettings.soundEnabled) playDoneSound()

    if (timer.phase === "work") {
      completeSession()
      // Prompt user to take a break — don't auto-switch
    }
  }

  // ── Web Audio bell sound ───────────────────────────────────────────────────

  function playDoneSound() {
    try {
      const ctx = new AudioContext()
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.frequency.setValueAtTime(880, ctx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.4)
      gainNode.gain.setValueAtTime(0.4, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)

      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + 1.2)
    } catch {
      // Audio not supported — silently ignore
    }
  }

  // ── Mode change ────────────────────────────────────────────────────────────

  function changeMode(mode: "pomodoro" | "deep_focus" | "custom") {
    setTimerType(
      mode,
      mode === "pomodoro" ? timerSettings.pomodoroWork : mode === "deep_focus" ? timerSettings.deepFocusWork : timer.customWorkMinutes,
      mode === "pomodoro" ? timerSettings.pomodoroBreak : mode === "deep_focus" ? timerSettings.deepFocusBreak : timer.customBreakMinutes
    )
  }

  // ── Derived values ─────────────────────────────────────────────────────────

  const progress = ((timer.totalSeconds - timer.remainingSeconds) / timer.totalSeconds) * 100
  const isFinished = timer.remainingSeconds === 0 && !timer.isRunning
  const circumference = 2 * Math.PI * 90 // radius = 90
  const strokeDashoffset = circumference * (1 - progress / 100)

  const linkedGoalTasks = timer.linkedGoalId
    ? tasks.filter((t) => t.goalId === timer.linkedGoalId && t.status !== "completed" && t.status !== "cancelled")
    : []

  const todayFocusMinutes = sessions
    .filter((s) => s.startTime.startsWith(new Date().toISOString().slice(0, 10)) && s.completed)
    .reduce((sum, s) => sum + s.actualMinutes, 0)

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Tập trung</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Hôm nay: {formatMinutes(todayFocusMinutes)} · {timer.sessionCount} phiên
        </p>
      </div>

      {/* Mode selector */}
      <div className="flex gap-2">
        {(["pomodoro", "deep_focus", "custom"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => changeMode(mode)}
            disabled={timer.isRunning || timer.isPaused}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              timer.type === mode
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80",
              (timer.isRunning || timer.isPaused) && "opacity-50 cursor-not-allowed"
            )}
          >
            {mode === "pomodoro" ? "Pomodoro" : mode === "deep_focus" ? "Deep Focus" : "Tùy chỉnh"}
          </button>
        ))}
      </div>

      {/* Timer circle */}
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <svg width="220" height="220" className="-rotate-90">
            {/* Background track */}
            <circle
              cx="110"
              cy="110"
              r="90"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-muted"
            />
            {/* Progress arc */}
            <circle
              cx="110"
              cy="110"
              r="90"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={cn(
                "transition-all duration-1000",
                timer.phase === "break" ? "text-emerald-500" : "text-primary"
              )}
            />
          </svg>

          {/* Timer display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={cn(
              "text-5xl font-mono font-bold tabular-nums",
              isFinished && "text-emerald-500"
            )}>
              {formatTimerSeconds(timer.remainingSeconds)}
            </div>
            <div className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
              {timer.phase === "break" ? (
                <><Coffee className="size-3.5" /> Nghỉ ngơi</>
              ) : (
                <><Zap className="size-3.5" /> Tập trung</>
              )}
            </div>
            {timer.sessionCount > 0 && (
              <div className="flex gap-1 mt-2">
                {Array.from({ length: Math.min(timer.sessionCount, 8) }).map((_, i) => (
                  <div key={i} className="size-1.5 rounded-full bg-primary" />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={resetTimer}
            title="Reset"
          >
            <RotateCcw className="size-4" />
          </Button>

          {!timer.isRunning && !timer.isPaused ? (
            <Button
              size="lg"
              onClick={startTimer}
              className="px-8"
              disabled={isFinished && timer.phase === "work"}
            >
              <Play className="size-4" />
              {isFinished ? "Xong!" : "Bắt đầu"}
            </Button>
          ) : timer.isRunning ? (
            <Button size="lg" variant="outline" onClick={pauseTimer} className="px-8">
              <Pause className="size-4" /> Tạm dừng
            </Button>
          ) : (
            <Button size="lg" onClick={resumeTimer} className="px-8">
              <Play className="size-4" /> Tiếp tục
            </Button>
          )}
        </div>

        {/* Phase transition buttons */}
        {isFinished && (
          <div className="flex gap-2">
            {timer.phase === "work" ? (
              <Button variant="outline" onClick={switchToBreak}>
                <Coffee className="size-4" /> Bắt đầu nghỉ
              </Button>
            ) : (
              <Button variant="outline" onClick={switchToWork}>
                <Zap className="size-4" /> Phiên tiếp theo
              </Button>
            )}
          </div>
        )}
      </div>

      <Separator />

      {/* Link to goal / task */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Liên kết với mục tiêu / công việc</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Mục tiêu</label>
            <Select
              value={timer.linkedGoalId ?? "none"}
              onValueChange={(v) => linkToGoal(!v || v === "none" ? null : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Không liên kết" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Không liên kết</SelectItem>
                {goals.filter((g) => g.status !== "completed").map((g) => (
                  <SelectItem key={g.id} value={g.id}>{g.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Công việc</label>
            <Select
              value={timer.linkedTaskId ?? "none"}
              onValueChange={(v) => linkToTask(!v || v === "none" ? null : v)}
              disabled={!timer.linkedGoalId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Không liên kết" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Không liên kết</SelectItem>
                {linkedGoalTasks.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Separator />

      {/* Session history */}
      <SessionHistory />
    </div>
  )
}
