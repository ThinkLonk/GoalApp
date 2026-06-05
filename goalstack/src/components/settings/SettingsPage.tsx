"use client"

import { useSettingsStore } from "@/stores/settingsStore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useGoalStore } from "@/stores/goalStore"
import { useTimerStore } from "@/stores/timerStore"
import { writeBackupFile } from "@/lib/storage"
import { useState } from "react"

export default function SettingsPage() {
  const { theme, timer, backupIntervalMinutes, setTheme, updateTimerSettings, setBackupPath } = useSettingsStore()
  const goals = useGoalStore((s) => s.goals)
  const milestones = useGoalStore((s) => s.milestones)
  const tasks = useGoalStore((s) => s.tasks)
  const sessions = useTimerStore((s) => s.sessions)
  const [backupStatus, setBackupStatus] = useState<"idle" | "saving" | "done" | "error">("idle")

  async function handleManualBackup() {
    setBackupStatus("saving")
    try {
      await writeBackupFile({ goals, milestones, tasks, sessions, exportedAt: new Date().toISOString() })
      setBackupStatus("done")
      setTimeout(() => setBackupStatus("idle"), 2000)
    } catch {
      setBackupStatus("error")
      setTimeout(() => setBackupStatus("idle"), 2000)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Cài đặt</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Tùy chỉnh GoalStack theo ý bạn</p>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Giao diện</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Chủ đề</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Chọn giao diện sáng, tối hoặc theo hệ thống</p>
            </div>
            <Select value={theme} onValueChange={(v) => v && setTheme(v as "light" | "dark" | "system")}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="system">Theo hệ thống</SelectItem>
                <SelectItem value="light">Sáng</SelectItem>
                <SelectItem value="dark">Tối</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Timer */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Bộ đếm thời gian</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Âm thanh thông báo</Label>
            <Switch
              checked={timer.soundEnabled}
              onCheckedChange={(v) => updateTimerSettings({ soundEnabled: v })}
            />
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Pomodoro — Tập trung (phút)</Label>
              <Input
                type="number"
                min={5}
                max={90}
                value={timer.pomodoroWork}
                onChange={(e) => updateTimerSettings({ pomodoroWork: parseInt(e.target.value) || 25 })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Pomodoro — Nghỉ (phút)</Label>
              <Input
                type="number"
                min={1}
                max={30}
                value={timer.pomodoroBreak}
                onChange={(e) => updateTimerSettings({ pomodoroBreak: parseInt(e.target.value) || 5 })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Deep Focus — Tập trung (phút)</Label>
              <Input
                type="number"
                min={10}
                max={180}
                value={timer.deepFocusWork}
                onChange={(e) => updateTimerSettings({ deepFocusWork: parseInt(e.target.value) || 50 })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Deep Focus — Nghỉ (phút)</Label>
              <Input
                type="number"
                min={1}
                max={60}
                value={timer.deepFocusBreak}
                onChange={(e) => updateTimerSettings({ deepFocusBreak: parseInt(e.target.value) || 10 })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Dữ liệu & Sao lưu</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Sao lưu dữ liệu</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Lưu file JSON vào thư mục Documents/GoalStack/
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleManualBackup}
              disabled={backupStatus === "saving"}
            >
              {backupStatus === "saving" ? "Đang lưu..." : backupStatus === "done" ? "Đã lưu!" : backupStatus === "error" ? "Lỗi" : "Sao lưu ngay"}
            </Button>
          </div>

          <Separator />

          <div>
            <p className="text-sm text-muted-foreground">
              Dữ liệu được lưu trữ trong trình duyệt (localStorage). File sao lưu được ghi vào{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded">Documents/GoalStack/</code>.
            </p>
            <div className="mt-2 text-xs text-muted-foreground space-y-0.5">
              <p>· {goals.length} mục tiêu</p>
              <p>· {milestones.length} cột mốc</p>
              <p>· {tasks.length} công việc</p>
              <p>· {sessions.length} phiên tập trung</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
