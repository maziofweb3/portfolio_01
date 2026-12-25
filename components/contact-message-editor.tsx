"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Eraser,
  FileText,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Paperclip,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
  X,
} from "lucide-react";

import {
  CONTACT_ATTACHMENT_ACCEPT,
  CONTACT_MAX_ATTACHMENTS,
  CONTACT_MAX_RAW_IMAGE_BYTES,
  CONTACT_MAX_TOTAL_ATTACHMENT_BYTES,
  formatBytes,
  getContactAttachmentKind,
  type ContactAttachmentKind,
} from "@/lib/contact-attachments";

export type ContactAttachmentItem = {
  id: string;
  file: File;
  kind: ContactAttachmentKind;
  previewUrl: string | null;
};

type ContactMessageEditorProps = {
  value: string;
  onChange: (html: string) => void;
  attachments: ContactAttachmentItem[];
  onAttachmentsChange: (attachments: ContactAttachmentItem[]) => void;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onError?: (message: string) => void;
};

function createAttachmentId() {
  return `att_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

const ContactImage = Image.extend({
  parseHTML() {
    return [{ tag: "img[data-attachment-id]" }];
  },
  addAttributes() {
    const parent = this.parent?.() ?? {};
    return {
      ...parent,
      attachmentId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-attachment-id"),
        renderHTML: (attributes) =>
          attributes.attachmentId
            ? { "data-attachment-id": attributes.attachmentId }
            : {},
      },
    };
  },
});

async function prepareImageFile(file: File): Promise<File> {
  if (file.type === "image/gif") return file;

  const url = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not read image"));
      image.src = url;
    });

    const maxDimension = 1600;
    const scale = Math.min(
      1,
      maxDimension / Math.max(image.naturalWidth, image.naturalHeight)
    );

    if (scale === 1 && file.size <= 1.5 * 1024 * 1024) {
      return file;
    }

    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));

    const encode = async (outputType: "image/jpeg" | "image/png") => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) return null;

      if (outputType === "image/jpeg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
      }
      context.drawImage(image, 0, 0, width, height);

      return new Promise<Blob | null>((resolve) => {
        canvas.toBlob(
          resolve,
          outputType,
          outputType === "image/jpeg" ? 0.86 : undefined
        );
      });
    };

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    const makeFile = (blob: Blob, outputType: "image/jpeg" | "image/png") =>
      new File(
        [blob],
        `${baseName}${outputType === "image/png" ? ".png" : ".jpg"}`,
        { type: outputType, lastModified: Date.now() }
      );

    let resized: File | null = null;

    if (file.type === "image/png") {
      const pngBlob = await encode("image/png");
      if (pngBlob) resized = makeFile(pngBlob, "image/png");

      if (
        file.size > 1.5 * 1024 * 1024 &&
        (!resized || resized.size >= file.size)
      ) {
        const jpegBlob = await encode("image/jpeg");
        if (jpegBlob) {
          const jpegFile = makeFile(jpegBlob, "image/jpeg");
          if (!resized || jpegFile.size < resized.size) {
            resized = jpegFile;
          }
        }
      }
    } else {
      const jpegBlob = await encode("image/jpeg");
      if (jpegBlob) resized = makeFile(jpegBlob, "image/jpeg");
    }

    if (!resized) return file;
    return resized.size < file.size || scale < 1 ? resized : file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ToolbarButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border text-muted-foreground transition-colors hover:border-primary/60 hover:bg-primary/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-primary/70 bg-primary/15 text-foreground"
          : "border-transparent"
      }`}
    >
      {children}
    </button>
  );
}

