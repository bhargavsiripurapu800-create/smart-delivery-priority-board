"use client"

import { useState } from "react"
import { ChevronDown, Clock, MapPin, Timer, Trash2, TrendingUp, Truck } from "lucide-react"
import { CONFIG, formatMinutes, STATUS_META, type Delivery } from "@/lib/priority"
import { cn } from "@/lib/utils"

const PRIORITY_STYLES: Record<Delivery["priority_level"], string> = {
  Critical: "border-delayed/50 bg-delayed/12 text-delayed",
  High: "border-primary/50 bg-primary/12 text-primary",
  Medium: "border-border bg-secondary text-foreground/85",
  Low: "border-border bg-secondary/60 text-muted-foreground",
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock
  label: string
  value: string
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em]">{label}</span>
      </div>
      <p className="mt-1 truncate font-mono text-sm text-foreground">{value}</p>
    </div>
  )
}

function Bar({ label, value, weight }: { label: string; value: number; weight: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-muted-foreground">
          {label} <span className="font-mono text-[10px]">×{weight}</span>
        </span>
        <span className="font-mono text-foreground">{value}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

export function DeliveryCard({
  delivery,
  index,
  onRemove,
}: {
  delivery: Delivery
  index: number
  onRemove: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const meta = STATUS_META[delivery.status]

  return (
    <li
      className="animate-rise glass group relative overflow-hidden rounded-2xl border border-border transition hover:border-primary/40"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <span
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: meta.hex }}
        aria-hidden="true"
      />

      <div className="flex flex-col gap-4 p-4 pl-5 sm:p-5 sm:pl-6">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="shrink-0 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              PRIORITY
            </p>
            <p className="font-mono text-2xl font-semibold leading-none text-primary sm:text-3xl">
              {String(delivery.rank).padStart(2, "0")}
            </p>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">{delivery.id}</span>
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]",
                  PRIORITY_STYLES[delivery.priority_level],
                )}
              >
                {delivery.priority_level}
              </span>
            </div>
            <h3 className="mt-1 truncate text-base font-semibold tracking-tight sm:text-lg">
              {delivery.destination}
            </h3>
            <div className="mt-2 flex items-center gap-2">
              <span className="relative flex size-2">
                <span
                  className="absolute inline-flex size-full animate-pulse-ring rounded-full"
                  style={{ backgroundColor: meta.hex }}
                />
                <span
                  className="relative inline-flex size-2 rounded-full"
                  style={{ backgroundColor: meta.hex }}
                />
              </span>
              <span className="text-xs font-medium" style={{ color: meta.hex }}>
                {meta.label}
              </span>
              <span className="hidden text-xs text-muted-foreground sm:inline">— {meta.hint}</span>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Score
            </p>
            <p className="font-mono text-2xl font-semibold leading-none sm:text-3xl">
              {delivery.priority_score}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 sm:grid-cols-4">
          <Metric icon={Clock} label="Preferred" value={delivery.preferred_delivery_time} />
          <Metric icon={MapPin} label="Distance" value={`${delivery.distance_km} km`} />
          <Metric
            icon={Timer}
            label="Service"
            value={`${delivery.estimated_service_time_min} min`}
          />
          <Metric
            icon={Truck}
            label="Slack"
            value={formatMinutes(delivery.slack_min)}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-primary"
          >
            <TrendingUp className="size-3.5" aria-hidden="true" />
            Why this rank
            <ChevronDown
              className={cn("size-3.5 transition-transform", open && "rotate-180")}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={() => onRemove(delivery.id)}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition hover:bg-delayed/10 hover:text-delayed"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Mark dispatched</span>
          </button>
        </div>

        {open ? (
          <div className="grid gap-4 rounded-xl border border-border bg-background/40 p-4 sm:grid-cols-2">
            <div className="grid gap-3">
              <Bar
                label="Urgency"
                value={delivery.urgency_component}
                weight={CONFIG.WEIGHTS.urgency}
              />
              <Bar
                label="Importance"
                value={delivery.priority_component}
                weight={CONFIG.WEIGHTS.priority}
              />
              <Bar label="Effort" value={delivery.effort_component} weight={CONFIG.WEIGHTS.effort} />
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Travel time</dt>
                <dd className="font-mono">{formatMinutes(delivery.travel_time_min)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Total work needed</dt>
                <dd className="font-mono">{formatMinutes(delivery.required_time_min)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Time to deadline</dt>
                <dd className="font-mono">{formatMinutes(delivery.minutes_to_deadline)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Recorded at</dt>
                <dd className="font-mono">
                  {new Date(delivery.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </div>
    </li>
  )
}
