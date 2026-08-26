"use client"

import Link from "next/link"
import dynamic from "next/dynamic"
import { ArrowRight, Gauge, Plus, Route, ShieldCheck } from "lucide-react"
import { useDeliveries } from "@/components/delivery-store"

const HeroScene = dynamic(() => import("@/components/hero-scene"), { ssr: false })

const PILLARS = [
  { icon: Gauge, label: "Time-pressure weight", value: "45%" },
  { icon: ShieldCheck, label: "Order importance", value: "40%" },
  { icon: Route, label: "Trip effort", value: "15%" },
]

export function Hero() {
  const { board, ready } = useDeliveries()
  const attention = ready ? board.filter((d) => d.status !== "On Track").length : 0

  return (
    <section className="relative isolate flex min-h-[92svh] flex-col overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <HeroScene />
      </div>
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_50%_-10%,transparent_30%,oklch(0.13_0.025_258/0.9)_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-20 sm:px-6 lg:px-8">
        <p
          className="animate-rise font-mono text-[11px] uppercase tracking-[0.32em] text-primary"
          style={{ animationDelay: "60ms" }}
        >
          Smart Delivery Priority Board
        </p>

        <h1
          className="animate-rise mt-5 max-w-3xl text-pretty text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
          style={{ animationDelay: "140ms" }}
        >
          Stop guessing which delivery
          <span className="text-primary"> goes out first.</span>
        </h1>

        <p
          className="animate-rise mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
          style={{ animationDelay: "220ms" }}
        >
          Record destination, priority level, preferred time, distance and service time. The board converts it into a
          ranked dispatch queue and flags every order that is on track, at risk, or likely to be delayed.
        </p>

        <div className="animate-rise mt-10 flex flex-wrap items-center gap-3" style={{ animationDelay: "300ms" }}>
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[0_10px_40px_-12px] shadow-primary/60 transition hover:brightness-110"
          >
            Open the dashboard
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/deliveries/new"
            className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground/90 transition hover:bg-accent/15"
          >
            <Plus className="size-4" />
            Add a delivery
          </Link>
        </div>

        {ready && (
          <p
            className="animate-rise mt-6 font-mono text-xs text-muted-foreground"
            style={{ animationDelay: "340ms" }}
          >
            {board.length} active orders · <span className="text-accent">{attention} need attention now</span>
          </p>
        )}

        <dl
          className="animate-rise mt-14 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3"
          style={{ animationDelay: "380ms" }}
        >
          {PILLARS.map(({ icon: Icon, label, value }) => (
            <div key={label} className="glass rounded-xl border border-border p-4">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <dd className="mt-3 font-mono text-2xl font-semibold tracking-tight">{value}</dd>
              <dt className="mt-1 text-xs text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
