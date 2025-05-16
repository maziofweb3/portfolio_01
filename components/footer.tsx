import Link from "next/link"
import { Github } from "lucide-react"

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t bg-background/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">© {currentYear} Somtochukwu. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="https://github.com/soomtochukwu/Portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <Github className="h-4 w-4" />
              <span>Source Code</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
