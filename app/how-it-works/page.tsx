import type { Metadata } from "next"
import { HowItWorksView } from "@/components/how-it-works-view"
import { PageTransition } from "@/components/page-transition"

export const metadata: Metadata = {
  title: "How it works — SwiftLane",
  description:
    "How the priority engine turns destination, priority_level, preferred_delivery_time, distance_km and estimated_service_time_min into a ranked priority_score and status.",
}

export default function HowItWorksPage() {
  return (
    <PageTransition>
      <HowItWorksView />
    </PageTransition>
  )
}
