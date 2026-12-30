"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Layers, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ChoiceOption = {
  id: string;
  label: string;
  content: string;
};

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function createOption(label = "", content = ""): ChoiceOption {
  return { id: makeId(), label, content };
}

function cleanLabel(value: string) {
  return value.replace(/[\[\]\r\n]/g, " ").replace(/\s+/g, " ").trim();
}

const TABS_SYNTAX_NOTE =
    "Use Markdown inside every tab: paragraphs, lists, images and fenced code blocks all work. Commands inside tabs still get Copy buttons on the published article.";

export function BlogChoiceTabsBuilder({
  onInsert,
}: {
  onInsert: (snippet: string) => void;
}) {
  const [groupLabel, setGroupLabel] = useState("");
  const [options, setOptions] = useState<ChoiceOption[]>([
    createOption(),
    createOption(),
  ]);

  const usableOptions = options.filter((option) => option.content.trim());
  const canInsert = usableOptions.length >= 2;

  const updateOption = (
    id: string,
    field: "label" | "content",
    value: string
  ) => {
    setOptions((prev) =>
      prev.map((option) =>
        option.id === id ? { ...option, [field]: value } : option
      )
    );
  };

  const addOption = () => {
    setOptions((prev) => [...prev, createOption()]);
  };

  const removeOption = (id: string) => {
    setOptions((prev) =>
      prev.length <= 2 ? prev : prev.filter((option) => option.id !== id)
    );
  };

  const moveOption = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= options.length) return;
    setOptions((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const reset = () => {
    setGroupLabel("");
    setOptions([createOption(), createOption()]);
  };

  const insertTabs = () => {
    if (!canInsert) return;

    const title = cleanLabel(groupLabel);
    const tabs = usableOptions
      .map((option, index) => {
        const label = cleanLabel(option.label) || `Option ${index + 1}`;
        const content = option.content.trim();
        return `:::tab[${label}]\n${content}\n:::`;
      })
      .join("\n\n");

    const snippet = `::::tabs${title ? `[${title}]` : ""}\n${tabs}\n::::`;
    onInsert(snippet);
    toast.success("Choice tabs inserted at the cursor");
  };

  return (
    <div className="rounded-lg border border-border bg-secondary/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground/90">
        <Layers className="h-4 w-4 text-primary" />
        Choice Tabs
      </div>
      <p className="text-xs text-muted-foreground">
        For choices that change the tutorial flow, like Linux / macOS /
        Windows or npm / pnpm / bun. Readers click a tab and only that content
        is shown. {TABS_SYNTAX_NOTE}
      </p>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">
            Group label (optional)
          </Label>
          <Input
            value={groupLabel}
            onChange={(e) => setGroupLabel(e.target.value)}
            className="bg-background border-input text-foreground"
            placeholder="e.g. Choose your operating system"
          />
        </div>
        <p className="text-[11px] text-muted-foreground md:max-w-[230px] md:text-right">
          Shown as a small heading above the tabs and used for screen readers.
        </p>
      </div>

      <div className="space-y-3">
        {options.map((option, index) => (
          <div
            key={option.id}
            className="rounded-md border border-border bg-secondary/30 p-3 space-y-2"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-sky-700 dark:text-sky-300">
                Tab {index + 1}
              </span>
              <Input
                value={option.label}
                onChange={(e) =>
                  updateOption(option.id, "label", e.target.value)
                }
                className="h-8 min-w-[150px] flex-1 bg-card border-input text-xs text-foreground"
                placeholder={
                  index === 0
                    ? "Label (e.g. Linux)"
                    : index === 1
                      ? "Label (e.g. macOS)"
                      : "Label (e.g. Windows)"
                }
                aria-label={`Tab ${index + 1} label`}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => moveOption(index, -1)}
                disabled={index === 0}
                className="h-8 w-8 p-0 border-border bg-background text-foreground hover:bg-secondary"
                title="Move tab left"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => moveOption(index, 1)}
                disabled={index === options.length - 1}
                className="h-8 w-8 p-0 border-border bg-background text-foreground hover:bg-secondary"
                title="Move tab right"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => removeOption(option.id)}
                disabled={options.length <= 2}
                className="h-8 w-8 p-0"
                title="Remove tab"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
            <Textarea
              value={option.content}
              onChange={(e) =>
                updateOption(option.id, "content", e.target.value)
              }
              rows={3}
              className="bg-background border-input text-foreground font-mono text-xs leading-relaxed"
              placeholder={`Markdown for this tab...\n\nExample:\n\n\`\`\`bash\ncurl -fsSL https://opencode.ai/v2/install | bash\n\`\`\``}
              aria-label={`Tab ${index + 1} content`}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={addOption}
          className="border-border bg-background text-foreground hover:bg-secondary"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Add Tab
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={insertTabs}
          disabled={!canInsert}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          title={
            canInsert
              ? "Insert tabs at the cursor"
              : "Add content to at least two tabs first"
          }
        >
          <Layers className="h-4 w-4 mr-1.5" />
          Insert Tabs at Cursor
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={reset}
          className="border-border bg-background text-foreground hover:bg-secondary"
        >
          Clear
        </Button>
        {!canInsert && (
          <span className="text-[11px] text-amber-600 dark:text-amber-400">
            Add content to at least two tabs to enable insertion.
          </span>
        )}
      </div>
    </div>
  );
}
