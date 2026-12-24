"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Public site chrome (navbar/footer) should not render inside the CMS
 * dashboard, which has its own full-screen app shell.
 */
export default function HideOnCms({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/cms" || pathname?.startsWith("/cms/")) {
    return null;
  }
  return <>{children}</>;
}
