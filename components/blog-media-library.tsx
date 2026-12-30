"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { CornerDownLeft, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MediaItem } from "@/lib/validation/content";

type BlogMediaLibraryProps = {
  media: MediaItem[];
  onChange: (media: MediaItem[]) => void;
  onInsert: (markdown: string) => void;
};

export function BlogMediaLibrary({
  media,
  onChange,
  onInsert,
}: BlogMediaLibraryProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const uploaded: MediaItem[] = [];

    try {
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);
        const response = await fetch("/api/cms/blog/media", {
          method: "POST",
          body,
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || `Failed to upload ${file.name}`);
        }
        uploaded.push({
          url: data.url,
          alt: data.alt || file.name,
          filename: data.filename || file.name,
          type: "image",
        });
      }

      onChange([...media, ...uploaded]);
      toast.success(
        uploaded.length === 1
          ? "Image uploaded"
          : `${uploaded.length} images uploaded`
      );
    } catch (error) {
      if (uploaded.length > 0) {
        onChange([...media, ...uploaded]);
      }
      toast.error("Upload failed", {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const updateAlt = (index: number, alt: string) => {
    onChange(
      media.map((item, i) => (i === index ? { ...item, alt } : item))
    );
  };

  const removeMedia = (index: number) => {
    onChange(media.filter((_, i) => i !== index));
  };

  const insertMedia = (item: MediaItem) => {
    const alt = (item.alt || item.filename || "Blog image").replace(/]/g, "\\]");
    onInsert(`![${alt}](${item.url})`);
  };

  return (
    <div className="space-y-4" aria-busy={uploading}>
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <ImagePlus className="h-4 w-4 text-primary" />
          Media Library
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Upload images, preview them, then insert them at your cursor in the
          article. Images render inline in the normal article flow.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <Button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
      >
        {uploading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Upload className="mr-2 h-4 w-4" />
        )}
        {uploading ? "Uploading..." : "Upload Images"}
      </Button>

      {media.length === 0 ? (
        <div className="rounded-md border border-dashed border-border bg-secondary/30 px-3 py-8 text-center text-xs text-muted-foreground">
          No images uploaded for this post yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {media.map((item, index) => (
            <div
              key={`${item.url}-${index}`}
              className="overflow-hidden rounded-md border border-border bg-secondary/40"
            >
              <div className="relative h-20 w-full bg-card">
                <Image
                  src={item.url}
                  alt={item.alt || item.filename || "Uploaded image"}
                  fill
                  unoptimized
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-1.5 p-2">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">
                    Alt text
                  </Label>
                  <Input
                    value={item.alt}
                    onChange={(e) => updateAlt(index, e.target.value)}
                    className="h-7 bg-card border-input px-2 text-[10px] text-foreground"
                    placeholder="Describe the image"
                  />
                </div>
                {item.filename && (
                  <p
                    className="truncate font-mono text-[9px] text-muted-foreground"
                    title={item.filename}
                  >
                    {item.filename}
                  </p>
                )}
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => insertMedia(item)}
                    className="h-7 flex-1 bg-primary text-primary-foreground px-2 text-[10px] hover:bg-primary/90"
                    title="Insert at cursor"
                  >
                    <CornerDownLeft className="mr-1 h-3 w-3" />
                    Insert
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => removeMedia(index)}
                    className="h-7 w-7 p-0"
                    title="Remove from library"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
