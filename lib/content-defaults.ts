import { projects as legacyProjects } from "@/lib/projects";
import {
  datavendorAgentMistakeLogsArticleContent,
  freeModelsBrowseArticleContent,
  howThisPortfolioWorksArticleContent,
  opencodeSetupArticleContent,
  skydyveLinuxDesktopAgentArticleContent,
} from "@/lib/blog-content";
import {
  contentSchemas,
  type AboutContent,
  type BlogContent,
  type ContactContent,
  type ContentSection,
  type HeroContent,
  type ProjectsContent,
  type QuoteContent,
  type SectionContentMap,
  type SiteContent,
  type TipContent,
} from "@/lib/validation/content";

export const defaultTechStack = [
  { name: "NextJS", icon: "🌐" },
  { name: "Solidity", icon: "💎" },
  { name: "Hardhat", icon: "🧢" },
  { name: "Ether.JS", icon: "💰" },
  { name: "Express.js", icon: "🚄" },
  { name: "MongoDB", icon: "🌿" },
  { name: "Heroku", icon: "☁️" },
  { name: "Cairo", icon: "🔺" },
  { name: "React", icon: "⚛️" },
  { name: "Rust", icon: "🦀" },
  { name: "Supabase", icon: "⚡" },
  { name: "Hostinger", icon: "🖥️" },
];

export const defaultNavItems = [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
  { name: "Projects", path: "/projects" },
  { name: "About", path: "/about" },
  { name: "Quote", path: "/quote" },
  { name: "Contact", path: "/contact" },
  { name: "Tip Me", path: "/tip_me" },
];

export const defaultHeroContent: HeroContent = {
  title: "[ MaziOfWeb3 | Somtochukwu ]",
  subtitle: "FullStack",
  subtitleSuffix: "Developer",
  description:
    "I build innovative web solutions with modern technologies and blockchain integration.",
  ctaText: "View my Projects",
  ctaLink: "/projects",
  secondaryCtaText: "About Me",
  secondaryCtaLink: "/about",
  ctas: [
    { text: "View my Projects", link: "/projects", variant: "primary" },
    { text: "About Me", link: "/about", variant: "secondary" },
  ],
  typeAnimationSequence: ["W3B", "W2B"],
  profileImage: {
    url: "/maziofweb3.webp",
    alt: "Somtochukwu Kelechi Onwuajuese",
    type: "image",
    filename: "maziofweb3.webp",
  },
  techStackTitle: "[My Tech Stack]",
  techStackDescription: "> ...what I'm good at",
  techStack: defaultTechStack,
};

export const defaultAboutContent: AboutContent = {
  title: "About Me",
  description: "Get to know me better",
  bio: "Somtochukwu Kelechi Onwuajuese is a FullStack Web2 and Web3 Developer passionate about building innovative solutions at the intersection of blockchain and web technologies. With expertise in both traditional web development and decentralized applications, he creates seamless experiences that bridge the gap between these two worlds.",
  profileImage: {
    url: "/maziofweb3.webp",
    alt: "Somtochukwu Kelechi Onwuajuese",
    type: "image",
    filename: "maziofweb3.webp",
  },
  skills: [
    "Smart Contract Development (Solidity)",
    "DeFi Protocol Integration",
    "NFT Development",
    "Web3 Integration (Ethers.js, WagmiJS, Rainbow Kit)",
    "React, Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Responsive Design",
    "Node.js, Express",
    "MongoDB, PostgreSQL",
    "RESTful APIs",
  ],
  experience: [
    {
      title: "Software Engineer",
      company: "Celo PoS",
      duration: "2025",
      description: "Hackathon: Celorean",
    },
    {
      title: "Participant / Speaker",
      company: "Avalanche Workshop (3x)",
      duration: "2023 - 2025",
      description: "Physical: Avalanche DAO, UNN",
    },
    {
      title: "Backend Developer",
      company: "Team DenLabs",
      duration: "2024",
      description: "Hackathon: SUI HackFest, Lagos",
    },
    {
      title: "Smart Contract Developer, Frontend Integrator",
      company: "Team Cyberhack",
      duration: "2024",
      description: "Hackathon: BlockchainUNN Blockathon",
    },
    {
      title: "Smart Contract Developer, Frontend Integrator",
      company: "Team Cyberhack",
      duration: "2023",
      description: "Hackathon: Klaytn bounty",
    },
  ],
  education: [
    {
      degree: "FullStack Web3 Building",
      institution: "Lisk Africa Developer's Bootcamp",
      year: "2025",
      description: "",
    },
    {
      degree: "Smart Contract Development (Cairo)",
      institution: "Ginakev Digital Academy",
      year: "2024",
      description: "",
    },
    {
      degree: "Smart Contract Development (Solidity)",
      institution: "BlockChainUNN",
      year: "2023",
      description: "",
    },
    {
      degree: "dAPP Building/Development (React, Wagmi, Ethers)",
      institution: "BlockChainUNN",
      year: "2023",
      description: "",
    },
    {
      degree:
        "SELF-THOUGHT FULL-STACK WEB2 DEV. WITH HTML, CSS, JAVASCRIPT, NODEJS, REACT, EXPRESS.JS, HEROKU & MONGODB",
      institution: "My Room",
      year: "2019-2021",
      description: "",
    },
  ],
};

