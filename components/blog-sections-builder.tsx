"use client";

import { useMemo, useState } from "react";
import { Hash, Layers, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  buildSectionHeading,
  parseBlogArticle,
  slugifySectionId,
  updateSectionHeadingAttributes,
  type BlogArticleSection,
} from "@/lib/blog-sections";

type BlogSectionsBuilderProps = {
  content: string;
  onChange: (content: string) => void;
  onInsert?: (snippet: string) => void;
};

function SectionRow({
  section,
  index,
  content,
  onChange,
}: {
  section: BlogArticleSection;
  index: number;
  content: string;
  onChange: (content: string) => void;
}) {
  const [idDraft, setIdDraft] = useState(section.id);

  const commitId = () => {
    const clean = slugifySectionId(idDraft) || section.id;
    setIdDraft(clean);
    if (clean === section.id) return;
    onChange(
      updateSectionHeadingAttributes(content, index, {
        id: clean,
        snap: section.snap,
      })
    );
  };

  const toggleSnap = (next: boolean) => {
    onChange(
      updateSectionHeadingAttributes(content, index, {
        id: section.id,
        snap: next,
      })
    );
  };

  const mediaLabel = section.media.length
    ? `${section.side === "left" ? "Left" : "Right"} side media`
    : "Centered";

  return (
    <div className="space-y-2 rounded-md border border-gray-700 bg-black/30 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-purple-400/50 bg-purple-500/10 px-1.5 font-mono text-[10px] font-bold text-purple-200">
          {index + 1}
        </span>
        <p className="min-w-0 flex-1 truncate text-xs font-medium text-white">
          {section.title}
        </p>
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] ${
            section.media.length
              ? "bg-blue-500/15 text-blue-300"
              : "bg-gray-800 text-gray-400"
          }`}
        >
          {mediaLabel}
        </span>
      </div>

      <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="space-y-1">
          <Label className="text-[11px] text-gray-400">
            Section ID (anchor used in the deployed article)
          </Label>
          <Input
            value={idDraft}
            onChange={(e) => setIdDraft(e.target.value)}
            onBlur={commitId}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitId();
              }
            }}
            className="h-8 bg-black/50 border-gray-600 font-mono text-xs text-white"
            placeholder="section-id"
            aria-label={`Section ${index + 1} ID`}
          />
        </div>
        <label className="flex h-8 items-center gap-2 text-xs text-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={section.snap}
            onChange={(e) => toggleSnap(e.target.checked)}
            className="h-4 w-4 accent-purple-600"
          />
          Snap scroll
        </label>
      </div>
    </div>
  );
}

export function BlogSectionsBuilder({
  content,
  onChange,
  onInsert,
}: BlogSectionsBuilderProps) {
  const parsed = useMemo(() => parseBlogArticle(content), [content]);
  const sections = parsed.sections;

  const [title, setTitle] = useState("");
  const [level, setLevel] = useState<2 | 3 | 4>(2);
  const [id, setId] = useState("");
  const [snap, setSnap] = useState(true);

  const canInsert = title.trim().length > 0 && Boolean(onInsert);

  const insertHeading = () => {
    if (!canInsert || !onInsert) return;
    onInsert(
      buildSectionHeading({
        level,
        title,
        id,
        snap,
      })
    );
    toast.success("Section heading inserted at the cursor");
    setTitle("");
    setId("");
  };

  const previewId = slugifySectionId(id || title) || "section-id";

  return (
    <div className="rounded-lg border border-gray-700 bg-black/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-gray-200">
        <Layers className="h-4 w-4 text-purple-400" />
        Sections &amp; snap
      </div>
      <p className="text-xs leading-relaxed text-gray-400">
        Every top-level heading creates an article section. Give sections a
        stable ID for links and choose which ones the page snaps to while
        scrolling. Sections without media still snap and stay centered. The
        public article uses these settings at runtime.
      </p>

      {sections.length === 0 ? (
        <p className="rounded border border-dashed border-gray-700 px-3 py-4 text-center text-xs text-gray-500">
          Add a Markdown heading such as <code>## My section</code> or insert
          one below to start creating snap sections.
        </p>
      ) : (
        <div className="space-y-2">
          {sections.map((section, index) => (
            <SectionRow
              key={`${section.id}-${index}`}
              section={section}
              index={index}
              content={content}
              onChange={onChange}
            />
          ))}
        </div>
      )}

      <div className="space-y-3 rounded-md border border-gray-800 bg-black/30 p-3">
        <div className="flex items-center gap-2 text-xs font-medium text-gray-300">
          <Hash className="h-3.5 w-3.5 text-purple-300" />
          Insert an identified section heading
        </div>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_90px_90px]">
          <div className="space-y-1">
            <Label className="text-[11px] text-gray-400">Heading</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-8 bg-black/50 border-gray-600 text-xs text-white"
              placeholder="e.g. Pick a free model"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-gray-400">Level</Label>
            <select
              value={level}
              onChange={(e) => setLevel(Number(e.target.value) as 2 | 3 | 4)}
              className="h-8 w-full rounded-md border border-gray-600 bg-black/50 px-2 text-xs text-white"
              aria-label="Heading level"
            >
              <option value={2}>H2</option>
              <option value={3}>H3</option>
              <option value={4}>H4</option>
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-gray-400">Section ID</Label>
            <Input
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="h-8 bg-black/50 border-gray-600 font-mono text-xs text-white"
              placeholder={previewId}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={snap}
              onChange={(e) => setSnap(e.target.checked)}
              className="h-4 w-4 accent-purple-600"
            />
            Snap scroll to this section
          </label>
          <code className="rounded border border-gray-700 bg-black/50 px-2 py-1 font-mono text-[10px] text-gray-400">
            {title.trim()
              ? buildSectionHeading({ level, title, id, snap })
              : `## Heading {#${previewId}${snap ? " .snap" : " .no-snap"}}`}
          </code>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={insertHeading}
          disabled={!canInsert}
          className="bg-purple-600 hover:bg-purple-700"
          title={
            canInsert
              ? "Insert the identified heading at the cursor"
              : "Enter a heading title first"
          }
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Insert Section Heading
        </Button>
      </div>
    </div>
  );
}

export default BlogSectionsBuilder;
