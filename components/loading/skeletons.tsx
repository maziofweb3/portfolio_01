import { Loader2 } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function LoadingLabel({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-center gap-2 font-mono text-xs text-muted-foreground",
        className
      )}
    >
      <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function PublicPageSkeleton({
  label = "Loading page...",
}: {
  label?: string;
}) {
  return (
    <div
      aria-busy="true"
      className="container mx-auto px-4 py-16"
    >
      <div className="space-y-10">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-10 w-64 max-w-full bg-muted" />
          <Skeleton className="mx-auto h-4 w-96 max-w-full bg-muted" />
          <LoadingLabel label={label} className="pt-2" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 w-full bg-card" />
          <Skeleton className="h-64 w-full bg-card" />
        </div>
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div aria-busy="true" className="container mx-auto px-4 py-20">
      <div className="mx-auto max-w-3xl space-y-6 text-center">
        <Skeleton className="mx-auto h-6 w-28 bg-muted" />
        <Skeleton className="mx-auto h-14 w-full max-w-xl bg-muted" />
        <Skeleton className="mx-auto h-14 w-3/4 max-w-md bg-muted" />
        <Skeleton className="mx-auto h-5 w-full max-w-2xl bg-muted" />
        <div className="flex justify-center gap-3 pt-2">
          <Skeleton className="h-10 w-36 bg-muted" />
          <Skeleton className="h-10 w-36 bg-muted" />
        </div>
        <LoadingLabel label="Loading home page..." className="pt-6" />
      </div>
    </div>
  );
}

export function BlogListSkeleton() {
  return (
    <div aria-busy="true" className="container mx-auto px-4 py-16">
      <div className="space-y-12">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-10 w-40 bg-muted" />
          <Skeleton className="mx-auto h-4 w-96 max-w-full bg-muted" />
          <LoadingLabel label="Loading articles..." className="pt-1" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden border-[length:var(--ui-border-card)] border-border rounded-[var(--ui-radius-panel)] bg-card"
            >
              <Skeleton className="h-36 w-full rounded-none bg-muted" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-4 w-20 bg-muted" />
                <Skeleton className="h-5 w-4/5 bg-muted" />
                <Skeleton className="h-3 w-full bg-muted" />
                <Skeleton className="h-3 w-2/3 bg-muted" />
                <Skeleton className="h-8 w-32 bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BlogArticleSkeleton() {
  return (
    <div aria-busy="true" className="container mx-auto max-w-4xl px-4 py-14">
      <div className="space-y-8">
        <Skeleton className="h-9 w-36 bg-muted" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-24 bg-muted" />
          <Skeleton className="h-12 w-11/12 bg-muted" />
          <Skeleton className="h-4 w-full bg-muted" />
          <Skeleton className="h-4 w-3/4 bg-muted" />
          <div className="flex gap-4 border-y-2 border-border py-3">
            <Skeleton className="h-4 w-28 bg-muted" />
            <Skeleton className="h-4 w-28 bg-muted" />
            <Skeleton className="h-4 w-20 bg-muted" />
          </div>
        </div>
        <Skeleton className="h-64 w-full bg-muted md:h-96" />
        <div className="space-y-4 border-[length:var(--ui-border-card)] border-border rounded-[var(--ui-radius-panel)] bg-card p-6 md:p-10">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton
              key={index}
              className={cn(
                "h-4 bg-muted",
                index % 3 === 2 ? "w-3/4" : "w-full"
              )}
            />
          ))}
          <Skeleton className="h-28 w-full bg-muted" />
          <LoadingLabel label="Loading article..." className="pt-4" />
        </div>
      </div>
    </div>
  );
}

