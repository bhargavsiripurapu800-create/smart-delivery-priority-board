import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ClipboardList, ListOrdered, Lock, Radar, ScanLine, ServerCog } from "lucide-react"

const STEPS = [
  {
    icon: ClipboardList,
    step: "01",
    title: "Record the order",
    body: "The dispatcher enters destination, priority_level, preferred_delivery_time, distance_km and estimated_service_time_min. Nothing else is required.",
  },
  {
    icon: Radar,
    step: "02",
    title: "The board evaluates it",
    body: "Distance becomes travel time, travel plus service becomes required time, and the gap to the preferred time becomes the buffer that drives priority_score.",
  },
  {
    icon: ListOrdered,
    step: "03",
    title: "Act on the queue",
    body: "Orders are ranked highest score first and tagged On Track, At Risk or Likely Delayed so attention lands where the risk actually is.",
  },
]

const TRUST = [
  {
    icon: Lock,
    title: "Explainable, not a black box",
    body: "Every score exposes its parts — travel time, required time, remaining time, buffer — so a dispatcher can defend the order to a customer.",
  },
  {
    icon: ScanLine,
    title: "Consistent under pressure",
    body: "The same inputs always produce the same ranking, removing the shift-to-shift variance of manual judgement.",
  },
  {
    icon: ServerCog,
    title: "Backend-ready field names",
    body: "The intake form writes exactly the nine agreed fields in order, so the prototype maps one-to-one onto a real table.",
  },
]

export function LandingSections() {
  return (
    <>
      {/* the operating picture */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative overflow-hidden rounded-2xl border border-border">
            <Image
              src="/images/dispatch-room.svg"
              alt="A dispatcher monitoring delivery routes across a wall of screens in a control room"
              width={1200}
              height={900}
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">The problem</p>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Ten open orders, one dispatcher, and no reliable way to rank them.
            </h2>
            <p className="mt-5 text-pretty leading-relaxed text-muted-foreground">
              Priority tags alone are misleading. A Critical order two minutes away is safe; a Medium order across the
              city with a tight window is already lost. The difference only shows up when distance, service time and the
              preferred slot are weighed together.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { k: "Manual triage", v: "Inconsistent" },
                { k: "Late discovery", v: "Costly" },
                { k: "Scored queue", v: "Defensible" },
              ].map((s) => (
                <div key={s.k} className="rounded-xl border border-border bg-card p-4">
                  <p className="font-mono text-sm text-primary">{s.v}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.k}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* how it works, three steps */}
      <section className="border-y border-border bg-card/40">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">The solution</p>
          <h2 className="mt-4 max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Three inputs in, a defensible dispatch order out.
          </h2>

          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, step, title, body }) => (
              <li
                key={step}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-lg bg-primary/12 ring-1 ring-primary/25">
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">{step}</span>
                </div>
                <h3 className="mt-5 text-lg font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-px hairline opacity-0 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* trust */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-primary">Why dispatchers trust it</p>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              A tool that shows its reasoning.
            </h2>
            <ul className="mt-10 flex flex-col gap-6">
              {TRUST.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4">
                  <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-lg bg-secondary ring-1 ring-border">
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-medium">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-5">
            <div className="relative overflow-hidden rounded-2xl border border-border">
              <Image
                src="/images/secure-parcel.svg"
                alt="A courier scanning a sealed parcel with a handheld scanner"
                width={900}
                height={700}
                className="h-56 w-full object-cover sm:h-72"
              />
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-border">
              <Image
                src="/images/fleet-van.svg"
                alt="A delivery van loaded with parcels waiting on a city street at dusk"
                width={900}
                height={700}
                className="h-56 w-full object-cover sm:h-72"
              />
            </div>
          </div>
        </div>
      </section>

      {/* closing CTA */}
      <section className="relative isolate overflow-hidden border-t border-border">
        <Image
          src="/images/hero-routes.svg"
          alt=""
          aria-hidden="true"
          fill
          className="-z-10 object-cover opacity-30"
        />
        <div className="absolute inset-0 -z-10 bg-background/70" aria-hidden="true" />
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-24 text-center sm:px-6">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Open the board and see the queue rank itself.
          </h2>
          <p className="mt-4 max-w-xl text-pretty leading-relaxed text-muted-foreground">
            Seeded with eight live orders. Add your own and watch the ranking and risk flags update immediately.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
            >
              Go to dashboard
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium transition hover:bg-accent/15"
            >
              Read the scoring logic
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
