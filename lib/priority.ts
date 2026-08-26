/**
 * Smart Delivery Priority Board — decision engine
 *
 * Vocabulary (fixed):
 * id, destination, priority_level, preferred_delivery_time,
 * distance_km, estimated_service_time_min, status, priority_score, created_at
 */

export type PriorityLevel = "Critical" | "High" | "Medium" | "Low"
export type DeliveryStatus = "On Track" | "At Risk" | "Likely Delayed"

/** What the dispatcher records. */
export interface DeliveryInput {
  id: string
  destination: string
  priority_level: PriorityLevel
  /** 24h clock, "HH:MM" */
  preferred_delivery_time: string
  distance_km: number
  estimated_service_time_min: number
  created_at: string
}

/** What the engine returns. */
export interface Delivery extends DeliveryInput {
  status: DeliveryStatus
  priority_score: number
  /** transparency fields for the dispatcher */
  travel_time_min: number
  required_time_min: number
  minutes_to_deadline: number
  slack_min: number
  urgency_component: number
  priority_component: number
  effort_component: number
  rank: number
}

/** Tunable operating assumptions. */
export const CONFIG = {
  /** average city driving speed used to convert distance into travel time */
  AVERAGE_SPEED_KMPH: 25,
  /** buffer a dispatcher wants left over before calling an order safe */
  SAFE_SLACK_MIN: 20,
  WEIGHTS: { urgency: 0.45, priority: 0.4, effort: 0.15 },
} as const

export const PRIORITY_WEIGHT: Record<PriorityLevel, number> = {
  Critical: 100,
  High: 75,
  Medium: 45,
  Low: 20,
}

export const PRIORITY_LEVELS: PriorityLevel[] = ["Critical", "High", "Medium", "Low"]

const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n))

/** Minutes from `now` until today's "HH:MM" (rolls to tomorrow if already passed). */
export function minutesUntil(preferred_delivery_time: string, now: Date): number {
  const [h, m] = preferred_delivery_time.split(":").map(Number)
  const target = new Date(now)
  target.setHours(h || 0, m || 0, 0, 0)
  let diff = (target.getTime() - now.getTime()) / 60000
  // a slot more than 12h in the past is treated as tomorrow's slot
  if (diff < -720) diff += 1440
  return Math.round(diff)
}

/** Converts a single record into a scored, classified delivery. */
export function evaluateDelivery(input: DeliveryInput, now: Date): Omit<Delivery, "rank"> {
  const travel_time_min = Math.round((input.distance_km / CONFIG.AVERAGE_SPEED_KMPH) * 60)
  const required_time_min = travel_time_min + input.estimated_service_time_min
  const minutes_to_deadline = minutesUntil(input.preferred_delivery_time, now)
  const slack_min = minutes_to_deadline - required_time_min

  // 1. URGENCY — how little breathing room is left (slack -30min => 100, +120min => 0)
  const urgency_component = Math.round(clamp(100 * (1 - (slack_min + 30) / 150)))

  // 2. IMPORTANCE — the dispatcher's declared priority level
  const priority_component = PRIORITY_WEIGHT[input.priority_level]

  // 3. EFFORT — short jobs clear the queue faster (2h+ of work => 0)
  const effort_component = Math.round(clamp(100 * (1 - required_time_min / 120)))

  const { urgency, priority, effort } = CONFIG.WEIGHTS
  const priority_score = Math.round(
    urgency * urgency_component + priority * priority_component + effort * effort_component,
  )

  const status: DeliveryStatus =
    slack_min < 0 ? "Likely Delayed" : slack_min < CONFIG.SAFE_SLACK_MIN ? "At Risk" : "On Track"

  return {
    ...input,
    travel_time_min,
    required_time_min,
    minutes_to_deadline,
    slack_min,
    urgency_component,
    priority_component,
    effort_component,
    priority_score,
    status,
  }
}

/** Scores every record and returns the recommended dispatch order. */
export function buildPriorityBoard(inputs: DeliveryInput[], now: Date): Delivery[] {
  return inputs
    .map((d) => evaluateDelivery(d, now))
    .sort(
      (a, b) =>
        b.priority_score - a.priority_score ||
        a.slack_min - b.slack_min ||
        PRIORITY_WEIGHT[b.priority_level] - PRIORITY_WEIGHT[a.priority_level],
    )
    .map((d, i) => ({ ...d, rank: i + 1 }))
}

export const STATUS_META: Record<
  DeliveryStatus,
  { token: string; label: string; hint: string; hex: string }
> = {
  "On Track": {
    token: "ontrack",
    label: "On Track",
    hint: "Comfortable buffer remaining",
    hex: "#3ddba8",
  },
  "At Risk": {
    token: "atrisk",
    label: "At Risk",
    hint: "Tight window — dispatch soon",
    hex: "#e8b13c",
  },
  "Likely Delayed": {
    token: "delayed",
    label: "Likely Delayed",
    hint: "Cannot meet the preferred time",
    hex: "#f2564d",
  },
}

export function formatMinutes(min: number): string {
  const sign = min < 0 ? "-" : ""
  const abs = Math.abs(min)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return h > 0 ? `${sign}${h}h ${m}m` : `${sign}${m}m`
}
