"use client";

import { MarkdownBody } from "@/components/markdown-content";
import { parseBlogArticle } from "@/lib/blog-sections";

export default function BlogArticle({ content }: { content: string }) {
  const parsed = parseBlogArticle(content);

  return (
    <div className="blog-article">
      {parsed.intro.trim() !== "" && (
        <div className="blog-article-intro">
          <MarkdownBody content={parsed.intro} />
        </div>
      )}

      {parsed.sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          className="blog-article-section"
        >
          <MarkdownBody content={section.markdown} />
        </section>
      ))}
    </div>
  );
}
