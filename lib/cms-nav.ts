import {
  Bot,
  Calculator,
  Coins,
  FileText,
  FolderGit2,
  Home,
  LayoutDashboard,
  Mail,
  Settings,
  User,
  type LucideIcon,
} from "lucide-react";

export type CmsNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const CMS_NAV_ITEMS: CmsNavItem[] = [
  { href: "/cms", label: "Overview", icon: LayoutDashboard },
  { href: "/cms/hero", label: "Hero", icon: Home },
  { href: "/cms/about", label: "About", icon: User },
  { href: "/cms/projects", label: "Projects", icon: FolderGit2 },
  { href: "/cms/blog", label: "Blog", icon: FileText },
  { href: "/cms/contact", label: "Contact", icon: Mail },
  { href: "/cms/tip", label: "Tip Page", icon: Coins },
  { href: "/cms/quote", label: "Quote Page", icon: Calculator },
  { href: "/cms/site", label: "Site & Themes", icon: Settings },
  { href: "/cms/mcp", label: "MCP & Agents", icon: Bot },
];

export function isCmsNavActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/cms") return pathname === "/cms";
  return pathname === href || pathname.startsWith(`${href}/`);
}
