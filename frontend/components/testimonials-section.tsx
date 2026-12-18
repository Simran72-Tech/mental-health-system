import { Card, CardContent } from "@/components/ui/card"
import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Sarah M.",
    role: "Psychology Major",
    content: "MindWell helped me through my toughest semester. The AI chatbot was there when I needed it most.",
    rating: 5,
  },
  {
    name: "Alex K.",
    role: "Engineering Student",
    content: "The peer support community made me realize I wasn't alone. Amazing platform!",
    rating: 5,
  },
  {
    name: "Maya P.",
    role: "Pre-Med Student",
    content: "Booking therapy sessions has never been easier. The privacy and convenience are unmatched.",
    rating: 5,
  },
]

export function TestimonialsSection() {
  return (
    <section className="px-4 py-20 sm:px-6 lg:px-8 bg-gradient-to-r from-secondary/5 to-primary/5">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold text-foreground sm:text-4xl">
            <span className="text-balance">What Students Say</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            <span className="text-pretty">
              Real stories from students who found support and healing through our platform.
            </span>
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="group cursor-pointer border-border bg-card transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/30"
            >
              <CardContent className="p-6">
                <div className="mb-4 flex">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="mb-4 text-muted-foreground italic">"{testimonial.content}"</p>
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-semibold mr-3">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
