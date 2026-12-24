import {
  BookOpen,
  Eye,
  FileText,
  Globe,
  ImagePlus,
  Layers,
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
      "Upload images to Cloudinary, preview thumbnails, edit alt text, and insert an image at your cursor. Images under a heading automatically become side media. Put each image directly under the heading it illustrates, and keep its alt text and caption specific to that section.",
  },
  {
    icon: Layers,
    title: "Sections & snap",
    description:
      "Every H2-H4 heading starts a section. Give each one a stable ID for links and toggle Snap scroll per section. The public article snaps between sections while reading. You can also insert an identified section heading like `## Heading {#my-id .snap}` at the cursor.",
  },
  {
    icon: ImagePlus,
    title: "Side media (scrollytelling)",
    description:
      'Each section with images shows them in a sticky rail on the left or right as readers scroll, alternating sides. Use the placement picker (Auto side, Left, Right, Inline) or wrap an image in :::media{side="left"} ... :::. As media slides in, the section text visibly slides away to the opposite side, and when a media rail scrolls out of view it disappears so the text centers again.',
  },
  {
    icon: Eye,
    title: "Live Preview",
    description:
      "See the article exactly as readers will, including tabs, images, formatting and copy buttons before you save.",
  },
  {
    icon: Settings,
    title: "Settings & Cover",
    description:
      "Set category, author, read time, publish date, tags, cover image, and published/featured status.",
  },
  {
    icon: Globe,
    title: "SEO",
    description:
      "Override the search title and description and preview how the result could look in search.",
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
    <details
      open
      className="mb-5 rounded-lg border border-gray-700 bg-black/60 px-4 py-3 text-gray-300"
    >
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 text-sm font-medium text-white">
        <BookOpen className="h-4 w-4 text-blue-400" />
        Editor guide: what every tool does
        <span className="text-[11px] font-normal text-gray-500">
          (click to collapse)
        </span>
      </summary>
      <div className="mt-3 grid gap-x-6 gap-y-2.5 md:grid-cols-2 xl:grid-cols-3">
        {guideItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-2">
              <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-300" />
              <p className="text-xs leading-relaxed text-gray-400">
                <span className="font-semibold text-gray-200">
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
