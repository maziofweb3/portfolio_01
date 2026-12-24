"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ArrowUpRight, LogOut, Terminal } from "lucide-react";

import { LoadingButton } from "@/components/ui/loading-button";
import { CmsDashboardSkeleton } from "@/components/loading/skeletons";
import { CMS_NAV_ITEMS, isCmsNavActive } from "@/lib/cms-nav";

const FULL_BLEED_ROUTES = new Set(["/cms/blog", "/cms/projects"]);

export default function CmsShell({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/cms/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return <CmsDashboardSkeleton />;
  }

  if (status !== "authenticated" || !session) {
    return null;
  }

  const displayName =
    session.user?.name || session.user?.email?.split("@")[0] || "Admin";
  const userEmail = session.user?.email || "";
  const fullBleed = FULL_BLEED_ROUTES.has(pathname || "");

  const handleSignOut = () => {
    setSigningOut(true);
    void signOut({ callbackUrl: "/" });
  };

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-zinc-950 text-white">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-black/50 backdrop-blur-md lg:flex">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-purple-500/30 bg-purple-500/10">
            <Terminal className="h-4 w-4 text-purple-300" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-white">
              Portfolio CMS
            </p>
            <p className="truncate text-[10px] uppercase tracking-widest text-gray-500">
              Content dashboard
            </p>
          </div>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3">
          <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-widest text-gray-500">
            Content
          </p>
          {CMS_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isCmsNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition ${
                  active
                    ? "border border-purple-500/40 bg-purple-500/15 text-white"
                    : "border border-transparent text-gray-300 hover:border-white/10 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-purple-300" : "text-gray-400"
                    }`}
                  />
                  {item.label}
                </span>
              </Link>
            );
          })}

          <div className="mt-4 border-t border-white/10 pt-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between gap-2 rounded-md px-3 py-2 text-xs text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              View live site
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">
            Signed in
          </p>
          <p className="mt-1.5 truncate text-sm font-medium text-white">
            {displayName}
          </p>
          <p className="truncate font-mono text-[10px] text-gray-500">
            {userEmail}
          </p>
          <LoadingButton
            onClick={handleSignOut}
            loading={signingOut}
            loadingText="Signing out..."
            variant="outline"
            size="sm"
            className="mt-3 w-full border-gray-700 bg-black/60 text-gray-200 hover:bg-black/80 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </LoadingButton>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="shrink-0 border-b border-white/10 bg-black/70 lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-purple-500/30 bg-purple-500/10">
                <Terminal className="h-3.5 w-3.5 text-purple-300" />
              </div>
              <p className="truncate text-sm font-bold text-white">
                Portfolio CMS
              </p>
            </div>
            <LoadingButton
              onClick={handleSignOut}
              loading={signingOut}
              loadingText=""
              variant="outline"
              size="icon"
              title="Sign out"
              aria-label="Sign out"
              className="h-8 w-8 shrink-0 border-gray-700 bg-black/60 text-gray-300 hover:bg-black/80 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </LoadingButton>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-2">
            {CMS_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isCmsNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition ${
                    active
                      ? "border-purple-500/40 bg-purple-500/15 text-white"
                      : "border-transparent text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      active ? "text-purple-300" : "text-gray-500"
                    }`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main
          className={
            fullBleed
              ? "min-h-0 flex-1 overflow-hidden"
              : "min-h-0 flex-1 overflow-y-auto"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
