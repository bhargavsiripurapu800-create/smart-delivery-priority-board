import type { Metadata } from "next"
import { AddDeliveryForm } from "@/components/add-delivery-form"
import { PageTransition } from "@/components/page-transition"

export const metadata: Metadata = {
  title: "Add Delivery — SwiftLane",
  description:
    "Record a new delivery: destination, priority_level, preferred_delivery_time, distance_km and estimated_service_time_min. status and priority_score are calculated automatically.",
}

export default function AddDeliveryPage() {
  return (
    <PageTransition>
      <AddDeliveryForm />
    </PageTransition>
  )
}
