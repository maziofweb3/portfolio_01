"use client";

import { motion } from "framer-motion";
import { CheckCircle2, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
import type { AboutContent } from "@/lib/validation/content";
import { SITE_LOCATION } from "@/lib/structured-data";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

const SKILL_GROUPS = [
  {
    title: "Blockchain Development",
    keywords: [
      "solidity",
      "smart contract",
      "defi",
      "nft",
      "web3",
      "ethers",
      "wagmi",
      "rainbow",
    ],
  },
  {
    title: "Frontend Development",
    keywords: [
      "react",
      "next",
      "typescript",
      "tailwind",
      "responsive",
      "css",
      "html",
      "javascript",
    ],
  },
  {
    title: "Backend Development",
    keywords: [
      "node",
      "express",
      "mongodb",
      "postgresql",
      "rest",
      "api",
      "backend",
      "heroku",
    ],
  },
] as const;

function groupSkills(skills: string[]) {
  const groups: Array<{ title: string; items: string[] }> = SKILL_GROUPS.map(
    (group) => ({ title: group.title, items: [] })
  );
  const other: string[] = [];

  for (const skill of skills) {
    const lower = skill.toLowerCase();
    const index = SKILL_GROUPS.findIndex((group) =>
      group.keywords.some((keyword) => lower.includes(keyword))
    );
    if (index >= 0) {
      groups[index].items.push(skill);
    } else {
      other.push(skill);
    }
  }

  if (other.length > 0) {
    groups.push({ title: "Other Skills", items: other });
  }

  return groups.filter((group) => group.items.length > 0);
}

export default function AboutClient({
  about,
  location = SITE_LOCATION,
}: {
  about: AboutContent;
  location?: string;
}) {
  const { isEditorial } = useUiTheme();
  const profileImage = about.profileImage?.url || "/maziofweb3.webp";
  const skillGroups = groupSkills(about.skills);

  if (isEditorial) {
    const cleanTitle = stripTerminalDecorators(about.title) || "About";
    const cleanDesc = trimShortPeriod(
      stripTerminalDecorators(about.description)
    );

    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="editorial-enter space-y-12">
          <header className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="tabular-nums font-medium text-primary">01</span>
              <span>About</span>
              {location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin
                      className="h-3.5 w-3.5 text-muted-foreground"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    {location}
                  </span>
                </>
              )}
            </div>
            <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-foreground sm:text-5xl">
              {cleanTitle}
            </h1>
            {cleanDesc && (
              <p className="text-base text-muted-foreground">{cleanDesc}</p>
            )}
          </header>

          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-card p-2 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none">
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-secondary">
                  <Image
                    alt={about.profileImage?.alt || cleanTitle}
                    src={profileImage}
                    fill
                    sizes="(max-width: 1024px) 100vw, 440px"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">
                    {about.bio}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Tabs defaultValue="skills" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="skills">Skills</TabsTrigger>
                  <TabsTrigger value="experience">Experience</TabsTrigger>
                  <TabsTrigger value="education">Education</TabsTrigger>
                </TabsList>

                <TabsContent value="skills" className="mt-4">
                  <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none">
                    {skillGroups.length > 0 ? (
                      <div className="divide-y divide-border">
                        {skillGroups.map((group) => (
                          <div
                            key={group.title}
                            className="py-5 first:pt-0 last:pb-0"
                          >
                            <h2 className="mb-3 font-mono text-xs text-muted-foreground">
                              {group.title}
                            </h2>
                            <div className="flex flex-wrap gap-2">
                              {group.items.map((skill) => (
                                <span
                                  key={skill}
                                  className="rounded-md border border-border bg-secondary/50 px-2.5 py-1 text-sm text-foreground"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Skills will appear here once added from the CMS.
                      </p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="experience" className="mt-4">
                  <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none">
                    {about.experience.length > 0 ? (
                      <ol className="divide-y divide-border">
                        {about.experience.map((item, index) => (
                          <li
                            key={`${item.title}-${index}`}
                            className="py-5 first:pt-0 last:pb-0"
                          >
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                              <h2 className="text-base font-medium text-foreground">
                                {item.company || item.title}
                              </h2>
                              {item.duration && (
                                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                                  {item.duration}
                                </span>
                              )}
                            </div>
                            {item.title && item.company && (
                              <p className="mt-1 text-sm text-foreground/80">
                                {item.title}
                              </p>
                            )}
                            {item.description && (
                              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                {item.description}
                              </p>
                            )}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Experience will appear here once added from the CMS.
                      </p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="education" className="mt-4">
                  <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none">
                    {about.education.length > 0 ? (
                      <ol className="divide-y divide-border">
                        {about.education.map((item, index) => (
                          <li
                            key={`${item.degree}-${index}`}
                            className="py-5 first:pt-0 last:pb-0"
                          >
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                              <h2 className="text-base font-medium text-foreground">
                                {stripTerminalDecorators(item.degree)}
                              </h2>
                              {item.year && (
                                <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                                  {item.year}
                                </span>
                              )}
                            </div>
                            {item.institution && (
                              <p className="mt-1 text-sm text-muted-foreground">
                                {item.institution}
                              </p>
                            )}
                            {item.description && (
                              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                {item.description}
                              </p>
                            )}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Education will appear here once added from the CMS.
                      </p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-14">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-12"
      >
        <div className="grid md:grid-cols-2 gap-8 ">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="overflow-hidden border-2 border-border bg-card">
              <CardContent className="p-6">
                <div className="aspect-square rounded-none overflow-hidden mb-6 border-2 border-primary">
                  <Image
                    alt={about.profileImage?.alt || about.title}
                    src={profileImage}
                    width={650}
                    height={650}
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
                <p className="text-lg text-justify whitespace-pre-line">
                  {about.bio}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="text-center space-y-2 my-4">
              <h1 className="text-4xl font-mono font-bold uppercase glow-primary">
                [{about.title}]
              </h1>
              <p className="text-muted-foreground font-mono text-sm">
                &gt; {about.description}
              </p>
              <p className="text-muted-foreground font-mono text-xs inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                Based in {location}
              </p>
            </div>
            <Tabs defaultValue="skills" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="skills">Skills</TabsTrigger>
                <TabsTrigger value="experience">Experience</TabsTrigger>
                <TabsTrigger value="education">Education</TabsTrigger>
              </TabsList>
              <TabsContent value="skills" className="mt-4 space-y-4">
                <Card>
                  <CardContent className="p-6 space-y-4">
                    {skillGroups.length > 0 ? (
                      skillGroups.map((group) => (
                        <div key={group.title}>
                          <h3 className="font-semibold mb-2">{group.title}</h3>
                          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                            {group.items.map((skill) => (
                              <li key={skill}>{skill}</li>
                            ))}
                          </ul>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Skills will appear here once added from the CMS.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="experience" className="mt-4 space-y-4">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    {about.experience.length > 0 ? (
                      about.experience.map((item, index) => (
                        <div
                          key={`${item.title}-${index}`}
                          className="border-l-2 border-primary pl-4 relative"
                        >
                          <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                          <h3 className="font-semibold">
                            {item.company || item.title}
                          </h3>
                          {item.duration && (
                            <p className="text-muted-foreground">
                              {item.duration}
                            </p>
                          )}
                          {item.description && (
                            <p className="mt-2">{item.description}</p>
                          )}
                          {item.title && item.company && (
                            <p className="mt-2">{item.title}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground">
                        Experience will appear here once added from the CMS.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="education" className="mt-4">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    {about.education.length > 0 ? (
                      about.education.map((item, index) => (
                        <div
                          key={`${item.degree}-${index}`}
                          className="border-l-2 border-primary pl-4 relative"
                        >
                          <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                            <h3 className="font-semibold">{item.degree}</h3>
                          </div>
                          <p className="text-muted-foreground">
                            {[item.institution, item.year]
                              .filter(Boolean)
                              .join(" • ")}
                          </p>
                          {item.description && (
                            <p className="mt-2 text-muted-foreground">
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground">
                        Education will appear here once added from the CMS.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
