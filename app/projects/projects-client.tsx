"use client";

/* eslint-disable @next/next/no-img-element */

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink, Github } from "lucide-react";
import Link from "next/link";
import type { ProjectsContent } from "@/lib/validation/content";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

export default function ProjectsClient({
  content,
}: {
  content: ProjectsContent;
}) {
  const { isEditorial, isWorkbench, isPrint } = useUiTheme();
  const projects = [...content.projects].sort((a, b) => a.order - b.order);
  const cleanTitle = stripTerminalDecorators(content.title) || "Projects";
  const cleanDesc = trimShortPeriod(
    stripTerminalDecorators(content.description)
  );
  const leadIndex = projects.findIndex((p) => p.featured);
  const resolvedLeadIndex = leadIndex >= 0 ? leadIndex : 0;
  const leadProject = projects[resolvedLeadIndex];
  const restProjects = projects.filter((_, idx) => idx !== resolvedLeadIndex);

  // -------------------------------------------------------------------------
  // Workbench (OpenCode Preview A — Dense shell-style project table)
  // -------------------------------------------------------------------------
  if (isWorkbench) {
    return (
      <div className="editorial-enter mx-auto max-w-5xl px-5 py-10 md:px-10 md:py-12">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs text-muted-foreground">
              <span className="text-primary">mazi@lagos:~$ </span>
              <span className="text-foreground">ls projects --all</span>
            </div>
            <h1 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-foreground sm:text-4xl">
              {cleanTitle}
            </h1>
            {cleanDesc && (
              <p className="mt-2 text-sm text-muted-foreground">{cleanDesc}</p>
            )}
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">
            {projects.length} total
          </span>
        </header>

        {projects.length === 0 ? (
          <p className="border-t border-border py-10 text-sm text-muted-foreground">
            No projects yet. Add some from the CMS.
          </p>
        ) : (
          <div className="border-t border-border">
            <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_210px_132px] gap-6 border-b border-border px-2.5 py-2 text-[11px] text-muted-foreground">
              <span>name / description</span>
              <span>stack</span>
              <span>action</span>
            </div>

            {projects.map((project, index) => (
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
                    <h2 className="flex flex-wrap items-baseline gap-2.5 text-[15px] font-medium text-foreground">
                      <span>{project.title}</span>
                      {project.featured && (
                        <span className="text-[11px] font-normal text-primary">
                          featured
                        </span>
                      )}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {stripTerminalDecorators(project.description)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap content-start gap-y-1 text-[11.5px] text-muted-foreground">
                  {project.tags.map((tag, tagIdx) => (
                    <span key={tag} className="whitespace-nowrap">
                      {tagIdx > 0 && (
                        <span className="mx-1.5 text-input">/</span>
                      )}
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-row flex-wrap items-center gap-4 text-xs md:flex-col md:items-start md:gap-2">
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
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Print (OpenCode Preview B — Magazine editorial spreads)
  // -------------------------------------------------------------------------
  if (isPrint) {
    return (
      <div className="editorial-enter mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <header className="mb-12 grid items-end gap-6 border-b border-border pb-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="mb-3 flex items-center gap-3 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="inline-block h-px w-8 bg-primary"
              />
              <span>Selected work</span>
            </div>
            <h1 className="font-display text-5xl font-normal leading-[0.95] tracking-[-0.03em] text-foreground sm:text-6xl">
              {cleanTitle}
            </h1>
          </div>
          <div className="space-y-1 lg:text-right">
            {cleanDesc && (
              <p className="text-sm text-muted-foreground">{cleanDesc}</p>
            )}
            <p className="text-xs tabular-nums text-muted-foreground">
              {projects.length} {projects.length === 1 ? "project" : "projects"}
            </p>
          </div>
        </header>

        {projects.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No projects yet. Add some from the CMS.
          </p>
        ) : (
          <div className="space-y-16">
            {leadProject && (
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
                  <p className="mb-2 text-xs text-primary">Featured project</p>
                  <h2 className="font-display text-4xl font-normal leading-[0.96] tracking-[-0.025em] text-foreground sm:text-5xl">
                    {leadProject.title}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {stripTerminalDecorators(leadProject.description)}
                  </p>
                  {leadProject.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-y-1 text-xs text-muted-foreground">
                      {leadProject.tags.map((tag, idx) => (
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
            )}

            {restProjects.length > 0 && (
              <div className="space-y-16 border-t border-border pt-14">
                {restProjects.map((project, idx) => {
                  const isReversed = idx % 2 === 1;
                  return (
                    <article
                      key={`${project.title}-${idx}`}
                      className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12"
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
                          {String(idx + 2).padStart(2, "0")}
                        </p>
                        <h2 className="font-display text-3xl font-normal leading-[0.98] tracking-[-0.02em] text-foreground sm:text-4xl">
                          {project.title}
                        </h2>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                          {stripTerminalDecorators(project.description)}
                        </p>
                        {project.tags.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-y-1 text-xs text-muted-foreground">
                            {project.tags.map((tag, tagIdx) => (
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
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Editorial (Direction A)
  // -------------------------------------------------------------------------
  if (isEditorial) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="editorial-enter space-y-12">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <span className="tabular-nums font-medium text-primary">
                  01
                </span>
                <span>Selected work</span>
              </div>
              <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-foreground sm:text-5xl">
                {cleanTitle}
              </h1>
              {cleanDesc && (
                <p className="text-base text-muted-foreground">{cleanDesc}</p>
              )}
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {projects.length} {projects.length === 1 ? "project" : "projects"}
            </p>
          </header>

          {projects.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              No projects yet. Add some from the CMS.
            </div>
          ) : (
            <div className="space-y-8">
              {leadProject && (
                <article className="grid items-center gap-6 rounded-2xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(31,27,22,0.05)] transition-colors duration-150 hover:border-foreground/20 dark:shadow-none sm:p-4 lg:grid-cols-12">
                  <div className="overflow-hidden rounded-lg border border-border bg-secondary lg:col-span-7">
                    {leadProject.image?.url ? (
                      <img
                        src={leadProject.image.url}
                        alt={leadProject.image.alt || leadProject.title}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[16/10] w-full items-center justify-center font-mono text-xs text-muted-foreground">
                        {leadProject.title}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-4 px-2 py-2 lg:col-span-5 lg:px-4">
                    <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <span className="text-primary">Featured project</span>
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-2xl font-medium tracking-tight text-foreground">
                        {leadProject.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {stripTerminalDecorators(leadProject.description)}
                      </p>
                    </div>

                    {leadProject.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {leadProject.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-border bg-secondary/50 px-2 py-0.5 font-mono text-xs text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      {leadProject.installUrl && (
                        <Button size="sm" asChild>
                          <Link
                            href={leadProject.installUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Download
                              className="h-4 w-4"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                            Install
                          </Link>
                        </Button>
                      )}
                      {leadProject.liveUrl && leadProject.liveUrl !== "#" && (
                        <Button size="sm" asChild>
                          <Link
                            href={leadProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink
                              className="h-4 w-4"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                            Live demo
                          </Link>
                        </Button>
                      )}
                      {leadProject.githubUrl &&
                        leadProject.githubUrl !== "#" && (
                          <Button size="sm" variant="outline" asChild>
                            <Link
                              href={leadProject.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Github
                                className="h-4 w-4"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                              Source
                            </Link>
                          </Button>
                        )}
                    </div>
                  </div>
                </article>
              )}

              {restProjects.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {restProjects.map((project, index) => (
                    <article
                      key={`${project.title}-${index}`}
                      className="flex h-full flex-col rounded-2xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(31,27,22,0.05)] transition-colors duration-150 hover:border-foreground/20 dark:shadow-none"
                    >
                      <div className="overflow-hidden rounded-lg border border-border bg-secondary">
                        {project.image?.url ? (
                          <img
                            src={project.image.url}
                            alt={project.image.alt || project.title}
                            className="aspect-[16/10] w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[16/10] w-full items-center justify-center font-mono text-xs text-muted-foreground">
                            {project.title}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col gap-3 px-2 pb-2 pt-4">
                        <div className="space-y-1.5">
                          <h2 className="text-base font-medium leading-snug text-foreground">
                            {project.title}
                          </h2>
                          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                            {stripTerminalDecorators(project.description)}
                          </p>
                        </div>

                        {project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {project.tags.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md border border-border bg-secondary/50 px-2 py-0.5 font-mono text-xs text-muted-foreground"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                          {project.installUrl && (
                            <Button size="sm" asChild>
                              <Link
                                href={project.installUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Download
                                  className="h-4 w-4"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                Install
                              </Link>
                            </Button>
                          )}
                          {project.liveUrl && project.liveUrl !== "#" && (
                            <Button size="sm" asChild>
                              <Link
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink
                                  className="h-4 w-4"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                Live demo
                              </Link>
                            </Button>
                          )}
                          {project.githubUrl && project.githubUrl !== "#" && (
                            <Button size="sm" variant="outline" asChild>
                              <Link
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Github
                                  className="h-4 w-4"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                Source
                              </Link>
                            </Button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Terminal (Default classic UI)
  // -------------------------------------------------------------------------
  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-12"
      >
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-mono font-bold uppercase glow-primary">
            [{content.title}]
          </h1>
          <p className="text-muted-foreground font-mono text-sm">
            &gt; {content.description}
          </p>
        </div>

        {projects.length === 0 ? (
          <p className="text-center font-mono text-sm text-muted-foreground">
            No projects yet. Add some from the CMS.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={`${project.title}-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="h-full"
              >
                <Card className="h-full overflow-hidden border-2 border-border bg-card hover:border-primary transition-all">
                  <div className="overflow-hidden">
                    {project.image?.url ? (
                      <motion.img
                        src={project.image.url}
                        alt={project.image.alt || project.title}
                        className="w-full h-48 object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                      />
                    ) : (
                      <div className="flex h-48 w-full items-center justify-center border-b border-border bg-muted font-mono text-xs uppercase tracking-widest text-muted-foreground">
                        {project.title}
                      </div>
                    )}
                  </div>
                  <CardHeader>
                    <CardTitle>{project.title}</CardTitle>
                    <CardDescription>{project.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-wrap gap-2 justify-between">
                    {project.installUrl && (
                      <Button size="sm" asChild>
                        <Link
                          href={project.installUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Install
                        </Link>
                      </Button>
                    )}
                    {project.liveUrl && (
                      <Button size="sm" asChild>
                        <Link
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Live Demo
                        </Link>
                      </Button>
                    )}
                    {project.githubUrl && project.githubUrl !== "#" && (
                      <Button size="sm" variant="outline" asChild>
                        <Link
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Github className="mr-2 h-4 w-4" />
                          Source
                        </Link>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
