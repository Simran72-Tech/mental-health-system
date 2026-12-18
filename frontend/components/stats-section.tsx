import { Users, Globe, Clock, Star } from "lucide-react"

const stats = [
  { number: "10,000+", label: "Students Helped", icon: Users },
  { number: "50+", label: "Partner Universities", icon: Globe },
  { number: "24/7", label: "Support Available", icon: Clock },
  { number: "98%", label: "Satisfaction Rate", icon: Star },
]

export function StatsSection() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 bg-gradient-to-r from-primary/5 to-secondary/5">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center group hover:scale-105 transition-all duration-300 cursor-pointer"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 text-primary group-hover:from-primary group-hover:to-secondary group-hover:text-white transition-all duration-300 mx-auto">
                <stat.icon className="h-8 w-8" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                {stat.number}
              </div>
              <div className="text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
