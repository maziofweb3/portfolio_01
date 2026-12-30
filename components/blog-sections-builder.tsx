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
  updateSectionHeadingId,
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
    onChange(updateSectionHeadingId(content, index, clean));
  };

  return (
    <div className="space-y-2 rounded-md border border-border bg-secondary/30 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-purple-400/50 bg-primary/10 px-1.5 font-mono text-[10px] font-bold text-primary">
          {index + 1}
        </span>
        <p className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
          {section.title}
        </p>
      </div>

      <div className="space-y-1">
        <Label className="text-[11px] text-muted-foreground">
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
          className="h-8 bg-card border-input font-mono text-xs text-foreground"
          placeholder="section-id"
          aria-label={`Section ${index + 1} ID`}
        />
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

  const canInsert = title.trim().length > 0 && Boolean(onInsert);

  const insertHeading = () => {
    if (!canInsert || !onInsert) return;
    onInsert(
      buildSectionHeading({
        level,
        title,
        id,
      })
    );
    toast.success("Section heading inserted at the cursor");
    setTitle("");
    setId("");
  };

  const previewId = slugifySectionId(id || title) || "section-id";

  return (
    <div className="rounded-lg border border-border bg-secondary/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground/90">
        <Layers className="h-4 w-4 text-primary" />
        Sections &amp; anchors
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Every top-level heading creates an article section. Give sections a
        stable ID for deep links. The public article uses these settings at
        runtime.
      </p>

      {sections.length === 0 ? (
        <p className="rounded border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
          Add a Markdown heading such as <code>## My section</code> or insert
          one below to start creating sections.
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

      <div className="space-y-3 rounded-md border border-border bg-secondary/30 p-3">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground/85">
          <Hash className="h-3.5 w-3.5 text-primary" />
          Insert an identified section heading
        </div>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_90px_90px]">
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">Heading</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-8 bg-card border-input text-xs text-foreground"
              placeholder="e.g. Pick a free model"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">Level</Label>
            <select
              value={level}
              onChange={(e) => setLevel(Number(e.target.value) as 2 | 3 | 4)}
              className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
              aria-label="Heading level"
            >
              <option value={2}>H2</option>
              <option value={3}>H3</option>
              <option value={4}>H4</option>
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">Section ID</Label>
            <Input
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="h-8 bg-card border-input font-mono text-xs text-foreground"
              placeholder={previewId}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <code className="rounded border border-border bg-card px-2 py-1 font-mono text-[10px] text-muted-foreground">
            {title.trim()
              ? buildSectionHeading({ level, title, id })
              : `## Heading {#${previewId}}`}
          </code>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={insertHeading}
          disabled={!canInsert}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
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