export const defaultContactContent: ContactContent = {
  title: "Get In Touch",
  description: "Have a question or want to work together?",
  email: "onwuajuesesomtochukwu@gmail.com",
  phone: "",
  location: "Lagos, Nigeria",
  availability: "",
  socialLinks: [
    { platform: "GitHub", url: "https://github.com/maziofweb3" },
    { platform: "WhatsApp", url: "https://wa.link/to9867" },
    { platform: "Twitter", url: "https://x.com/tweetSomto" },
    { platform: "Telegram", url: "https://t.me/maziofweb3" },
  ],
};

export const defaultProjectsContent: ProjectsContent = {
  title: "Projects",
  description: "Some of my recent work",
  projects: legacyProjects.map((project, index) => ({
    title: project.title,
    description: project.description,
    image: project.image
      ? {
          url: project.image,
          alt: project.title,
          type: "image" as const,
          filename: "",
        }
      : undefined,
    tags: project.tags,
    githubUrl: project.github,
    liveUrl: project.live,
    installUrl: project.install || "",
    featured: index < 3,
    order: index,
  })),
};

export const defaultBlogContent: BlogContent = {
  title: "Blog",
  description:
    "Thoughts, tutorials, and notes on Web3, blockchain, modern software engineering, and AI developer tooling.",
  posts: [
    {
      slug: "i-built-skydyve-linux-desktop-agent",
      title: "I Just Built Skydyve: A Free, Open-Source Linux Desktop Agent",
      excerpt:
        "I built a free, open-source Linux desktop agent that works in the background without screenshot loops or focus stealing, with live OS context, persistent ACP Live Voice Mode, local Piper TTS, a draggable 50% B&W honeycomb HUD, and 263 passing tests.",
      content: skydyveLinuxDesktopAgentArticleContent,
      coverImage: {
        url: "/blog/skydyve-cover.png",
        alt: "Skydyve: Free, open-source Linux desktop agent by maziofweb3",
        type: "image",
        filename: "skydyve-cover.png",
      },
      media: [],
      tags: ["Skydyve", "Linux", "MCP", "AI Agents", "Wayland", "Open Source"],
      category: "Engineering",
      author: "maziofweb3",
      publishedAt: "2026-12-29",
      featured: true,
      published: true,
      seoTitle: "I Just Built Skydyve: A Free, Open-Source Linux Desktop Agent",
      seoDescription:
        "How maziofweb3 built Skydyve, a free open-source Linux desktop agent with zero screenshot loops, focus-free AT-SPI2/CDP/XSendEvent input, persistent ACP Live Voice Mode over local Piper TTS, and a draggable 50% B&W honeycomb HUD.",
      readTime: "12 min read",
      showTableOfContents: true,
      showReadingProgress: true,
      xPostUrl: "https://x.com/tweetSomto/status/2138239623356633490",
      xQuoteText:
        "How I built Skydyve: no screenshot loops, background-safe Linux control, persistent ACP Live Voice Mode with local Piper TTS, and a draggable B&W honeycomb HUD.",
    },
    {
      slug: "datavendor-agent-mistake-logs",
      title:
        "DataVendor Is Paying for Real AI Agent Mistake Logs: Here's the Skill I'd Use",
      excerpt:
        "DataVendor is paying for real AI agent mistake sessions from the last 6 months. Here is what counts, what does not, the privacy rules, and the skill workflow I would use to prepare a submission.",
      content: datavendorAgentMistakeLogsArticleContent,
      coverImage: {
        url: "/blog/datavendor-payout.jpg",
        alt: "DataVendor listing showing AI agent mistake sessions with total payout up to $555,000",
        type: "image",
        filename: "datavendor-payout.jpg",
      },
      media: [],
      tags: ["DataVendor", "AI Agents", "Data", "Developer Tools", "OpenCode"],
      category: "AI",
      author: "Somtochukwu Kelechi Onwuajuese",
      publishedAt: "2026-12-27",
      featured: true,
      published: true,
      seoTitle:
        "DataVendor Is Paying for Real AI Agent Mistake Logs: Here's the Skill I'd Use",
      seoDescription:
        "DataVendor is paying up to $555,000 total for real AI agent mistake sessions. Here is what qualifies, what does not, and the skill workflow I would use to prepare a submission.",
      readTime: "7 min read",
      showTableOfContents: true,
      showReadingProgress: true,
      xPostUrl: "https://x.com/tweetSomto/status/2137213003363750233",
      xQuoteText:
        "DataVendor is paying for real AI agent mistake logs. I wrote down what counts, what to redact, and the skill file I'd hand to a CLI or IDE agent.",
    },
    {
      slug: "welcome-to-my-blog",
      title: "Welcome to My Blog",
      excerpt:
        "A quick introduction to this space, what I will be writing about, and how everything here is managed from the CMS.",
      content: `# Welcome to My Blog

This is where I share what I am learning and building across **Web3**, blockchain, and full-stack development.

## What you can expect

- Practical Solidity and smart contract notes
- Next.js and TypeScript patterns I use in real projects
- Build logs from hackathons and side projects
- Thoughts on developer tooling and shipping faster

## How this page works

Every post on this page is managed from the portfolio CMS. From the dashboard you can edit the page heading, description, and each post's:

1. Title, slug, and excerpt
2. Full markdown content
3. Cover image, category, and tags
4. Author, publish date, and reading time
5. Published and featured status
6. SEO title and description

Thanks for stopping by. More posts are on the way.`,
      media: [],
      tags: ["Web3", "Next.js", "Portfolio"],
      category: "Announcements",
      author: "Somtochukwu Kelechi Onwuajuese",
      publishedAt: "2026-12-20",
      featured: false,
      published: true,
      seoTitle: "Welcome to My Blog | Somtochukwu",
      seoDescription:
        "Introducing my blog covering Web3, blockchain, and full-stack development.",
      readTime: "2 min read",
      showTableOfContents: true,
      showReadingProgress: true,
      xPostUrl: "https://x.com/tweetSomto/status/2136458080921784560",
      xQuoteText: "Finally started a blog 😎 Sharing what I'm learning across AI, Web3 and full-stack.",
    },
    {
      slug: "how-this-portfolio-works",
      title: "How This Portfolio Website Works",
      excerpt:
        "How I built a customised content management system (CMS) into my portfolio website, from Supabase JSON rows and Zod validation to a custom Blog Studio and article sections.",
      content: howThisPortfolioWorksArticleContent,
      media: [],
      tags: ["Next.js", "Supabase", "CMS", "NextAuth", "TypeScript"],
      category: "Engineering",
      author: "Somtochukwu Kelechi Onwuajuese",
      publishedAt: "2026-12-21",
      featured: true,
      published: true,
      seoTitle: "How This Portfolio Website Works | Somtochukwu",
      seoDescription:
        "A behind-the-scenes look at the custom CMS built into my portfolio: Supabase content rows, Zod validation, NextAuth protected editors, Blog Studio and article sections.",
      readTime: "9 min read",
      showTableOfContents: true,
      showReadingProgress: true,
      xPostUrl: "https://x.com/tweetSomto/status/2136458360564453854",
      xQuoteText: "Wrote how I built the whole portfolio CMS under the hood: Next.js, Supabase, Zod and plenty custom stuff.",
    },
    {
      slug: "free-models-and-browse-cli",
      title: "Connect Free Models in OpenCode and Control Your Machine with browse",
      excerpt:
        "How I run OpenCode on free models like DeepSeek V4.1 Flash Free, then connect it to my real Chrome browser with the browse CLI and MCP.",
      content: freeModelsBrowseArticleContent,
      coverImage: {
        url: "/blog/browse-product-page.png",
        alt: "OpenCode Browse product page showing an agent controlling a browser",
        type: "image",
        filename: "browse-product-page.png",
      },
      media: [
        {
          url: "/blog/opencode-docs-free-models.png",
          alt: "Free models section of the OpenCode Models documentation",
          type: "image",
          filename: "opencode-docs-free-models.png",
        },
        {
          url: "/blog/terminal-free-models.png",
          alt: "Terminal listing the nine free opencode models",
          type: "image",
          filename: "terminal-free-models.png",
        },
        {
          url: "/blog/browse-product-page.png",
          alt: "OpenCode Browse product page showing an agent using a browser",
          type: "image",
          filename: "browse-product-page.png",
        },
        {
          url: "/blog/terminal-browse.png",
          alt: "Terminal showing browse status with relay running and extension connected",
          type: "image",
          filename: "terminal-browse.png",
        },
      ],
      tags: ["OpenCode", "AI", "browse", "MCP", "Tutorial"],
      category: "Tutorials",
      author: "Somtochukwu Kelechi Onwuajuese",
      publishedAt: "2026-12-24",
      featured: true,
      published: true,
      seoTitle: "Connect Free Models in OpenCode and Control Your Machine with browse",
      seoDescription:
        "Set up free OpenCode models, install the browse CLI, and let your agent control your real browser via MCP.",
      readTime: "14 min read",
      showTableOfContents: true,
      showReadingProgress: true,
      xPostUrl: "https://x.com/tweetSomto/status/2136458683861111200",
      xQuoteText: "Running OpenCode with free models + giving my agent control of my real browser through browse 😎",
    },
    {
      slug: "setup-opencode-linux-macos-windows",
      title: "How to Set Up OpenCode on Linux, macOS, and Windows",
      excerpt:
        "How I installed OpenCode on Linux, plus the macOS and Windows steps I checked against the docs, and how I ran my first session.",
      content: opencodeSetupArticleContent,
      coverImage: {
        url: "/blog/opencode-docs-install.png",
        alt: "OpenCode documentation page showing the install command",
        type: "image",
        filename: "opencode-docs-install.png",
      },
      media: [
        {
          url: "/blog/opencode-docs-install.png",
          alt: "OpenCode documentation home page with the one-line install command",
          type: "image",
          filename: "opencode-docs-install.png",
        },
        {
          url: "/blog/terminal-first-run.png",
          alt: "Terminal showing opencode version plus the mini and run modes",
          type: "image",
          filename: "terminal-first-run.png",
        },
        {
          url: "/blog/opencode-docs-config.png",
          alt: "OpenCode Config documentation showing opencode.jsonc format",
          type: "image",
          filename: "opencode-docs-config.png",
        },
      ],
      tags: ["OpenCode", "Linux", "macOS", "Windows", "Developer Tools"],
      category: "Tutorials",
      author: "Somtochukwu Kelechi Onwuajuese",
      publishedAt: "2026-12-22",
      featured: true,
      published: true,
      seoTitle: "How to Set Up OpenCode on Linux, macOS, and Windows",
      seoDescription:
        "A complete OpenCode installation and setup guide for Linux, macOS, and Windows, including configuration and troubleshooting.",
      readTime: "11 min read",
      showTableOfContents: true,
      showReadingProgress: true,
      xPostUrl: "https://x.com/tweetSomto/status/2136459239656996928",
      xQuoteText: "The OpenCode setup guide I wish I had earlier: Linux, macOS and Windows, no stress 😌",
    },
  ],
  trash: [],
};

