"use client"

import { useState } from "react"
import { PackagePlus } from "lucide-react"
import { PRIORITY_LEVELS, type DeliveryInput, type PriorityLevel } from "@/lib/priority"
import { cn } from "@/lib/utils"

const field =
  "w-full rounded-lg border border-input bg-background/60 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-ring"

const labelCls = "font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"

function clock(offsetMin: number) {
  const d = new Date(Date.now() + offsetMin * 60000)
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
}

export function DeliveryForm({
  onAdd,
  nextId,
}: {
  onAdd: (delivery: DeliveryInput) => void
  nextId: string
}) {
  const [destination, setDestination] = useState("")
  const [priority, setPriority] = useState<PriorityLevel>("High")
  const [time, setTime] = useState("")
  const [distance, setDistance] = useState("")
  const [service, setService] = useState("")
  const [error, setError] = useState<string | null>(null)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const distance_km = Number(distance)
    const estimated_service_time_min = Number(service)

    if (!destination.trim()) return setError("Destination is required.")
    if (!time) return setError("Preferred delivery time is required.")
    if (!(distance_km > 0)) return setError("Distance must be greater than 0 km.")
    if (!(estimated_service_time_min > 0)) return setError("Service time must be greater than 0.")

    setError(null)
    onAdd({
      id: nextId,
      destination: destination.trim(),
      priority_level: priority,
      preferred_delivery_time: time,
      distance_km: Math.round(distance_km * 10) / 10,
      estimated_service_time_min: Math.round(estimated_service_time_min),
      created_at: new Date().toISOString(),
    })

    setDestination("")
    setTime("")
    setDistance("")
    setService("")
    setPriority("High")
  }

  return (
    <form
      onSubmit={submit}
      className="glass sticky top-6 flex flex-col gap-4 rounded-2xl border border-border p-5"
    >
      <div>
        <h2 className="text-base font-semibold tracking-tight">Record a delivery</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Six inputs. The board re-ranks the whole queue instantly.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-2">
        <span className={labelCls}>id</span>
        <span className="font-mono text-sm text-primary">{nextId}</span>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="destination" className={labelCls}>
          destination
        </label>
        <input
          id="destination"
          className={field}
          placeholder="e.g. City Hospital — Blood Bank"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        />
      </div>

      <div className="grid gap-1.5">
        <span className={labelCls}>priority_level</span>
        <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="priority_level">
          {PRIORITY_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              role="radio"
              aria-checked={priority === level}
              onClick={() => setPriority(level)}
              className={cn(
                "rounded-lg border px-1 py-2 text-[11px] font-semibold transition",
                priority === level
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="preferred" className={labelCls}>
          preferred_delivery_time
        </label>
        <input
          id="preferred"
          type="time"
          className={field}
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "+30m", v: 30 },
            { label: "+1h", v: 60 },
            { label: "+2h", v: 120 },
            { label: "+4h", v: 240 },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setTime(clock(p.v))}
              className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] text-muted-foreground transition hover:border-primary/50 hover:text-primary"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <label htmlFor="distance" className={labelCls}>
            distance_km
          </label>
          <input
            id="distance"
            type="number"
            min="0.1"
            step="0.1"
            className={field}
            placeholder="8.5"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="service" className={labelCls}>
            estimated_service_time_min
          </label>
          <input
            id="service"
            type="number"
            min="1"
            step="1"
            className={field}
            placeholder="15"
            value={service}
            onChange={(e) => setService(e.target.value)}
          />
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-delayed">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-[0_10px_30px_-14px] shadow-primary/70 transition hover:brightness-110"
      >
        <PackagePlus className="size-4" aria-hidden="true" />
        Add to priority board
      </button>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        <span className="font-mono text-primary">status</span> and{" "}
        <span className="font-mono text-primary">priority_score</span> are calculated by the engine —
        never entered by hand.
      </p>
    </form>
  )
}
