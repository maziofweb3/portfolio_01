"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo } from "react";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  ImageIcon,
  Loader2,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/ui/loading-button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function CmsPageHeader({
  eyebrow,
  title,
  description,
  publicHref,
  publicLabel = "View live page",
  formId,
  loading,
  saveLabel = "Save Changes",
  dirty,
  onReset,
  extraActions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  publicHref?: string;
  publicLabel?: string;
  formId?: string;
  loading: boolean;
  saveLabel?: string;
  dirty?: boolean;
  onReset?: () => void;
  extraActions?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-white/10 bg-zinc-950/90 backdrop-blur-md">
      <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 border-gray-700 bg-black/50 text-gray-300 hover:bg-white/10 hover:text-white"
          >
            <Link href="/cms">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Overview</span>
            </Link>
          </Button>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-purple-300">
              {eyebrow}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-lg font-bold text-white sm:text-xl">
                {title}
              </h1>
              {dirty && (
                <span className="rounded border border-yellow-500/30 bg-yellow-500/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-yellow-300">
                  Unsaved changes
                </span>
              )}
            </div>
            {description && (
              <p className="hidden max-w-2xl truncate text-[11px] text-gray-400 sm:block">
                {description}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {extraActions}
          {publicHref && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 border-gray-700 bg-black/50 text-gray-300 hover:bg-white/10 hover:text-white"
            >
              <Link href={publicHref} target="_blank">
                {publicLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
          {dirty && onReset && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onReset}
              disabled={loading}
              className="h-8 border-gray-700 bg-black/50 text-gray-300 hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
          <LoadingButton
            type={formId ? "submit" : "button"}
            form={formId}
            loading={loading}
            loadingText="Saving..."
            className="h-8 bg-purple-600 px-3 hover:bg-purple-700"
          >
            <Save className="h-3.5 w-3.5" />
            {saveLabel}
          </LoadingButton>
        </div>
      </div>
    </header>
  );
}

export function CmsSectionCard({
  title,
  description,
  icon: Icon,
  actions,
  children,
  className,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("border-gray-700 bg-black/50 backdrop-blur-sm", className)}>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 border-b border-white/5 pb-4">
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2 text-base text-white">
            {Icon && <Icon className="h-4 w-4 text-purple-300" />}
            {title}
          </CardTitle>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-gray-400">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </CardHeader>
      <CardContent className="space-y-4 pt-5">{children}</CardContent>
    </Card>
  );
}

export function CmsField({
  label,
  htmlFor,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={htmlFor} className="text-gray-300">
          {label}
          {required && <span className="ml-0.5 text-purple-400">*</span>}
        </Label>
      </div>
      {children}
      {hint && <p className="text-[11px] leading-relaxed text-gray-500">{hint}</p>}
    </div>
  );
}

export const cmsInputClass =
  "border-gray-600 bg-black/50 text-white placeholder:text-gray-600 focus-visible:ring-purple-500";

const iconButtonClass =
  "h-8 w-8 shrink-0 border-gray-700 bg-black/40 p-0 text-gray-300 hover:border-gray-500 hover:bg-white/10 hover:text-white";

export function CmsItemActions({
  label,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
  disabled,
}: {
  label: string;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate?: () => void;
  onRemove: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onMoveUp}
        disabled={disabled || index === 0}
        className={iconButtonClass}
        title={`Move ${label} up`}
        aria-label={`Move ${label} up`}
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onMoveDown}
        disabled={disabled || index === total - 1}
        className={iconButtonClass}
        title={`Move ${label} down`}
        aria-label={`Move ${label} down`}
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </Button>
      {onDuplicate && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onDuplicate}
          disabled={disabled}
          className={iconButtonClass}
          title={`Duplicate ${label}`}
          aria-label={`Duplicate ${label}`}
        >
          <Copy className="h-3.5 w-3.5" />
        </Button>
      )}
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onRemove}
        disabled={disabled}
        className="h-8 w-8 shrink-0 border-red-500/30 bg-red-500/10 p-0 text-red-300 hover:border-red-400 hover:bg-red-500/20 hover:text-red-200"
        title={`Remove ${label}`}
        aria-label={`Remove ${label}`}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