export const defaultQuoteContent: QuoteContent = {
  title: "Hire Cheap African Labour for Modern IT Projects",
  eyebrow: "[HIRE AFRICAN TALENT]",
  description:
    "Hire cheap African labour without cutting corners. Get transparent USD estimates for AI automation, full-stack web apps, Web3, e-commerce payments, cloud, security and 1:1 IT consulting from a remote African developer.",
  disclaimer:
    "These figures are planning estimates in USD, not a final quote. Final pricing depends on scope, existing code, integrations, timeline and review rounds.",
  currency: "USD",
  ctaText: "Send this estimate",
  ctaNote:
    "No payment is taken here. I'll reply with a tailored scope and next steps.",
  seoTitle:
    "Hire Cheap African Labour | Affordable African Developers & IT Talent",
  seoDescription:
    "Hire cheap African labour for remote IT projects: affordable African developers for AI automation, web apps, Web3, e-commerce, cloud, security and consulting. Clear USD estimates, no hidden fees.",
  seoKeywords: [
    "hire cheap african labour",
    "hire affordable african developers",
    "hire african freelancers",
    "cheap african labour for it projects",
    "hire remote african developers",
    "affordable web developer africa",
    "hire ai automation developer",
    "african it consultants",
    "outsource software development to africa",
    "hire web3 developer africa",
  ],
  highlights: [
    "Remote-ready African IT talent at transparent, cost-effective rates",
    "AI agents, web apps, Web3, e-commerce, cloud and security in one place",
    "Clear USD estimates before you commit — no hidden fees",
    "Talk directly to the developer doing the work",
  ],
  faqs: [
    {
      question: "How much does it cost to hire cheap African labour?",
      answer:
        "Most projects start between $150 and $1,200 depending on scope. Use the estimate builder above for an instant USD range, then send the scope for a tailored quote.",
    },
    {
      question: "Is hiring cheap African labour reliable?",
      answer:
        "Yes — affordable rates come from lower living costs and remote-first delivery, not from cutting quality. You get clear milestones, direct communication and tested work before launch.",
    },
    {
      question: "What IT services can I hire an African developer for?",
      answer:
        "AI agents and automation, full-stack web apps, Web3 and smart contracts, e-commerce and payment integrations, cloud/DevOps, security reviews, data dashboards and 1:1 IT consulting.",
    },
    {
      question: "How do time zones and communication work?",
      answer:
        "I work remotely with clients across the US, UK, Europe and Africa, overlap hours for calls, and share progress in writing so you always know what is happening.",
    },
    {
      question: "Can I book a paid 1:1 consultation first?",
      answer:
        "Yes. Choose the IT consulting or mentoring option in the estimate builder to request a 30 or 60 minute call. Online checkout can be added there later.",
    },
    {
      question: "How do I pay and start a project?",
      answer:
        "Start with the enquiry form on this page. I reply with scope, timeline and payment milestones. Payment links or deposits can be arranged once the scope is agreed.",
    },
  ],
  services: [
    {
      id: "ai-automation",
      name: "AI agents & automation",
      description:
        "LLM assistants, RAG chatbots, n8n/Make workflows and API integrations that remove repetitive work.",
      icon: "⌘",
      baseLow: 350,
      baseHigh: 800,
      nestugeUrl: "",
      options: [
        {
          label: "Focused bot or script",
          description: "One clear workflow with a simple interface, CLI or chat entry point.",
          low: 0,
          high: 0,
          delivery: "3–5 days",
        },
        {
          label: "Multi-step workflow or RAG chatbot",
          description: "Several integrations, retries, notifications and a knowledge base.",
          low: 250,
          high: 550,
          delivery: "1–2 weeks",
        },
        {
          label: "AI agent with dashboard",
          description: "An agent workflow plus a small UI to run and monitor it.",
          low: 500,
          high: 1000,
          delivery: "2–4 weeks",
        },
      ],
      addOns: [
        {
          id: "integrations",
          label: "Extra API integrations",
          description: "Connect CRMs, email, payments, forms or internal tools.",
          low: 80,
          high: 200,
        },
        {
          id: "docs",
          label: "Setup documentation",
          description: "A short guide so your team can run and edit the workflow.",
          low: 60,
          high: 140,
        },
      ],
    },
    {
      id: "fullstack-web",
      name: "Full-stack web app or SaaS MVP",
      description:
        "Next.js and React apps, Supabase/Postgres, auth, dashboards and production-ready APIs.",
      icon: "◈",
      baseLow: 450,
      baseHigh: 1100,
      nestugeUrl: "",
      options: [
        {
          label: "Landing page or portfolio",
          description: "A polished responsive site with contact section and basic SEO.",
          low: 0,
          high: 0,
          delivery: "3–7 days",
        },
        {
          label: "MVP with auth and database",
          description: "Working multi-page app with login, data storage and deployment.",
          low: 300,
          high: 700,
          delivery: "1–3 weeks",
        },
        {
          label: "Multi-tenant SaaS or custom dashboard",
          description: "Roles, billing-ready flows, admin tools and monitoring.",
          low: 700,
          high: 1600,
          delivery: "3–6 weeks",
        },
      ],
      addOns: [
        {
          id: "cms",
          label: "CMS editing",
          description: "Edit page content from a protected admin panel.",
          low: 200,
          high: 450,
        },
        {
          id: "seo",
          label: "Technical SEO setup",
          description: "Metadata, sitemap, robots and structured data.",
          low: 80,
          high: 180,
        },
      ],
    },
    {
      id: "web3",
      name: "Web3 dApp & smart contract integration",
      description:
        "Solidity contracts, wallet connections, token/NFT flows and frontend integration with clear UX states.",
      icon: "⬡",
      baseLow: 500,
      baseHigh: 1100,
      nestugeUrl: "",
      options: [
        {
          label: "Frontend integration only",
          description: "Wallet connection and contract calls in an existing app.",
          low: 0,
          high: 0,
          delivery: "4–7 days",
        },
        {
          label: "Smart contract + frontend",
          description: "Simple contract plus a working integration and test flow.",
          low: 350,
          high: 700,
          delivery: "1–2 weeks",
        },
        {
          label: "Full dApp MVP",
          description: "Contracts, deployment scripts, frontend and testing.",
          low: 700,
          high: 1400,
          delivery: "2–4 weeks",
        },
      ],
      addOns: [
        {
          id: "audit",
          label: "Pre-launch review",
          description: "Security and edge-case pass before going live.",
          low: 150,
          high: 400,
        },
      ],
    },
    {
      id: "ecommerce-payments",
      name: "E-commerce & payment integrations",
      description:
        "Checkout flows, storefronts and payment links with Nestuge, Paystack, Stripe or crypto rails.",
      icon: "▣",
      baseLow: 300,
      baseHigh: 700,
      nestugeUrl: "",
      options: [
        {
          label: "Payment link or checkout flow",
          description: "Hosted checkout, webhooks, receipts and success states.",
          low: 0,
          high: 0,
          delivery: "3–5 days",
        },
        {
          label: "Storefront or product catalogue",
          description: "Product pages, cart, orders and admin updates.",
          low: 300,
          high: 650,
          delivery: "1–2 weeks",
        },
        {
          label: "Subscriptions or multi-currency checkout",
          description: "Recurring billing, local currencies and customer portal basics.",
          low: 500,
          high: 1000,
          delivery: "2–3 weeks",
        },
      ],
      addOns: [
        {
          id: "receipts",
          label: "Email receipts & notifications",
          description: "Transactional emails for purchases and failed payments.",
          low: 80,
          high: 180,
        },
      ],
    },
    {
      id: "it-consulting",
      name: "IT consulting & 1:1 consultation",
      description:
        "Book a focused call for architecture, stack choices, code review, debugging or career/IT mentoring.",
      icon: "☎",
      baseLow: 40,
      baseHigh: 120,
      nestugeUrl: "",
      options: [
        {
          label: "30-minute consultation",
          description: "Quick architecture, code or career advice with clear next steps.",
          low: 0,
          high: 0,
          delivery: "30 min call",
        },
        {
          label: "60-minute deep dive",
          description: "Review code, scope a build or plan an AI/Web3 roadmap.",
          low: 40,
          high: 90,
          delivery: "60 min call",
        },
        {
          label: "Written code or architecture audit",
          description: "Async review with a prioritised findings document.",
          low: 120,
          high: 300,
          delivery: "3–5 days",
        },
      ],
      addOns: [
        {
          id: "followup",
          label: "Follow-up summary",
          description: "Action notes and links sent after the call.",
          low: 20,
          high: 50,
        },
      ],
    },
    {
      id: "cloud-devops",
      name: "Cloud & DevOps setup",
      description:
        "Deployments on Vercel, AWS or VPS, CI/CD pipelines, environments and uptime monitoring.",
      icon: "☁",
      baseLow: 250,
      baseHigh: 650,
      nestugeUrl: "",
      options: [
        {
          label: "Deploy existing app",
          description: "Production deployment, domains, SSL and environment variables.",
          low: 0,
          high: 0,
          delivery: "2–4 days",
        },
        {
          label: "CI/CD pipeline",
          description: "Automated tests, preview deployments and release checks.",
          low: 150,
          high: 350,
          delivery: "4–7 days",
        },
        {
          label: "Monitoring & hardening",
          description: "Logs, uptime alerts, backups and basic scaling plan.",
          low: 250,
          high: 550,
          delivery: "1–2 weeks",
        },
      ],
      addOns: [
        {
          id: "runbook",
          label: "Ops runbook",
          description: "Simple guide for deploys, rollbacks and alerts.",
          low: 80,
          high: 180,
        },
      ],
    },
    {
      id: "security-review",
      name: "Security review & hardening",
      description:
        "Authentication and RLS audits, dependency checks, API hardening and pre-launch security passes.",
      icon: "⛨",
      baseLow: 300,
      baseHigh: 800,
      nestugeUrl: "",
      options: [
        {
          label: "Pre-launch security check",
          description: "Auth, access control, secrets and common OWASP issues.",
          low: 0,
          high: 0,
          delivery: "3–5 days",
        },
        {
          label: "Supabase / backend RLS audit",
          description: "Review policies, service-role usage and data exposure paths.",
          low: 150,
          high: 350,
          delivery: "4–7 days",
        },
        {
          label: "Full web app security review",
          description: "Threat model, deeper testing and prioritised fixes.",
          low: 400,
          high: 900,
          delivery: "1–2 weeks",
        },
      ],
      addOns: [
        {
          id: "recheck",
          label: "Fix verification pass",
          description: "Re-test the fixes before launch.",
          low: 100,
          high: 220,
        },
      ],
    },
    {
      id: "data-analytics",
      name: "Data & analytics dashboards",
      description:
        "SQL queries, lightweight ETL scripts, reporting dashboards and API/data integrations.",
      icon: "▤",
      baseLow: 300,
      baseHigh: 700,
      nestugeUrl: "",
      options: [
        {
          label: "Single reporting dashboard",
          description: "Charts and filters over one data source.",
          low: 0,
          high: 0,
          delivery: "4–7 days",
        },
        {
          label: "Multi-source data pipeline",
          description: "Combine APIs, CSVs or databases with cleanup and schedules.",
          low: 250,
          high: 550,
          delivery: "1–2 weeks",
        },
        {
          label: "Analytics app with auth",
          description: "Role-based access, saved views and exports.",
          low: 500,
          high: 1000,
          delivery: "2–4 weeks",
        },
      ],
      addOns: [
        {
          id: "automation",
          label: "Scheduled reports",
          description: "Automated email or Slack summaries.",
          low: 80,
          high: 180,
        },
      ],
    },
    {
      id: "training-writing",
      name: "IT training, mentoring & technical writing",
      description:
        "1:1 mentoring for IT beginners and developers, team workshops and clear technical documentation.",
      icon: "✎",
      baseLow: 80,
      baseHigh: 250,
      nestugeUrl: "",
      options: [
        {
          label: "1:1 mentoring session",
          description: "Career direction, learning roadmap or project feedback.",
          low: 0,
          high: 0,
          delivery: "45 min call",
        },
        {
          label: "Technical article or docs",
          description: "Tutorial, API docs or developer guide written for your product.",
          low: 80,
          high: 200,
          delivery: "3–5 days",
        },
        {
          label: "Team workshop or cohort class",
          description: "Live session on AI, Web3 or full-stack development.",
          low: 180,
          high: 450,
          delivery: "1–2 weeks",
        },
      ],
      addOns: [
        {
          id: "review",
          label: "Portfolio or CV review",
          description: "Written feedback to help you stand out.",
          low: 30,
          high: 70,
        },
      ],
    },
  ],
};

