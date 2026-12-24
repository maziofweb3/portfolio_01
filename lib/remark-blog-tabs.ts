import type { Root } from "mdast";

type DirectiveNode = {
  type?: string;
  name?: string;
  value?: string;
  attributes?: Record<string, string | null | undefined>;
  data?: {
    directiveLabel?: boolean;
    hName?: string;
    hProperties?: Record<string, unknown>;
    [key: string]: unknown;
  };
  children?: DirectiveNode[];
};

function plainText(node: DirectiveNode): string {
  if (typeof node.value === "string") return node.value;
  if (!node.children) return "";
  return node.children.map(plainText).join("");
}

function extractLabel(node: DirectiveNode): string {
  const attributeLabel = node.attributes?.label;
  if (typeof attributeLabel === "string" && attributeLabel.trim()) {
    return attributeLabel.trim();
  }

  const first = node.children?.[0];
  if (first?.type === "paragraph" && first.data?.directiveLabel) {
    return plainText(first).replace(/\s+/g, " ").trim();
  }

  return "";
}

function stripLabelParagraph(node: DirectiveNode) {
  const first = node.children?.[0];
  if (first?.type === "paragraph" && first.data?.directiveLabel) {
    node.children = node.children?.slice(1);
  }
}

function transformDirective(node: DirectiveNode) {
  const children = node.children ?? [];

  for (const child of children) {
    if (child.type === "containerDirective") {
      transformDirective(child);
    }
  }

  if (node.type !== "containerDirective") return;

  if (node.name === "tab") {
    const label = extractLabel(node) || "Option";
    stripLabelParagraph(node);
    node.data = {
      ...node.data,
      hName: "div",
      hProperties: {
        className: ["blog-tab"],
        "data-blog-tab-label": label,
      },
    };
    return;
  }

  if (node.name === "media") {
    node.data = {
      ...node.data,
      hName: "div",
      hProperties: {
        className: ["blog-media-inline"],
      },
    };
    return;
  }

  if (node.name === "step") {
    const title = extractLabel(node);
    stripLabelParagraph(node);
    node.data = {
      ...node.data,
      hName: "div",
      hProperties: {
        className: ["blog-step"],
        ...(title ? { "data-blog-step-title": title } : {}),
      },
    };
    return;
  }

  if (node.name === "tabs") {
    const title = extractLabel(node);
    stripLabelParagraph(node);

    const tabChildren = (node.children ?? []).filter(
      (child) => child.type === "containerDirective" && child.name === "tab"
    );

    if (tabChildren.length > 0) {
      node.children = tabChildren;
      node.data = {
        ...node.data,
        hName: "div",
        hProperties: {
          className: ["blog-tabs"],
          ...(title ? { "data-blog-tabs-title": title } : {}),
        },
      };
    }
    return;
  }

  if (node.name === "steps") {
    const title = extractLabel(node);
    stripLabelParagraph(node);

    const stepChildren = (node.children ?? []).filter(
      (child) => child.type === "containerDirective" && child.name === "step"
    );

    if (stepChildren.length > 0) {
      node.children = stepChildren;
      node.data = {
        ...node.data,
        hName: "div",
        hProperties: {
          className: ["blog-steps"],
          ...(title ? { "data-blog-steps-title": title } : {}),
        },
      };
    }
  }
}

/**
 * Turns remark-directive tab groups into divs that the markdown renderer
 * swaps for the accessible interactive BlogTabs component, and numbered
 * step groups into divs that render as an auto-numbered ordered list.
 *
 * Tabs syntax:
 *   ::::tabs[Optional group title]
 *   :::tab[Linux]
 *   ...markdown...
 *   :::
 *   :::tab[macOS]
 *   ...markdown...
 *   :::
 *   ::::
 *
 * Steps syntax:
 *   ::::steps[Optional group title]
 *   :::step[Optional step title]
 *   ...markdown...
 *   :::
 *   ::::
 */
export default function remarkBlogTabs(): (tree: Root) => void {
  return (tree) => {
    transformDirective(tree as unknown as DirectiveNode);
  };
}
