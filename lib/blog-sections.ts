export type BlogMediaSide = "left" | "right";

export type BlogSectionMedia = {
  url: string;
  alt: string;
  caption: string;
  side?: BlogMediaSide;
};

export type BlogArticleSection = {
  id: string;
  markdown: string;
  media: BlogSectionMedia[];
  side: BlogMediaSide | null;
};

export type ParsedBlogArticle = {
  intro: string;
  sections: BlogArticleSection[];
};

const HEADING_RE = /^(#{2,4})\s+/;
const IMAGE_LINE_RE =
  /^!\[((?:\\.|[^\]])*)\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)$/;
const MEDIA_OPEN_RE =
  /^:::\s*media(?:\{([^}]*)\})?(?:\[([^\]]*)\])?\s*$/i;
const DIRECTIVE_RE = /^(:{3,})\s*(.*)$/;
const CLOSING_DIRECTIVE_RE = /^:{3,}\s*$/;

function fenceMarker(line: string) {
  const match = line.match(/^\s{0,3}(`{3,}|~{3,})/);
  if (!match) return null;
  return { char: match[1][0], length: match[1].length };
}

function isClosingFence(line: string, fence: { char: string; length: number }) {
  const match = line.match(/^\s{0,3}(`{3,}|~{3,})\s*$/);
  return Boolean(
    match && match[1][0] === fence.char && match[1].length >= fence.length
  );
}

function unescapeAlt(value: string) {
  return value.replace(/\\([\\[\]])/g, "$1").trim();
}

function captionFromLine(line: string | undefined): string | null {
  if (!line) return null;
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("**") || trimmed.startsWith("__")) {
    return null;
  }
  const match = trimmed.match(/^\*(?!\*)([\s\S]+?)\*$/) ??
    trimmed.match(/^_(?!_)([\s\S]+?)_$/);
  if (!match) return null;
  const caption = match[1].replace(/\s+/g, " ").trim();
  return caption || null;
}

