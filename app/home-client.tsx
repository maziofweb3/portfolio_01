"use client";

import { motion } from "framer-motion";
import TechStack from "@/components/tech-stack";
import { TypeAnimation } from "react-type-animation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type { HeroContent } from "@/lib/validation/content";
import { SITE_LOCATION } from "@/lib/structured-data";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

export default function HomeClient({
  hero,
  location = SITE_LOCATION,
}: {
  hero: HeroContent;
  location?: string;
}) {
  const { isEditorial } = useUiTheme();
  const profileImage = hero.profileImage?.url || "/maziofweb3.webp";
  const animationSequence = hero.typeAnimationSequence.flatMap((word) => [
    word,
    1000,
  ]);
  const ctas =
    hero.ctas && hero.ctas.length > 0
      ? hero.ctas
      : [
          {
            text: hero.ctaText || "View my Projects",
            link: hero.ctaLink || "/projects",
            variant: "primary" as const,
          },
          ...(hero.secondaryCtaText
            ? [
                {
                  text: hero.secondaryCtaText,
                  link: hero.secondaryCtaLink || "/about",
                  variant: "secondary" as const,
                },
              ]
            : []),
        ];

  if (isEditorial) {
    const cleanTitle = stripTerminalDecorators(hero.title);
    const seq = hero.typeAnimationSequence.filter(Boolean);
    const roles =
      seq.length <= 1
        ? seq.join("")
        : `${seq.slice(0, -1).join(", ")} & ${seq[seq.length - 1]}`;
    const roleLine = [
      stripTerminalDecorators(hero.subtitle),
      roles,
      hero.subtitleSuffix?.trim(),
    ]
      .filter(Boolean)
      .join(" ");
    const cleanDescription = stripTerminalDecorators(hero.description);
    const primaryCta = ctas.find((cta) => cta.variant !== "secondary");
    const secondaryCta = ctas.find((cta) => cta !== primaryCta);
    const visibleCtas = [primaryCta, secondaryCta].filter(
      (cta): cta is (typeof ctas)[number] => Boolean(cta)
    );

    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <section
          id="hero-section"
          className="py-12 sm:py-16 lg:py-24"
        >
          <div className="editorial-enter grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-primary"
                />
                <span>{location}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">6.52°N</span>
              </div>

              <h1
                id="main-title"
                className="font-display text-4xl font-normal leading-[1.05] tracking-[-0.025em] text-foreground sm:text-5xl lg:text-[3.75rem]"
              >
                {cleanTitle}
              </h1>

              {roleLine && (
                <p className="max-w-xl text-lg font-normal leading-snug text-foreground/85 sm:text-xl">
                  {trimShortPeriod(roleLine)}
                </p>
              )}

              {cleanDescription && (
                <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
                  {cleanDescription}
                </p>
              )}

              <div
                id="cta-buttons"
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                {visibleCtas.map((cta, index) => (
                  <Button
                    key={`${cta.text}-${index}`}
                    variant={
                      cta.variant === "secondary" ? "outline" : "default"
                    }
                    size="lg"
                    asChild
                  >
                    <Link href={cta.link || "/projects"}>
                      {cta.text}
                      {cta.variant !== "secondary" && (
                        <ArrowRight
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </Button>
                ))}
              </div>
            </div>

            <div id="profile-image" className="lg:col-span-5">
              <div className="mx-auto w-full max-w-sm rounded-2xl border border-border bg-card p-2 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none lg:max-w-none">
                <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-lg bg-secondary">
                  <Image
                    src={profileImage}
                    alt={hero.profileImage?.alt || cleanTitle}
                    fill
                    sizes="(max-width: 1024px) 90vw, 420px"
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="flex items-center justify-between px-2 pb-1 pt-3 font-mono text-xs text-muted-foreground">
                  <span>maziofweb3</span>
                  <span className="tabular-nums text-primary">
                    01 / Profile
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="tech-stack-section"
          className="border-t border-border py-16 lg:py-20"
        >
          <TechStack
            title={hero.techStackTitle}
            description={hero.techStackDescription}
            items={hero.techStack}
          />
        </section>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section
        id="hero-section"
        className="min-h-screen flex flex-col justify-center"
      >
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <motion.h1
              id="main-title"
              className="text-4xl md:text-6xl font-mono font-bold tracking-tight"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <div
                data-focal-priority="high"
                className="w-fit text-2xl md:text-5xl uppercase glow-primary"
              >
                {hero.title}
              </div>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-xl md:text-2xl font-mono font-medium text-muted-foreground uppercase tracking-wider"
            >
              <span>&gt; {hero.subtitle} </span>
              {animationSequence.length > 0 && (
                <TypeAnimation
                  sequence={animationSequence}
                  wrapper="span"
                  speed={50}
                  repeat={Number.POSITIVE_INFINITY}
                  className="text-primary"
                />
              )}
              {hero.subtitleSuffix && <span> {hero.subtitleSuffix}</span>}
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="text-base text-muted-foreground max-w-md font-mono"
            >
              &gt; {hero.description}
            </motion.p>

            <motion.div
              id="cta-buttons"
              data-focal-priority="high"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="flex flex-wrap gap-4"
            >
              {ctas.map((cta, index) => (
                <Button
                  key={`${cta.text}-${index}`}
                  variant={cta.variant === "secondary" ? "outline" : "default"}
                  size="lg"
                  asChild
                >
                  <Link href={cta.link || "/projects"}>
                    {cta.text}
                    {cta.variant !== "secondary" && (
                      <ArrowRight className="ml-2 h-4 w-4" />
                    )}
                  </Link>
                </Button>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            id="profile-image"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative aspect-square max-w-md mx-auto"
          >
            <div className="absolute -inset-4">
              <div className="text-6xl text-primary/20 font-mono absolute -top-2 -left-2">
                [
              </div>
              <div className="text-6xl text-primary/20 font-mono absolute -bottom-2 -right-2">
                ]
              </div>
            </div>
            <div className="relative h-full w-full rounded-none border-2 border-primary overflow-hidden bg-background shadow-[0_0_20px_hsl(var(--primary)/0.3)]">
              <Image
                data-focal-priority="high"
                src={profileImage}
                alt={hero.profileImage?.alt || hero.title}
                className="h-full w-full object-cover"
                width={1000}
                height={1000}
                sizes="(max-width: 768px) 100vw, 448px"
                priority
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <motion.section
        id="tech-stack-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="min-h-screen flex flex-col justify-center py-16"
      >
        <TechStack
          title={hero.techStackTitle}
          description={hero.techStackDescription}
          items={hero.techStack}
        />
      </motion.section>
    </div>
  );
}