export const defaultSiteContent: SiteContent = {
  brandName: "Somtochukwu",
  brandImage: {
    url: "/maziofweb3.webp",
    alt: "Somtochukwu",
    type: "image",
    filename: "maziofweb3.webp",
  },
  backgroundImage: {
    url: "/maziofw3b.webp",
    alt: "",
    type: "image",
    filename: "maziofw3b.webp",
  },
  navItems: defaultNavItems,
  footerText: "SOMTOCHUKWU - ALL RIGHTS RESERVED",
  footerSourceLabel: "[SOURCE]",
  footerSourceUrl: "https://github.com/maziofweb3/portfolio_01",
  defaultUiTheme: "terminal",
  enabledThemes: ["terminal", "editorial", "workbench", "print"],
  showThemeSwitcher: true,
  showCustomPointer: true,
  workbenchHandle: "mazi@lagos",
  workbenchRepo: "~/portfolio · main",
  workbenchRole: "developer",
  workbenchFocus: "Web2 + Web3",
  workbenchStatus: "open",
  printClosingTitle: "Have a project in mind? Let's talk about it.",
  printClosingCtaLabel: "Get in touch",
  printClosingCtaHref: "/contact",
};

export const defaultTipContent: TipContent = {
  title: "Support My Work with a Tip",
  description:
    "If you love my work and want to support me, consider sending a tip. Nestuge checkout is being prepared, and crypto tips work below.",
  cardTitle: "Send a Crypto Tip",
  cardDescription: "Connect your wallet and send ETH directly to my address",
  walletAddress: "0x8a371e00cd51E2BE005B86EF73C5Ee9Ef6d23FeB",
  acceptedTokens: ["ETH"],
  note: "Thank you for supporting my work.",
  nestugeEnabled: true,
  nestugeUrl: "",
  nestugeTitle: "Tip with Nestuge",
  nestugeDescription:
    "Pay securely with card, bank transfer or mobile money via Nestuge. Checkout link coming soon.",
  nestugeButtonText: "Continue to Nestuge",
  nestugeAmounts: ["5", "10", "25", "50"],
  showCrypto: true,
};

