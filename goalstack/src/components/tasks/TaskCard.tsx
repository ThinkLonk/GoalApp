"use client"

import { useState } from "react"
import { Pencil, Trash2, ChevronDown, ChevronRight, Link2, Clock, StickyNote } from "lucide-react"
import { useGoalStore } from "@/stores/goalStore"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { getCountdown } from "@/lib/countdown"
import { formatMinutes } from "@/lib/countdown"
import { PRIORITY_LABELS, PRIORITY_BG } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Task } from "@/types"
import TaskForm from "./TaskForm"

export default function TaskCard({ task }: { task: Task }) {
  const toggleTask = useGoalStore((s) => s.toggleTaskComplete)
  const deleteTask = useGoalStore((s) => s.deleteTask)
  const [expanded, setExpanded] = useState(false)
  const [showEdit, setShowEdit] = useState(false)

  const countdown = getCountdown(task.deadline)
  const isCompleted = task.status === "completed"
  const hasDetails = task.notes || task.links.length > 0 || task.estimatedMinutes

  return (
    <>
      <div className={cn(
        "border rounded-lg overflow-hidden transition-colors",
        isCompleted && "opacity-60"
      )}>
        {/* Main row */}
        <div className="flex items-start gap-2.5 p-3">
          <Checkbox
            checked={isCompleted}
            onCheckedChange={() => toggleTask(task.id)}
            className="mt-0.5 shrink-0"
          />

          <div className="flex-1 min-w-0">
            <p className={cn("text-sm font-medium", isCompleted && "line-through text-muted-foreground")}>
              {task.title}
            </p>
            {task.description && !expanded && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">{task.description}</p>
            )}
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${PRIORITY_BG[task.priority]}`}>
                {PRIORITY_LABELS[task.priority]}
              </span>
              {countdown && (
                <span className={cn(
                  "text-[10px] font-medium",
                  countdown.isOverdue ? "text-destructive" : countdown.urgency === "soon" ? "text-amber-500" : "text-muted-foreground"
                )}>
                  {countdown.label}
                </span>
              )}
              {task.estimatedMinutes && (
                <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                  <Clock className="size-2.5" />
                  {formatMinutes(task.estimatedMinutes)}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-0.5 shrink-0">
            {hasDetails && (
              <Button variant="ghost" size="icon-xs" onClick={() => setExpanded(!expanded)}>
                {expanded ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
              </Button>
            )}
            <Button variant="ghost" size="icon-xs" onClick={() => setShowEdit(true)}>
              <Pencil className="size-3" />
            </Button>
            <Button variant="ghost" size="icon-xs" className="hover:text-destructive" onClick={() => deleteTask(task.id)}>
              <Trash2 className="size-3" />
            </Button>
          </div>
        </div>

        {/* Expanded details */}
        {expanded && (
          <div className="px-3 pb-3 pt-0 space-y-2 border-t bg-muted/20">
            {task.description && (
              <p className="text-xs text-muted-foreground pt-2">{task.description}</p>
            )}
            {task.notes && (
              <div className="flex gap-1.5 text-xs text-muted-foreground">
                <StickyNote className="size-3 shrink-0 mt-0.5" />
                <p className="whitespace-pre-wrap">{task.notes}</p>
              </div>
            )}
            {task.links.length > 0 && (
              <div className="flex flex-col gap-1">
                {task.links.map((link, i) => (
                  <a
                    key={i}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <Link2 className="size-3 shrink-0" />
                    <span className="truncate">{link}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <TaskForm open={showEdit} onClose={() => setShowEdit(false)} editTask={task} goalId={task.goalId} milestoneId={task.milestoneId} />
    </>
  )
}
