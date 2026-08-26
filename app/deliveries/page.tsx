import type { Metadata } from "next"
import { DeliveriesView } from "@/components/deliveries-view"
import { PageTransition } from "@/components/page-transition"

export const metadata: Metadata = {
  title: "Deliveries — SwiftLane",
  description:
    "Every active delivery priority by priority_score, filterable by on-track, at-risk and likely-delayed status.",
}

export default function DeliveriesPage() {
  return (
    <PageTransition>
      <DeliveriesView />
    </PageTransition>
  )
}
