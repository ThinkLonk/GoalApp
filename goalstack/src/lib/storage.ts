"use client"

/**
 * Checks if the app is running inside a Tauri WebView.
 * In the browser dev environment, window.__TAURI__ will be undefined.
 */
export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI__" in window
}

/**
 * Writes a JSON backup of all app data to the user's Documents folder.
 * Only works inside Tauri. Silently does nothing in browser.
 */
export async function writeBackupFile(data: Record<string, unknown>): Promise<void> {
  if (!isTauri()) return

  try {
    const { writeTextFile, BaseDirectory } = await import("@tauri-apps/plugin-fs")
    const today = new Date()
    const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`
    const filename = `GoalStack/backup-${dateStr}.json`
    const json = JSON.stringify(data, null, 2)

    await writeTextFile(filename, json, {
      baseDir: BaseDirectory.Document,
      create: true,
    })
  } catch (error) {
    console.error("[GoalStack] Backup failed:", error)
  }
}

/**
 * Reads the latest backup file from Documents/GoalStack/.
 * Returns null if not in Tauri or no backup found.
 */
export async function readLatestBackup(): Promise<Record<string, unknown> | null> {
  if (!isTauri()) return null

  try {
    const { readDir, readTextFile, BaseDirectory } = await import("@tauri-apps/plugin-fs")

    const entries = await readDir("GoalStack", { baseDir: BaseDirectory.Document })
    const backupFiles = entries
      .filter((e) => e.name?.startsWith("backup-") && e.name?.endsWith(".json"))
      .sort((a, b) => (b.name ?? "").localeCompare(a.name ?? ""))

    if (backupFiles.length === 0) return null

    const latest = backupFiles[0]
    const content = await readTextFile(`GoalStack/${latest.name}`, {
      baseDir: BaseDirectory.Document,
    })
    return JSON.parse(content) as Record<string, unknown>
  } catch {
    return null
  }
}
