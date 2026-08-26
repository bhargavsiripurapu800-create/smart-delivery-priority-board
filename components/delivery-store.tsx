"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { buildPriorityBoard, type Delivery, type DeliveryInput } from "@/lib/priority"
import { seedDeliveries } from "@/lib/seed-deliveries"

type Store = {
  /** raw records, exactly as a backend row would look */
  records: DeliveryInput[]
  /** scored + ranked board, recomputed on a ticking clock */
  board: Delivery[]
  now: Date
  addDelivery: (input: DeliveryInput) => void
  removeDelivery: (id: string) => void
  nextId: () => string
  ready: boolean
}

const DeliveryContext = createContext<Store | null>(null)

export function DeliveryProvider({ children }: { children: React.ReactNode }) {
  // seeded on the client so the clock-relative times never mismatch on hydration
  const [records, setRecords] = useState<DeliveryInput[]>([])
  const [now, setNow] = useState(() => new Date(0))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const t = new Date()
    setNow(t)
    setRecords(seedDeliveries(t))
    setReady(true)
    const interval = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(interval)
  }, [])

  const board = useMemo(() => (ready ? buildPriorityBoard(records, now) : []), [records, now, ready])

  const addDelivery = useCallback((input: DeliveryInput) => {
    setRecords((prev) => [...prev, input])
    setNow(new Date())
  }, [])

  const removeDelivery = useCallback((id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const nextId = useCallback(() => {
    const numbers = records
      .map((r) => Number.parseInt(r.id.replace(/\D/g, ""), 10))
      .filter((n) => Number.isFinite(n))
    const next = (numbers.length ? Math.max(...numbers) : 1040) + 1
    return `DLV-${next}`
  }, [records])

  const value = useMemo(
    () => ({ records, board, now, addDelivery, removeDelivery, nextId, ready }),
    [records, board, now, addDelivery, removeDelivery, nextId, ready],
  )

  return <DeliveryContext.Provider value={value}>{children}</DeliveryContext.Provider>
}

export function useDeliveries() {
  const ctx = useContext(DeliveryContext)
  if (!ctx) throw new Error("useDeliveries must be used inside <DeliveryProvider>")
  return ctx
}
