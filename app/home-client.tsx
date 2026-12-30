"use client";

/* eslint-disable @next/next/no-img-element */

import { motion } from "framer-motion";
import TechStack from "@/components/tech-stack";
import { TypeAnimation } from "react-type-animation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type {
  HeroContent,
  ProjectsContent,
  SiteContent,
} from "@/lib/validation/content";
import { defaultSiteContent } from "@/lib/content-defaults";
import { SITE_LOCATION } from "@/lib/structured-data";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

type ProjectItem = ProjectsContent["projects"][number];

function toCliFlag(label: string) {
  const words = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, "")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length <= 1) return words[0] || "open";
  return `${words[0]} --${words.slice(1).join("-")}`;
}

export default function HomeClient({
  hero,
  location = SITE_LOCATION,
  projects = [],
  site = defaultSiteContent,
}: {
  hero: HeroContent;
  location?: string;
  projects?: ProjectItem[];
  site?: SiteContent;
}) {
  const { isEditorial, isWorkbench, isPrint } = useUiTheme();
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

  const sortedProjects = [...projects].sort((a, b) => a.order - b.order);
  const featuredProjects = (
    sortedProjects.filter((p) => p.featured).length > 0
      ? sortedProjects.filter((p) => p.featured)
      : sortedProjects
  ).slice(0, 3);

  // -------------------------------------------------------------------------
  // Workbench (OpenCode Preview A — Dark tmux-style shell)
  // -------------------------------------------------------------------------
  if (isWorkbench) {
    const workbenchHandle =
      site.workbenchHandle?.trim() || defaultSiteContent.workbenchHandle;
    return (
      <div className="editorial-enter mx-auto max-w-5xl px-5 py-10 md:px-10 md:py-12">
        <section id="hero-section" className="pb-9">
          <div className="text-xs text-muted-foreground">
            <span className="text-primary">{workbenchHandle}:~$ </span>
            <span className="text-foreground">whoami</span>
          </div>

          <h1
            id="main-title"
            className="mt-2 text-4xl font-medium leading-[1.04] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.5rem]"
          >
            Somtochukwu
          </h1>

          {roleLine && (
            <p className="mt-2 text-sm text-foreground/80">
              <span className="text-primary">MaziOfWeb3</span> ·{" "}
              {trimShortPeriod(roleLine)}
            </p>
          )}

          {cleanDescription && (
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {cleanDescription}
            </p>
          )}

          <div
            id="cta-buttons"
            className="mt-6 flex flex-wrap items-center gap-2.5"
          >
            {visibleCtas.map((cta, index) => {
              const isPrimary = index === 0;
              return (
                <Link
                  key={`${cta.text}-${index}`}
                  href={cta.link || "/projects"}
                  className={
                    isPrimary
                      ? "inline-flex h-10 items-center gap-2 rounded border border-foreground bg-foreground px-3.5 text-xs font-medium text-background transition-colors duration-150 hover:bg-foreground/85"
                      : "inline-flex h-10 items-center gap-2 rounded border border-input bg-transparent px-3.5 text-xs text-foreground transition-colors duration-150 hover:border-foreground/40 hover:bg-secondary"
                  }
                >
                  <span
                    aria-hidden="true"
                    className={
                      isPrimary ? "text-[#4d7a56]" : "text-primary"
                    }
                  >
                    $
                  </span>
                  <span>{toCliFlag(cta.text)}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {featuredProjects.length > 0 && (
          <section className="mt-4 border-t border-border py-8">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs text-muted-foreground">
                  <span className="text-primary">{workbenchHandle}:~$ </span>
                  <span className="text-foreground">
                    ls projects --featured
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-medium tracking-[-0.02em] text-foreground">
                  Selected work
                </h2>
              </div>
              <Link
                href="/projects"
                className="border-b border-input pb-0.5 text-xs tabular-nums text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                all {sortedProjects.length} projects →
              </Link>
            </div>

            <div className="border-t border-border">
              <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_210px_132px] gap-6 border-b border-border px-2.5 py-2 text-[11px] text-muted-foreground">
                <span>name / description</span>
                <span>stack</span>
                <span>action</span>
              </div>

              {featuredProjects.map((project, index) => (
                <article
                  key={`${project.title}-${index}`}
                  className="grid gap-4 border-b border-border py-5 transition-colors duration-150 hover:bg-secondary/40 md:grid-cols-[minmax(0,1fr)_210px_132px] md:gap-6 md:px-2.5"
                >
                  <div className="flex min-w-0 gap-4">
                    <div className="h-[70px] w-[108px] shrink-0 overflow-hidden rounded border border-input bg-secondary">
                      {project.image?.url ? (
                        <img
                          src={project.image.url}
                          alt={project.image.alt || project.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                          {project.title}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="flex flex-wrap items-baseline gap-2.5 text-[15px] font-medium text-foreground">
                        <span>{project.title}</span>
                        {index === 0 && (
                          <span className="text-[11px] font-normal text-muted-foreground">
                            featured
                          </span>
                        )}
                      </h3>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                        {stripTerminalDecorators(project.description)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap content-start gap-y-1 text-[11.5px] text-muted-foreground">
                    {project.tags.slice(0, 6).map((tag, tagIdx) => (
                      <span key={tag} className="whitespace-nowrap">
                        {tagIdx > 0 && (
                          <span className="mx-1.5 text-input">/</span>
                        )}
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-row items-center gap-4 text-xs md:flex-col md:items-start md:gap-2">
                    {project.liveUrl && project.liveUrl !== "#" && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whitespace-nowrap border-b border-input pb-0.5 text-foreground transition-colors hover:border-foreground"
                      >
                        <span className="text-primary">$ </span>live demo
                      </a>
                    )}
                    {project.installUrl && (
                      <a
                        href={project.installUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whitespace-nowrap border-b border-input pb-0.5 text-foreground transition-colors hover:border-foreground"
                      >
                        <span className="text-primary">$ </span>install
                      </a>
                    )}
                    {project.githubUrl && project.githubUrl !== "#" && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
                      >
                        source ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section id="tech-stack-section" className="border-t border-border pt-8">
          <TechStack
            title={hero.techStackTitle}
            description={hero.techStackDescription}
            items={hero.techStack}
          />
        </section>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Print (OpenCode Preview B — Warm paper magazine editorial)
  // -------------------------------------------------------------------------
  if (isPrint) {
    const leadProject = featuredProjects[0];
    const secondarySpreads = featuredProjects.slice(1, 3);

    return (
      <div className="editorial-enter">
        <section
          id="hero-section"
          className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-20"
        >
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.06fr)_minmax(320px,0.94fr)] lg:gap-16">
            <div>
              <div className="mb-6 flex items-center gap-3 text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="inline-block h-px w-8 bg-primary"
                />
                <span>{trimShortPeriod(roleLine || "Full-stack developer")}</span>
              </div>

              <h1
                id="main-title"
                className="font-display text-6xl font-normal leading-[0.88] tracking-[-0.04em] text-foreground sm:text-7xl lg:text-[6.25rem]"
              >
                Somto
                <br />
                chukwu
              </h1>

              <p className="mt-7 max-w-lg text-lg leading-snug text-muted-foreground sm:text-xl">
                <strong className="font-semibold text-foreground">
                  MaziOfWeb3.
                </strong>{" "}
                {cleanDescription}
              </p>

              <div
                id="cta-buttons"
                className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3"
              >
                {visibleCtas.map((cta, index) => (
                  <Link
                    key={`${cta.text}-${index}`}
                    href={cta.link || "/projects"}
                    className={
                      index === 0
                        ? "print-tlink print-tlink--primary"
                        : "print-tlink"
                    }
                  >
                    <span>{cta.text}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </div>

            <figure id="profile-image" className="m-0">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-secondary">
                <Image
                  src={profileImage}
                  alt={hero.profileImage?.alt || cleanTitle}
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                  priority
                />
              </div>
              <figcaption className="mt-3 flex items-center justify-between gap-4 border-t border-border pt-2.5 text-xs text-muted-foreground">
                <span>Somtochukwu, {location}</span>
                <span>maziofweb3</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {leadProject && (
          <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
            <div className="mb-10 grid items-end gap-6 border-t border-border pt-7 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
              <div>
                <div className="mb-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="inline-block h-px w-8 bg-primary"
                  />
                  <span className="tabular-nums">Selected work · 01</span>
                </div>
                <h2 className="font-display text-4xl font-normal leading-[0.95] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[4rem]">
                  Things I have
                  <br />
                  shipped lately
                </h2>
              </div>
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Recent builds spanning Web3 protocols, desktop agent tooling,
                  and full-stack web products.
                </p>
                <Link
                  href="/projects"
                  className="print-tlink text-sm tabular-nums"
                >
                  All {sortedProjects.length} projects
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <article className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] lg:gap-10">
              <div className="overflow-hidden rounded-[3px] bg-secondary">
                {leadProject.image?.url ? (
                  <img
                    src={leadProject.image.url}
                    alt={leadProject.image.alt || leadProject.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center text-sm text-muted-foreground">
                    {leadProject.title}
                  </div>
                )}
              </div>

              <div>
                <p className="mb-2.5 text-xs text-primary">Featured project</p>
                <h3 className="font-display text-4xl font-normal leading-[0.96] tracking-[-0.025em] text-foreground sm:text-5xl">
                  {leadProject.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {stripTerminalDecorators(leadProject.description)}
                </p>
                {leadProject.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-y-1 text-xs text-muted-foreground">
                    {leadProject.tags.slice(0, 6).map((tag, idx) => (
                      <span key={tag} className="whitespace-nowrap">
                        {idx > 0 && (
                          <span className="mx-1.5 opacity-40">·</span>
                        )}
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                  {leadProject.liveUrl && leadProject.liveUrl !== "#" && (
                    <a
                      href={leadProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="print-tlink print-tlink--primary text-sm"
                    >
                      Live demo <span aria-hidden="true">→</span>
                    </a>
                  )}
                  {leadProject.installUrl && (
                    <a
                      href={leadProject.installUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="print-tlink print-tlink--primary text-sm"
                    >
                      Install <span aria-hidden="true">→</span>
                    </a>
                  )}
                  {leadProject.githubUrl && leadProject.githubUrl !== "#" && (
                    <a
                      href={leadProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="print-tlink text-sm"
                    >
                      Source <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </div>
            </article>

            {secondarySpreads.length > 0 && (
              <div className="mt-16 space-y-16">
                {secondarySpreads.map((project, idx) => {
                  const isReversed = idx % 2 === 1;
                  return (
                    <article
                      key={`${project.title}-${idx}`}
                      className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12"
                    >
                      <div
                        className={`overflow-hidden rounded-[3px] bg-secondary ${
                          isReversed ? "lg:order-2" : ""
                        }`}
                      >
                        {project.image?.url ? (
                          <img
                            src={project.image.url}
                            alt={project.image.alt || project.title}
                            className="aspect-[16/10] w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[16/10] w-full items-center justify-center text-sm text-muted-foreground">
                            {project.title}
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="mb-2 text-xs tabular-nums text-primary">
                          0{idx + 2}
                        </p>
                        <h3 className="font-display text-3xl font-normal leading-[0.98] tracking-[-0.02em] text-foreground sm:text-4xl">
                          {project.title}
                        </h3>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                          {stripTerminalDecorators(project.description)}
                        </p>
                        {project.tags.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-y-1 text-xs text-muted-foreground">
                            {project.tags.slice(0, 6).map((tag, tagIdx) => (
                              <span key={tag} className="whitespace-nowrap">
                                {tagIdx > 0 && (
                                  <span className="mx-1.5 opacity-40">·</span>
                                )}
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                          {project.installUrl && (
                            <a
                              href={project.installUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="print-tlink print-tlink--primary text-sm"
                            >
                              Install <span aria-hidden="true">→</span>
                            </a>
                          )}
                          {project.liveUrl && project.liveUrl !== "#" && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="print-tlink print-tlink--primary text-sm"
                            >
                              Live demo <span aria-hidden="true">→</span>
                            </a>
                          )}
                          {project.githubUrl && project.githubUrl !== "#" && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="print-tlink text-sm"
                            >
                              Source <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <section id="tech-stack-section">
          <TechStack
            title={hero.techStackTitle}
            description={hero.techStackDescription}
            items={hero.techStack}
          />
        </section>

        <section className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 px-5 py-16 sm:px-8">
          <div>
            <div className="mb-3 flex items-center gap-3 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="inline-block h-px w-8 bg-primary"
              />
              <span>Next</span>
            </div>
            <h2 className="max-w-2xl font-display text-4xl font-normal leading-[0.96] tracking-[-0.03em] text-foreground sm:text-5xl">
              {site.printClosingTitle?.trim() ||
                defaultSiteContent.printClosingTitle}
            </h2>
          </div>
          <Link
            href={
              site.printClosingCtaHref?.trim() ||
              defaultSiteContent.printClosingCtaHref
            }
            className="print-tlink print-tlink--primary"
          >
            {site.printClosingCtaLabel?.trim() ||
              defaultSiteContent.printClosingCtaLabel}{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Editorial (Direction A — Warm Editorial Technical)
  // -------------------------------------------------------------------------
  if (isEditorial) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <section id="hero-section" className="py-12 sm:py-16 lg:py-24">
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

  // -------------------------------------------------------------------------
  // Terminal (Default classic UI)
  // -------------------------------------------------------------------------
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
