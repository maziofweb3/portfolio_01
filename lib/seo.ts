export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.maziofweb3.online"
).replace(/\/+$/, "");

export const SITE_NAME = "Somtochukwu";

export const SITE_TITLE = "Somtochukwu | Web3 & Software Engineer";

export const SITE_DESCRIPTION =
  "Portfolio and blog of Somtochukwu Kelechi Onwuajuese, covering Web3, blockchain, software engineering, OpenCode, AI tooling, and developer workflows.";

export const DEFAULT_OG_IMAGE = "/maziofw3b.webp";

export const BLOG_DEFAULT_OG_IMAGE = "/blog/browse-product-page.png";

export function absoluteUrl(path = "/") {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function toIsoDate(value?: string | null) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}
