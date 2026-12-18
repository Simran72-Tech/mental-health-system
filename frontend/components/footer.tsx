import { Heart, Instagram, Linkedin, Twitter } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-gradient-to-r from-muted/50 to-muted px-4 py-12 sm:px-6 lg:px-8 border-t border-border/50">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center mb-4 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary mr-3 group-hover:scale-110 transition-transform duration-300">
                <Heart className="h-4 w-4 text-white animate-pulse" />
              </div>
              <span className="text-lg font-bold text-foreground">MindWell</span>
            </div>
            <p className="mb-4 text-muted-foreground">
              <span className="text-pretty">
                Dedicated to supporting the mental wellness of college students through innovative resources and
                community support.
              </span>
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-muted-foreground transition-all duration-300 hover:text-primary hover:scale-110"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground transition-all duration-300 hover:text-primary hover:scale-110"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground transition-all duration-300 hover:text-primary hover:scale-110"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Quick Links</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                <a
                  href="#"
                  className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block"
                >
                  Home
                </a>
              </p>
              <p>
                <a
                  href="#"
                  className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block"
                >
                  About
                </a>
              </p>
              <p>
                <a
                  href="#"
                  className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block"
                >
                  Contact
                </a>
              </p>
              <p>
                <a
                  href="#"
                  className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block"
                >
                  Privacy Policy
                </a>
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Resources</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                <a
                  href="#"
                  className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block"
                >
                  Crisis Support
                </a>
              </p>
              <p>
                <a
                  href="#"
                  className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block"
                >
                  Mental Health Tips
                </a>
              </p>
              <p>
                <a
                  href="#"
                  className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block"
                >
                  Community Guidelines
                </a>
              </p>
              <p>
                <a
                  href="#"
                  className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block"
                >
                  Help Center
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 College Mental Health Initiative. All rights reserved. Made with ❤️ for students.</p>
        </div>
      </div>
    </footer>
  )
}
