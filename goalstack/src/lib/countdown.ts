import { differenceInDays, differenceInHours, differenceInMinutes, parseISO, isToday, isPast, isFuture } from "date-fns"

export interface CountdownResult {
  label: string
  isOverdue: boolean
  isDueToday: boolean
  urgency: "normal" | "soon" | "overdue"  // soon = within 3 days
}

/**
 * Returns a human-readable countdown string for a deadline.
 * e.g. "Còn 5 ngày", "Còn 2 giờ 30 phút", "Quá hạn 1 ngày", "Hết hạn hôm nay"
 */
export function getCountdown(deadline: string | null): CountdownResult | null {
  if (!deadline) return null

  const deadlineDate = parseISO(deadline)
  const now = new Date()

  if (isToday(deadlineDate)) {
    return {
      label: "Hết hạn hôm nay",
      isOverdue: false,
      isDueToday: true,
      urgency: "soon",
    }
  }

  if (isPast(deadlineDate)) {
    const daysOverdue = Math.abs(differenceInDays(now, deadlineDate))
    const hoursOverdue = Math.abs(differenceInHours(now, deadlineDate))

    let label: string
    if (hoursOverdue < 24) {
      label = `Quá hạn ${hoursOverdue} giờ`
    } else {
      label = `Quá hạn ${daysOverdue} ngày`
    }

    return { label, isOverdue: true, isDueToday: false, urgency: "overdue" }
  }

  if (isFuture(deadlineDate)) {
    const days = differenceInDays(deadlineDate, now)
    const hours = differenceInHours(deadlineDate, now)
    const minutes = differenceInMinutes(deadlineDate, now)

    let label: string
    if (days > 0) {
      label = `Còn ${days} ngày`
    } else if (hours > 0) {
      const remainingMinutes = minutes - hours * 60
      label = remainingMinutes > 0 ? `Còn ${hours} giờ ${remainingMinutes} phút` : `Còn ${hours} giờ`
    } else {
      label = `Còn ${minutes} phút`
    }

    const urgency = days <= 3 ? "soon" : "normal"
    return { label, isOverdue: false, isDueToday: false, urgency }
  }

  return null
}

/**
 * Returns number of days until deadline (negative = overdue).
 */
export function getDaysUntilDeadline(deadline: string | null): number | null {
  if (!deadline) return null
  const deadlineDate = parseISO(deadline)
  const now = new Date()
  return differenceInDays(deadlineDate, now)
}

/**
 * Formats minutes into "X giờ Y phút" or "X phút" or "X giờ"
 */
export function formatMinutes(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} phút`
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (minutes === 0) return `${hours} giờ`
  return `${hours} giờ ${minutes} phút`
}

/**
 * Formats seconds into MM:SS display for the timer
 */
export function formatTimerSeconds(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}
