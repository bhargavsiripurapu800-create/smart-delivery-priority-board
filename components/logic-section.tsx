import { CONFIG, STATUS_META } from "@/lib/priority"

const STEPS = [
  {
    step: "01",
    title: "Capture",
    body: "The dispatcher records six plain facts per order: id, destination, priority_level, preferred_delivery_time, distance_km and estimated_service_time_min. created_at is stamped automatically.",
  },
  {
    step: "02",
    title: "Compute",
    body: `Distance becomes travel time at ${CONFIG.AVERAGE_SPEED_KMPH} km/h. Travel time plus service time is the work the order needs. Compared against the time left before the preferred slot, that gives slack — the true measure of pressure.`,
  },
  {
    step: "03",
    title: "Decide",
    body: "Slack, importance and trip effort are blended into a single priority_score (0–100). Orders are sorted by that score, and slack decides the status flag the dispatcher reacts to.",
  },
]

const RULES = [
  { status: "Likely Delayed" as const, rule: "slack < 0 min" },
  { status: "At Risk" as const, rule: `0 ≤ slack < ${CONFIG.SAFE_SLACK_MIN} min` },
  { status: "On Track" as const, rule: `slack ≥ ${CONFIG.SAFE_SLACK_MIN} min` },
]

export function LogicSection() {
  return (
    <section id="logic" className="relative mx-auto w-full max-w-7xl px-5 pb-24 sm:px-10">
      <div className="hairline mb-14 h-px w-full" aria-hidden="true" />

      <div className="max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">
          The decision logic
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Basic delivery data in, an actionable queue out.
        </h2>
      </div>

      <ol className="mt-12 grid gap-4 md:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.step} className="glass rounded-2xl border border-border p-6">
            <p className="font-mono text-xs text-primary">{s.step}</p>
            <h3 className="mt-4 text-lg font-semibold tracking-tight">{s.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="glass rounded-2xl border border-border p-6">
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            priority_score formula
          </h3>
          <pre className="mt-5 overflow-x-auto rounded-xl border border-border bg-background/60 p-4 font-mono text-xs leading-relaxed text-foreground/90">
            {`travel_time      = distance_km / ${CONFIG.AVERAGE_SPEED_KMPH} km/h
required_time    = travel_time + estimated_service_time_min
slack            = (preferred_delivery_time - now) - required_time

urgency          = 100 x (1 - (slack + 30) / 150)      clamp 0..100
importance       = Critical 100 | High 75 | Medium 45 | Low 20
effort           = 100 x (1 - required_time / 120)     clamp 0..100

priority_score   = ${CONFIG.WEIGHTS.urgency} x urgency
                 + ${CONFIG.WEIGHTS.priority} x importance
                 + ${CONFIG.WEIGHTS.effort} x effort`}
          </pre>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Urgency dominates so a Medium order minutes from its deadline can correctly outrank a
            Critical order due tonight. Effort acts as the tie-breaker that keeps the fleet moving.
          </p>
        </div>

        <div className="glass rounded-2xl border border-border p-6">
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            status rules
          </h3>
          <ul className="mt-5 grid gap-3">
            {RULES.map(({ status, rule }) => (
              <li
                key={status}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/50 p-4"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_META[status].hex }}
                    aria-hidden="true"
                  />
                  {status}
                </span>
                <span className="font-mono text-xs text-muted-foreground">{rule}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Slack is recalculated on a live clock, so an order silently slides from On Track to At
            Risk before the customer ever calls to complain.
          </p>
        </div>
      </div>
    </section>
  )
}
