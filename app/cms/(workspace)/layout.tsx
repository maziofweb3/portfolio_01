import type { ReactNode } from "react";

import CmsShell from "@/components/cms/cms-shell";

export default function CmsWorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <CmsShell>{children}</CmsShell>;
}
