"use client"

import { Button } from "@/components/ui/button"
import { Sparkles, Zap, ArrowRight, Shield, Award, CheckCircle, Heart, Star } from "lucide-react"
import { useRouter } from "next/navigation"

interface HeroSectionProps {
  isVisible: boolean
  mousePosition: { x: number; y: number }
}

export function HeroSection({ isVisible, mousePosition }: HeroSectionProps) {
  const router = useRouter()
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 px-4 py-20 pt-32 sm:px-6 lg:px-8 min-h-screen flex items-center"
    >
      <div className="absolute inset-0 opacity-30 dark:opacity-20">
        <div
          className="absolute w-96 h-96 bg-gradient-to-r from-primary/40 to-secondary/40 rounded-full blur-3xl animate-pulse"
          style={{
            left: `${mousePosition.x * 0.02}px`,
            top: `${mousePosition.y * 0.02}px`,
          }}
        />
        <div
          className="absolute w-64 h-64 bg-gradient-to-r from-secondary/30 to-primary/30 rounded-full blur-2xl animate-pulse"
          style={{
            right: `${mousePosition.x * 0.01}px`,
            bottom: `${mousePosition.y * 0.01}px`,
            animationDelay: "1s",
          }}
        />
      </div>

      <div className="absolute inset-0 opacity-20 dark:opacity-10">
        <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="oklch(0.7 0.15 220)" />
              <stop offset="100%" stopColor="oklch(0.75 0.12 180)" />
            </linearGradient>
          </defs>
          <path d="M0,50 Q25,30 50,50 T100,50 L100,100 L0,100 Z" fill="url(#waveGradient)" className="animate-pulse" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-4xl text-center z-10">
        <div className={`transition-all duration-1000 ${isVisible ? "animate-fade-in-up opacity-100" : "opacity-0"}`}>
          <div className="mb-6 inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-sm font-medium text-primary animate-bounce">
            <Sparkles className="w-4 h-4 mr-2" />
            Trusted by 10,000+ Students
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-7xl">
            <span className="text-balance text-foreground bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text [background-clip:text] [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] [&:not(:has(*))]:text-foreground animate-gradient">
              College Mental Health Initiative
            </span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground sm:text-xl lg:text-2xl">
            <span className="text-pretty">Breaking stigma. Supporting students. Empowering well-being.</span>
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center mb-12">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300 hover:shadow-2xl hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group h-12 hover-glow"
              onClick={() => {
                  router.push('/auth/sign-in')
                }}>
              <Zap className="mr-2 h-4 w-4" />
              Login
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300 bg-transparent hover:scale-105 hover:shadow-lg group h-12 hover-glow"
               onClick={() => {
                  router.push('/auth/sign-up')
                }}
            >
              Sign Up
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-500" />
              <span>HIPAA Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-blue-500" />
              <span>Award Winning</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              <span>Verified Safe</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-20 left-10 opacity-40 dark:opacity-30 animate-float">
        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary/50 to-secondary/50 flex items-center justify-center shadow-lg">
          <Heart className="h-8 w-8 text-white animate-pulse" />
        </div>
      </div>
      <div
        className="absolute bottom-20 right-10 opacity-40 dark:opacity-30 animate-float"
        style={{ animationDelay: "2s" }}
      >
        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-secondary/50 to-primary/50 flex items-center justify-center shadow-lg">
          <Star className="h-6 w-6 text-white animate-spin" style={{ animationDuration: "3s" }} />
        </div>
      </div>
      <div
        className="absolute top-1/2 left-20 opacity-30 dark:opacity-20 animate-float"
        style={{ animationDelay: "1s" }}
      >
        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-green-400/50 to-blue-400/50 shadow-lg"></div>
      </div>
    </section>
  )
}
