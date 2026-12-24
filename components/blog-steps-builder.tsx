"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ListOrdered,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type StepItem = {
  id: string;
  title: string;
  content: string;
};

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function createStep(title = "", content = ""): StepItem {
  return { id: makeId(), title, content };
}

function cleanLabel(value: string) {
  return value.replace(/[\[\]\r\n]/g, " ").replace(/\s+/g, " ").trim();
}

export function BlogStepsBuilder({
  onInsert,
}: {
  onInsert: (snippet: string) => void;
}) {
  const [groupLabel, setGroupLabel] = useState("");
  const [steps, setSteps] = useState<StepItem[]>([
    createStep(),
    createStep(),
  ]);

  const usableSteps = steps.filter((step) => step.content.trim());
  const canInsert = usableSteps.length >= 1;

  const updateStep = (
    id: string,
    field: "title" | "content",
    value: string
  ) => {
    setSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, [field]: value } : step))
    );
  };

  const addStep = () => {
    setSteps((prev) => [...prev, createStep()]);
  };

  const removeStep = (id: string) => {
    setSteps((prev) =>
      prev.length <= 1 ? prev : prev.filter((step) => step.id !== id)
    );
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const reset = () => {
    setGroupLabel("");
    setSteps([createStep(), createStep()]);
  };

  const insertSteps = () => {
    if (!canInsert) return;

    const title = cleanLabel(groupLabel);
    const blocks = usableSteps
      .map((step) => {
        const stepTitle = cleanLabel(step.title);
        const content = step.content.trim();
        return `:::step${stepTitle ? `[${stepTitle}]` : ""}\n${content}\n:::`;
      })
      .join("\n\n");

    const snippet = `::::steps${title ? `[${title}]` : ""}\n${blocks}\n::::`;
    onInsert(snippet);
    toast.success("Steps inserted at the cursor");
  };

  return (
    <div className="rounded-lg border border-gray-700 bg-black/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-gray-200">
        <ListOrdered className="h-4 w-4 text-blue-400" />
        Steps
      </div>
      <p className="text-xs text-gray-400">
        For ordered instructions. Numbers are added automatically on the
        published article, so write only the step title and body. Markdown,
        code blocks, images and choice tabs all work inside a step.
      </p>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="space-y-1">
          <Label className="text-xs text-gray-400">
            Steps heading (optional)
          </Label>
          <Input
            value={groupLabel}
            onChange={(e) => setGroupLabel(e.target.value)}
            className="bg-black/50 border-gray-600 text-white"
            placeholder="e.g. Set up a free model"
          />
        </div>
        <p className="text-[11px] text-gray-500 md:max-w-[230px] md:text-right">
          Shown above the numbered list. Leave blank to start straight at step
          1.
        </p>
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className="rounded-md border border-gray-700 bg-black/30 p-3 space-y-2"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-blue-400/60 bg-blue-500/10 px-2 font-mono text-[11px] font-bold text-blue-300">
                {index + 1}
              </span>
              <Input
                value={step.title}
                onChange={(e) =>
                  updateStep(step.id, "title", e.target.value)
                }
                className="h-8 min-w-[150px] flex-1 bg-black/50 border-gray-600 text-xs text-white"
                placeholder="Step title (optional, e.g. Pick a free model)"
                aria-label={`Step ${index + 1} title`}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => moveStep(index, -1)}
                disabled={index === 0}
                className="h-8 w-8 p-0 bg-black/50 border-gray-600 text-white hover:bg-black/70"
                title="Move step up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => moveStep(index, 1)}
                disabled={index === steps.length - 1}
                className="h-8 w-8 p-0 bg-black/50 border-gray-600 text-white hover:bg-black/70"
                title="Move step down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => removeStep(step.id)}
                disabled={steps.length <= 1}
                className="h-8 w-8 p-0"
                title="Remove step"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
            <Textarea
              value={step.content}
              onChange={(e) =>
                updateStep(step.id, "content", e.target.value)
              }
              rows={3}
              className="bg-black/50 border-gray-600 text-white font-mono text-xs leading-relaxed"
              placeholder={`Markdown for this step...\n\nExample:\n\n\`\`\`bash\nopencode auth login opencode\n\`\`\``}
              aria-label={`Step ${index + 1} content`}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={addStep}
          className="bg-black/50 border-gray-600 text-white hover:bg-black/70"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Add Step
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={insertSteps}
          disabled={!canInsert}
          className="bg-purple-600 hover:bg-purple-700"
          title={
            canInsert
              ? "Insert steps at the cursor"
              : "Add content to at least one step first"
          }
        >
          <ListOrdered className="h-4 w-4 mr-1.5" />
          Insert Steps at Cursor
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={reset}
          className="bg-black/50 border-gray-600 text-white hover:bg-black/70"
        >
          Clear
        </Button>
        {!canInsert && (
          <span className="text-[11px] text-yellow-400">
            Add content to at least one step to enable insertion.
          </span>
        )}
      </div>
    </div>
  );
}

export default BlogStepsBuilder;
