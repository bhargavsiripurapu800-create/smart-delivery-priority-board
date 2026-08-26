"use client"

import { useEffect, useMemo, useState } from "react"
import { AlertTriangle, CheckCircle2, Layers, RefreshCw, Siren } from "lucide-react"
import {
  buildPriorityBoard,
  STATUS_META,
  type DeliveryInput,
  type DeliveryStatus,
} from "@/lib/priority"
import { seedDeliveries } from "@/lib/seed-deliveries"
import { DeliveryCard } from "@/components/delivery-card"
import { DeliveryForm } from "@/components/delivery-form"
import { cn } from "@/lib/utils"

type Filter = "All" | DeliveryStatus

const FILTERS: { key: Filter; icon: typeof Layers }[] = [
  { key: "All", icon: Layers },
  { key: "Likely Delayed", icon: Siren },
  { key: "At Risk", icon: AlertTriangle },
  { key: "On Track", icon: CheckCircle2 },
]

export function DispatchBoard() {
  const [now, setNow] = useState<Date | null>(null)
  const [deliveries, setDeliveries] = useState<DeliveryInput[]>([])
  const [filter, setFilter] = useState<Filter>("All")

  // seed + live clock (client only, keeps server/client markup identical)
  useEffect(() => {
    const start = new Date()
    setNow(start)
    setDeliveries(seedDeliveries(start))
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])

  const board = useMemo(
    () => (now ? buildPriorityBoard(deliveries, now) : []),
    [deliveries, now],
  )

  const counts = useMemo(() => {
    const base: Record<DeliveryStatus, number> = {
      "On Track": 0,
      "At Risk": 0,
      "Likely Delayed": 0,
    }
    for (const d of board) base[d.status] += 1
    return base
  }, [board])

  const visible = filter === "All" ? board : board.filter((d) => d.status === filter)

  const nextId = `DLV-${1049 + deliveries.filter((d) => d.id.startsWith("DLV-10")).length}`

  function addDelivery(delivery: DeliveryInput) {
    setDeliveries((prev) => [...prev, delivery])
    setFilter("All")
  }

  function removeDelivery(id: string) {
    setDeliveries((prev) => prev.filter((d) => d.id !== id))
  }

  function reset() {
    const start = new Date()
    setNow(start)
    setDeliveries(seedDeliveries(start))
    setFilter("All")
  }

  return (
    <section id="board" className="relative mx-auto w-full max-w-7xl px-5 py-20 sm:px-10">
      <div className="hairline-gold mb-14 h-px w-full" aria-hidden="true" />

      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">
            Live dispatch queue
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Recommended priority order
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Every active order is re-scored against the clock. Highest{" "}
            <span className="font-mono text-foreground">priority_score</span> goes out first.
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-medium text-muted-foreground transition hover:border-primary/50 hover:text-primary"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Reset demo data
        </button>
      </div>

      {/* summary */}
      <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass rounded-2xl border border-border p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Active orders
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold">{board.length}</p>
          <div className="relative mt-3 h-1 overflow-hidden rounded-full bg-secondary">
            <span className="animate-sweep absolute inset-y-0 w-1/3 rounded-full bg-primary/70" />
          </div>
        </div>
        {(["Likely Delayed", "At Risk", "On Track"] as DeliveryStatus[]).map((s) => (
          <div key={s} className="glass rounded-2xl border border-border p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {s}
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold" style={{ color: STATUS_META[s].hex }}>
              {counts[s]}
            </p>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              {STATUS_META[s].hint}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <div className="mb-5 flex flex-wrap gap-2">
            {FILTERS.map(({ key, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition",
                  filter === key
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {key}
                <span className="font-mono text-[10px]">
                  {key === "All" ? board.length : counts[key]}
                </span>
              </button>
            ))}
          </div>

          {now === null ? (
            <div className="glass grid h-64 place-items-center rounded-2xl border border-border text-sm text-muted-foreground">
              Scoring active deliveries…
            </div>
          ) : visible.length === 0 ? (
            <div className="glass grid h-64 place-items-center rounded-2xl border border-border px-6 text-center text-sm text-muted-foreground">
              No deliveries in this state. Record one on the right to see it ranked.
            </div>
          ) : (
            <ul className="grid gap-4">
              {visible.map((d, i) => (
                <DeliveryCard key={d.id} delivery={d} index={i} onRemove={removeDelivery} />
              ))}
            </ul>
          )}
        </div>

        <div className="lg:h-fit">
          <DeliveryForm onAdd={addDelivery} nextId={nextId} />
        </div>
      </div>
    </section>
  )
}