export default function ContactMessageEditor({
  value,
  onChange,
  attachments,
  onAttachmentsChange,
  disabled = false,
  onBusyChange,
  onError,
}: ContactMessageEditorProps) {
  const [processing, setProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const processingRef = useRef(false);
  const attachmentsRef = useRef(attachments);
  const addFilesRef = useRef<(files: File[]) => void>(() => {});
  const onBusyChangeRef = useRef(onBusyChange);

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(() => {
    onBusyChangeRef.current = onBusyChange;
  }, [onBusyChange]);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editable: !disabled,
    content: value,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            rel: "noopener noreferrer nofollow",
            target: "_blank",
          },
        },
      }),
      ContactImage.configure({
        inline: false,
        allowBase64: false,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right"],
      }),
      Placeholder.configure({
        placeholder: "Write your message...",
      }),
    ],
    editorProps: {
      attributes: {
        id: "message",
        class: "contact-rich-editor",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Message",
      },
      handlePaste(_view, event) {
        const clipboard = event.clipboardData;
        if (!clipboard) return false;

        const files = Array.from(clipboard.files || []);
        if (files.length === 0) {
          Array.from(clipboard.items || []).forEach((item) => {
            if (item.kind !== "file") return;
            const file = item.getAsFile();
            if (file) files.push(file);
          });
        }

        if (files.length === 0) return false;
        event.preventDefault();
        addFilesRef.current(files);
        return true;
      },
    },
    onUpdate({ editor: currentEditor }) {
      onChange(currentEditor.getHTML());
    },
  });

  const editorRef = useRef(editor);

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  useEffect(() => {
    // Do not emit an update when toggling editability; otherwise re-enabling
    // the editor after a successful submit would push the stale document back
    // into the parent's cleared state.
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);

  useEffect(() => {
    if (!editor) return;
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  if (disabled && linkOpen) {
    setLinkOpen(false);
  }

  useEffect(() => {
    return () => {
      onBusyChangeRef.current?.(false);
      attachmentsRef.current.forEach((attachment) => {
        if (attachment.previewUrl) {
          URL.revokeObjectURL(attachment.previewUrl);
        }
      });
    };
  }, []);

  const updateAttachments = (next: ContactAttachmentItem[]) => {
    attachmentsRef.current = next;
    onAttachmentsChange(next);
  };

  const insertInlineImage = (
    src: string,
    alt: string,
    attachmentId: string
  ) => {
    const currentEditor = editorRef.current;
    if (!currentEditor) return;
    currentEditor
      .chain()
      .focus()
      .insertContent({
        type: "image",
        attrs: { src, alt, attachmentId },
      })
      .run();
  };

  const handleAddFiles = async (incoming: File[]) => {
    if (disabled || incoming.length === 0 || processingRef.current) return;

    processingRef.current = true;
    setProcessing(true);
    onBusyChangeRef.current?.(true);

    try {
      let next = [...attachmentsRef.current];
      let totalBytes = next.reduce(
        (sum, attachment) => sum + attachment.file.size,
        0
      );

      for (const rawFile of incoming) {
        if (next.length >= CONTACT_MAX_ATTACHMENTS) {
          onError?.(
            `You can attach up to ${CONTACT_MAX_ATTACHMENTS} files.`
          );
          break;
        }

        const kind = getContactAttachmentKind(rawFile.name, rawFile.type);
        if (!kind) {
          onError?.(
            `${rawFile.name}: only images, PDF, TXT, DOC or DOCX files are supported.`
          );
          continue;
        }

        if (kind === "image" && rawFile.size > CONTACT_MAX_RAW_IMAGE_BYTES) {
          onError?.(
            `${rawFile.name} is too large to process (${formatBytes(
              rawFile.size
            )}).`
          );
          continue;
        }

        let file = rawFile;
        if (kind === "image") {
          try {
            file = await prepareImageFile(rawFile);
          } catch {
            onError?.(`Could not process ${rawFile.name}.`);
            continue;
          }
        }

        if (
          file.size > CONTACT_MAX_TOTAL_ATTACHMENT_BYTES - totalBytes
        ) {
          onError?.(
            `Attachments must total ${formatBytes(
              CONTACT_MAX_TOTAL_ATTACHMENT_BYTES
            )} or less. ${rawFile.name} was not added.`
          );
          continue;
        }

        const id = createAttachmentId();
        const previewUrl =
          kind === "image" ? URL.createObjectURL(file) : null;
        const attachment: ContactAttachmentItem = {
          id,
          file,
          kind,
          previewUrl,
        };

        next = [...next, attachment];
        totalBytes += file.size;
        updateAttachments(next);

        if (kind === "image" && previewUrl) {
          insertInlineImage(previewUrl, file.name, id);
        }
      }
    } finally {
      processingRef.current = false;
      setProcessing(false);
      onBusyChangeRef.current?.(false);
    }
  };

  useEffect(() => {
    addFilesRef.current = (files: File[]) => {
      void handleAddFiles(files);
    };
  });

  const removeAttachment = (id: string) => {
    if (disabled) return;
    const target = attachmentsRef.current.find(
      (attachment) => attachment.id === id
    );
    if (!target) return;

    const next = attachmentsRef.current.filter(
      (attachment) => attachment.id !== id
    );
    updateAttachments(next);

    if (target.previewUrl) {
      const currentEditor = editorRef.current;
      if (currentEditor) {
        const ranges: Array<{ from: number; to: number }> = [];
        currentEditor.state.doc.descendants((node, pos) => {
          if (
            node.type.name === "image" &&
            (node.attrs.attachmentId === id ||
              node.attrs.src === target.previewUrl)
          ) {
            ranges.push({ from: pos, to: pos + node.nodeSize });
          }
        });
        if (ranges.length > 0) {
          const transaction = currentEditor.state.tr;
          ranges
            .sort((a, b) => b.from - a.from)
            .forEach((range) => transaction.delete(range.from, range.to));
          currentEditor.view.dispatch(transaction);
          onChange(currentEditor.getHTML());
        }
      }
      URL.revokeObjectURL(target.previewUrl);
    }
  };

  const openLinkEditor = () => {
    if (!editor || disabled) return;
    setLinkValue(editor.getAttributes("link").href || "");
    setLinkOpen(true);
  };

  const applyLink = () => {
    if (!editor || disabled) return;
    const raw = linkValue.trim();

    if (!raw) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkOpen(false);
      return;
    }

    const allowedScheme = /^(https?:\/\/|mailto:)/i;
    const anyScheme = /^[a-z][a-z0-9+.-]*:/i;
    if (anyScheme.test(raw) && !allowedScheme.test(raw)) {
      onError?.("Enter a valid http(s) or mailto link.");
      return;
    }

    const href = allowedScheme.test(raw) ? raw : `https://${raw}`;

    try {
      const parsed = new URL(href);
      const protocol = parsed.protocol.toLowerCase();
      if (!["http:", "https:", "mailto:"].includes(protocol)) {
        throw new Error("Unsupported link");
      }
      if (protocol === "mailto:" && !parsed.pathname.trim()) {
        throw new Error("Empty mailto link");
      }
      if (
        (protocol === "http:" || protocol === "https:") &&
        !parsed.hostname
      ) {
        throw new Error("Missing host");
      }
    } catch {
      onError?.("Enter a valid http(s) or mailto link.");
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href })
      .run();
    setLinkOpen(false);
  };

  const totalBytes = attachments.reduce(
    (sum, attachment) => sum + attachment.file.size,
    0
  );

  return (
    <div
      className="space-y-2"
      onDragOver={(event) => {
        if (!disabled && event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          setDragActive(true);
        }
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setDragActive(false);
        }
      }}
      onDrop={(event) => {
        if (disabled) return;
        const files = Array.from(event.dataTransfer.files || []);
        if (files.length > 0) {
          event.preventDefault();
          setDragActive(false);
          void handleAddFiles(files);
        }
      }}
    >
      <div
        className={`overflow-hidden rounded-md border bg-background/80 transition-colors ${
          dragActive
            ? "border-primary ring-2 ring-primary/30"
            : "border-border focus-within:border-primary/70"
        }`}
      >
        <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/40 px-1.5 py-1.5">
          <ToolbarButton
            label="Heading 2"
            active={Boolean(editor?.isActive("heading", { level: 2 }))}
            disabled={!editor || disabled}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Heading 3"
            active={Boolean(editor?.isActive("heading", { level: 3 }))}
            disabled={!editor || disabled}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

          <ToolbarButton
            label="Bold"
            active={Boolean(editor?.isActive("bold"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Italic"
            active={Boolean(editor?.isActive("italic"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Underline"
            active={Boolean(editor?.isActive("underline"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
          >
            <Underline className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Strikethrough"
            active={Boolean(editor?.isActive("strike"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

          <ToolbarButton
            label="Bulleted list"
            active={Boolean(editor?.isActive("bulletList"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Numbered list"
            active={Boolean(editor?.isActive("orderedList"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Quote"
            active={Boolean(editor?.isActive("blockquote"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Inline code"
            active={Boolean(editor?.isActive("code"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleCode().run()}
          >
            <Code className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Code block"
            active={Boolean(editor?.isActive("codeBlock"))}
            disabled={!editor || disabled}
            onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          >
            <span className="font-mono text-[10px] font-bold">{"</>"}</span>
          </ToolbarButton>

          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

          <ToolbarButton
            label="Align left"
            active={Boolean(editor?.isActive({ textAlign: "left" }))}
            disabled={!editor || disabled}
            onClick={() =>
              editor?.chain().focus().setTextAlign("left").run()
            }
          >
            <AlignLeft className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Align center"
            active={Boolean(editor?.isActive({ textAlign: "center" }))}
            disabled={!editor || disabled}
            onClick={() =>
              editor?.chain().focus().setTextAlign("center").run()
            }
          >
            <AlignCenter className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Align right"
            active={Boolean(editor?.isActive({ textAlign: "right" }))}
            disabled={!editor || disabled}
            onClick={() =>
              editor?.chain().focus().setTextAlign("right").run()
            }
          >
            <AlignRight className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

          <ToolbarButton
            label="Add link"
            active={Boolean(editor?.isActive("link")) || linkOpen}
            disabled={!editor || disabled}
            onClick={openLinkEditor}
          >
            <Link2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Remove link"
            disabled={!editor || disabled || !editor.isActive("link")}
            onClick={() =>
              editor?.chain().focus().extendMarkRange("link").unsetLink().run()
            }
          >
            <Unlink className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Horizontal line"
            disabled={!editor || disabled}
            onClick={() =>
              editor?.chain().focus().setHorizontalRule().run()
            }
          >
            <Minus className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Clear formatting"
            disabled={!editor || disabled}
            onClick={() =>
              editor?.chain().focus().unsetAllMarks().clearNodes().run()
            }
          >
            <Eraser className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

          <ToolbarButton
            label="Undo"
            disabled={!editor || disabled || !editor.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Redo"
            disabled={!editor || disabled || !editor.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 className="h-4 w-4" />
          </ToolbarButton>

          <span className="ml-auto" />

          <button
            type="button"
            disabled={disabled || processing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-border px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/60 hover:bg-primary/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {processing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Paperclip className="h-3.5 w-3.5" />
            )}
            {processing ? "Preparing..." : "Attach media"}
          </button>
        </div>

        {linkOpen && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-background/60 px-2 py-2">
            <input
              type="url"
              value={linkValue}
              onChange={(event) => setLinkValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyLink();
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  setLinkOpen(false);
                  editor?.commands.focus();
                }
              }}
              placeholder="https://example.com"
              aria-label="Link URL"
              className="h-8 min-w-0 flex-1 rounded border border-border bg-background px-2.5 text-sm outline-none focus:border-primary/70"
              autoFocus
            />
            <button
              type="button"
              onClick={applyLink}
              className="h-8 rounded bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              Apply link
            </button>
            <button
              type="button"
              onClick={() => {
                setLinkOpen(false);
                editor?.commands.focus();
              }}
              className="h-8 rounded border border-border px-2.5 text-xs text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        )}

        <EditorContent editor={editor} />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={CONTACT_ATTACHMENT_ACCEPT}
        className="hidden"
        disabled={disabled || processing}
        onChange={(event) => {
          const files = Array.from(event.target.files || []);
          event.target.value = "";
          if (files.length > 0) void handleAddFiles(files);
        }}
      />

      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span>
          Supports images, PDF, TXT, DOC and DOCX. Drag, drop or paste media
          into the message.
        </span>
        <span className="shrink-0 font-mono">
          {attachments.length}/{CONTACT_MAX_ATTACHMENTS} ·{" "}
          {formatBytes(totalBytes)} /{" "}
          {formatBytes(CONTACT_MAX_TOTAL_ATTACHMENT_BYTES)}
        </span>
      </div>

      {attachments.length > 0 && (
        <ul className="space-y-1.5" aria-label="Attached media">
          {attachments.map((attachment) => (
            <li
              key={attachment.id}
              className="flex items-center gap-2 rounded border border-border bg-muted/30 px-2.5 py-1.5"
            >
              {attachment.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={attachment.previewUrl}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded object-cover"
                />
              ) : (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-primary/10 text-primary">
                  <FileText className="h-4 w-4" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-foreground">
                  {attachment.file.name}
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  {formatBytes(attachment.file.size)} ·{" "}
                  {attachment.kind === "image"
                    ? "Inline image"
                    : "Attachment"}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${attachment.file.name}`}
                title={`Remove ${attachment.file.name}`}
                disabled={disabled || processing}
                onClick={() => removeAttachment(attachment.id)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
