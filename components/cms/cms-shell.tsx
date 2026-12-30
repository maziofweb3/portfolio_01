"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ArrowUpRight, LogOut, Terminal } from "lucide-react";

import { LoadingButton } from "@/components/ui/loading-button";
import { CmsDashboardSkeleton } from "@/components/loading/skeletons";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ModeToggle } from "@/components/mode-toggle";
import { useUiTheme } from "@/components/ui-theme-provider";
import { CMS_NAV_ITEMS, isCmsNavActive } from "@/lib/cms-nav";

const FULL_BLEED_ROUTES = new Set(["/cms/blog", "/cms/projects"]);

export default function CmsShell({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const { isEditorial, isPrint, isWorkbench } = useUiTheme();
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
  const isSerif = isEditorial || isPrint;

  const handleSignOut = () => {
    setSigningOut(true);
    void signOut({ callbackUrl: "/" });
  };

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
            <Terminal className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p
              className={
                isSerif
                  ? "truncate font-display text-lg font-medium leading-tight text-foreground"
                  : "truncate text-base font-bold text-foreground"
              }
            >
              Portfolio CMS
            </p>
            <p className="truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Content dashboard
            </p>
          </div>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3">
          <p className="mb-1 px-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Workspace
          </p>
          {CMS_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isCmsNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm transition ${
                  active
                    ? "border-primary/40 bg-primary/10 font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:border-border hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                  {item.label}
                </span>
              </Link>
            );
          })}

          <div className="mt-4 border-t border-border pt-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground transition hover:bg-secondary/60 hover:text-foreground"
            >
              View live site
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </nav>

        <div className="border-t border-border px-4 py-3">
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Appearance
          </p>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <ThemeSwitcher forceShow />
            </div>
            {!isWorkbench && <ModeToggle />}
          </div>
        </div>

        <div className="border-t border-border p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Signed in
          </p>
          <p className="mt-1 truncate text-sm font-medium text-foreground">
            {displayName}
          </p>
          <p className="truncate font-mono text-[10px] text-muted-foreground">
            {userEmail}
          </p>
          <LoadingButton
            onClick={handleSignOut}
            loading={signingOut}
            loadingText="Signing out..."
            variant="outline"
            size="sm"
            className="mt-3 w-full"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </LoadingButton>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="shrink-0 border-b border-border bg-card lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                <Terminal className="h-3.5 w-3.5 text-primary" />
              </div>
              <p
                className={
                  isSerif
                    ? "truncate font-display text-base font-medium text-foreground"
                    : "truncate text-sm font-bold text-foreground"
                }
              >
                Portfolio CMS
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <ThemeSwitcher compact forceShow />
              {!isWorkbench && <ModeToggle />}
              <LoadingButton
                onClick={handleSignOut}
                loading={signingOut}
                loadingText=""
                variant="outline"
                size="icon"
                title="Sign out"
                aria-label="Sign out"
                className="h-8 w-8 shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </LoadingButton>
            </div>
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
                      ? "border-primary/40 bg-primary/10 font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      active ? "text-primary" : "text-muted-foreground"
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
