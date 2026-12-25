export type BlogArticleSection = {
  id: string;
  title: string;
  markdown: string;
  snap: boolean;
};

export type ParsedBlogArticle = {
  intro: string;
  sections: BlogArticleSection[];
};

export type SectionHeadingMeta = {
  line: string;
  title: string;
  id?: string;
  snap?: boolean;
  hasAttributes: boolean;
};

const HEADING_RE = /^(#{2,4})\s+/;
const HEADING_ATTR_RE = /\s*\{([^{}]+)\}\s*$/;
const DIRECTIVE_RE = /^(:{3,})\s*(.*)$/;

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

export function slugifySectionId(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function headingDisplayTitle(line: string) {
  return line
    .replace(/^#{2,4}\s+/, "")
    .replace(/[*_`~]/g, "")
    .trim();
}

/**
 * Reads an optional Markdown attribute block at the end of a section heading:
 *
 *   ## Pick a free model {#pick-a-free-model .snap}
 *   ## Notes {#notes .no-snap}
 *
 * Supported attributes: `#id`, `.snap`, `.no-snap`, `snap=true|false`.
 * Unrecognized brace blocks are left untouched as normal heading text.
 */
export function parseSectionHeading(line: string): SectionHeadingMeta {
  const attrMatch = line.match(HEADING_ATTR_RE);
  if (!attrMatch) {
    return {
      line,
      title: headingDisplayTitle(line),
      hasAttributes: false,
    };
  }

  const tokens = attrMatch[1].trim().split(/\s+/).filter(Boolean);
  let id: string | undefined;
  let snap: boolean | undefined;
  let recognized = false;

  for (const rawToken of tokens) {
    const token = rawToken.trim();
    const lower = token.toLowerCase();

    if (token.startsWith("#") && token.length > 1) {
      const candidate = slugifySectionId(token.slice(1));
      if (candidate) {
        id = candidate;
        recognized = true;
      }
      continue;
    }

    if (lower === ".snap" || lower === "snap") {
      snap = true;
      recognized = true;
      continue;
    }

    if (lower === ".no-snap" || lower === ".nosnap" || lower === "no-snap") {
      snap = false;
      recognized = true;
      continue;
    }

    const snapValue = lower.match(/^snap\s*=\s*["']?(true|false|1|0|yes|no)["']?$/);
    if (snapValue) {
      snap = ["true", "1", "yes"].includes(snapValue[1]);
      recognized = true;
      continue;
    }

    const idValue = token.match(/^id\s*=\s*["']?([^"'\s}]+)["']?$/i);
    if (idValue) {
      const candidate = slugifySectionId(idValue[1]);
      if (candidate) {
        id = candidate;
        recognized = true;
      }
    }
  }

  if (!recognized || attrMatch.index === undefined) {
    return {
      line,
      title: headingDisplayTitle(line),
      hasAttributes: false,
    };
  }

  const cleanedLine = line.slice(0, attrMatch.index).trimEnd();
  return {
    line: cleanedLine,
    title: headingDisplayTitle(cleanedLine),
    id,
    snap,
    hasAttributes: true,
  };
}

function splitTopLevelSections(content: string) {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const introLines: string[] = [];
  const rawSections: Array<{
    lines: string[];
    heading: SectionHeadingMeta;
  }> = [];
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
      const heading = parseSectionHeading(line);
      current = [heading.line];
      rawSections.push({ lines: current, heading });
      continue;
    }

    target.push(line);
  }

  return {
    intro: cleanMarkdown(introLines),
    rawSections: rawSections.map((section) => ({
      raw: cleanMarkdown(section.lines),
      heading: section.heading,
    })),
  };
}

function ensureUniqueId(base: string, used: Set<string>, fallback: string) {
  const root = base || fallback;
  let id = root;
  let suffix = 2;
  while (used.has(id)) {
    id = `${root}-${suffix++}`;
  }
  used.add(id);
  return id;
}

/**
 * Splits an article into top-level heading sections and assigns deterministic
 * anchor IDs and snap defaults.
 */
export function parseBlogArticle(content: string): ParsedBlogArticle {
  const { intro, rawSections } = splitTopLevelSections(content);

  const usedIds = new Set<string>();
  const sections: BlogArticleSection[] = rawSections.map(({ raw, heading }, index) => {
    const baseId =
      heading.id ||
      slugifySectionId(heading.title || "") ||
      `section-${index + 1}`;
    const id = ensureUniqueId(baseId, usedIds, `section-${index + 1}`);

    return {
      id,
      title: heading.title || `Section ${index + 1}`,
      markdown: raw,
      snap: heading.snap !== false,
    };
  });

  return {
    intro,
    sections,
  };
}

/**
 * Rewrites the attributes on a top-level section heading so the CMS can give
 * each section a stable anchor ID and toggle scroll snapping. This mirrors the
 * parser's fence/directive handling so only real section headings are touched.
 */
export function updateSectionHeadingAttributes(
  content: string,
  sectionIndex: number,
  updates: { id?: string; snap?: boolean }
): string {
  const normalized = content.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  let fence: { char: string; length: number } | null = null;
  const directiveStack: number[] = [];
  let currentHeadingIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (fence) {
      if (isClosingFence(line, fence)) fence = null;
      continue;
    }

    const marker = fenceMarker(line);
    if (marker) {
      fence = marker;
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
      continue;
    }

    if (directiveStack.length !== 0 || !HEADING_RE.test(line)) continue;

    if (currentHeadingIndex === sectionIndex) {
      const prefix = line.match(/^(#{2,4})\s+/)?.[1];
      if (!prefix) return normalized;

      const parsed = parseSectionHeading(line);
      const nextId =
        slugifySectionId(
          updates.id !== undefined
            ? updates.id
            : parsed.id || parsed.title
        ) ||
        slugifySectionId(parsed.title) ||
        `section-${sectionIndex + 1}`;
      const nextSnap =
        updates.snap !== undefined
          ? updates.snap
          : parsed.snap !== false;

      lines[i] = `${prefix} ${parsed.title} {#${nextId}${
        nextSnap ? " .snap" : " .no-snap"
      }}`;
      return lines.join("\n");
    }

    currentHeadingIndex++;
  }

  return normalized;
}

export function buildSectionHeading(options: {
  level?: 2 | 3 | 4;
  title: string;
  id?: string;
  snap?: boolean;
}) {
  const level = options.level ?? 2;
  const title = options.title.trim().replace(/\s+/g, " ");
  const id =
    slugifySectionId(options.id || title) ||
    `section-${Date.now().toString(36)}`;
  const snap = options.snap !== false;
  return `${"#".repeat(level)} ${title} {#${id}${
    snap ? " .snap" : " .no-snap"
  }}`;
}
