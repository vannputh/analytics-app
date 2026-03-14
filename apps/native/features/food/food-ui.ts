export const FOOD_SCREEN_BACKGROUND = "#F8FAFC"
export const FOOD_SURFACE_BACKGROUND = "#FFFFFF"
export const FOOD_MUTED_SURFACE = "#E2E8F0"
export const FOOD_PRIMARY_TINT = "#2563EB"
export const FOOD_TEXT_PRIMARY = "#0F172A"
export const FOOD_TEXT_SECONDARY = "#475569"
export const FOOD_TEXT_MUTED = "#64748B"
export const FOOD_RADIUS = 24

export function formatMonthYear(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })
}

export function formatLocalDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`
}

export function formatReadableDate(value: string): string {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

export function parseCurrencyInput(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null

  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

export function toInputString(value: number | null | undefined): string {
  return value === null || value === undefined ? "" : String(value)
}
