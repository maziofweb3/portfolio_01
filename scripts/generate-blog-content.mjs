import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const contentDir = join(root, "content", "blog");

const articles = [
  {
    file: "setup-opencode-linux-macos-windows.md",
    exportName: "opencodeSetupArticleContent",
  },
  {
    file: "free-models-and-browse-cli.md",
    exportName: "freeModelsBrowseArticleContent",
  },
  {
    file: "how-this-portfolio-works.md",
    exportName: "howThisPortfolioWorksArticleContent",
  },
  {
    file: "datavendor-agent-mistake-logs.md",
    exportName: "datavendorAgentMistakeLogsArticleContent",
  },
  {
    file: "i-built-skydyve-linux-desktop-agent.md",
    exportName: "skydyveLinuxDesktopAgentArticleContent",
  },
];

const lines = [
  "// Generated from the markdown files in content/blog/ by scripts/generate-blog-content.mjs.",
  "// Edit the markdown files, then run `node scripts/generate-blog-content.mjs`.",
  "",
];

for (const article of articles) {
  const markdown = readFileSync(join(contentDir, article.file), "utf8").trim();
  lines.push(`export const ${article.exportName} = ${JSON.stringify(markdown)};`);
  lines.push("");
}

writeFileSync(join(root, "lib", "blog-content.ts"), lines.join("\n"));
console.log("Generated lib/blog-content.ts");
