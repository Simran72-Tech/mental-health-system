"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { StatsSection } from "@/components/stats-section"
import { FeaturesSection } from "@/components/features-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { AboutSection } from "@/components/about-section"
import { ContactSection } from "@/components/contact-section"
import { CTASection } from "@/components/cta-section"
import { Footer } from "@/components/footer"

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    setIsVisible(true)

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  const scrollToSection = (sectionId: string) => {
    console.log("[v0] Scrolling to section:", sectionId)
    const element = document.getElementById(sectionId)
    console.log("[v0] Found element:", element)

    if (element) {
      const headerOffset = 80
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset

      console.log("[v0] Scrolling to position:", offsetPosition)
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      })
    } else {
      console.log("[v0] Element not found for ID:", sectionId)
    }
  }

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <Header scrollToSection={scrollToSection} />
      <HeroSection isVisible={isVisible} mousePosition={mousePosition} />
      <StatsSection />
      <FeaturesSection />
      <TestimonialsSection />
      <AboutSection />
      <ContactSection />
      <CTASection />
      <Footer />
    </div>
  )
}
