import type { DeliveryInput, PriorityLevel } from "@/lib/priority"

/** "HH:MM" clock string for `now + offsetMinutes`. */
function slot(now: Date, offsetMinutes: number): string {
  const d = new Date(now.getTime() + offsetMinutes * 60000)
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
}

type Seed = {
  id: string
  destination: string
  priority_level: PriorityLevel
  offset: number
  distance_km: number
  estimated_service_time_min: number
  ageMin: number
}

const SEEDS: Seed[] = [
  {
    id: "DLV-1041",
    destination: "City Hospital — Blood Bank, Sector 7",
    priority_level: "Critical",
    offset: 45,
    distance_km: 9.4,
    estimated_service_time_min: 10,
    ageMin: 26,
  },
  {
    id: "DLV-1042",
    destination: "Grandview Pharmacy, MG Road",
    priority_level: "High",
    offset: 70,
    distance_km: 4.2,
    estimated_service_time_min: 12,
    ageMin: 54,
  },
  {
    id: "DLV-1043",
    destination: "Aurum Hotel — Kitchen Dock",
    priority_level: "Critical",
    offset: 35,
    distance_km: 14.8,
    estimated_service_time_min: 20,
    ageMin: 12,
  },
  {
    id: "DLV-1044",
    destination: "Northgate Electronics Warehouse",
    priority_level: "Medium",
    offset: 210,
    distance_km: 18.5,
    estimated_service_time_min: 35,
    ageMin: 95,
  },
  {
    id: "DLV-1045",
    destination: "Lakeview Residency, Tower B",
    priority_level: "Low",
    offset: 320,
    distance_km: 6.1,
    estimated_service_time_min: 8,
    ageMin: 140,
  },
  {
    id: "DLV-1046",
    destination: "Meridian Dental Clinic",
    priority_level: "High",
    offset: 55,
    distance_km: 11.2,
    estimated_service_time_min: 15,
    ageMin: 33,
  },
  {
    id: "DLV-1047",
    destination: "Silverline Cafe — Central Mall",
    priority_level: "Medium",
    offset: 120,
    distance_km: 7.8,
    estimated_service_time_min: 18,
    ageMin: 61,
  },
  {
    id: "DLV-1048",
    destination: "Techpark Gate 4 — Courier Desk",
    priority_level: "Low",
    offset: 95,
    distance_km: 22.3,
    estimated_service_time_min: 12,
    ageMin: 20,
  },
]

export function seedDeliveries(now: Date): DeliveryInput[] {
  return SEEDS.map((s) => ({
    id: s.id,
    destination: s.destination,
    priority_level: s.priority_level,
    preferred_delivery_time: slot(now, s.offset),
    distance_km: s.distance_km,
    estimated_service_time_min: s.estimated_service_time_min,
    created_at: new Date(now.getTime() - s.ageMin * 60000).toISOString(),
  }))
}
