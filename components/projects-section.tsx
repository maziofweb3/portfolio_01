"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Github, ExternalLink } from "lucide-react"
import Link from "next/link"

// This would typically come from your projects.js file
const projects = [
  {
    id: 1,
    title: "DeFi Dashboard",
    description: "A comprehensive dashboard for DeFi protocols with real-time data and portfolio tracking.",
    image: "/placeholder.svg?height=300&width=400",
    tags: ["React", "Ethers.js", "Web3", "Tailwind CSS"],
    github: "https://github.com/soomtochukwu/defi-dashboard",
    live: "https://defi-dashboard.vercel.app",
  },
  {
    id: 2,
    title: "NFT Marketplace",
    description: "A marketplace for buying, selling, and trading NFTs with wallet integration.",
    image: "/placeholder.svg?height=300&width=400",
    tags: ["Next.js", "Solidity", "IPFS", "Hardhat"],
    github: "https://github.com/soomtochukwu/nft-marketplace",
    live: "https://nft-marketplace.vercel.app",
  },
  {
    id: 3,
    title: "Smart Contract Auditor",
    description: "A tool for auditing smart contracts for security vulnerabilities and best practices.",
    image: "/placeholder.svg?height=300&width=400",
    tags: ["Solidity", "TypeScript", "Node.js", "Express"],
    github: "https://github.com/soomtochukwu/smart-contract-auditor",
    live: "https://smart-contract-auditor.vercel.app",
  },
]

export function ProjectsSection() {
  return (
    <section id="projects" className="py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">Projects</h2>
          <p className="text-muted-foreground">Some of my recent work</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="h-full"
            >
              <Card className="h-full overflow-hidden border-primary/10 backdrop-blur-sm bg-card/80 hover:shadow-xl transition-all">
                <div className="overflow-hidden">
                  <motion.img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-48 object-cover"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                  />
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
                <CardFooter className="flex justify-between">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={project.github} target="_blank" rel="noopener noreferrer">
                      <Github className="mr-2 h-4 w-4" />
                      Code
                    </Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link href={project.live} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Live Demo
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}