export function CmsTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<{ id: T; label: string; icon?: ReactNode; count?: number }>;
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Editor sections"
      className="flex flex-wrap gap-2"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition ${
            active === tab.id
              ? "border-purple-500 bg-purple-500/15 text-white"
              : "border-gray-700 bg-black/30 text-gray-400 hover:border-gray-500 hover:text-white"
          }`}
        >
          {tab.icon}
          {tab.label}
          {typeof tab.count === "number" && (
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-gray-300">
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function CmsPreviewPanel({
  title = "Live Preview",
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "border-gray-700 bg-black/50 backdrop-blur-sm",
        className
      )}
    >
      <CardHeader className="border-b border-white/5 pb-3">
        <CardTitle className="flex items-center gap-2 text-sm text-white">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {title}
        </CardTitle>
        {description && (
          <p className="text-xs leading-relaxed text-gray-400">{description}</p>
        )}
      </CardHeader>
      <CardContent className="p-4">{children}</CardContent>
    </Card>
  );
}

export function useObjectUrl(file: File | null) {
  const objectUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file]
  );

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  return objectUrl;
}

export function CmsImageField({
  id,
  label,
  hint,
  currentUrl,
  alt,
  file,
  onFileChange,
  remove,
  onRemove,
  onUndoRemove,
  removeLabel = "Remove image",
  disabled,
}: {
  id: string;
  label: string;
  hint?: string;
  currentUrl?: string;
  alt?: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  remove: boolean;
  onRemove: () => void;
  onUndoRemove: () => void;
  removeLabel?: string;
  disabled?: boolean;
}) {
  const objectUrl = useObjectUrl(file);
  const previewUrl = objectUrl || (!remove ? currentUrl : undefined);

  return (
    <div className="space-y-3">
      <Label htmlFor={id} className="text-gray-300">
        {label}
      </Label>

      {previewUrl ? (
        <div className="relative overflow-hidden rounded-md border border-gray-700 bg-black/40">
          <img
            src={previewUrl}
            alt={alt || label}
            className="h-44 w-full object-contain"
          />
          <div className="flex items-center justify-between gap-2 border-t border-gray-700 bg-black/60 px-3 py-2">
            <span className="truncate font-mono text-[10px] text-gray-400">
              {file ? `Selected: ${file.name}` : currentUrl}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onRemove}
              disabled={disabled}
              className="h-7 border-red-500/30 bg-red-500/10 px-2 text-[11px] text-red-300 hover:bg-red-500/20"
            >
              <X className="h-3 w-3" />
              {removeLabel}
            </Button>
          </div>
        </div>
      ) : remove ? (
        <div className="flex items-center justify-between gap-2 rounded-md border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-300">
          <span>Current image will be removed on save.</span>
          <button
            type="button"
            onClick={onUndoRemove}
            className="underline hover:text-yellow-200"
          >
            Undo
          </button>
        </div>
      ) : (
        <div className="flex h-32 items-center justify-center gap-2 rounded-md border border-dashed border-gray-700 bg-black/30 text-xs text-gray-500">
          <ImageIcon className="h-4 w-4" />
          No image selected
        </div>
      )}

      <label
        htmlFor={id}
        className={cn(
          "flex cursor-pointer items-center justify-between gap-2 rounded-md border border-dashed border-gray-600 bg-black/30 px-3 py-2 text-xs text-gray-300 transition hover:border-purple-500/50 hover:bg-purple-500/5",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        <span className="flex items-center gap-2">
          <Upload className="h-3.5 w-3.5 text-purple-300" />
          {file ? file.name : "Choose an image to upload"}
        </span>
        <span className="rounded border border-gray-600 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-gray-400">
          Browse
        </span>
        <input
          id={id}
          type="file"
          accept="image/*"
          disabled={disabled}
          onChange={(event) => {
            onFileChange(event.target.files?.[0] || null);
            event.currentTarget.value = "";
          }}
          className="sr-only"
        />
      </label>

      {hint && <p className="text-[11px] leading-relaxed text-gray-500">{hint}</p>}
    </div>
  );
}

export function CmsSaveStatus({
  saving,
  savedAt,
  dirty,
}: {
  saving: boolean;
  savedAt: number | null;
  dirty: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-1.5 font-mono text-[11px] text-gray-500"
    >
      {saving ? (
        <>
          <Loader2 className="h-3 w-3 animate-spin text-purple-300" />
          Saving changes...
        </>
      ) : dirty ? (
        <>
          <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
          Unsaved changes
        </>
      ) : savedAt ? (
        <>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Saved
        </>
      ) : (
        <>
          <span className="h-1.5 w-1.5 rounded-full bg-gray-600" />
          Up to date
        </>
      )}
    </div>
  );
}

export function CmsLockPanel({
  open,
  onToggleOpen,
  locks,
  labels,
  onToggle,
}: {
  open: boolean;
  onToggleOpen: () => void;
  locks: Record<string, boolean>;
  labels: Array<{ key: string; label: string }>;
  onToggle: (key: string) => void;
}) {
  const lockedCount = labels.filter((item) => locks[item.key]).length;

  return (
    <Card className="border-gray-700 bg-black/40">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div>
          <p className="text-sm font-semibold text-white">
            Advanced: partial update controls
          </p>
          <p className="text-xs text-gray-400">
            Lock fields you do not want to overwrite. Locked fields keep their
            current stored value.
          </p>
        </div>
        <span className="shrink-0 rounded border border-gray-700 bg-black/40 px-2 py-1 font-mono text-[10px] text-gray-400">
          {lockedCount} locked · {open ? "Hide" : "Show"}
        </span>
      </button>
      {open && (
        <CardContent className="grid gap-2 border-t border-white/5 pt-4 sm:grid-cols-2">
          {labels.map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-gray-800 bg-black/30 px-3 py-2 text-xs text-gray-300"
            >
              <span className="flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    locks[item.key] ? "bg-red-400" : "bg-emerald-400"
                  }`}
                />
                {item.label}
              </span>
              <Switch
                checked={!!locks[item.key]}
                onCheckedChange={() => onToggle(item.key)}
                aria-label={`Lock ${item.label}`}
              />
            </label>
          ))}
        </CardContent>
      )}
    </Card>
  );
}

export function CmsEmptyState({
  icon: Icon = ImageIcon,
  title,
  description,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-700 bg-black/20 px-4 py-10 text-center">
      <Icon className="h-6 w-6 text-gray-600" />
      <p className="text-sm font-medium text-gray-300">{title}</p>
      {description && (
        <p className="max-w-sm text-xs text-gray-500">{description}</p>
      )}
    </div>
  );
}
