import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import {
  CONTACT_MAX_ATTACHMENTS,
  CONTACT_MAX_TOTAL_ATTACHMENT_BYTES,
  formatBytes,
  getContactAttachmentContentType,
  getContactAttachmentKind,
  sanitizeAttachmentFilename,
  type ContactAttachmentKind,
} from "@/lib/contact-attachments";
import {
  buildContactEmailHtml,
  buildContactEmailText,
  contactHtmlToPlainText,
  sanitizeContactMessageHtml,
  type ContactEmailAttachmentInfo,
} from "@/lib/contact-email";
import { escapeHtml, getMailTransporter, getMailUser } from "@/lib/mail";

export const runtime = "nodejs";

const MAX_RICH_MESSAGE_LENGTH = 50_000;
const MAX_PLAIN_MESSAGE_LENGTH = 10_000;

const legacyBodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(1).max(MAX_PLAIN_MESSAGE_LENGTH),
});

const richBodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(1).max(MAX_RICH_MESSAGE_LENGTH),
});

const attachmentMetaSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
  kind: z.enum(["image", "document"]),
});

const attachmentMetaListSchema = z
  .array(attachmentMetaSchema)
  .max(CONTACT_MAX_ATTACHMENTS);

type PreparedAttachment = {
  id: string;
  kind: ContactAttachmentKind;
  filename: string;
  contentType: string;
  size: number;
  content: Buffer;
};

type ContactPayload = {
  name: string;
  email: string;
  message: string;
  legacy: boolean;
  attachments: PreparedAttachment[];
};

type ParseResult =
  | { ok: true; data: ContactPayload }
  | { ok: false; message: string };

function isFileValue(value: FormDataEntryValue): value is File {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Blob).arrayBuffer === "function" &&
    typeof (value as File).name === "string"
  );
}

async function parseMultipartRequest(req: NextRequest): Promise<ParseResult> {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return { ok: false, message: "Invalid request body" };
  }

  const nameValue = formData.get("name");
  const emailValue = formData.get("email");
  const messageValue = formData.get("message");

  if (
    typeof nameValue !== "string" ||
    typeof emailValue !== "string" ||
    typeof messageValue !== "string"
  ) {
    return { ok: false, message: "Missing or invalid fields" };
  }

  const fields = richBodySchema.safeParse({
    name: nameValue,
    email: emailValue,
    message: messageValue,
  });
  if (!fields.success) {
    return { ok: false, message: "Missing or invalid fields" };
  }

  const rawFileValues = formData.getAll("attachments");
  if (rawFileValues.length > CONTACT_MAX_ATTACHMENTS) {
    return {
      ok: false,
      message: `You can attach up to ${CONTACT_MAX_ATTACHMENTS} files.`,
    };
  }

  const metaValue = formData.get("attachmentsMeta");
  let metaItems: Array<{ id: string; kind: ContactAttachmentKind }> = [];

  if (
    rawFileValues.length > 0 ||
    (typeof metaValue === "string" && metaValue.trim() !== "")
  ) {
    if (typeof metaValue !== "string") {
      return { ok: false, message: "Invalid attachments" };
    }

    let rawMeta: unknown;
    try {
      rawMeta = JSON.parse(metaValue);
    } catch {
      return { ok: false, message: "Invalid attachments" };
    }

    const parsedMeta = attachmentMetaListSchema.safeParse(rawMeta);
    if (!parsedMeta.success) {
      return { ok: false, message: "Invalid attachments" };
    }
    metaItems = parsedMeta.data;
  }

  if (rawFileValues.length !== metaItems.length) {
    return { ok: false, message: "Invalid attachments" };
  }

  const seenIds = new Set<string>();
  const attachments: PreparedAttachment[] = [];
  let totalBytes = 0;

  for (let index = 0; index < rawFileValues.length; index += 1) {
    const fileValue = rawFileValues[index];
    const meta = metaItems[index];

    if (!isFileValue(fileValue)) {
      return { ok: false, message: "Invalid attachments" };
    }

    if (seenIds.has(meta.id)) {
      return { ok: false, message: "Invalid attachments" };
    }
    seenIds.add(meta.id);

    const kind = getContactAttachmentKind(fileValue.name, fileValue.type);
    if (!kind) {
      return { ok: false, message: "Unsupported attachment type" };
    }
    if (kind !== meta.kind) {
      return { ok: false, message: "Invalid attachments" };
    }

    if (fileValue.size === 0) {
      return { ok: false, message: "Attachments cannot be empty" };
    }
    if (totalBytes + fileValue.size > CONTACT_MAX_TOTAL_ATTACHMENT_BYTES) {
      return {
        ok: false,
        message: `Attachments must total ${formatBytes(
          CONTACT_MAX_TOTAL_ATTACHMENT_BYTES
        )} or less.`,
      };
    }

    const content = Buffer.from(await fileValue.arrayBuffer());
    if (content.byteLength === 0) {
      return { ok: false, message: "Attachments cannot be empty" };
    }

    totalBytes += content.byteLength;
    if (totalBytes > CONTACT_MAX_TOTAL_ATTACHMENT_BYTES) {
      return {
        ok: false,
        message: `Attachments must total ${formatBytes(
          CONTACT_MAX_TOTAL_ATTACHMENT_BYTES
        )} or less.`,
      };
    }

    attachments.push({
      id: meta.id,
      kind,
      filename: sanitizeAttachmentFilename(fileValue.name),
      contentType: getContactAttachmentContentType(
        fileValue.name,
        fileValue.type
      ),
      size: content.byteLength,
      content,
    });
  }

  return {
    ok: true,
    data: {
      name: fields.data.name,
      email: fields.data.email,
      message: fields.data.message,
      legacy: false,
      attachments,
    },
  };
}

