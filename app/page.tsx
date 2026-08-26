import { Hero } from "@/components/hero"
import { LandingSections } from "@/components/landing-sections"
import { PageTransition } from "@/components/page-transition"

export default function HomePage() {
  return (
    <PageTransition>
      <Hero />
      <LandingSections />
    </PageTransition>
  )
}
