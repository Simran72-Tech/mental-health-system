import { Button } from "@/components/ui/button"
import { Target, Sparkles, ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation" // import router hook to handle navigation

export function CTASection() {
  const router = useRouter()

  return (
    <section className="bg-gradient-to-r from-primary/10 to-secondary/10 px-4 py-20 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5"></div>
      <div className="mx-auto max-w-4xl text-center relative z-10">
        <div className="mb-6 inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 text-sm font-medium text-primary animate-pulse">
          <Target className="w-4 h-4 mr-2" />
          Join the Movement
        </div>
        <h2 className="mb-4 text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
          <span className="text-balance text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text [background-clip:text] [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] [&:not(:has(*))]:text-foreground">
            Ready to Start Your Wellness Journey?
          </span>
        </h2>
        <p className="mb-8 text-lg text-muted-foreground lg:text-xl">
          <span className="text-pretty">
            Join thousands of students who are prioritizing their mental health and building resilience for life.
          </span>
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300 hover:shadow-2xl hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group h-12 hover-glow"
            onClick={() => router.push('/auth/sign-up')} // correct navigation on button click
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Get Started Today
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-105 h-12 group bg-transparent hover-glow"
          >
            Watch Demo
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
          </Button>
        </div>
      </div>
    </section>
  )
}