async function parseLegacyJsonRequest(req: NextRequest): Promise<ParseResult> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { ok: false, message: "Invalid request body" };
  }

  const parsed = legacyBodySchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, message: "Missing or invalid fields" };
  }

  return {
    ok: true,
    data: {
      ...parsed.data,
      legacy: true,
      attachments: [],
    },
  };
}

function extractReferencedAttachmentIds(html: string) {
  const ids = new Set<string>();
  const pattern =
    /data-attachment-id\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const id = match[1] ?? match[2] ?? match[3];
    if (id) ids.add(id);
  }
  return ids;
}

export async function POST(req: NextRequest) {
  const contentType = (req.headers.get("content-type") || "").toLowerCase();
  const isMultipart = contentType.includes("multipart/form-data");

  let result: ParseResult;
  try {
    result = isMultipart
      ? await parseMultipartRequest(req)
      : await parseLegacyJsonRequest(req);
  } catch (error) {
    console.error("Contact request error:", error);
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400 }
    );
  }

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: 400 });
  }

  const { name, email, message, legacy, attachments } = result.data;

  const cidMap = new Map<string, string>();
  let sanitizedMessageHtml: string;
  let plainMessage: string;

  if (legacy) {
    const escaped = escapeHtml(message).replace(/\r\n|\r|\n/g, "<br>");
    sanitizedMessageHtml = `<p style="margin: 0 0 14px; line-height: 1.65;">${escaped}</p>`;
    plainMessage = message;
  } else {
    const referencedIds = extractReferencedAttachmentIds(message);
    attachments.forEach((attachment, index) => {
      if (attachment.kind === "image" && referencedIds.has(attachment.id)) {
        cidMap.set(
          attachment.id,
          `contact-image-${index + 1}@portfolio.local`
        );
      }
    });

    sanitizedMessageHtml = sanitizeContactMessageHtml(message, cidMap);
    plainMessage = contactHtmlToPlainText(sanitizedMessageHtml);

    const hasInlineImage = /<img\b[^>]*\bsrc="cid:/i.test(
      sanitizedMessageHtml
    );
    if (!plainMessage && !hasInlineImage) {
      return NextResponse.json(
        { message: "Message cannot be empty" },
        { status: 400 }
      );
    }
    if (plainMessage.length > MAX_PLAIN_MESSAGE_LENGTH) {
      return NextResponse.json(
        { message: "Message is too long" },
        { status: 400 }
      );
    }
  }

  // Only treat an image as inline when the sanitized message actually kept a
  // matching cid image; otherwise send it as a normal attachment.
  const inlineCids = new Set<string>();
  const cidPattern = /<img\b[^>]*\bsrc="cid:([^"]+)"/gi;
  let cidMatch: RegExpExecArray | null;
  while ((cidMatch = cidPattern.exec(sanitizedMessageHtml)) !== null) {
    inlineCids.add(cidMatch[1]);
  }

  const attachmentInfos: ContactEmailAttachmentInfo[] = attachments.map(
    (attachment) => {
      const cid = cidMap.get(attachment.id);
      return {
        filename: attachment.filename,
        size: attachment.size,
        inline: Boolean(cid && inlineCids.has(cid)),
      };
    }
  );

  const nodemailerAttachments = attachments.map((attachment) => {
    const cid = cidMap.get(attachment.id);
    if (cid && inlineCids.has(cid)) {
      return {
        filename: attachment.filename,
        content: attachment.content,
        contentType: attachment.contentType,
        cid,
        contentDisposition: "inline" as const,
      };
    }
    return {
      filename: attachment.filename,
      content: attachment.content,
      contentType: attachment.contentType,
      contentDisposition: "attachment" as const,
    };
  });

  const html = buildContactEmailHtml({
    name,
    email,
    sanitizedMessageHtml,
    plainMessage,
    attachments: attachmentInfos,
  });
  const text = buildContactEmailText({
    name,
    email,
    sanitizedMessageHtml,
    plainMessage,
    attachments: attachmentInfos,
  });

  try {
    const mailUser = getMailUser();
    const transporter = getMailTransporter();
    const safeName = name.replace(/[\r\n]+/g, " ").trim();

    await transporter.sendMail({
      // Gmail rejects sending from a visitor's address, so send from our own
      // mailbox and route replies to the visitor with Reply-To.
      from: `"Portfolio Contact" <${mailUser}>`,
      replyTo: email,
      to: mailUser,
      subject: `New message from ${safeName}`,
      text,
      html,
      attachments: nodemailerAttachments,
    });

    return NextResponse.json(
      { message: "Email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Contact mail error:", error);
    return NextResponse.json(
      { message: "Failed to send email" },
      { status: 500 }
    );
  }
}
