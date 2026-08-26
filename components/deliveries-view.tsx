"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Inbox, Plus, Search } from "lucide-react"
import { useDeliveries } from "@/components/delivery-store"
import { DeliveryCard } from "@/components/delivery-card"
import { STATUS_META, type DeliveryStatus } from "@/lib/priority"
import { cn } from "@/lib/utils"

type Filter = "All" | DeliveryStatus

const FILTERS: Filter[] = ["All", "On Track", "At Risk", "Likely Delayed"]

export function DeliveriesView() {
  const { board, removeDelivery, ready } = useDeliveries()
  const [filter, setFilter] = useState<Filter>("All")
  const [query, setQuery] = useState("")

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return board.filter((d) => {
      const matchesFilter = filter === "All" || d.status === filter
      const matchesQuery =
        !q || d.destination.toLowerCase().includes(q) || d.id.toLowerCase().includes(q)
      return matchesFilter && matchesQuery
    })
  }, [board, filter, query])

  const countFor = (f: Filter) => (f === "All" ? board.length : board.filter((d) => d.status === f).length)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">Priority queue</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Deliveries</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Ranked highest priority_score first. Expand any order to see exactly why it sits where it does.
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

      {/* controls */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destination or id"
            aria-label="Search deliveries"
            className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-ring"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter by status"
          className="flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1"
        >
          {FILTERS.map((f) => {
            const active = filter === f
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f)}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f === "All" ? "All" : STATUS_META[f].label}
                <span className="ml-1.5 font-mono opacity-70">{countFor(f)}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* list */}
      {!ready ? (
        <p className="mt-16 text-center text-sm text-muted-foreground">Loading the board…</p>
      ) : visible.length === 0 ? (
        <div className="mt-14 flex flex-col items-center rounded-2xl border border-dashed border-border py-16 text-center">
          <span className="grid size-12 place-items-center rounded-xl bg-secondary ring-1 ring-border">
            <Inbox className="size-6 text-muted-foreground" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-medium">No deliveries match this view</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Clear the search or switch filters — or record a new order to see it ranked instantly.
          </p>
          <Link
            href="/deliveries/new"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-5 py-2.5 text-sm font-medium text-primary transition hover:bg-primary/20"
          >
            <Plus className="size-4" />
            Add Delivery
          </Link>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {visible.map((d, i) => (
            <DeliveryCard key={d.id} delivery={d} index={i} onRemove={removeDelivery} />
          ))}
        </ul>
      )}
    </div>
  )
}
