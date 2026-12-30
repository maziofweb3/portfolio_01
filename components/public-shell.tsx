"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { useUiTheme } from "@/components/ui-theme-provider";
import type { ContactContent, SiteContent } from "@/lib/validation/content";
import { defaultSiteContent } from "@/lib/content-defaults";
import { SITE_LOCATION } from "@/lib/structured-data";
import { stripTerminalDecorators } from "@/lib/ui-themes/registry";

function toWorkbenchLabel(name: string, path: string) {
  if (path === "/") return "index";
  if (path === "/tip_me") return "tip";
  return name.trim().toLowerCase();
}

export function PublicShell({
  site,
  contact,
  profileImage,
  children,
}: {
  site: SiteContent;
  contact: ContactContent;
  profileImage: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isWorkbench, isPrint } = useUiTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isCms = pathname === "/cms" || pathname?.startsWith("/cms/");
  if (isCms) {
    return <main>{children}</main>;
  }

  const navItems =
    site.navItems.length > 0 ? site.navItems : defaultSiteContent.navItems;
  const currentYear = new Date().getFullYear();
  const location = contact.location || SITE_LOCATION;
  const socialLinks = contact.socialLinks.filter((link) => link.url);
  const sourceUrl = site.footerSourceUrl || defaultSiteContent.footerSourceUrl;
  const cleanBrand = stripTerminalDecorators(site.brandName) || "Somtochukwu";

  // -------------------------------------------------------------------------
  // Workbench (OpenCode Preview A — Dark tmux-style shell)
  // -------------------------------------------------------------------------
  if (isWorkbench) {
    const activeItem =
      navItems.find((item) =>
        item.path === "/"
          ? pathname === "/"
          : pathname === item.path || pathname.startsWith(`${item.path}/`)
      ) ?? navItems[0];
    const activeIndex = Math.max(0, navItems.indexOf(activeItem));
    const activeSlug = toWorkbenchLabel(activeItem.name, activeItem.path);
    const shortLocation = location.replace(/Nigeria/i, "NG");
    const workbenchHandle =
      site.workbenchHandle?.trim() || defaultSiteContent.workbenchHandle;
    const workbenchRepo =
      site.workbenchRepo?.trim() || defaultSiteContent.workbenchRepo;
    const workbenchRepoShort =
      workbenchRepo.split("·")[0]?.trim() || "~/portfolio";
    const workbenchRole =
      site.workbenchRole?.trim() || defaultSiteContent.workbenchRole;
    const workbenchFocus =
      site.workbenchFocus?.trim() || defaultSiteContent.workbenchFocus;
    const workbenchStatus =
      site.workbenchStatus?.trim() || defaultSiteContent.workbenchStatus;

    return (
      <div className="min-h-screen bg-background text-foreground md:grid md:grid-cols-[248px_minmax(0,1fr)]">
        {/* Desktop tmux sidebar */}
        <aside className="hidden md:flex sticky top-0 h-screen flex-col overflow-y-auto border-r border-border bg-card">
          <div className="border-b border-border px-5 pb-4 pt-5">
            <Link href="/" className="block text-[13px] font-medium text-foreground">
              <span className="mr-1.5 text-primary" aria-hidden="true">
                ❯
              </span>
              {workbenchHandle}
            </Link>
            <p className="mt-1 text-[11.5px] text-muted-foreground">
              {workbenchRepo}
            </p>
          </div>

          <nav
            aria-label="Sections"
            className="flex flex-col gap-0.5 px-3.5 pb-2 pt-4"
          >
            <p className="px-2 pb-2 text-[11px] text-muted-foreground">
              sections
            </p>
            {navItems.map((item) => {
              const active =
                item.path === "/"
                  ? pathname === "/"
                  : pathname === item.path ||
                    pathname.startsWith(`${item.path}/`);
              const label = toWorkbenchLabel(item.name, item.path);

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-2.5 rounded px-2 py-1.5 text-[13px] transition-colors duration-150 ${
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-2.5 text-xs ${
                      active ? "text-primary" : "text-input"
                    }`}
                  >
                    {active ? "❯" : "·"}
                  </span>
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-1.5 border-t border-border px-5 py-4 text-[11.5px] text-muted-foreground">
            <div className="flex justify-between gap-3">
              <span>role</span>
              <span className="text-foreground/80">{workbenchRole}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>loc</span>
              <span className="text-foreground/80">{shortLocation}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>focus</span>
              <span className="text-foreground/80">{workbenchFocus}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>status</span>
              <span className="text-primary">{workbenchStatus}</span>
            </div>
          </div>
        </aside>

        {/* Mobile header + horizontal tab strip */}
        <header className="sticky top-0 z-40 border-b border-border bg-card md:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="text-[13px] font-medium text-foreground">
              <span className="mr-1.5 text-primary" aria-hidden="true">
                ❯
              </span>
              {workbenchHandle}
            </Link>
            <ThemeSwitcher />
          </div>
          <nav
            aria-label="Mobile sections"
            className="flex items-center gap-1 overflow-x-auto border-t border-border px-3"
          >
            {navItems.map((item) => {
              const active =
                item.path === "/"
                  ? pathname === "/"
                  : pathname === item.path ||
                    pathname.startsWith(`${item.path}/`);
              const label = toWorkbenchLabel(item.name, item.path);

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`whitespace-nowrap border-b-2 px-2.5 py-2.5 text-xs transition-colors ${
                    active
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Main workbench column */}
        <div className="flex min-w-0 flex-col">
          {/* Desktop sticky tmux tab bar */}
          <header className="hidden md:flex sticky top-0 z-30 h-12 items-center justify-between gap-4 border-b border-border bg-background/95 px-7 backdrop-blur-sm">
            <nav aria-label="Open tabs" className="flex h-full items-stretch">
              {navItems.map((item) => {
                const active =
                  item.path === "/"
                    ? pathname === "/"
                    : pathname === item.path ||
                      pathname.startsWith(`${item.path}/`);
                const label = toWorkbenchLabel(item.name, item.path);

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`flex items-center border-b-2 px-3 text-xs whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-4">
              <span className="hidden lg:inline text-[11.5px] tabular-nums text-muted-foreground">
                <span className="text-foreground/75">{workbenchRepoShort}</span> ·{" "}
                {activeIndex}:{activeSlug}
              </span>
              <ThemeSwitcher />
            </div>
          </header>

          <main className="min-w-0 flex-1">{children}</main>

          <footer className="border-t border-border px-5 py-5 text-[11.5px] text-muted-foreground md:px-10">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <span className="tabular-nums">
                © {currentYear} {cleanBrand} · {shortLocation}
              </span>
              <div className="flex flex-wrap items-center gap-4">
                {socialLinks.map((link, index) => (
                  <a
                    key={`${link.platform}-${index}`}
                    href={link.url}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="text-foreground/75 transition-colors hover:text-foreground"
                  >
                    {link.platform}
                  </a>
                ))}
                <Link
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground/75 transition-colors hover:text-foreground"
                >
                  Source
                </Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Print (OpenCode Preview B — Warm paper magazine masthead)
  // -------------------------------------------------------------------------
  if (isPrint) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <header className="border-b border-border bg-background">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="hidden sm:flex items-center justify-between gap-4 border-b border-border py-2.5 text-xs text-muted-foreground">
              <span>Portfolio</span>
              <span className="tabular-nums">
                {location} · {currentYear}
              </span>
            </div>

            <div className="flex h-[72px] items-center justify-between gap-6">
              <Link
                href="/"
                className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] text-foreground transition-opacity hover:opacity-80"
              >
                {cleanBrand}
              </Link>

              <nav
                aria-label="Primary navigation"
                className="hidden md:flex items-center gap-7"
              >
                {navItems.map((item) => {
                  const active =
                    item.path === "/"
                      ? pathname === "/"
                      : pathname === item.path ||
                        pathname.startsWith(`${item.path}/`);

                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      className={`pb-0.5 text-sm transition-colors duration-150 ${
                        active
                          ? "border-b border-primary font-medium text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              <div className="hidden md:flex items-center gap-2">
                <ThemeSwitcher />
                <ModeToggle />
              </div>

              <div className="flex items-center gap-1.5 md:hidden">
                <ThemeSwitcher compact />
                <ModeToggle />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileMenuOpen}
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className="h-9 w-9"
                >
                  {mobileMenuOpen ? (
                    <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
                  ) : (
                    <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
                  )}
                </Button>
              </div>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="border-t border-border bg-background md:hidden">
              <nav
                aria-label="Mobile navigation"
                className="mx-auto max-w-6xl space-y-1 px-5 py-4"
              >
                {navItems.map((item) => {
                  const active =
                    item.path === "/"
                      ? pathname === "/"
                      : pathname === item.path ||
                        pathname.startsWith(`${item.path}/`);

                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block py-2 text-sm ${
                        active
                          ? "font-medium text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-border bg-background">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-7 text-sm text-muted-foreground sm:px-8">
            <span className="tabular-nums">
              © {currentYear} {cleanBrand} · {location}
            </span>
            <div className="flex flex-wrap items-center gap-6">
              {socialLinks.map((link, index) => (
                <a
                  key={`${link.platform}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="text-foreground/75 transition-colors hover:text-foreground"
                >
                  {link.platform}
                </a>
              ))}
              <Link
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground/75 transition-colors hover:text-foreground"
              >
                Source
              </Link>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Terminal (default) & Editorial (Direction A)
  // -------------------------------------------------------------------------
  return (
    <>
      <Navbar site={site} profileImage={profileImage} />
      <main>{children}</main>
      <Footer site={site} contact={contact} />
    </>
  );
}
