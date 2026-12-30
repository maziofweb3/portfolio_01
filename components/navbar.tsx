"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ModeToggle } from "@/components/mode-toggle";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { useUiTheme } from "@/components/ui-theme-provider";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import type { SiteContent } from "@/lib/validation/content";
import { defaultSiteContent } from "@/lib/content-defaults";
import { stripTerminalDecorators } from "@/lib/ui-themes/registry";

export default function Navbar({
  site = defaultSiteContent,
  profileImage = "",
}: {
  site?: SiteContent;
  profileImage?: string;
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { isEditorial } = useUiTheme();
  const navItems =
    site.navItems.length > 0 ? site.navItems : defaultSiteContent.navItems;
  // The header icon always mirrors the hero profile image.
  const brandImage =
    profileImage || site.brandImage?.url || "/maziofweb3.webp";

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const next = window.scrollY > 10;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (isEditorial) {
    const cleanBrand = stripTerminalDecorators(site.brandName);
    return (
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm transition-colors duration-150">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[15px] font-medium tracking-[-0.01em] text-foreground transition-colors duration-150 hover:text-foreground/80"
            >
              <Image
                src={brandImage}
                alt={cleanBrand}
                width={28}
                height={28}
                className="h-7 w-7 rounded-md border border-border object-cover"
              />
              <span>{cleanBrand}</span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6"
            >
              {navItems.map((item) => {
                const isActive =
                  item.path === "/"
                    ? pathname === "/"
                    : pathname === item.path ||
                      pathname.startsWith(`${item.path}/`);

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`relative py-5 text-sm transition-colors duration-150 ${
                      isActive
                        ? "font-medium text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{item.name}</span>
                    {isActive && (
                      <motion.span
                        layoutId="editorial-navbar-indicator"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                        transition={{
                          duration: 0.2,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    )}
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
              className="mx-auto max-w-6xl space-y-1 px-4 py-4 sm:px-6"
            >
              {navItems.map((item) => {
                const isActive =
                  item.path === "/"
                    ? pathname === "/"
                    : pathname === item.path ||
                      pathname.startsWith(`${item.path}/`);

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors duration-150 ${
                      isActive
                        ? "bg-secondary font-medium text-foreground"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                    }`}
                  >
                    <span>{item.name}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-primary"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>
    );
  }

  // Classic Terminal navbar (default)
  return (
    <header
      className={`sticky top-0 z-50 transition-all ${
        isScrolled
          ? "bg-background border-b-2 border-border"
          : "bg-background border-b border-border"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="text-base flex font-mono font-bold space-x-2 uppercase tracking-wider"
          >
            <Image
              src={brandImage}
              alt={site.brandName}
              className="rounded-none border border-primary object-cover"
              width={30}
              height={20}
            />
            <span className="glow-primary">{site.brandName}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
            {navItems.map((item) => {
              const isActive =
                item.path === "/"
                  ? pathname === "/"
                  : pathname === item.path ||
                    pathname.startsWith(`${item.path}/`);

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className="relative group py-2"
                >
                  <span
                    className={`font-mono uppercase text-xs tracking-wider transition-all ${
                      isActive
                        ? "text-primary glow-primary-strong"
                        : "text-foreground/80 hover:text-primary"
                    }`}
                  >
                    {isActive && "["}
                    {item.name}
                    {isActive && "]"}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-indicator"
                      className="absolute bottom-0 left-0 w-full h-0.5 bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.8)]"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.1 }}
                    />
                  )}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-100 group-hover:w-full" />
                </Link>
              );
            })}
            <div className="flex items-center gap-2">
              <ThemeSwitcher />
              <ModeToggle />
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-1.5 md:hidden">
            <ThemeSwitcher compact />
            <ModeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.1 }}
          className="md:hidden bg-background border-b-2 border-border"
        >
          <div className="container mx-auto px-4 py-4 space-y-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`block py-2 font-mono uppercase text-xs tracking-wider ${
                  (
                    item.path === "/"
                      ? pathname === "/"
                      : pathname === item.path ||
                        pathname.startsWith(`${item.path}/`)
                  )
                    ? "text-primary glow-primary font-bold"
                    : "text-foreground/80"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
}
