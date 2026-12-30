"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Heart,
  Menu as MenuIcon,
  Quote,
  Repeat2,
  Share2,
} from "lucide-react";
import { useUiTheme } from "@/components/ui-theme-provider";

type BlogShareProps = {
  title: string;
  url: string;
  xPostUrl?: string;
  quoteText?: string;
  mention?: string;
};

function XIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function xPostId(value?: string) {
  if (!value) return "";
  const match = value.match(/(?:x\.com|twitter\.com)\/[^/]+\/status\/(\d+)/);
  return match?.[1] || "";
}

function withMention(text: string, mention: string) {
  if (!mention) return text;
  const handle = mention.startsWith("@") ? mention : `@${mention}`;
  return text.toLowerCase().includes(handle.toLowerCase())
    ? text
    : `${text} ${handle}`;
}

export default function BlogShare({
  title,
  url,
  xPostUrl = "",
  quoteText = "",
  mention = "@tweetSomto",
}: BlogShareProps) {
  const { isEditorial } = useUiTheme();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const postId = xPostId(xPostUrl);
  const rawTweetUrl = xPostUrl.trim();

  const likeUrl = postId
    ? `https://x.com/intent/like?tweet_id=${postId}`
    : "";
  const repostUrl = postId
    ? `https://x.com/intent/retweet?tweet_id=${postId}`
    : "";

  const quoteCopy = withMention(
    quoteText.trim() || `${title}: new post up on my blog.`,
    mention
  );
  const quoteUrl = postId
    ? `https://x.com/intent/post?text=${encodeURIComponent(
        quoteCopy
      )}&url=${encodeURIComponent(rawTweetUrl)}`
    : `https://x.com/intent/post?text=${encodeURIComponent(
        quoteCopy
      )}&url=${encodeURIComponent(url)}`;

  const shareUrl = postId
    ? `https://x.com/intent/post?text=${encodeURIComponent(
        withMention(`${title}`, mention)
      )}&url=${encodeURIComponent(rawTweetUrl)}`
    : `https://x.com/intent/post?text=${encodeURIComponent(
        withMention(title, mention)
      )}&url=${encodeURIComponent(url)}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${title} ${url}`
  )}`;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (isEditorial) {
    const editorialAction =
      "inline-flex h-9 items-center gap-2 rounded-md border border-border bg-secondary/45 px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
    const editorialItem =
      "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none";

    return (
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={editorialAction}
          aria-label="Share this article on WhatsApp"
        >
          <WhatsAppIcon className="h-3.5 w-3.5 text-muted-foreground" />
          WhatsApp
        </a>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className={editorialAction}
            aria-haspopup="menu"
            aria-expanded={open}
          >
            <XIcon className="h-3.5 w-3.5 text-muted-foreground" />
            Share on X
            <ChevronDown
              className="h-3.5 w-3.5 text-muted-foreground"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>

          {open && (
            <div
              role="menu"
              aria-label="Share on X"
              className="absolute left-0 top-full z-30 mt-2 w-56 rounded-xl border border-border bg-popover p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-none"
            >
              {postId ? (
                <>
                  <a
                    href={likeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className={editorialItem}
                    onClick={() => setOpen(false)}
                  >
                    <Heart
                      className="h-4 w-4 text-muted-foreground"
                      strokeWidth={1.5}
                    />
                    Like the post
                  </a>
                  <a
                    href={repostUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className={editorialItem}
                    onClick={() => setOpen(false)}
                  >
                    <Repeat2
                      className="h-4 w-4 text-muted-foreground"
                      strokeWidth={1.5}
                    />
                    Repost on X
                  </a>
                  <a
                    href={quoteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className={editorialItem}
                    onClick={() => setOpen(false)}
                  >
                    <Quote
                      className="h-4 w-4 text-muted-foreground"
                      strokeWidth={1.5}
                    />
                    Quote on X
                  </a>
                  <a
                    href={rawTweetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className={editorialItem}
                    onClick={() => setOpen(false)}
                  >
                    <XIcon className="h-4 w-4 text-muted-foreground" />
                    Open the X post
                  </a>
                </>
              ) : (
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  className={editorialItem}
                  onClick={() => setOpen(false)}
                >
                  <Share2
                    className="h-4 w-4 text-muted-foreground"
                    strokeWidth={1.5}
                  />
                  Compose a post on X
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const actionClass =
    "inline-flex h-9 items-center gap-2 rounded-md border-2 border-border bg-card px-3 font-mono text-xs uppercase tracking-wider text-card-foreground transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
  const menuItemClass =
    "flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-card-foreground transition hover:bg-primary/10 hover:text-primary focus-visible:bg-primary/10 focus-visible:outline-none";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${actionClass} hover:border-emerald-500 hover:text-emerald-400`}
        aria-label="Share this article on WhatsApp"
      >
        <WhatsAppIcon className="h-4 w-4" />
        WhatsApp
      </a>

      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className={actionClass}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <XIcon className="h-3.5 w-3.5" />
          Share on X
          <MenuIcon className="h-3.5 w-3.5 opacity-70" />
        </button>

        {open && (
          <div
            role="menu"
            aria-label="Share on X"
            className="absolute left-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-md border-2 border-border bg-card py-1 shadow-xl"
          >
            {postId ? (
              <>
                <a
                  href={likeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  className={menuItemClass}
                  onClick={() => setOpen(false)}
                >
                  <Heart className="h-4 w-4 text-rose-400" />
                  Like the post
                </a>
                <a
                  href={repostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  className={menuItemClass}
                  onClick={() => setOpen(false)}
                >
                  <Repeat2 className="h-4 w-4 text-emerald-400" />
                  Repost on X
                </a>
                <a
                  href={quoteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  className={menuItemClass}
                  onClick={() => setOpen(false)}
                >
                  <Quote className="h-4 w-4 text-primary" />
                  Quote on X
                </a>
                <a
                  href={rawTweetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  className={menuItemClass}
                  onClick={() => setOpen(false)}
                >
                  <XIcon className="h-4 w-4" />
                  Open the X post
                </a>
              </>
            ) : (
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                className={menuItemClass}
                onClick={() => setOpen(false)}
              >
                <Share2 className="h-4 w-4" />
                Compose a post on X
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
