import { projects as legacyProjects } from "@/lib/projects";
import {
  freeModelsBrowseArticleContent,
  opencodeSetupArticleContent,
} from "@/lib/blog-content";
import {
  contentSchemas,
  type AboutContent,
  type BlogContent,
  type ContactContent,
  type ContentSection,
  type HeroContent,
  type ProjectsContent,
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
];

export const defaultNavItems = [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
  { name: "Projects", path: "/projects" },
  { name: "About", path: "/about" },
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
  location: "",
  availability: "",
  socialLinks: [
    { platform: "GitHub", url: "https://github.com/soomtochukwu" },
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

Thanks for stopping by — more posts are on the way.`,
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
  navItems: defaultNavItems,
  footerText: "SOMTOCHUKWU - ALL RIGHTS RESERVED",
  footerSourceLabel: "[SOURCE]",
  footerSourceUrl: "https://github.com/soomtochukwu/Portfolio",
};

export const defaultTipContent: TipContent = {
  title: "Support My Work with a Tip",
  description:
    "If you love my work and want to support me, consider sending a small crypto tip. Thanks!",
  cardTitle: "Send a Crypto Tip",
  cardDescription: "Connect your wallet and send ETH directly to my address",
  walletAddress: "0x8a371e00cd51E2BE005B86EF73C5Ee9Ef6d23FeB",
  acceptedTokens: ["ETH"],
  note: "Thank you for supporting my work.",
};

export const defaultContent: SectionContentMap = {
  hero: defaultHeroContent,
  about: defaultAboutContent,
  contact: defaultContactContent,
  projects: defaultProjectsContent,
  blog: defaultBlogContent,
  site: defaultSiteContent,
  tip: defaultTipContent,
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
  const parsed = contentSchemas[section].safeParse(merged);
  return (parsed.success
    ? parsed.data
    : defaultContent[section]) as SectionContentMap[K];
}
