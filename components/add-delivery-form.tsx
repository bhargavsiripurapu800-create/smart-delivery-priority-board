"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, Check, Loader2, MapPin } from "lucide-react"
import { useDeliveries } from "@/components/delivery-store"
import { StatusPill } from "@/components/status-bits"
import {
  PRIORITY_LEVELS,
  STATUS_META,
  buildPriorityBoard,
  formatMinutes,
  type DeliveryInput,
  type PriorityLevel,
} from "@/lib/priority"
import { cn } from "@/lib/utils"

const FormScene = dynamic(() => import("@/components/form-scene"), { ssr: false })

/**
 * Field order below mirrors the backend record exactly:
 * id, destination, priority_level, preferred_delivery_time,
 * distance_km, estimated_service_time_min, status, priority_score, created_at
 * The last three are derived, shown read-only in the live preview.
 */

type Errors = Partial<Record<keyof DeliveryInput, string>>

function Field({
  index,
  name,
  label,
  hint,
  error,
  children,
}: {
  index: number
  name: string
  label: string
  hint: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="animate-field-in" style={{ animationDelay: `${140 + index * 70}ms` }}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={name} className="text-sm font-medium">
          {label}
        </label>
        <code className="font-mono text-[10px] tracking-tight text-primary/80">{name}</code>
      </div>
      {children}
      <p className={cn("mt-1.5 text-xs leading-relaxed", error ? "text-delayed" : "text-muted-foreground")}>
        {error ?? hint}
      </p>
    </div>
  )
}

const inputClass =
  "mt-2 h-11 w-full rounded-xl border border-input bg-background/70 px-3.5 text-sm outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-ring"