export const defaultContent: SectionContentMap = {
  hero: defaultHeroContent,
  about: defaultAboutContent,
  contact: defaultContactContent,
  projects: defaultProjectsContent,
  blog: defaultBlogContent,
  site: defaultSiteContent,
  tip: defaultTipContent,
  quote: defaultQuoteContent,
};

/**
 * Merge stored JSON with defaults (so newly added fields always exist), then
 * validate with the section schema. Falls back to defaults if invalid.
 */
export function mergeSectionContent<K extends ContentSection>(
  section: K,
  stored: Record<string, unknown> | null | undefined
): SectionContentMap[K] {
  const defaults = defaultContent[section] as Record<string, unknown>;
  const merged = stored ? { ...defaults, ...stored } : defaults;

  // Older hero rows stored only two fixed CTA fields. Turn those into the
  // repeatable CTA list unless a saved list already exists.
  if (section === "hero" && stored && !Array.isArray(stored.ctas)) {
    merged.ctas = [
      stored.ctaText !== undefined && stored.ctaText !== ""
        ? {
            text: String(stored.ctaText),
            link: String(stored.ctaLink || "/projects"),
            variant: "primary",
          }
        : null,
      stored.secondaryCtaText
        ? {
            text: String(stored.secondaryCtaText),
            link: String(stored.secondaryCtaLink || "/about"),
            variant: "secondary",
          }
        : null,
    ].filter(Boolean);
  }

  if (section === "blog" && stored && Array.isArray(stored.posts)) {
    const defaultPosts = Array.isArray(defaults.posts) ? defaults.posts : [];
    const defaultsBySlug = new Map(
      (defaultPosts as Array<{ slug: string }>).map((post) => [post.slug, post])
    );
    merged.posts = stored.posts.map((post) => {
      if (!post || typeof post !== "object") return post;
      const storedPost = post as Record<string, unknown>;
      const defaultsForPost = defaultsBySlug.get(String(storedPost.slug || ""));
      return defaultsForPost ? { ...defaultsForPost, ...storedPost } : storedPost;
    });
  }

  if (section === "site") {
    const validIds = new Set(["terminal", "editorial", "workbench", "print"]);
    const rawEnabled = Array.isArray(merged.enabledThemes)
      ? merged.enabledThemes.filter(
          (id): id is string => typeof id === "string" && validIds.has(id)
        )
      : [];
    const deduped = Array.from(new Set(rawEnabled));
    const enabledThemes =
      deduped.length > 0
        ? deduped
        : ["terminal", "editorial", "workbench", "print"];
    const rawDefault =
      typeof merged.defaultUiTheme === "string" &&
      validIds.has(merged.defaultUiTheme)
        ? merged.defaultUiTheme
        : "terminal";
    merged.enabledThemes = enabledThemes.includes(rawDefault)
      ? enabledThemes
      : [rawDefault, ...enabledThemes];
    merged.defaultUiTheme = rawDefault;
  }

  const parsed = contentSchemas[section].safeParse(merged);
  return (parsed.success
    ? parsed.data
    : defaultContent[section]) as SectionContentMap[K];
}
