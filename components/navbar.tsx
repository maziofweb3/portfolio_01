"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import type { SiteContent } from "@/lib/validation/content";
import { defaultSiteContent } from "@/lib/content-defaults";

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
  const navItems = site.navItems.length > 0 ? site.navItems : defaultSiteContent.navItems;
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

  return (
    <header
      className={`sticky top-0 z-50 transition-all ${isScrolled
          ? "bg-background border-b-2 border-border"
          : "bg-background border-b border-border"
        }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="text-base flex font-mono font-bold space-x-2 uppercase tracking-wider">
            <Image
              src={brandImage}
              alt={site.brandName}
              className="rounded-none border border-primary object-cover"
              width={30}
              height={20}
            ></Image>
            <span className="glow-primary">{site.brandName}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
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
                    className={`font-mono uppercase text-xs tracking-wider transition-all ${isActive
                        ? "text-primary glow-primary-strong"
                        : "text-foreground/80 hover:text-primary"
                      }`}
                  >
                    {isActive && "["}{item.name}{isActive && "]"}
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
            <ModeToggle />
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <ModeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="ml-2"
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
                  (item.path === "/"
                    ? pathname === "/"
                    : pathname === item.path ||
                      pathname.startsWith(`${item.path}/`))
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

// Remove the unused duplicate navigationItems array at the bottom (lines 129-135)
// Delete these lines:
// const navigationItems = [
//   { name: 'Home', href: '/' },
//   { name: 'About', href: '/about' },
//   { name: 'Projects', href: '/projects' },
//   { name: 'Contact', href: '/contact' },
//   { name: 'Docs', href: '/docs' },
// ];
