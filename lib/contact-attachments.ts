export const CONTACT_MAX_ATTACHMENTS = 4;
export const CONTACT_MAX_TOTAL_ATTACHMENT_BYTES = Math.floor(3.5 * 1024 * 1024);
export const CONTACT_MAX_SINGLE_ATTACHMENT_BYTES =
  CONTACT_MAX_TOTAL_ATTACHMENT_BYTES;
export const CONTACT_MAX_RAW_IMAGE_BYTES = 25 * 1024 * 1024;

export const CONTACT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const CONTACT_DOCUMENT_TYPES = [
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const CONTACT_DOCUMENT_EXTENSIONS = [".pdf", ".txt", ".doc", ".docx"];

export const CONTACT_ATTACHMENT_ACCEPT = [
  ...CONTACT_IMAGE_TYPES,
  ...CONTACT_DOCUMENT_TYPES,
  ...CONTACT_DOCUMENT_EXTENSIONS,
].join(",");

export type ContactAttachmentKind = "image" | "document";

const DOCUMENT_MIME_BY_EXTENSION: Record<string, string> = {
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function getFileExtension(fileName: string) {
  const lower = fileName.toLowerCase();
  const dot = lower.lastIndexOf(".");
  return dot >= 0 ? lower.slice(dot) : "";
}

export function getContactAttachmentKind(
  fileName: string,
  mimeType: string
): ContactAttachmentKind | null {
  const mime = (mimeType || "").toLowerCase().split(";")[0].trim();

  if ((CONTACT_IMAGE_TYPES as readonly string[]).includes(mime)) {
    return "image";
  }

  if ((CONTACT_DOCUMENT_TYPES as readonly string[]).includes(mime)) {
    return "document";
  }

  const extension = getFileExtension(fileName);
  if (CONTACT_DOCUMENT_EXTENSIONS.includes(extension)) {
    return "document";
  }

  return null;
}

export function getContactAttachmentContentType(
  fileName: string,
  mimeType: string
) {
  const mime = (mimeType || "").toLowerCase().split(";")[0].trim();
  const allowed = [
    ...CONTACT_IMAGE_TYPES,
    ...CONTACT_DOCUMENT_TYPES,
  ] as readonly string[];

  if (allowed.includes(mime)) return mime;

  const extension = getFileExtension(fileName);
  return DOCUMENT_MIME_BY_EXTENSION[extension] || "application/octet-stream";
}

export function sanitizeAttachmentFilename(fileName: string) {
  const cleaned = (fileName || "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[/\\]+/g, "-")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

  return cleaned || "attachment";
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