function parseMediaAttributes(raw?: string, label?: string) {
  const combined = `${raw ?? ""} ${label ?? ""}`.toLowerCase();
  const match = combined.match(
    /(?:side|placement|align)?\s*[=:]?\s*["']?(left|right|inline|center|auto)["']?/
  );
  const value = match?.[1];
  if (value === "left" || value === "right") {
    return { side: value as BlogMediaSide, inline: false };
  }
  if (value === "inline" || value === "center") {
    return { side: undefined, inline: true };
  }
  if (/\b(?:side|placement|align)\s*[=:]\s*["']?(left|right)["']?/.test(combined)) {
    const explicit = combined.match(
      /\b(?:side|placement|align)\s*[=:]\s*["']?(left|right)["']?/
    )?.[1];
    if (explicit === "left" || explicit === "right") {
      return { side: explicit as BlogMediaSide, inline: false };
    }
  }
  return { side: undefined, inline: false };
}

function cleanMarkdown(lines: string[]) {
  const output: string[] = [];
  for (const line of lines) {
    if (line.trim() === "" && output.length > 0 && output[output.length - 1].trim() === "") {
      continue;
    }
    output.push(line);
  }
  while (output.length > 0 && output[0].trim() === "") output.shift();
  while (output.length > 0 && output[output.length - 1].trim() === "") output.pop();
  return output.join("\n");
}

function splitTopLevelSections(content: string) {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const introLines: string[] = [];
  const rawSections: string[][] = [];
  let current: string[] | null = null;
  let fence: { char: string; length: number } | null = null;
  const directiveStack: number[] = [];

  for (const line of lines) {
    const target = current ?? introLines;

    if (fence) {
      target.push(line);
      if (isClosingFence(line, fence)) fence = null;
      continue;
    }

    const marker = fenceMarker(line);
    if (marker) {
      fence = marker;
      target.push(line);
      continue;
    }

    const directive = line.match(DIRECTIVE_RE);
    if (directive) {
      const count = directive[1].length;
      const rest = directive[2].trim();
      if (rest === "") {
        if (directiveStack.length > 0) {
          const index = directiveStack.lastIndexOf(count);
          if (index >= 0) directiveStack.length = index;
          else directiveStack.pop();
        }
      } else {
        directiveStack.push(count);
      }
      target.push(line);
      continue;
    }

    if (directiveStack.length === 0 && HEADING_RE.test(line)) {
      current = [line];
      rawSections.push(current);
      continue;
    }

    target.push(line);
  }

  return {
    intro: cleanMarkdown(introLines),
    rawSections: rawSections.map((section) => cleanMarkdown(section)),
  };
}

function extractImagesFromLines(lines: string[]) {
  const output: string[] = [];
  const images: Omit<BlogSectionMedia, "side">[] = [];
  let fence: { char: string; length: number } | null = null;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (fence) {
      output.push(line);
      if (isClosingFence(line, fence)) fence = null;
      i++;
      continue;
    }

    const marker = fenceMarker(line);
    if (marker) {
      fence = marker;
      output.push(line);
      i++;
      continue;
    }

    const trimmed = line.trim();
    const imageMatch = trimmed.match(IMAGE_LINE_RE);
    const previous = lines[i - 1];
    const next = lines[i + 1];
    const prevOk =
      i === 0 ||
      previous.trim() === "" ||
      /^#{1,6}\s+/.test(previous) ||
      captionFromLine(previous) !== null;
    const nextOk =
      next === undefined ||
      next.trim() === "" ||
      /^#{1,6}\s+/.test(next) ||
      captionFromLine(next) !== null;

    if (
      imageMatch &&
      prevOk &&
      nextOk &&
      !/^(?: {4}|\t)/.test(line)
    ) {
      let caption = "";
      let skip = 1;
      const immediateCaption = next !== undefined ? captionFromLine(next) : null;
      if (immediateCaption !== null) {
        caption = immediateCaption;
        skip = 2;
      } else if (next !== undefined && next.trim() === "") {
        const afterBlank = lines[i + 2];
        const blankCaption =
          afterBlank !== undefined ? captionFromLine(afterBlank) : null;
        if (blankCaption !== null) {
          caption = blankCaption;
          skip = 3;
        }
      }

      images.push({
        url: imageMatch[2],
        alt: unescapeAlt(imageMatch[1]),
        caption,
      });
      i += skip;
      continue;
    }

    output.push(line);
    i++;
  }

  return { images, remaining: cleanMarkdown(output) };
}

function processSection(raw: string, id: string, isIntro: boolean) {
  const lines = raw.split("\n");
  const output: string[] = [];
  const media: BlogSectionMedia[] = [];
  let fence: { char: string; length: number } | null = null;
  const directiveStack: number[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (fence) {
      output.push(line);
      if (isClosingFence(line, fence)) fence = null;
      i++;
      continue;
    }

    const marker = fenceMarker(line);
    if (marker) {
      fence = marker;
      output.push(line);
      i++;
      continue;
    }

    const directive = line.match(DIRECTIVE_RE);
    if (directive) {
      const count = directive[1].length;
      const rest = directive[2].trim();

      if (rest === "") {
        if (directiveStack.length > 0) {
          const index = directiveStack.lastIndexOf(count);
          if (index >= 0) directiveStack.length = index;
          else directiveStack.pop();
        }
        output.push(line);
        i++;
        continue;
      }

      if (directiveStack.length === 0) {
        const mediaMatch = line.trim().match(MEDIA_OPEN_RE);
        if (mediaMatch) {
          let end = -1;
          for (let j = i + 1; j < lines.length; j++) {
            if (CLOSING_DIRECTIVE_RE.test(lines[j].trim())) {
              end = j;
              break;
            }
          }

          if (end !== -1) {
            const inner = lines.slice(i + 1, end);
            const placement = parseMediaAttributes(mediaMatch[1], mediaMatch[2]);

            if (isIntro || placement.inline) {
              output.push(...inner);
            } else {
              const extracted = extractImagesFromLines(inner);
              for (const image of extracted.images) {
                media.push({ ...image, side: placement.side });
              }
              if (extracted.remaining.trim()) {
                output.push(...extracted.remaining.split("\n"));
              }
            }

            i = end + 1;
            continue;
          }
        }
      }

      directiveStack.push(count);
      output.push(line);
      i++;
      continue;
    }

    if (directiveStack.length === 0 && !isIntro) {
      const trimmed = line.trim();
      const imageMatch = trimmed.match(IMAGE_LINE_RE);
      const previous = lines[i - 1];
      const next = lines[i + 1];
      const prevOk =
        i === 0 ||
        previous.trim() === "" ||
        /^#{1,6}\s+/.test(previous) ||
        captionFromLine(previous) !== null;
      const nextOk =
        next === undefined ||
        next.trim() === "" ||
        /^#{1,6}\s+/.test(next) ||
        captionFromLine(next) !== null;

      if (
        imageMatch &&
        prevOk &&
        nextOk &&
        !/^(?: {4}|\t)/.test(line)
      ) {
        let caption = "";
        let skip = 1;
        const immediateCaption =
          next !== undefined ? captionFromLine(next) : null;
        if (immediateCaption !== null) {
          caption = immediateCaption;
          skip = 2;
        } else if (next !== undefined && next.trim() === "") {
          const afterBlank = lines[i + 2];
          const blankCaption =
            afterBlank !== undefined ? captionFromLine(afterBlank) : null;
          if (blankCaption !== null) {
            caption = blankCaption;
            skip = 3;
          }
        }

        media.push({
          url: imageMatch[2],
          alt: unescapeAlt(imageMatch[1]),
          caption,
        });
        i += skip;
        continue;
      }
    }

    output.push(line);
    i++;
  }

  return {
    id,
    markdown: cleanMarkdown(output),
    media,
  };
}

/**
 * Splits an article into top-level heading sections, extracts standalone
 * images (and explicit :::media blocks) from each section into a side media
 * list, and assigns deterministic alternating sides.
 *
 * Images before the first heading stay centered in the intro. Images inside
 * tabs, lists, code fences, or paragraphs stay inline.
 */
export function parseBlogArticle(content: string): ParsedBlogArticle {
  const { intro, rawSections } = splitTopLevelSections(content);
  const introResult = processSection(intro, "intro", true);

  let mediaOrder = 0;
  const sections: BlogArticleSection[] = rawSections.map((raw, index) => {
    const id = `section-${index + 1}`;
    const result = processSection(raw, id, false);
    let side: BlogMediaSide | null = null;

    if (result.media.length > 0) {
      const explicit = result.media.find((item) => item.side)?.side;
      side = explicit ?? (mediaOrder % 2 === 0 ? "left" : "right");
      mediaOrder++;
    }

    return {
      id,
      markdown: result.markdown,
      media: result.media,
      side,
    };
  });

  return {
    intro: introResult.markdown,
    sections,
  };
}
