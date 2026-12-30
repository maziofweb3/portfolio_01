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
  const { isEditorial } = useUiTheme();
  const projects = [...content.projects].sort((a, b) => a.order - b.order);

  if (isEditorial) {
    const cleanTitle = stripTerminalDecorators(content.title) || "Projects";
    const cleanDesc = trimShortPeriod(
      stripTerminalDecorators(content.description)
    );
    const leadIndex = projects.findIndex((p) => p.featured);
    const resolvedLeadIndex = leadIndex >= 0 ? leadIndex : 0;
    const leadProject = projects[resolvedLeadIndex];
    const restProjects = projects.filter((_, idx) => idx !== resolvedLeadIndex);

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
