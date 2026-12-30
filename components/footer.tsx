"use client";

import Link from "next/link";
import Image from "next/image";
import { Github, MapPin } from "lucide-react";
import type { ContactContent, SiteContent } from "@/lib/validation/content";
import {
  defaultContactContent,
  defaultSiteContent,
} from "@/lib/content-defaults";
import { SITE_LOCATION } from "@/lib/structured-data";
import { useUiTheme } from "@/components/ui-theme-provider";
import { stripTerminalDecorators } from "@/lib/ui-themes/registry";

export default function Footer({
  site = defaultSiteContent,
  contact = defaultContactContent,
}: {
  site?: SiteContent;
  contact?: ContactContent;
}) {
  const { isEditorial } = useUiTheme();
  const currentYear = new Date().getFullYear();
  const sourceUrl = site.footerSourceUrl || defaultSiteContent.footerSourceUrl;
  const location = contact.location || SITE_LOCATION;
  const socialLinks = contact.socialLinks.filter((link) => link.url);

  if (isEditorial) {
    const cleanFooterText = stripTerminalDecorators(site.footerText);
    const cleanSourceLabel =
      stripTerminalDecorators(site.footerSourceLabel) || "Source";
    const colophonMark = site.backgroundImage?.url || "/maziofw3b.webp";

    return (
      <footer className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Image
                src={colophonMark}
                alt=""
                aria-hidden="true"
                width={20}
                height={28}
                className="h-7 w-auto opacity-70 dark:invert"
              />
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="tabular-nums">
                  © {currentYear} {cleanFooterText}
                </span>
                {location && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                    <MapPin
                      className="h-3.5 w-3.5 text-muted-foreground"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    {location}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {socialLinks.map((link, index) => (
                <a
                  key={`${link.platform}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {link.platform}
                </a>
              ))}
              <Link
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/40 px-2.5 py-1 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
              >
                <Github
                  className="h-3.5 w-3.5 text-muted-foreground"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{cleanSourceLabel}</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t-2 border-border bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono text-muted-foreground">
              <span className="text-primary">&gt;</span> © {currentYear}{" "}
              {site.footerText}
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
  );
}
