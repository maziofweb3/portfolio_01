import {
  BookOpen,
  Eye,
  FileText,
  Globe,
  ImagePlus,
  Layers,
  List,
  ListOrdered,
  Save,
  Settings,
  Terminal,
} from "lucide-react";

const guideItems = [
  {
    icon: FileText,
    title: "Posts sidebar",
    description:
      "Pick an article or create a new one. The dots show published (green) or draft (yellow); duplicate, reorder or delete from the editor header.",
  },
  {
    icon: FileText,
    title: "Markdown content",
    description:
      "Write the article body with headings, lists, links, tables, quotes, images and fenced code blocks.",
  },
  {
    icon: Layers,
    title: "Choice Tabs",
    description:
      "Build clickable OS or tool-choice tabs. Each tab keeps its own Markdown and code; only the selected tab shows on the public article.",
  },
  {
    icon: ListOrdered,
    title: "Steps",
    description:
      "Build an ordered list of steps with optional titles. Numbers are generated automatically on the article, so never type them into the title. You can add, remove and reorder steps, and insert the whole block at your cursor.",
  },
  {
    icon: Terminal,
    title: "Command Block",
    description:
      "Insert a copyable command with an optional label and language. It renders with a Copy button on the article.",
  },
  {
    icon: ImagePlus,
    title: "Media Library",
    description:
      "Upload images to Cloudinary, preview thumbnails, edit alt text, and insert an image at your cursor. Images render inline in the article flow; keep alt text specific to the image.",
  },
  {
    icon: Layers,
    title: "Sections & anchors",
    description:
      "Every H2-H4 heading starts a section. Give each one a stable ID for deep links. You can also insert an identified section heading like `## Heading {#my-id}` at the cursor.",
  },
  {
    icon: List,
    title: "Reading tools",
    description:
      "The published article gets a right-side Table of Contents built from its H2-H4 sections, scrollspy highlighting for the section in view, and a top reading progress bar. Toggle each one in Settings & Cover; both are on by default.",
  },
  {
    icon: Eye,
    title: "Live Preview",
    description:
      "See the article exactly as readers will, including tabs, images, formatting, copy buttons, the Table of Contents and reading progress before you save.",
  },
  {
    icon: Settings,
    title: "Settings & Cover",
    description:
      "Set category, author, read time, publish date, tags, cover image, published/featured status, and toggle the Table of Contents and reading progress bar.",
  },
  {
    icon: Globe,
    title: "SEO",
    description:
      "Override the search title and description and preview how the result could look in search.",
  },
  {
    icon: Globe,
    title: "X Sharing",
    description:
      "Paste the X announcement post URL and optional quote text. The blog share button then offers Like, Repost and Quote actions, plus WhatsApp sharing.",
  },
  {
    icon: FileText,
    title: "Blog page settings",
    description:
      "Change the heading and intro text shown on the public /blog listing page.",
  },
  {
    icon: Save,
    title: "Save Blog",
    description:
      "Validates every post and saves everything to Supabase. Drafts stay hidden from the public blog.",
  },
];

export function BlogEditorGuide() {
  return (
    <details className="mb-5 rounded-lg border border-border bg-card px-4 py-3 text-foreground/85">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 text-sm font-medium text-foreground">
        <BookOpen className="h-4 w-4 text-primary" />
        Editor guide: what every tool does
        <span className="text-[11px] font-normal text-muted-foreground">
          (click to expand)
        </span>
      </summary>
      <div className="mt-3 grid gap-x-6 gap-y-2.5 md:grid-cols-2 xl:grid-cols-3">
        {guideItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-2">
              <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground/90">
                  {item.title}:
                </span>{" "}
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </details>
  );
}
