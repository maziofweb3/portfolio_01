import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import CmsShell from "@/components/cms/cms-shell";
import { authOptions } from "@/lib/auth";

export default async function CmsWorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/cms/login");
  }

  return <CmsShell>{children}</CmsShell>;
}
