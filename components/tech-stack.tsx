"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"

const technologies = [
  { name: "NextJS", icon: "🌐" },
  { name: "Solidity", icon: "💎" },
  { name: "Hardhat", icon: "🧢" },
  { name: "Ether.JS", icon: "💰" },
  { name: "Express.js", icon: "🚄" },
  { name: "MongoDB", icon: "🌿" },
  { name: "Heroku", icon: "☁️" },
  { name: "Cairo", icon: "🔺" },
  { name: "React", icon: "⚛️" },
]

export default function TechStack() {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Tech Stack</h2>
        <p className="text-muted-foreground">Technologies I work with</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {technologies.map((tech, index) => (
          <motion.div
            key={tech.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <Card
              className="overflow-hidden border-primary/10 backdrop-blur-sm bg-card/80 hover:bg-card/90 transition-colors">
              <CardContent
                data-focal-priority="high"

                className="p-6 flex flex-col items-center justify-center text-center gap-2">
                <span className="text-3xl">{tech.icon}</span>
                <span className="font-medium">{tech.name}</span>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