export function ContactPageSkeleton() {
  return (
    <div aria-busy="true" className="container mx-auto px-4 py-16">
      <div className="space-y-12">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-10 w-44 bg-muted" />
          <Skeleton className="mx-auto h-4 w-96 max-w-full bg-muted" />
          <LoadingLabel label="Loading contact page..." className="pt-1" />
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-5 border-[length:var(--ui-border-card)] border-border rounded-[var(--ui-radius-panel)] bg-card p-6">
            <Skeleton className="h-6 w-48 bg-muted" />
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full bg-muted" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3 w-20 bg-muted" />
                  <Skeleton className="h-3 w-40 bg-muted" />
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-4 border-[length:var(--ui-border-card)] border-border rounded-[var(--ui-radius-panel)] bg-card p-6">
            <Skeleton className="h-6 w-44 bg-muted" />
            <Skeleton className="h-10 w-full bg-muted" />
            <Skeleton className="h-10 w-full bg-muted" />
            <Skeleton className="h-28 w-full bg-muted" />
            <Skeleton className="h-10 w-full bg-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectsPageSkeleton() {
  return (
    <div aria-busy="true" className="container mx-auto px-4 py-16">
      <div className="space-y-10">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-10 w-48 bg-muted" />
          <Skeleton className="mx-auto h-4 w-96 max-w-full bg-muted" />
          <LoadingLabel label="Loading projects..." className="pt-1" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="space-y-4 border-[length:var(--ui-border-card)] border-border rounded-[var(--ui-radius-panel)] bg-card p-5"
            >
              <Skeleton className="h-40 w-full bg-muted" />
              <Skeleton className="h-5 w-3/4 bg-muted" />
              <Skeleton className="h-3 w-full bg-muted" />
              <Skeleton className="h-3 w-5/6 bg-muted" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-14 bg-muted" />
                <Skeleton className="h-5 w-14 bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TipPageSkeleton() {
  return (
    <div aria-busy="true" className="container mx-auto max-w-3xl px-4 py-16">
      <div className="space-y-8">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-10 w-52 bg-muted" />
          <Skeleton className="mx-auto h-4 w-80 max-w-full bg-muted" />
          <LoadingLabel label="Loading tip page..." className="pt-1" />
        </div>
        <div className="space-y-6 border-[length:var(--ui-border-card)] border-border rounded-[var(--ui-radius-panel)] bg-card p-6">
          <Skeleton className="h-6 w-44 bg-muted" />
          <div className="flex flex-col items-center gap-6 md:flex-row">
            <Skeleton className="h-44 w-44 shrink-0 bg-muted" />
            <div className="w-full space-y-3">
              <Skeleton className="h-4 w-32 bg-muted" />
              <Skeleton className="h-10 w-full bg-muted" />
              <Skeleton className="h-4 w-28 bg-muted" />
              <Skeleton className="h-8 w-24 bg-muted" />
            </div>
          </div>
          <Skeleton className="mx-auto h-10 w-40 bg-muted" />
        </div>
      </div>
    </div>
  );
}

export function CmsEditorSkeleton({
  title = "Loading editor...",
}: {
  title?: string;
}) {
  return (
    <div
      aria-busy="true"
      className="min-h-screen overflow-y-auto bg-zinc-950 text-white"
    >
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center gap-4">
          <Skeleton className="h-9 w-40 bg-zinc-800" />
          <Skeleton className="h-8 w-56 bg-zinc-800" />
        </div>
        <LoadingLabel
          label={title}
          className="mb-6 justify-start text-gray-400"
        />
        <div className="max-w-4xl space-y-5 rounded-lg border border-gray-700 bg-black/60 p-6">
          <Skeleton className="h-6 w-44 bg-zinc-800" />
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24 bg-zinc-800" />
                <Skeleton className="h-10 w-full bg-zinc-800" />
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-24 bg-zinc-800" />
            <Skeleton className="h-24 w-full bg-zinc-800" />
          </div>
          <Skeleton className="h-10 w-36 bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}

export function CmsBlogSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-dvh w-full flex-col overflow-hidden bg-zinc-950 text-white lg:h-dvh"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-28 bg-zinc-800" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-28 bg-zinc-800" />
            <Skeleton className="h-3 w-44 bg-zinc-800" />
          </div>
        </div>
        <Skeleton className="h-9 w-28 bg-zinc-800" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="w-full shrink-0 space-y-3 border-b border-white/10 p-3 lg:h-full lg:w-[280px] lg:border-b-0 lg:border-r xl:w-[300px]">
          <div className="space-y-2 rounded-lg border border-gray-700 bg-black/60 p-4">
            <Skeleton className="h-5 w-24 bg-zinc-800" />
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-24 w-full bg-zinc-800" />
            ))}
          </div>
          <Skeleton className="h-36 w-full bg-zinc-800" />
        </div>
        <div className="min-w-0 flex-1 space-y-5 p-4 lg:overflow-hidden lg:p-6">
          <Skeleton className="h-12 w-full bg-zinc-800" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-20 bg-zinc-800" />
            ))}
          </div>
          <Skeleton className="h-96 w-full bg-zinc-800" />
          <LoadingLabel
            label="Loading Blog Studio..."
            className="text-gray-400"
          />
        </div>
        <div className="hidden w-[320px] shrink-0 border-l border-white/10 p-4 lg:block 2xl:w-[340px]">
          <div className="space-y-3 rounded-lg border border-gray-700 bg-black/60 p-4">
            <Skeleton className="h-5 w-28 bg-zinc-800" />
            <Skeleton className="h-10 w-full bg-zinc-800" />
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-28 bg-zinc-800" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CmsDashboardSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-dvh w-full flex-col overflow-hidden bg-zinc-950 text-white lg:h-dvh"
    >
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="w-full shrink-0 space-y-3 border-b border-white/10 bg-black/50 p-4 lg:h-full lg:w-64 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
            <Skeleton className="h-9 w-9 rounded-lg bg-zinc-800" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-28 bg-zinc-800" />
              <Skeleton className="h-3 w-24 bg-zinc-800" />
            </div>
          </div>
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full bg-zinc-800" />
          ))}
        </div>
        <div className="min-w-0 flex-1 space-y-6 p-4 lg:overflow-hidden lg:p-6 xl:p-8">
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/40 p-5">
            <Skeleton className="h-8 w-72 max-w-full bg-zinc-800" />
            <Skeleton className="h-4 w-96 max-w-full bg-zinc-800" />
            <LoadingLabel
              label="Loading dashboard..."
              className="justify-start text-gray-400"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-24 bg-zinc-800" />
            ))}
          </div>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="grid gap-3 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-48 bg-zinc-800" />
              ))}
            </div>
            <div className="space-y-4">
              <Skeleton className="h-64 bg-zinc-800" />
              <Skeleton className="h-48 bg-zinc-800" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CmsLoginSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex h-dvh items-center justify-center bg-zinc-950 px-4"
    >
      <div className="w-full max-w-md space-y-4 rounded-lg border border-white/20 bg-black/60 p-6">
        <Skeleton className="mx-auto h-7 w-36 bg-zinc-800" />
        <Skeleton className="h-10 w-full bg-zinc-800" />
        <Skeleton className="h-10 w-full bg-zinc-800" />
        <Skeleton className="h-10 w-full bg-zinc-800" />
        <LoadingLabel label="Loading login..." className="text-gray-400" />
      </div>
    </div>
  );
}
