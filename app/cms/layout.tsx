import type { ReactNode } from "react";

import { AuthProvider } from "@/components/providers";

// SessionProvider is scoped to the CMS so public pages never call
// /api/auth/session.
export default function CmsLayout({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
