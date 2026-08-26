"use client"

import { usePathname } from "next/navigation"

/**
 * Re-keys on every route change so the incoming page replays its 3D swing-in
 * and a gold seam wipes across the top of the viewport.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div key={pathname} className="relative">
      <span
        aria-hidden="true"
        className="animate-seam pointer-events-none fixed inset-x-0 top-0 z-40 h-px bg-gradient-to-r from-transparent via-accent to-transparent"
      />
      <div className="animate-page-in">{children}</div>
    </div>
  )
}
