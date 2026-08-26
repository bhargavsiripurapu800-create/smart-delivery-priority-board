import type { Metadata } from "next"
import { DashboardView } from "@/components/dashboard-view"
import { PageTransition } from "@/components/page-transition"

export const metadata: Metadata = {
  title: "Dashboard — SwiftLane",
  description:
    "Live risk picture across every active delivery: on-track, at-risk and likely-delayed counts plus the recommended dispatch order.",
}

export default function DashboardPage() {
  return (
    <PageTransition>
      <DashboardView />
    </PageTransition>
  )
}
