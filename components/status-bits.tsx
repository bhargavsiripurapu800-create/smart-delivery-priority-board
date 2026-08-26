import { STATUS_META, type DeliveryStatus, type PriorityLevel } from "@/lib/priority"
import { cn } from "@/lib/utils"

const STATUS_CLASS: Record<DeliveryStatus, string> = {
  "On Track": "bg-ontrack/12 text-ontrack ring-ontrack/30",
  "At Risk": "bg-atrisk/12 text-atrisk ring-atrisk/30",
  "Likely Delayed": "bg-delayed/12 text-delayed ring-delayed/30",
}

export function StatusPill({ status, className }: { status: DeliveryStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1",
        STATUS_CLASS[status],
        className,
      )}
    >
      <span className="relative flex size-1.5">
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-current" aria-hidden="true" />
        <span className="relative size-1.5 rounded-full bg-current" />
      </span>
      {STATUS_META[status].label}
    </span>
  )
}

const PRIORITY_CLASS: Record<PriorityLevel, string> = {
  Critical: "border-delayed/45 text-delayed",
  High: "border-atrisk/45 text-atrisk",
  Medium: "border-primary/45 text-primary",
  Low: "border-border text-muted-foreground",
}

export function PriorityTag({ level }: { level: PriorityLevel }) {
  return (
    <span
      className={cn(
        "rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em]",
        PRIORITY_CLASS[level],
      )}
    >
      {level}
    </span>
  )
}

/** Radial gauge: how much of the safe buffer is left. */
export function BufferGauge({
  slack_min,
  status,
  size = 56,
}: {
  slack_min: number
  status: DeliveryStatus
  size?: number
}) {
  // full ring at +90min buffer, empty at 0 or below
  const pct = Math.max(0, Math.min(1, slack_min / 90))
  const r = size / 2 - 4
  const c = 2 * Math.PI * r
  const hex = STATUS_META[status].hex

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          className="text-border"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={hex}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.16,1,0.3,1)" }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[11px] font-semibold leading-none" style={{ color: hex }}>
          {slack_min < 0 ? `${slack_min}` : `+${slack_min}`}
        </span>
        <span className="mt-0.5 text-[8px] uppercase tracking-wider text-muted-foreground">min</span>
      </span>
    </div>
  )
}
