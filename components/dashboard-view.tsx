"use client"

import Image from "next/image"
import Link from "next/link"
import { AlertTriangle, ArrowRight, CheckCircle2, Clock3, Plus, Siren } from "lucide-react"
import { useDeliveries } from "@/components/delivery-store"
import { StatusPill, PriorityTag, BufferGauge } from "@/components/status-bits"
import { formatMinutes, STATUS_META, type DeliveryStatus } from "@/lib/priority"
import { cn } from "@/lib/utils"

function Kpi({
  icon: Icon,
  label,
  value,
  sub,
  tone,
  delay,
}: {
  icon: typeof Clock3
  label: string
  value: string
  sub: string
  tone: "primary" | "ontrack" | "atrisk" | "delayed"
  delay: number
}) {
  const toneClass = {
    primary: "text-primary bg-primary/12 ring-primary/25",
    ontrack: "text-ontrack bg-ontrack/12 ring-ontrack/25",
    atrisk: "text-atrisk bg-atrisk/12 ring-atrisk/25",
    delayed: "text-delayed bg-delayed/12 ring-delayed/25",
  }[tone]

  return (
    <div
      className="animate-rise glass rounded-2xl border border-border p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={cn("grid size-10 place-items-center rounded-lg ring-1", toneClass)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="font-mono text-3xl font-semibold leading-none tracking-tight">{value}</span>
      </div>
      <p className="mt-4 text-sm font-medium">{label}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{sub}</p>
    </div>
  )
}

/** Horizontal stacked bar of the risk mix. */
function RiskMix({ counts, total }: { counts: Record<DeliveryStatus, number>; total: number }) {
  const order: DeliveryStatus[] = ["On Track", "At Risk", "Likely Delayed"]
  return (
    <div className="glass rounded-2xl border border-border p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium">Risk distribution</h3>
        <span className="font-mono text-xs text-muted-foreground">{total} orders</span>
      </div>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-secondary">
        {order.map((s) => {
          const pct = total ? (counts[s] / total) * 100 : 0
          return (
            <span
              key={s}
              className="h-full transition-[width] duration-700"
              style={{ width: `${pct}%`, backgroundColor: STATUS_META[s].hex }}
              aria-hidden="true"
            />
          )
        })}
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {order.map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: STATUS_META[s].hex }}
              aria-hidden="true"
            />
            <dt className="text-xs text-muted-foreground">{STATUS_META[s].label}</dt>
            <dd className="font-mono text-xs">{counts[s]}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function DashboardView() {
  const { board, ready } = useDeliveries()

  const counts: Record<DeliveryStatus, number> = {
    "On Track": board.filter((d) => d.status === "On Track").length,
    "At Risk": board.filter((d) => d.status === "At Risk").length,
    "Likely Delayed": board.filter((d) => d.status === "Likely Delayed").length,
  }

  const nextUp = board.slice(0, 5)
  const critical = board.filter((d) => d.status === "Likely Delayed")
  const avgScore = board.length
    ? Math.round(board.reduce((s, d) => s + d.priority_score, 0) / board.length)
    : 0

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">Dispatcher console</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Live risk picture across every active order. Scores refresh as the clock advances.
          </p>
        </div>
        <Link
          href="/deliveries/new"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
        >
          <Plus className="size-4" />
          Add Delivery
        </Link>
      </div>

      {/* KPIs */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon={Clock3}
          label="Active orders"
          value={ready ? String(board.length) : "—"}
          sub="Records currently on the priority board"
          tone="primary"
          delay={0}
        />
        <Kpi
          icon={CheckCircle2}
          label="On track"
          value={ready ? String(counts["On Track"]) : "—"}
          sub="Comfortable buffer before the preferred slot"
          tone="ontrack"
          delay={70}
        />
        <Kpi
          icon={AlertTriangle}
          label="At risk"
          value={ready ? String(counts["At Risk"]) : "—"}
          sub="Buffer is thin; any hold-up causes a miss"
          tone="atrisk"
          delay={140}
        />
        <Kpi
          icon={Siren}
          label="Likely delayed"
          value={ready ? String(counts["Likely Delayed"]) : "—"}
          sub="Required time already exceeds time remaining"
          tone="delayed"
          delay={210}
        />
      </div>

      {/* mix + escalations */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-6">
          <RiskMix counts={counts} total={board.length} />

          <div className="glass rounded-2xl border border-border p-5">
            <h3 className="text-sm font-medium">Needs escalation now</h3>
            {critical.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                No order has crossed into likely-delayed. Keep working the queue in rank order.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {critical.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <BufferGauge slack_min={d.slack_min} status={d.status} size={44} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{d.destination}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {d.id} · needs {formatMinutes(d.required_time_min)} · {formatMinutes(d.minutes_to_deadline)}{" "}
                        left
                      </p>
                    </div>
                    <PriorityTag level={d.priority_level} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* next five */}
        <div className="glass rounded-2xl border border-border p-5">
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-medium">Recommended dispatch order</h3>
            <span className="font-mono text-xs text-muted-foreground">avg {avgScore}</span>
          </div>

          <ol className="mt-4 flex flex-col gap-2">
            {nextUp.map((d, i) => (
              <li
                key={d.id}
                className="animate-rise flex items-center gap-3 rounded-xl border border-border bg-card/70 p-3"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/12 font-mono text-sm font-semibold text-primary ring-1 ring-primary/25">
                  {d.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{d.destination}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {d.id} · {d.preferred_delivery_time} · {d.distance_km} km
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-mono text-sm font-semibold">{d.priority_score}</span>
                  <StatusPill status={d.status} />
                </div>
              </li>
            ))}
            {!ready && <li className="py-8 text-center text-sm text-muted-foreground">Loading board…</li>}
          </ol>

          <Link
            href="/deliveries"
            className="group mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            View all deliveries
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      {/* fleet strip */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { src: "/images/fleet-van.svg", alt: "Delivery van loaded with parcels on a city street", cap: "Fleet ready" },
          {
            src: "/images/secure-parcel.svg",
            alt: "Courier scanning a sealed parcel",
            cap: "Chain of custody",
          },
          {
            src: "/images/hero-routes.svg",
            alt: "Illuminated route network across a city map",
            cap: "Route coverage",
          },
        ].map((img, i) => (
          <figure
            key={img.src}
            className="animate-rise relative overflow-hidden rounded-2xl border border-border"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <Image src={img.src} alt={img.alt} width={800} height={500} className="h-40 w-full object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background to-transparent px-4 pb-3 pt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground/90">
              {img.cap}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
