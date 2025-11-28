"use client";

import { FaCheckCircle, FaCertificate, FaRegCheckCircle } from "react-icons/fa";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
import Link from "next/link";

export default function AboutPage() {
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
            <Card className="overflow-hidden border-2 border-border bg-card/95">
              <CardContent className="p-6">
                <div className="aspect-square rounded-none overflow-hidden mb-6 border-2 border-primary">
                  <Image
                    alt=""
                    src="/maziofweb3.png"
                    width={650}
                    height={650}
                  ></Image>
                </div>
                <p className="text-lg text-justify">
                  <span className="text-xl font-bold font-mono">
                    Somtochukwu Kelechi Onwuajuese
                  </span>{" "}
                  is a FullStack Web2 and Web3 Developer passionate about
                  building innovative solutions at the intersection of
                  blockchain and web technologies. With expertise in both
                  traditional web development and decentralized applications, he
                  creates seamless experiences that bridge the gap between these
                  two worlds.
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
              <h1 className="text-4xl font-mono font-bold uppercase glow-primary">[About Me]</h1>
              <p className="text-muted-foreground font-mono text-sm">&gt; Get to know me better</p>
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
                    <div>
                      <h3 className="font-semibold mb-2">
                        Blockchain Development
                      </h3>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Smart Contract Development (Solidity)</li>
                        <li>DeFi Protocol Integration</li>
                        <li>NFT Development</li>
                        <li>
                          Web3 Integration (Ethers.js, WagmiJS, Rainbow Kit)
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">
                        Frontend Development
                      </h3>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>React, Next.js</li>
                        <li>TypeScript</li>
                        <li>Tailwind CSS</li>
                        <li>Responsive Design</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">
                        Backend Development
                      </h3>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Node.js, Express</li>
                        <li>MongoDB, PostgreSQL</li>
                        <li>RESTful APIs</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="experience" className="mt-4 space-y-4">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    {/*  */}
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Celo PoS</h3>
                      <p className="text-muted-foreground">2025</p>
                      <p className="mt-2">Hackathon: Celorean</p>
                      <p className="mt-2">Software Engineer</p>
                    </div>
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Avalanche Workshop (3⨯)</h3>
                      <p className="text-muted-foreground">2023 - 2025</p>
                      <p className="mt-2">Physical: Avalanche DAO, UNN</p>
                      <p className="mt-2">One of Many Participants / Speaker</p>
                    </div>
                    {/*  */}
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Team DenLabs</h3>
                      <p className="text-muted-foreground">2024</p>
                      <p className="mt-2">Hackathon: SUI HackFest, Lagos</p>
                      <p className="mt-2">Backend Developer</p>
                    </div>
                    {/*  */}
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Team Cyberhack</h3>
                      <p className="text-muted-foreground">2024</p>
                      <p className="mt-2">
                        Hackathon: BlockchainUNN Blockathon
                      </p>
                      <p className="mt-2">
                        Smart contract Developer, FrontEnd Integrator
                      </p>
                    </div>
                    {/*  */}
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Team Cyberhack</h3>
                      <p className="text-muted-foreground">2023</p>
                      <p className="mt-2">Hackathon: Klaytn bounty</p>
                      <p className="mt-2">
                        Smart contract Developer, FrontEnd Integrator
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">etc</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="education" className="mt-4">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">FullStack Web3 Building</h3>
                      <p className="text-muted-foreground">
                        <Link
                          href={
                            "https://x.com/LiskAfrica/status/1910349663917515062"
                          }
                          target="_n"
                        >
                          Lisk Africa Developer's Bootcamp
                        </Link>{" "}
                        • 2025
                      </p>
                    </div>
                    {/*  */}
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">
                        Smart Contract Development (Cairo)
                      </h3>
                      <p className="text-muted-foreground">
                        <Link href={"https://x.com/Official_GIDA"} target="_n">
                          Ginakev Digital Academy
                        </Link>{" "}
                        • 2024
                      </p>
                    </div>
                    {/*  */}
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <div className="flex items-center">
                        <FaCheckCircle />{" "}
                        <h3 className="font-semibold ">
                          Smart Contract Development (Solidity)
                        </h3>
                      </div>
                      <p className="text-muted-foreground">
                        <Link
                          href={"https://www.blockchainunn.org/"}
                          target="_n"
                        >
                          BlockChainUNN
                        </Link>{" "}
                        • 2023
                      </p>
                    </div>

                    {/*  */}
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <div className="flex items-center">
                        <FaCheckCircle />{" "}
                        <h3 className="font-semibold ">
                          dAPP Building/Development (React, Wagmi, Ethers){" "}
                        </h3>
                      </div>
                      <p className="text-muted-foreground">
                        <Link
                          href={"https://www.blockchainunn.org/"}
                          target="_n"
                        >
                          BlockChainUNN
                        </Link>{" "}
                        • 2023
                      </p>
                    </div>

                    {/*  */}
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">
                        SELF-THOUGHT FULL-STACK WEB2 DEV. WITH HTML, CSS,
                        JAVASCRIPT, NODEJS, REACT, EXPRESS.JS, HEROKU & MONGODB
                      </h3>
                      <p className="text-muted-foreground">
                        <Link href={"#"}>My Room</Link> • 2019-2021
                      </p>
                    </div>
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
