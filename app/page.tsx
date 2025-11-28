"use client";

import { motion } from "framer-motion";
import TechStack from "@/components/tech-stack";
import { TypeAnimation } from "react-type-animation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section
        id="hero-section"
        className="min-h-screen flex flex-col justify-center snap-start"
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
                [ MaziOfWeb3 | Somtochukwu ]
              </div>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-xl md:text-2xl font-mono font-medium text-muted-foreground uppercase tracking-wider"
            >
              <span>&gt; FullStack </span>
              <TypeAnimation
                sequence={["W3B", 1000, "W2B", 1000]}
                wrapper="span"
                speed={50}
                repeat={Number.POSITIVE_INFINITY}
                className="text-primary"
              />
              <span> Developer</span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="text-base text-muted-foreground max-w-md font-mono"
            >
              &gt; I build innovative web solutions with modern technologies and
              blockchain integration.
            </motion.p>

            <motion.div
              id="cta-buttons"
              data-focal-priority="high"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="flex flex-wrap gap-4"
            >
              <Button asChild size="lg">
                <Link href="/projects">
                  View my Projects <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/about">About Me</Link>
              </Button>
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
              <div className="text-6xl text-primary/20 font-mono absolute -top-2 -left-2">[</div>
              <div className="text-6xl text-primary/20 font-mono absolute -bottom-2 -right-2">]</div>
            </div>
            <div className="relative h-full w-full rounded-none border-2 border-primary overflow-hidden bg-background shadow-[0_0_20px_hsl(var(--primary)/0.3)]">
              <Image
                data-focal-priority="high"
                src={"/maziofweb3.png"}
                alt={""}
                className="h-full w-full object-cover"
                width={1000}
                height={1000}
              ></Image>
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
        className="min-h-screen flex flex-col justify-center py-16 snap-start"
      >
        <TechStack />
      </motion.section>
    </div>
  );
}
