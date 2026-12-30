"use client";

import { useMemo, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Matter from "matter-js";
import {
  Blocks,
  Boxes,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Server,
  Terminal,
  type LucideIcon,
} from "lucide-react";

import { defaultTechStack } from "@/lib/content-defaults";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

interface TechStackProps {
  title?: string;
  description?: string;
  items?: { name: string; icon: string }[];
}

// Deterministic PRNG so server and client agree on the initial layout while
// keeping the same randomized zone placement in Terminal mode.
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function getToolIcon(name: string): LucideIcon {
  const key = name.toLowerCase();
  if (key.includes("next") || key.includes("web")) return Globe;
  if (key.includes("react") || key.includes("tailwind") || key.includes("ui"))
    return Layers;
  if (
    key.includes("solidity") ||
    key.includes("cairo") ||
    key.includes("solana") ||
    key.includes("anchor") ||
    key.includes("move")
  )
    return Blocks;
  if (
    key.includes("hardhat") ||
    key.includes("foundry") ||
    key.includes("ether") ||
    key.includes("wagmi") ||
    key.includes("viem")
  )
    return Boxes;
  if (
    key.includes("supabase") ||
    key.includes("mongo") ||
    key.includes("postgres") ||
    key.includes("sql")
  )
    return Database;
  if (key.includes("express") || key.includes("node") || key.includes("api"))
    return Server;
  if (
    key.includes("hostinger") ||
    key.includes("heroku") ||
    key.includes("aws") ||
    key.includes("vercel") ||
    key.includes("docker") ||
    key.includes("cloud")
  )
    return Cloud;
  if (key.includes("linux") || key.includes("bash") || key.includes("cli"))
    return Terminal;
  if (key.includes("ai") || key.includes("python") || key.includes("rust"))
    return Cpu;
  return Code2;
}

const EDITORIAL_GROUPS = [
  {
    id: "web",
    label: "Web & interface",
    keywords: [
      "next",
      "react",
      "typescript",
      "javascript",
      "tailwind",
      "html",
      "css",
      "vite",
    ],
  },
  {
    id: "web3",
    label: "Web3 & contracts",
    keywords: [
      "solidity",
      "hardhat",
      "foundry",
      "ether",
      "cairo",
      "solana",
      "anchor",
      "wagmi",
      "viem",
      "sui",
      "celo",
    ],
  },
  {
    id: "backend",
    label: "Backend, data & systems",
    keywords: [
      "express",
      "node",
      "mongo",
      "postgres",
      "supabase",
      "hostinger",
      "heroku",
      "docker",
      "linux",
      "python",
      "rust",
      "cloud",
      "aws",
      "vercel",
    ],
  },
] as const;

function groupStackItems(items: { name: string; icon: string }[]) {
  const buckets: Array<{
    id: string;
    label: string;
    items: { name: string; icon: string }[];
  }> = EDITORIAL_GROUPS.map((g) => ({ id: g.id, label: g.label, items: [] }));
  const other: { name: string; icon: string }[] = [];

  for (const item of items) {
    const lower = item.name.toLowerCase();
    const matchIndex = EDITORIAL_GROUPS.findIndex((group) =>
      group.keywords.some((kw) => lower.includes(kw))
    );
    if (matchIndex >= 0) {
      buckets[matchIndex].items.push(item);
    } else {
      other.push(item);
    }
  }

  if (other.length > 0) {
    const nonEmpty = buckets.filter((b) => b.items.length > 0);
    if (nonEmpty.length === 3 && other.length <= 2) {
      nonEmpty[2].items.push(...other);
      return nonEmpty;
    }
    buckets.push({ id: "other", label: "Additional tools", items: other });
  }

  return buckets.filter((b) => b.items.length > 0);
}

export default function TechStack({
  title = "[My Tech Stack]",
  description = "> ...what I'm good at",
  items = defaultTechStack,
}: TechStackProps) {
  const { isEditorial, isWorkbench, isPrint, isUnslopped } = useUiTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const elementRefs = useRef<(HTMLDivElement | null)[]>([]);
  const engineRef = useRef<Matter.Engine | null>(null);
  const bodiesRef = useRef<Matter.Body[]>([]);
  const mousePositionRef = useRef({ x: -1000, y: -1000 });
  const animationFrameRef = useRef<number | undefined>(undefined);

  const list = useMemo(
    () => (items.length > 0 ? items : defaultTechStack),
    [items]
  );

  const groupedEditorial = useMemo(() => groupStackItems(list), [list]);

  // Grid Jitter approach for Terminal physics mode
  const positionedTechs = useMemo(() => {
    const cols = Math.min(3, Math.max(1, list.length));
    const rows = Math.max(1, Math.ceil(list.length / cols));
    const positions: { top: number; left: number }[] = [];
    const random = mulberry32(1337);

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const zoneTop = (row / rows) * 100;
        const zoneLeft = (col / cols) * 100;
        const zoneHeight = 100 / rows;
        const zoneWidth = 100 / cols;

        const top = Math.min(
          86,
          zoneTop + random() * Math.max(0, zoneHeight - 15) + 5
        );
        const left = Math.min(
          86,
          zoneLeft + random() * Math.max(0, zoneWidth - 15) + 5
        );

        positions.push({ top, left });
      }
    }

    const shuffled = [...positions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return list.map((tech, index) => ({
      ...tech,
      position: shuffled[index % shuffled.length],
    }));
  }, [list]);

  useEffect(() => {
    if (isUnslopped) return;
    if (!containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();

    const engine = Matter.Engine.create();
    engine.gravity.y = 0;
    engine.gravity.x = 0;
    engineRef.current = engine;

    const bodies = positionedTechs
      .map((tech, index) => {
        const el = elementRefs.current[index];
        if (!el) return null;

        const x = (tech.position.left / 100) * containerRect.width;
        const y = (tech.position.top / 100) * containerRect.height;

        const body = Matter.Bodies.circle(x, y, 50, {
          friction: 0.3,
          frictionAir: 0.08,
          restitution: 0.6,
          density: 0.001,
        });

        const constraint = Matter.Constraint.create({
          pointA: { x, y },
          bodyB: body,
          stiffness: 0.05,
          damping: 0.1,
          length: 0,
        });

        Matter.World.add(engine.world, [body, constraint]);
        return body;
      })
      .filter(Boolean) as Matter.Body[];

    bodiesRef.current = bodies;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      mousePositionRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    window.addEventListener("mousemove", handleMouseMove);

    const updateLoop = () => {
      Matter.Engine.update(engine, 1000 / 60);

      const mousePos = mousePositionRef.current;
      const repulsionRadius = 350;
      const repulsionStrength = 0.002;

      bodiesRef.current.forEach((body) => {
        const dx = body.position.x - mousePos.x;
        const dy = body.position.y - mousePos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < repulsionRadius && distance > 0) {
          const forceMagnitude =
            (repulsionStrength * (repulsionRadius - distance)) / distance;
          const force = {
            x: dx * forceMagnitude,
            y: dy * forceMagnitude,
          };
          Matter.Body.applyForce(body, body.position, force);
        }
      });

      bodiesRef.current.forEach((body, index) => {
        const el = elementRefs.current[index];
        if (!el) return;
        el.style.transform = `translate(-50%, -50%) translate(${body.position.x}px, ${body.position.y}px)`;
      });

      animationFrameRef.current = requestAnimationFrame(updateLoop);
    };

    updateLoop();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (engineRef.current) {
        Matter.Engine.clear(engineRef.current);
      }
    };
  }, [positionedTechs, isUnslopped]);

  // -------------------------------------------------------------------------
  // Workbench (OpenCode Preview A — cat stack.txt)
  // -------------------------------------------------------------------------
  if (isWorkbench) {
    return (
      <div className="space-y-3 pb-6">
        <div className="text-xs text-muted-foreground">
          <span className="text-primary">mazi@lagos:~$ </span>
          <span className="text-foreground">cat stack.txt</span>
        </div>
        <p className="max-w-4xl text-[13px] leading-8 text-foreground/80">
          {list.map((tech, idx) => (
            <span key={tech.name}>
              {idx > 0 && (
                <span aria-hidden="true" className="mx-2 text-input">
                  /
                </span>
              )}
              <span>{tech.name}</span>
            </span>
          ))}
        </p>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Print (OpenCode Preview B — Dark-ink numbered toolkit band)
  // -------------------------------------------------------------------------
  if (isPrint) {
    return (
      <div
        className="w-full"
        style={{
          backgroundColor: "var(--print-ink)",
          color: "var(--print-ink-fg)",
        }}
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14">
          <div>
            <div
              className="mb-4 flex items-center gap-3 text-xs"
              style={{ color: "var(--print-ink-muted)" }}
            >
              <span
                aria-hidden="true"
                className="inline-block h-px w-8"
                style={{ backgroundColor: "var(--print-ink-accent)" }}
              />
              <span className="tabular-nums">Toolkit · 02</span>
            </div>
            <h2 className="font-display text-4xl font-normal leading-[0.98] tracking-[-0.025em] sm:text-5xl">
              What I
              <br />
              work with
            </h2>
            <p
              className="mt-4 text-sm leading-relaxed"
              style={{ color: "var(--print-ink-muted)" }}
            >
              Languages, frameworks, infrastructure, and tools used across
              frontend, backend, and onchain work.
            </p>
          </div>

          <ol className="grid gap-x-10 sm:grid-cols-2">
            {list.map((tech, index) => (
              <li
                key={tech.name}
                className="grid grid-cols-[34px_1fr] items-baseline gap-2.5 border-b py-3 text-base"
                style={{ borderColor: "rgba(242, 235, 223, 0.14)" }}
              >
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{ color: "var(--print-ink-accent)" }}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-normal">{tech.name}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Editorial (Direction A — Domain-grouped capabilities index)
  // -------------------------------------------------------------------------
  if (isEditorial) {
    const cleanTitle = stripTerminalDecorators(title) || "Core stack";
    const cleanDesc = trimShortPeriod(stripTerminalDecorators(description));

    return (
      <div className="space-y-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="tabular-nums font-medium text-primary">02</span>
              <span>Capabilities</span>
            </div>
            <h2 className="text-2xl font-medium tracking-tight text-foreground">
              {cleanTitle}
            </h2>
          </div>
          {cleanDesc && (
            <p className="text-sm text-muted-foreground">{cleanDesc}</p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {groupedEditorial.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none"
            >
              <h3 className="mb-4 font-mono text-xs text-muted-foreground">
                {group.label}
              </h3>
              <ul className="space-y-2.5">
                {group.items.map((tech) => {
                  const Icon = getToolIcon(tech.name);
                  return (
                    <li
                      key={tech.name}
                      className="flex items-center gap-3 text-sm text-foreground"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-secondary/50 text-muted-foreground">
                        <Icon
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="font-normal">{tech.name}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Terminal (Default classic physics playground)
  // -------------------------------------------------------------------------
  return (
    <div className="space-y-8 h-full">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-mono font-bold uppercase glow-primary">
          {title}
        </h2>
        <p className="text-muted-foreground font-mono text-sm">{description}</p>
      </div>

      <div
        ref={containerRef}
        className="relative w-full h-[70vh] max-w-6xl mx-auto"
      >
        {positionedTechs.map((tech, index) => (
          <motion.div
            key={tech.name}
            ref={(el) => {
              elementRefs.current[index] = el;
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.6,
              delay: index * 0.1,
              type: "spring",
              stiffness: 80,
            }}
            className="absolute group will-change-transform"
            style={{
              top: 0,
              left: 0,
              transition: "none",
            }}
          >
            <div className="relative flex flex-col items-center justify-center p-6 rounded-sm border-2 border-border bg-card hover:border-primary hover:shadow-[0_0_15px_hsl(var(--primary)/0.3)] min-w-[120px] min-h-[120px] cursor-grab active:cursor-grabbing select-none">
              <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-primary"></div>
              <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-primary"></div>
              <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-primary"></div>
              <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-primary"></div>

              <div className="text-4xl mb-2 group-hover:scale-125 transition-transform duration-300 pointer-events-none">
                {tech.icon}
              </div>
              <span className="text-xs font-mono uppercase tracking-wider text-center pointer-events-none">
                {tech.name}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
