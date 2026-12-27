export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://maziofweb3.online"
).replace(/\/+$/, "");

export const SITE_NAME = "Somtochukwu";

export const SITE_TITLE =
  "Somtochukwu Kelechi Onwuajuese (maziofweb3) | Web2 & Web3 Developer";

export const SITE_DESCRIPTION =
  "Portfolio and blog of Somtochukwu Kelechi Onwuajuese (maziofweb3), a FullStack Web2 and Web3 developer based in Lagos, Nigeria. Notes on Web3, blockchain, software engineering, OpenCode, AI tooling, and developer workflows.";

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
