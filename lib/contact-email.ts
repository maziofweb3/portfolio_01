import sanitizeHtml from "sanitize-html";

import { formatBytes } from "@/lib/contact-attachments";

function escapeEmailHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeBasicEntities(value: string) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/**
 * Sanitizes the visitor's rich-text HTML with a strict allowlist. Only images
 * whose `data-attachment-id` matches an uploaded image attachment are kept,
 * and their source is rewritten to the server-generated `cid:` reference.
 */
export function sanitizeContactMessageHtml(
  dirtyHtml: string,
  inlineImageCids: Map<string, string>
) {
  const sanitized = sanitizeHtml(dirtyHtml, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "em",
      "u",
      "s",
      "h2",
      "h3",
      "ul",
      "ol",
      "li",
      "blockquote",
      "code",
      "pre",
      "a",
      "hr",
      "img",
    ],
    allowedAttributes: {
      a: ["href", "title", "rel", "style"],
      img: ["src", "alt", "title", "style"],
      p: ["style"],
      h2: ["style"],
      h3: ["style"],
      ul: ["style"],
      ol: ["style"],
      li: ["style"],
      blockquote: ["style"],
      code: ["style"],
      pre: ["style"],
      hr: ["style"],
    },
    allowedStyles: {
      "*": {
        "text-align": [/^(left|center|right)$/],
      },
      p: {
        margin: [/^0 0 14px$/],
        "line-height": [/^1\.65$/],
      },
      h2: {
        margin: [/^24px 0 12px$/],
        "font-size": [/^20px$/],
        "line-height": [/^1\.35$/],
      },
      h3: {
        margin: [/^20px 0 10px$/],
        "font-size": [/^17px$/],
        "line-height": [/^1\.4$/],
      },
      a: {
        color: [/^#5b21b6$/],
        "text-decoration": [/^underline$/],
      },
      ul: {
        margin: [/^0 0 14px$/],
        "padding-left": [/^22px$/],
      },
      ol: {
        margin: [/^0 0 14px$/],
        "padding-left": [/^22px$/],
      },
      li: {
        margin: [/^0 0 6px$/],
      },
      blockquote: {
        margin: [/^0 0 14px$/],
        padding: [/^8px 14px$/],
        "border-left": [/^3px solid #a78bfa$/],
        color: [/^#4b5563$/],
      },
      code: {
        background: [/^#f3f4f6$/],
        padding: [/^2px 5px$/],
        "border-radius": [/^3px$/],
        "font-family": [/^ui-monospace, SFMono-Regular, Menlo, monospace$/],
        "font-size": [/^0\.9em$/],
      },
      pre: {
        margin: [/^0 0 14px$/],
        padding: [/^12px 14px$/],
        background: [/^#111827$/],
        color: [/^#e5e7eb$/],
        "border-radius": [/^6px$/],
        overflow: [/^auto$/],
      },
      hr: {
        border: [/^0$/],
        "border-top": [/^1px solid #e5e7eb$/],
        margin: [/^20px 0$/],
      },
      img: {
        display: [/^block$/],
        "max-width": [/^100%$/],
        height: [/^auto$/],
        margin: [/^12px 0$/],
        "border-radius": [/^6px$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      a: ["http", "https", "mailto"],
      img: ["cid"],
    },
    transformTags: {
      a: (_tagName, attribs) => {
        if (!attribs.href || !/^(https?:|mailto:)/i.test(attribs.href)) {
          return { tagName: "span", attribs: {} as Record<string, string> };
        }
        return {
          tagName: "a",
          attribs: {
            href: attribs.href,
            ...(attribs.title ? { title: attribs.title } : {}),
            rel: "noopener noreferrer",
            style: "color: #5b21b6; text-decoration: underline;",
          },
        };
      },
      img: (_tagName, attribs) => {
        const cid = inlineImageCids.get(attribs["data-attachment-id"] || "");
        if (!cid) {
          return { tagName: "span", attribs: {} as Record<string, string> };
        }
        return {
          tagName: "img",
          attribs: {
            src: `cid:${cid}`,
            alt: attribs.alt || "Attached image",
            style:
              "display: block; max-width: 100%; height: auto; margin: 12px 0; border-radius: 6px;",
          },
        };
      },
      p: (_tagName, attribs) => ({
        tagName: "p",
        attribs: {
          style: `margin: 0 0 14px; line-height: 1.65;${
            attribs.style ? ` ${attribs.style};` : ""
          }`,
        },
      }),
      h2: (_tagName, attribs) => ({
        tagName: "h2",
        attribs: {
          style: `margin: 24px 0 12px; font-size: 20px; line-height: 1.35;${
            attribs.style ? ` ${attribs.style};` : ""
          }`,
        },
      }),
      h3: (_tagName, attribs) => ({
        tagName: "h3",
        attribs: {
          style: `margin: 20px 0 10px; font-size: 17px; line-height: 1.4;${
            attribs.style ? ` ${attribs.style};` : ""
          }`,
        },
      }),
      ul: () => ({
        tagName: "ul",
        attribs: { style: "margin: 0 0 14px; padding-left: 22px;" },
      }),
      ol: () => ({
        tagName: "ol",
        attribs: { style: "margin: 0 0 14px; padding-left: 22px;" },
      }),
      li: () => ({
        tagName: "li",
        attribs: { style: "margin: 0 0 6px;" },
      }),
      blockquote: () => ({
        tagName: "blockquote",
        attribs: {
          style:
            "margin: 0 0 14px; padding: 8px 14px; border-left: 3px solid #a78bfa; color: #4b5563;",
        },
      }),
      code: () => ({
        tagName: "code",
        attribs: {
          style:
            "background: #f3f4f6; padding: 2px 5px; border-radius: 3px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.9em;",
        },
      }),
      pre: () => ({
        tagName: "pre",
        attribs: {
          style:
            "margin: 0 0 14px; padding: 12px 14px; background: #111827; color: #e5e7eb; border-radius: 6px; overflow: auto;",
        },
      }),
      hr: () => ({
        tagName: "hr",
        attribs: {
          style: "border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;",
        },
      }),
    },
    exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
  });

  // Keep code blocks legible: inline code styling inside <pre> should inherit
  // the dark block's colors instead of showing a light chip.
  return sanitized.replace(
    /(<pre\b[^>]*>)<code\b[^>]*>/gi,
    '$1<code style="background:transparent;color:inherit;padding:0;border-radius:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.9em">'
  );
}

export function contactHtmlToPlainText(html: string) {
  const withLines = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<hr\s*\/?>/gi, "\n---\n")
    .replace(/<img\b[^>]*>/gi, (tag) => {
      const alt = /alt="([^"]*)"/i.exec(tag)?.[1] ?? "Image";
      return `\n[Image: ${decodeBasicEntities(alt)}]\n`;
    })
    .replace(
      /<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,
      (_, href: string, label: string) => {
        const text = label.replace(/<[^>]+>/g, "").trim();
        const decodedHref = decodeBasicEntities(href);
        return text && text !== decodedHref
          ? `${text} (${decodedHref})`
          : decodedHref;
      }
    )
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, inner: string) => {
      return `- ${inner.replace(/<[^>]+>/g, "").trim()}\n`;
    })
    .replace(/<\/(p|h2|h3|div|ul|ol|blockquote|pre)>/gi, "\n")
    .replace(/<(p|h2|h3|div|ul|ol|blockquote|pre)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, "");

  return decodeBasicEntities(withLines)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export type ContactEmailAttachmentInfo = {
  filename: string;
  size: number;
  inline: boolean;
};

type ContactEmailInput = {
  name: string;
  email: string;
  sanitizedMessageHtml: string;
  plainMessage: string;
  attachments?: ContactEmailAttachmentInfo[];
};

export function buildContactEmailHtml({
  name,
  email,
  sanitizedMessageHtml,
  attachments = [],
}: ContactEmailInput) {
  const attachmentRows = attachments
    .map((attachment) => {
      const note = attachment.inline
        ? "shown inline above"
        : formatBytes(attachment.size);
      return `<li style="margin:0 0 6px">${escapeEmailHtml(
        attachment.filename
      )} <span style="color:#6b7280">(${escapeEmailHtml(note)})</span></li>`;
    })
    .join("");

  const attachmentsBlock =
    attachments.length > 0
      ? `<div style="padding:16px 24px;border-top:1px solid #e5e7eb;background:#f9fafb;">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#374151;">Attachments (${attachments.length})</p>
          <ul style="margin:0;padding-left:20px;font-size:13px;color:#4b5563;line-height:1.6;">${attachmentRows}</ul>
        </div>`
      : "";

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f3f4f6;">
    <div style="padding:24px 12px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#111827;">
      <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
        <div style="padding:20px 24px;border-bottom:1px solid #e5e7eb;background:#111827;color:#ffffff;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#c4b5fd;">Portfolio contact</p>
          <h1 style="margin:0;font-size:20px;line-height:1.3;font-weight:700;">New message from ${escapeEmailHtml(
            name
          )}</h1>
          <p style="margin:8px 0 0;font-size:13px;color:#d1d5db;">Reply to: ${escapeEmailHtml(
            email
          )}</p>
        </div>
        <div style="padding:24px 24px 10px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#111827;word-break:break-word;">
          ${sanitizedMessageHtml}
        </div>
        ${attachmentsBlock}
      </div>
      <p style="max-width:680px;margin:12px auto 0;text-align:center;font-size:11px;color:#9ca3af;">Sent from the portfolio contact form</p>
    </div>
  </body>
</html>`;
}

export function buildContactEmailText({
  name,
  email,
  plainMessage,
  attachments = [],
}: ContactEmailInput) {
  const attachmentLines = attachments.map((attachment) => {
    const note = attachment.inline
      ? "shown inline in HTML email"
      : formatBytes(attachment.size);
    return `- ${attachment.filename} (${note})`;
  });

  return [
    `New message from ${name} <${email}>`,
    "",
    plainMessage,
    ...(attachments.length > 0
      ? ["", `Attachments (${attachments.length}):`, ...attachmentLines]
      : []),
  ].join("\n");
}
