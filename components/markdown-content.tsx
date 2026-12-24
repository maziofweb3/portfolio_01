"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkDirective from "remark-directive";

import { CodeBlock } from "@/components/code-block";
import { BlogTabs } from "@/components/blog-tabs";
import { BlogSteps } from "@/components/blog-steps";
import remarkBlogTabs from "@/lib/remark-blog-tabs";

const components: Components = {
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
  div: ({ children, className, node: _node, ...props }) => {
    void _node;
    const classes =
      typeof className === "string" ? className.split(/\s+/) : [];

    if (classes.includes("blog-tabs")) {
      const dataProps = props as Record<string, unknown>;
      const title = dataProps["data-blog-tabs-title"];
      return (
        <BlogTabs title={typeof title === "string" ? title : undefined}>
          {children}
        </BlogTabs>
      );
    }

    if (classes.includes("blog-steps")) {
      const dataProps = props as Record<string, unknown>;
      const title = dataProps["data-blog-steps-title"];
      return (
        <BlogSteps title={typeof title === "string" ? title : undefined}>
          {children}
        </BlogSteps>
      );
    }

    if (classes.includes("blog-step")) {
      const dataProps = props as Record<string, unknown>;
      const title = dataProps["data-blog-step-title"];
      return (
        <div
          className="blog-step"
          data-blog-step-title={typeof title === "string" ? title : undefined}
        >
          {children}
        </div>
      );
    }

    if (classes.includes("blog-tab")) {
      return <div className="blog-tab">{children}</div>;
    }

    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  },
};

export function MarkdownBody({ content }: { content: string }) {
  return (
    <div className="blog-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkDirective, remarkBlogTabs]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default function MarkdownContent({ content }: { content: string }) {
  return <MarkdownBody content={content} />;
}
