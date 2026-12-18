import { Heart } from "lucide-react"

export function AboutSection() {
  return (
    <section id="about" className="bg-gradient-to-r from-primary/5 to-secondary/5 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="group">
            <h2 className="mb-6 text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
              <span className="text-balance text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text [background-clip:text] [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] [&:not(:has(*))]:text-foreground">
                Why We Exist
              </span>
            </h2>
            <p className="mb-6 text-lg text-muted-foreground">
              <span className="text-pretty">
                College can be one of the most transformative yet challenging periods in a student's life. Mental health
                struggles are common, but support shouldn't be hard to find.
              </span>
            </p>
            <p className="mb-6 text-lg text-muted-foreground">
              <span className="text-pretty">
                Our platform was created by students, for students, to break down barriers to mental health care and
                create a supportive community where every student can thrive academically and personally.
              </span>
            </p>
            <div className="flex items-center gap-4 group-hover:scale-105 transition-transform duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary group-hover:shadow-lg group-hover:shadow-primary/25 transition-all duration-500">
                <Heart className="h-6 w-6 text-white animate-pulse" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Student-Centered Care</p>
                <p className="text-sm text-muted-foreground">Built with students' unique needs in mind</p>
              </div>
            </div>
          </div>
          <div className="relative group">
            <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 p-8 group-hover:from-primary/30 group-hover:to-secondary/30 transition-all duration-500 group-hover:scale-105">
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div className="mb-4 text-5xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text [background-clip:text] [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] [&:not(:has(*))]:text-foreground">
                    10,000+
                  </div>
                  <p className="text-xl font-semibold text-foreground mb-2">Students Supported</p>
                  <p className="text-muted-foreground">Across 50+ campuses nationwide</p>
                  <div className="mt-6 flex justify-center space-x-2">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="h-2 w-2 rounded-full bg-primary animate-pulse"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
