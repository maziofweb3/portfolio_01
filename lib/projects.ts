type LegacyProject = {
  title: string;
  image: string;
  description: string;
  tags: string[];
  github: string;
  live: string;
  install?: string;
};

export const projects: LegacyProject[] = [
  {
    title: "GeoDrop",
    image: "/projects/geodrop.png",
    description:
      "GeoDrop is a location-aware bounty platform on Solana. Sponsors create and fund geo-targeted SOL drops, with cross-chain funding through LiFi, and hunters claim rewards by walking to the location in the hunter PWA.",
    tags: ["Solana", "Anchor", "Next.js", "TypeScript", "LiFi", "PWA"],
    github: "https://github.com/maziofweb3/geodrop",
    live: "https://www.geodrop.online/",
  },
  {
    title: "Skydyve",
    image: "/skydyve-hub.gif",
    description:
      "Skydyve is a free, open-source Linux desktop agent and MCP server that works in the background without screenshot loops or focus stealing, with live Voice Mode and a focus-free HUD.",
    tags: ["Linux", "MCP", "AI Agents", "Open Source", "Python", "Wayland"],
    github: "https://github.com/MO3-Labs/skydyve",
    live: "",
    install: "https://github.com/MO3-Labs/skydyve#install",
  },
  {
    title: "mazisShare Desktop",
    image: "/projects/mazisshare-desktop.png",
    description:
      "mazisShare Desktop is the fast, ad-free Linux companion for MazisTorrent. It discovers your phone on local Wi-Fi, receives completed torrent downloads, and sends files both ways with drag and drop or a built-in browser UI.",
    tags: ["Linux", "GTK4", "LAN", "File Transfer", "Ad-Free"],
    github: "https://github.com/MO3-Labs/mazisshare-desktop",
    live: "",
    install:
      "https://github.com/MO3-Labs/mazisshare-desktop/releases/latest/download/mazisshare-desktop.deb",
  },
  {
    title: "mazisShare Mobile",
    image: "/projects/mazisshare-mobile.png",
    description:
      "mazisShare Mobile is a fast, ad-free torrent downloader and file-transfer app for Android. Download torrents, then send files to Linux over local Wi-Fi with Send and Receive modes.",
    tags: ["Android", "Mobile", "Torrent", "File Transfer", "Ad-Free"],
    github: "https://github.com/MO3-Labs/mazisshare-mobile",
    live: "",
    install:
      "https://github.com/MO3-Labs/mazisshare-mobile/releases/latest/download/mazisshare-mobile.apk",
  },
  {
    title: "ObodoFarm",
    image: "/OF-GIF.gif",
    description: "...empowering African farmers.",
    tags: [
      "Avalanche",
      "Lisk",
      "BGA",
      "Solidity",
      "NextJS",
      "TailwindCss",
      "javascript",
      "Hardhat",
    ],
    github: "#",
    live: "https://www.obodofarm.site/",
  },
  {
    title: "Graso",
    image: "/graso.png",
    description: "Making Real Estate More Accessible to All",
    tags: ["SUI", "BGA", "SUI Move", "Vite", "TailwindCss", "javascript"],
    github: "#",
    live: "https://grasoo.vercel.app/",
  },
  {
    title: "Anonymous",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTi8GqFa3pWUX01AbuxGwGHI0innCJAZzq50keL8Dsaxw3AcVSt1In-kQ8&s=10",
    description: "...NDA at work...",
    tags: ["Solidity", "NextJS", "TailwindCss", "Klaytn"],
    github: "#",
    live: "#",
  },
  {
    title: "Celorean",
    image: "/Screenshot_2025-05-20-11-00-54-995_com.chrome.dev~2.jpg",
    description:
      "Celorean leverages the power of blockchain and AI to create a dynamic, secure, and rewarding learning experience for all.",
    tags: [
      "Celo",
      "Lisk",
      "Self Protocol",
      "Solidity",
      "NextJS",
      "TailwindCss",
      "javascript",
      "Hardhat",
    ],
    github: "#",
    live: "https://www.celorean.school//",
  },
  {
    title: "Anonymous",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTi8GqFa3pWUX01AbuxGwGHI0innCJAZzq50keL8Dsaxw3AcVSt1In-kQ8&s=10",
    description: "...NDA at work...",
    tags: ["Solidity", "NextJS", "TailwindCss", "Klaytn"],
    github: "#",
    live: "#",
  },
  {
    title: "Minth",
    image: "/Minth.gif",
    description:
      "...Turn your fav. images into NFTs 😃. Minth is an ERC721 smart contract frontend that allows you to pin your images to the IPFS and mint them to your wallet, all with one click of a button.",
    tags: ["Solidity", "NextJS", "TailwindCss", "javascript", "Hardhat"],
    github: "#",
    live: "https://minth.vercel.app/",
  },
  {
    title: "EduChain",
    image: "/educhain.png",
    description:
      "...Revolutionizing Education Through Personalized Learning with Blockchain and AI (MVP). EduChain leverages the power of blockchain and AI to create a dynamic, secure, and rewarding learning experience for all.",
    tags: ["Solidity", "NextJS", "TailwindCss", "Klaytn"],
    github: "#",
    live: "https://educhainhq.vercel.app/",
  },
  {
    title: "DesignHubHQ",
    image: "https://designhubhq.vercel.app/favicon.ico",
    description:
      "DesignHubHQ is a brand dedicated to providing high-quality website and app design services for clients. Our MVP focuses on streamlining the design process, ensuring clear communication, and delivering exceptional design solutions tailored to our costumers needs.",
    tags: ["NextJS", "TailwindCss"],
    github: "#",
    live: "https://designhubhq.vercel.app/",
  },
  {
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
    title: "Confetti-Cuisine",
    image:
      "https://raw.githubusercontent.com/soomtochukwu/Confetti-Cuisine/refs/heads/main/public/images/fruit.jpg",
    description: "Learn how to cook your favorite cuisines.",
    tags: ["react", "css", "javascript"],
    github: "#",
    live: "https://github.com/soomtochukwu/Confetti-Cuisine/tree/main",
  },
  {
    title: "Canvas",
    image: "/Minth.gif",
    description:
      "A HTML and JavaScript based app that allows you to draw and save images with your browser.",
    tags: ["css", "javascript", "html"],
    github: "#",
    live: "https://github.com/Gozkybrain/GCK-Dashboard",
  },
  {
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
    title: "NFT",
    image:
      "https://sepolia.etherscan.io/assets/svg/logos/logo-etherscan.svg?v=0.0.5",
    description: "A Solidity Smart Contract for minting NFTs.",
    tags: ["Solidity", "Hardhat"],
    github: "#",
    live: "https://sepolia.etherscan.io/address/0x77d55333a2ffe4347898ad66e65273e87061a7fb#writeContract",
  },
  {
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
    title: "Charity-BUNN",
    image:
      "https://sepolia.etherscan.io/assets/svg/logos/logo-etherscan.svg?v=0.0.5",
    description: "https://github.com/soomtochukwu/charity-BUNN.",
    tags: ["Solidity", "Hardhat"],
    github: "#",
    live: "https://sepolia.etherscan.io/address/0x91f388ef58212783886c49d2d2cc0fd83126195b#readContract",
  },
];
