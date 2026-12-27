import Link from "next/link"
import { Github, MapPin } from "lucide-react"
import type { ContactContent, SiteContent } from "@/lib/validation/content"
import { defaultContactContent, defaultSiteContent } from "@/lib/content-defaults"
import { SITE_LOCATION } from "@/lib/structured-data"

export default function Footer({
  site = defaultSiteContent,
  contact = defaultContactContent,
}: {
  site?: SiteContent
  contact?: ContactContent
}) {
  const currentYear = new Date().getFullYear()
  const sourceUrl = site.footerSourceUrl || defaultSiteContent.footerSourceUrl
  const location = contact.location || SITE_LOCATION
  const socialLinks = contact.socialLinks.filter((link) => link.url)

  return (
    <footer className="border-t-2 border-border bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono text-muted-foreground">
              <span className="text-primary">&gt;</span> © {currentYear} {site.footerText}
            </span>
            {location && (
              <span className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground">
                <MapPin className="h-3 w-3 text-primary" />
                Based in {location}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {socialLinks.map((link, index) => (
              <a
                key={`${link.platform}-${index}`}
                href={link.url}
                target="_blank"
                rel="me noopener noreferrer"
                className="text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-primary transition-all"
              >
                {link.platform}
              </a>
            ))}
            <Link
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-primary transition-all flex items-center gap-1.5 border border-transparent hover:border-primary px-2 py-1 rounded-sm"
            >
              <Github className="h-3.5 w-3.5" />
              <span>{site.footerSourceLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