export function AddDeliveryForm() {
  const router = useRouter()
  const { addDelivery, nextId, records, ready } = useDeliveries()

  const [id, setId] = useState("")
  const [destination, setDestination] = useState("")
  const [priority_level, setPriorityLevel] = useState<PriorityLevel>("High")
  const [preferred_delivery_time, setPreferredTime] = useState("")
  const [distance_km, setDistanceKm] = useState("")
  const [estimated_service_time_min, setServiceTime] = useState("")

  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // auto-assign the next id and a sensible default slot once the store is ready
  useEffect(() => {
    if (!ready) return
    setId((v) => v || nextId())
    setPreferredTime((v) => {
      if (v) return v
      const t = new Date(Date.now() + 2 * 60 * 60 * 1000)
      return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`
    })
  }, [ready, nextId])

  /** Live scoring preview: run the real engine on the draft record. */
  const preview = useMemo(() => {
    const km = Number.parseFloat(distance_km)
    const svc = Number.parseInt(estimated_service_time_min, 10)
    if (!preferred_delivery_time || !Number.isFinite(km) || !Number.isFinite(svc)) return null
    const draft: DeliveryInput = {
      id: id || "DRAFT",
      destination: destination || "Unnamed destination",
      priority_level,
      preferred_delivery_time,
      distance_km: km,
      estimated_service_time_min: svc,
      created_at: new Date().toISOString(),
    }
    return buildPriorityBoard([draft], new Date())[0] ?? null
  }, [id, destination, priority_level, preferred_delivery_time, distance_km, estimated_service_time_min])

  const accent = preview ? STATUS_META[preview.status].hex : "#4fd1d9"

  function validate(): Errors {
    const e: Errors = {}
    if (!id.trim()) e.id = "A delivery id is required."
    else if (records.some((r) => r.id.toLowerCase() === id.trim().toLowerCase()))
      e.id = "That id already exists on the board."
    if (!destination.trim()) e.destination = "Enter the drop-off destination."
    if (!preferred_delivery_time) e.preferred_delivery_time = "Set the preferred delivery time."
    const km = Number.parseFloat(distance_km)
    if (!Number.isFinite(km) || km <= 0) e.distance_km = "Distance must be greater than 0."
    else if (km > 500) e.distance_km = "Distance looks too large for local delivery."
    const svc = Number.parseInt(estimated_service_time_min, 10)
    if (!Number.isFinite(svc) || svc <= 0) e.estimated_service_time_min = "Service time must be at least 1 minute."
    else if (svc > 480) e.estimated_service_time_min = "Service time cannot exceed 8 hours."
    return e
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setSaving(true)
    const record: DeliveryInput = {
      id: id.trim(),
      destination: destination.trim(),
      priority_level,
      preferred_delivery_time,
      distance_km: Number.parseFloat(distance_km),
      estimated_service_time_min: Number.parseInt(estimated_service_time_min, 10),
      created_at: new Date().toISOString(),
    }

    addDelivery(record)
    setSaved(true)
    window.setTimeout(() => router.push("/deliveries"), 900)
  }

  return (
    <div className="relative isolate min-h-[92svh] overflow-hidden">
      {/* 3D stage behind the panel */}
      <div className="absolute inset-0 -z-10">
        <FormScene accent={accent} />
      </div>
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(100%_70%_at_50%_0%,transparent_20%,oklch(0.14_0.025_258/0.92)_100%)]"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/deliveries"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to deliveries
        </Link>

        <div className="stage mt-6">
          <div className="preserve-3d animate-panel-flip grid gap-6 lg:grid-cols-[1.25fr_0.9fr]">
            {/* intake panel */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass rounded-3xl border border-border p-6 shadow-[0_40px_80px_-40px] shadow-primary/25 sm:p-8"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">Record a delivery</p>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Add Delivery</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Fields appear in the same order as the stored record, so this form maps one-to-one onto the backend
                table.
              </p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {/* 1. id */}
                <Field index={0} name="id" label="Delivery ID" hint="Unique reference for this order." error={errors.id}>
                  <input
                    id="id"
                    name="id"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    placeholder="DLV-1049"
                    className={cn(inputClass, "font-mono")}
                    aria-invalid={!!errors.id}
                  />
                </Field>

                {/* 2. destination */}
                <Field
                  index={1}
                  name="destination"
                  label="Destination"
                  hint="Where the parcel is being dropped off."
                  error={errors.destination}
                >
                  <div className="relative">
                    <MapPin
                      className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <input
                      id="destination"
                      name="destination"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Ridgeway Clinic, Sector 12"
                      className={cn(inputClass, "pl-10")}
                      aria-invalid={!!errors.destination}
                    />
                  </div>
                </Field>

                {/* 3. priority_level */}
                <Field
                  index={2}
                  name="priority_level"
                  label="Priority"
                  hint="How important this order is to the customer."
                >
                  <div className="mt-2 grid grid-cols-4 gap-1 rounded-xl border border-input bg-background/70 p-1">
                    {PRIORITY_LEVELS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriorityLevel(p)}
                        aria-pressed={priority_level === p}
                        className={cn(
                          "rounded-lg py-2 text-xs font-medium transition-colors",
                          priority_level === p
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </Field>

                {/* 4. preferred_delivery_time */}
                <Field
                  index={3}
                  name="preferred_delivery_time"
                  label="Preferred time"
                  hint="The slot the customer expects delivery by."
                  error={errors.preferred_delivery_time}
                >
                  <input
                    id="preferred_delivery_time"
                    name="preferred_delivery_time"
                    type="time"
                    value={preferred_delivery_time}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className={cn(inputClass, "font-mono")}
                    aria-invalid={!!errors.preferred_delivery_time}
                  />
                </Field>

                {/* 5. distance_km */}
                <Field
                  index={4}
                  name="distance_km"
                  label="Distance (km)"
                  hint="Approximate road distance from the depot."
                  error={errors.distance_km}
                >
                  <input
                    id="distance_km"
                    name="distance_km"
                    type="number"
                    inputMode="decimal"
                    min={0.1}
                    step={0.1}
                    value={distance_km}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    placeholder="8.4"
                    className={cn(inputClass, "font-mono")}
                    aria-invalid={!!errors.distance_km}
                  />
                </Field>

                {/* 6. estimated_service_time_min */}
                <Field
                  index={5}
                  name="estimated_service_time_min"
                  label="Service time (min)"
                  hint="Handover, signature, unloading — time spent on site."
                  error={errors.estimated_service_time_min}
                >
                  <input
                    id="estimated_service_time_min"
                    name="estimated_service_time_min"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    step={1}
                    value={estimated_service_time_min}
                    onChange={(e) => setServiceTime(e.target.value)}
                    placeholder="15"
                    className={cn(inputClass, "font-mono")}
                    aria-invalid={!!errors.estimated_service_time_min}
                  />
                </Field>
              </div>

              {/* derived fields, read-only */}
              <div
                className="animate-field-in mt-6 rounded-xl border border-dashed border-border bg-background/40 p-4"
                style={{ animationDelay: "560ms" }}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Derived on save
                </p>
                <dl className="mt-3 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <dt className="font-mono text-[10px] text-primary/80">status</dt>
                    <dd className="mt-1 truncate">{preview ? STATUS_META[preview.status].label : "—"}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] text-primary/80">priority_score</dt>
                    <dd className="mt-1 font-mono">{preview ? preview.priority_score : "—"}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] text-primary/80">created_at</dt>
                    <dd className="mt-1 font-mono">on submit</dd>
                  </div>
                </dl>
              </div>

              <div
                className="animate-field-in mt-7 flex flex-wrap items-center gap-3"
                style={{ animationDelay: "620ms" }}
              >
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-70"
                >
                  {saved ? (
                    <>
                      <Check className="size-4" />
                      Recorded
                    </>
                  ) : saving ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Scoring…
                    </>
                  ) : (
                    "Record delivery"
                  )}
                </button>
                <Link
                  href="/deliveries"
                  className="rounded-full border border-border px-6 py-3 text-sm font-medium transition hover:bg-accent/15"
                >
                  Cancel
                </Link>
              </div>
            </form>

            {/* live evaluation card */}
              <aside className="glass flex h-fit flex-col rounded-3xl border border-border p-6 sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">Live evaluation</p>
              <h2 className="mt-3 text-lg font-medium">How this order will rank</h2>

              {preview ? (
                <>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <StatusPill status={preview.status} />
                    <span className="font-mono text-3xl font-semibold leading-none" style={{ color: accent }}>
                      {preview.priority_score}
                    </span>
                  </div>

                  <dl className="mt-6 flex flex-col divide-y divide-border">
                    {[
                      ["Travel time", formatMinutes(preview.travel_time_min)],
                      ["Total time required", formatMinutes(preview.required_time_min)],
                      ["Time until preferred slot", formatMinutes(preview.minutes_to_deadline)],
                      ["Buffer remaining", formatMinutes(preview.slack_min)],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-xs text-muted-foreground">{k}</dt>
                        <dd className="font-mono text-sm">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                    {STATUS_META[preview.status].hint}
                  </p>
                </>
              ) : (
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                  Fill in preferred time, distance and service time — the score, status and buffer appear here and the
                  parcel behind this panel changes colour to match.
                </p>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}
