"use client";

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
import { Github, ExternalLink } from "lucide-react";
import Link from "next/link";

// This would typically come from your projects.js file
const projects = [
  {
    id: 0,
    title: "Celorean",
    image: "https://raw.githubusercontent.com/soomtochukwu/portfolio_01/refs/heads/main/public/Screenshot_2025-05-20-11-00-54-995_com.chrome.dev%7E2.jpg?token=GHSAT0AAAAAADEDLY527G3RRHPQ7DGQNGQO2BMKQBA",
    description:
      "Celorean leverages the power of blockchain and AI to create a dynamic, secure, and rewarding learning experience for all.",
    tags: ["Celo","Lisk","Self Protocol","Solidity", "NextJS", "TailwindCss", "javascript", "Hardhat"],
    github: "#",
    live: "https://celorean.vercel.app/",
  },
  {
    id: 1,
    title: "Minth",
    image: "/Minth.gif",
    description:
      "...Turn your fav. images into NFTs 😃. Minth is an ERC721 smart contract frontend that allows you to pin your images to the IPFS and mint them to your wallet, all with one click of a button.",
    tags: ["Solidity", "NextJS", "TailwindCss", "javascript", "Hardhat"],
    github: "#",
    live: "https://minth.vercel.app/",
  },
  {
    id: 2,
    title: "Anonymous",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTi8GqFa3pWUX01AbuxGwGHI0innCJAZzq50keL8Dsaxw3AcVSt1In-kQ8&s=10",
    description: "...NDA at work...",
    tags: ["Solidity", "NextJS", "TailwindCss", "Klaytn"],
    github: "#",
    live: "#",
  },
  {
    id: 2,
    title: "EduChain",
    image: "/educhain.png",
    description:
      "...Revolutionizing Education Through Personalized Learning with Blockchain and AI (MVP). EduChain leverages the power of blockchain and AI to create a dynamic, secure, and rewarding learning experience for all.",
    tags: ["Solidity", "NextJS", "TailwindCss", "Klaytn"],
    github: "#",
    live: "https://educhainhq.vercel.app/",
  },
  {
    id: 3,
    title: "Anonymous",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTi8GqFa3pWUX01AbuxGwGHI0innCJAZzq50keL8Dsaxw3AcVSt1In-kQ8&s=10",
    description: "...NDA at work...",
    tags: ["Solidity", "NextJS", "TailwindCss", "Klaytn"],
    github: "#",
    live: "#",
  },
  {
    id: 4,
    title: "DesignHubHQ",
    image: "https://designhubhq.vercel.app/favicon.ico",
    description:
      "DesignHubHQ is a brand dedicated to providing high-quality website and app design services for clients. Our MVP focuses on streamlining the design process, ensuring clear communication, and delivering exceptional design solutions tailored to our costumers needs.",
    tags: ["NextJS", "TailwindCss"],
    github: "#",
    live: "https://designhubhq.vercel.app/",
  },
  {
    id: 5,
    title: "Governator",
    image:
      "https://governator.vercel.app/_next/image?url=%2Flogo.png&w=48&q=75",
    description:
      "Governator is a decentralized app (voting platform) \nto: Secure and streamline decision-making processes in Africa. \nUtilize blockchain technology for transparency and anonymity. \nFacilitate governmental electoral processes and institutional decision-making.",
    tags: ["Solidity", "NextJS", "TailwindCss"],
    github: "#",
    live: "https://governator.vercel.app/",
  },
  {
    id: 6,
    title: "Confetti-Cuisine",
    image:
      "https://raw.githubusercontent.com/soomtochukwu/Confetti-Cuisine/refs/heads/main/public/images/fruit.jpg",
    description: "Learn how to cook your favorite cuisines.",
    tags: ["react", "css", "javascript"],
    github: "#",
    live: "https://github.com/soomtochukwu/Confetti-Cuisine/tree/main",
  },
  {
    id: 7,
    title: "Canvas",
    image: "/Minth.gif",
    description:
      "A HTML and JavaScript based app that allows you to draw and save images with your browser.",
    tags: ["css", "javascript", "html"],
    github: "#",
    live: "https://github.com/Gozkybrain/GCK-Dashboard",
  },
  {
    id: 8,
    title: "Upgradeable_Smart_Contract",
    image:
      "https://sepolia.etherscan.io/assets/svg/logos/logo-etherscan.svg?v=0.0.5",
    description:
      "A simple hardhat project that livenstrates how smart contracts are/can be upgraded. The deploy scripts also livenstrates the deployment and verification of multiple smart contracts at once.",
    tags: ["Solidity", "Hardhat"],
    github: "#",
    live: "https://sepolia.etherscan.io/address/0x20f520e4a14c982aeca58ae7ec0deac79d155d14#code",
  },
  {
    id: 9,
    title: "NFT",
    image:
      "https://sepolia.etherscan.io/assets/svg/logos/logo-etherscan.svg?v=0.0.5",
    description: "A Solidity Smart Contract for minting NFTs.",
    tags: ["Solidity", "Hardhat"],
    github: "#",
    live: "https://sepolia.etherscan.io/address/0x77d55333a2ffe4347898ad66e65273e87061a7fb#writeContract",
  },
  {
    id: 10,
    title: "somtoT",
    image:
      "https://sepolia.etherscan.io/assets/svg/logos/logo-etherscan.svg?v=0.0.5",
    description:
      "MY PERSONAL TOKEN, SOMTO(ST) THIS IS IN MY ATTEMPT TO CREATE A TOKEN FOR MY SELF I MIGHT USE IT FOR ANYTHING IN THE FUTURE THERE ARE ONLY 100 UNITS, I HOPES THIS CREATE SCARCITY AND HENCE IMPROVE THE VALUE THEREOF.",
    tags: ["Solidity", "Hardhat"],
    github: "#",
    live: "https://sepolia.etherscan.io/token/0xf4c2fe23437b8ba21affe9333de76c66594c0a4c#readContract",
  },
  {
    id: 11,
    title: "Charity-BUNN",
    image:
      "https://sepolia.etherscan.io/assets/svg/logos/logo-etherscan.svg?v=0.0.5",
    description: "https://github.com/soomtochukwu/charity-BUNN.",
    tags: ["Solidity", "Hardhat"],
    github: "#",
    live: "https://sepolia.etherscan.io/address/0x91f388ef58212783886c49d2d2cc0fd83126195b#readContract",
  },
];

export default function ProjectsPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-12"
      >
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">Projects</h1>
          <p className="text-muted-foreground">Some of my recent work</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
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
                 
                  <Button size="sm" asChild>
                    <Link
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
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
    </div>
  );
}
