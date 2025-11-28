import Link from "next/link"
import { Github } from "lucide-react"

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t-2 border-border bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground">
              <span className="text-primary">&gt;</span> © {currentYear} SOMTOCHUKWU - ALL RIGHTS RESERVED
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="https://github.com/soomtochukwu/Portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-primary transition-all flex items-center gap-1.5 border border-transparent hover:border-primary px-2 py-1 rounded-sm"
            >
              <Github className="h-3.5 w-3.5" />
              <span>[SOURCE]</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
