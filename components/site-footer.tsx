import Link from "next/link"
import { PackageCheck } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30">
            <PackageCheck className="size-5 text-primary" aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-sm tracking-[0.2em] text-foreground">SWIFTLANE</p>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
              A decision-support prototype for delivery dispatchers. Not a navigation or fleet-management system.
            </p>
          </div>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/dashboard" className="text-muted-foreground transition-colors hover:text-foreground">
            Dashboard
          </Link>
          <Link href="/deliveries" className="text-muted-foreground transition-colors hover:text-foreground">
            Deliveries
          </Link>
          <Link href="/deliveries/new" className="text-muted-foreground transition-colors hover:text-foreground">
            Add Delivery
          </Link>
          <Link href="/how-it-works" className="text-muted-foreground transition-colors hover:text-foreground">
            How it works
          </Link>
        </nav>
      </div>
    </footer>
  )
}
