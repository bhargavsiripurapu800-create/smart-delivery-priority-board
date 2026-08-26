import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Compass, Plus } from "lucide-react"
import { LogicSection } from "@/components/logic-section"

 

const FAQ: { q: string; a: string }[] = [
  {
    q: "Why doesn't priority_level alone decide the order?",
    a: "A Critical order two minutes away is safe. A Medium order across the city with a tight window is already lost. priority_score blends importance with how much time is actually left, so the ranking reflects real risk, not just a label the dispatcher typed in.",
  },
  {
    q: "What does distance_km actually measure?",
    a: "Approximate road distance from the depot to the destination. The prototype converts it to travel time using a fixed average speed rather than a live routing API — accurate enough to rank orders, not to turn-by-turn navigate.",
  },
  {
    q: "Can the field names be changed?",
    a: "No — they're fixed on purpose. id, destination, priority_level, preferred_delivery_time, distance_km, estimated_service_time_min, status, priority_score and created_at map one-to-one onto a backend table, so the intake form can be wired to a real API without renaming anything.",
  },
  {
    q: "How often does the board update?",
    a: "Every 30 seconds on a live clock, plus immediately whenever a delivery is added or removed. status and priority_score are never stored as fixed values — they're recalculated against the current time on every render.",
  },
  {
    q: "Does this replace GPS navigation or fleet management?",
    a: "No. This is a decision-support tool for ranking and flagging risk, not a routing, tracking or driver-assignment system. It tells a dispatcher what to send out next, not how to get there.",
  },
]

export function HowItWorksView() {
  return (
    <div>
      {/* header */}
      <section className="relative isolate overflow-hidden border-b border-border">
        <Image
          src="/images/hero-routes.svg"
          alt=""
          aria-hidden="true"
          fill
          className="-z-10 object-cover opacity-25"
        />
        <div className="absolute inset-0 -z-10 bg-background/80" aria-hidden="true" />
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="animate-rise font-mono text-[11px] uppercase tracking-[0.28em] text-primary">
            Reference
          </p>
          <h1 className="animate-rise mt-3 max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            How SwiftLane turns raw delivery data into a ranked queue.
          </h1>
          <p
            className="animate-rise mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base"
            style={{ animationDelay: "80ms" }}
          >
            Nine fields, one transparent formula, no hidden judgement calls. Everything the engine does to a
            delivery record is laid out below.
          </p>
          <div className="animate-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "140ms" }}>
            <Link
              href="/deliveries/new"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
            >
              <Plus className="size-4" />
              Add a delivery
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium transition hover:bg-accent/15"
            >
              Open the dashboard
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* reused step-by-step + formula + status rules */}
      <div className="pt-20">
        <LogicSection />
      </div>

        
      {/* FAQ */}
      <section className="border-t border-border bg-card/40">
        <div className="mx-auto w-full max-w-4xl px-5 py-20 sm:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">Questions</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Frequently asked</h2>

          <div className="mt-10 flex flex-col gap-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group glass rounded-2xl border border-border p-5 open:pb-6 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                  {item.q}
                  <span
                    className="grid size-7 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  >
                    <Plus className="size-3.5" />
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* scope callout */}
      <section className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-10">
        <div className="glass flex flex-col gap-4 rounded-2xl border border-border p-7 sm:flex-row sm:items-start">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/12 ring-1 ring-primary/25">
            <Compass className="size-5 text-primary" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-lg font-medium">What this tool is not</h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              SwiftLane is a decision-support prototype for delivery dispatchers — it converts basic delivery
              information into a ranked, risk-flagged queue. It does not calculate real road routes, live traffic,
              or driver assignment, and it is not a substitute for a full navigation or fleet-management system.
              distance_km-to-time conversion uses a flat average speed as a placeholder for a real maps or routing
              API.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
