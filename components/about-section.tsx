"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function AboutSection() {
  return (
    <section id="about" className="py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">About Me</h2>
          <p className="text-muted-foreground">Get to know me better</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="overflow-hidden border-primary/10 backdrop-blur-sm bg-card/80">
              <CardContent className="p-6">
                <div className="aspect-square rounded-xl overflow-hidden mb-6">
                  <img
                    src="https://sjc.microlink.io/IXi4Eif-MKwhJv_qaQVr8MArPi3-N10euH3N1BWjCVwyoGB7HD4gd3YGCH4IH9O9_0wyep_oZLwn9BmT_eANsw.jpeg"
                    alt="Somtochukwu"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-lg">
                  I'm a FullStack Web3 and Web2 Developer passionate about building innovative solutions at the
                  intersection of blockchain and web technologies. With expertise in both traditional web development
                  and decentralized applications, I create seamless experiences that bridge the gap between these
                  worlds.
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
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
                      <h3 className="font-semibold mb-2">Blockchain Development</h3>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Smart Contract Development (Solidity, Cairo)</li>
                        <li>DeFi Protocol Integration</li>
                        <li>NFT Development</li>
                        <li>Web3 Integration (Ethers.js, Web3.js)</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">Frontend Development</h3>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>React, Next.js</li>
                        <li>TypeScript</li>
                        <li>Tailwind CSS</li>
                        <li>Responsive Design</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">Backend Development</h3>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Node.js, Express</li>
                        <li>MongoDB, PostgreSQL</li>
                        <li>RESTful APIs</li>
                        <li>GraphQL</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="experience" className="mt-4 space-y-4">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Senior Blockchain Developer</h3>
                      <p className="text-muted-foreground">DeFi Protocol • 2022 - Present</p>
                      <p className="mt-2">
                        Led the development of smart contracts and frontend integration for a DeFi protocol with over
                        $10M TVL.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Full Stack Developer</h3>
                      <p className="text-muted-foreground">Web3 Studio • 2020 - 2022</p>
                      <p className="mt-2">
                        Developed and maintained multiple web applications with blockchain integration for various
                        clients.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Frontend Developer</h3>
                      <p className="text-muted-foreground">Tech Startup • 2018 - 2020</p>
                      <p className="mt-2">
                        Built responsive and interactive user interfaces using React and modern CSS frameworks.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="education" className="mt-4">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">MSc in Computer Science</h3>
                      <p className="text-muted-foreground">University of Technology • 2016 - 2018</p>
                      <p className="mt-2">Specialized in Distributed Systems and Blockchain Technology</p>
                    </div>
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">BSc in Software Engineering</h3>
                      <p className="text-muted-foreground">State University • 2012 - 2016</p>
                      <p className="mt-2">Graduated with First Class Honors</p>
                    </div>
                    <div className="border-l-2 border-primary pl-4 relative">
                      <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1" />
                      <h3 className="font-semibold">Blockchain Development Certification</h3>
                      <p className="text-muted-foreground">Blockchain Academy • 2019</p>
                      <p className="mt-2">Advanced Smart Contract Development and Security</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
