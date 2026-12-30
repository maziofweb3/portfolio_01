"use client";

import type React from "react";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ContactMessageEditor, {
  type ContactAttachmentItem,
} from "@/components/contact-message-editor";
import { toast } from "sonner";
import {
  Clock,
  Github,
  Globe,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  Twitter,
} from "lucide-react";
import { FaWhatsapp, FaTelegram, FaLinkedin } from "react-icons/fa";
import type { ContactContent } from "@/lib/validation/content";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

function SocialIcon({
  platform,
  editorial = false,
}: {
  platform: string;
  editorial?: boolean;
}) {
  const key = platform.toLowerCase();
  if (editorial) {
    if (key.includes("whatsapp"))
      return <MessageCircle className="h-4 w-4" strokeWidth={1.5} />;
    if (key.includes("telegram"))
      return <Send className="h-4 w-4" strokeWidth={1.5} />;
    if (key.includes("github"))
      return <Github className="h-4 w-4" strokeWidth={1.5} />;
    if (key.includes("twitter") || key === "x" || key.includes(" x"))
      return <Twitter className="h-4 w-4" strokeWidth={1.5} />;
    if (key.includes("linkedin"))
      return <Linkedin className="h-4 w-4" strokeWidth={1.5} />;
    if (key.includes("mail") || key.includes("email"))
      return <Mail className="h-4 w-4" strokeWidth={1.5} />;
    return <Globe className="h-4 w-4" strokeWidth={1.5} />;
  }

  if (key.includes("whatsapp")) return <FaWhatsapp className="h-4 w-4" />;
  if (key.includes("telegram")) return <FaTelegram className="h-4 w-4" />;
  if (key.includes("github")) return <Github className="h-4 w-4" />;
  if (key.includes("twitter") || key === "x" || key.includes(" x"))
    return <Twitter className="h-4 w-4" />;
  if (key.includes("linkedin")) return <FaLinkedin className="h-4 w-4" />;
  if (key.includes("mail") || key.includes("email"))
    return <Mail className="h-4 w-4" />;
  return <Globe className="h-4 w-4" />;
}

function hasMessageContent(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  if (doc.body.querySelector("img[data-attachment-id]")) return true;
  return (doc.body.textContent || "").replace(/\u00a0/g, " ").trim().length > 0;
}

export default function ContactClient({
  contact,
}: {
  contact: ContactContent;
}) {
  const { isUnslopped } = useUiTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<ContactAttachmentItem[]>([]);

  const isBusy = isSubmitting || isPreparing;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isBusy) return;

    if (!hasMessageContent(message)) {
      toast.error("Message required", {
        description: "Write a message or add an image before sending.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("message", message);
      formData.append(
        "attachmentsMeta",
        JSON.stringify(
          attachments.map((attachment) => ({
            id: attachment.id,
            kind: attachment.kind,
          }))
        )
      );
      attachments.forEach((attachment) => {
        formData.append("attachments", attachment.file, attachment.file.name);
      });

      const res = await fetch("/api/send-a-mail", {
        method: "POST",
        body: formData,
      });

      const body = (await res.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!res.ok) {
        throw new Error(body?.message || "Failed to send message");
      }

      toast.success(isUnslopped ? "Message sent" : "Message sent!", {
        description: "Thanks for reaching out. I'll get back to you soon.",
      });

      const sentAttachments = attachments;
      setName("");
      setEmail("");
      setMessage("");
      setAttachments([]);
      sentAttachments.forEach((attachment) => {
        if (attachment.previewUrl) {
          URL.revokeObjectURL(attachment.previewUrl);
        }
      });
    } catch (error) {
      toast.error("Message not sent", {
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const socialLinks = contact.socialLinks.filter((link) => link.url);

  if (isUnslopped) {
    const cleanTitle = stripTerminalDecorators(contact.title) || "Contact";
    const cleanDesc = trimShortPeriod(
      stripTerminalDecorators(contact.description)
    );

    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="editorial-enter space-y-12">
          <header className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="tabular-nums font-medium text-primary">01</span>
              <span>Contact</span>
            </div>
            <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-foreground sm:text-5xl">
              {cleanTitle}
            </h1>
            {cleanDesc && (
              <p className="text-base text-muted-foreground">{cleanDesc}</p>
            )}
          </header>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none lg:col-span-5">
              <h2 className="text-lg font-medium text-foreground">
                Direct channels
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Reach out by email or any of the links below
              </p>

              <div className="mt-6 space-y-5">
                {contact.email && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-secondary/50 text-muted-foreground">
                      <Mail
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-muted-foreground">
                        Email
                      </p>
                      <a
                        href={`mailto:${contact.email}`}
                        className="mt-0.5 block break-all text-sm text-foreground transition-colors duration-150 hover:text-primary"
                      >
                        {contact.email}
                      </a>
                    </div>
                  </div>
                )}

                {contact.phone && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-secondary/50 text-muted-foreground">
                      <Phone
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">
                        Phone
                      </p>
                      <p className="mt-0.5 text-sm tabular-nums text-foreground">
                        {contact.phone}
                      </p>
                    </div>
                  </div>
                )}

                {contact.location && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-secondary/50 text-muted-foreground">
                      <MapPin
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">
                        Location
                      </p>
                      <p className="mt-0.5 text-sm text-foreground">
                        {contact.location}
                      </p>
                    </div>
                  </div>
                )}

                {contact.availability && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-secondary/50 text-muted-foreground">
                      <Clock
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">
                        Availability
                      </p>
                      <p className="mt-0.5 whitespace-pre-line text-sm text-foreground">
                        {contact.availability}
                      </p>
                    </div>
                  </div>
                )}

                {socialLinks.length > 0 && (
                  <div className="border-t border-border pt-5">
                    <p className="mb-3 font-mono text-xs text-muted-foreground">
                      Social
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {socialLinks.map((link, index) => (
                        <Button
                          key={`${link.platform}-${index}`}
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <a
                            href={link.url}
                            target="_blank"
                            rel="me noopener noreferrer"
                            aria-label={link.platform}
                            title={link.platform}
                          >
                            <SocialIcon platform={link.platform} editorial />
                            <span>{link.platform}</span>
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none lg:col-span-7">
              <h2 className="text-lg font-medium text-foreground">
                Send a message
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Fill out the form below and I&apos;ll reply as soon as possible
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-6 space-y-5"
                aria-busy={isBusy}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="name"
                      className="text-sm font-medium text-foreground"
                    >
                      Name
                    </label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={isBusy}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="email"
                      className="text-sm font-medium text-foreground"
                    >
                      Email
                    </label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isBusy}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="message"
                    className="text-sm font-medium text-foreground"
                  >
                    Message
                  </label>
                  <ContactMessageEditor
                    value={message}
                    onChange={setMessage}
                    attachments={attachments}
                    onAttachmentsChange={setAttachments}
                    disabled={isSubmitting}
                    onBusyChange={setIsPreparing}
                    onError={(errorMessage) => toast.error(errorMessage)}
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isBusy}
                >
                  {isBusy ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      {isSubmitting ? "Sending..." : "Preparing media..."}
                    </>
                  ) : (
                    <>
                      <Send
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      Send message
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-12"
      >
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-mono font-bold uppercase glow-primary">
            [{contact.title}]
          </h1>
          <p className="text-muted-foreground font-mono text-sm">
            &gt; {contact.description}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="h-full border-2 border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  Contact Information
                </CardTitle>
                <CardDescription>
                  Feel free to reach out through any of these channels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {contact.email && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-sm text-muted-foreground hover:text-primary"
                      >
                        {contact.email}
                      </a>
                    </div>
                  </div>
                )}

                {contact.phone && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Phone className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">
                        {contact.phone}
                      </p>
                    </div>
                  </div>
                )}

                {contact.location && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">
                        {contact.location}
                      </p>
                    </div>
                  </div>
                )}

                {contact.availability && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Availability</p>
                      <p className="text-sm text-muted-foreground whitespace-pre-line">
                        {contact.availability}
                      </p>
                    </div>
                  </div>
                )}

                {socialLinks.length > 0 && (
                  <div className="flex flex-col gap-4">
                    <p className="text-sm font-medium">Social Media</p>
                    <div className="flex flex-wrap gap-4">
                      {socialLinks.map((link, index) => (
                        <Button
                          key={`${link.platform}-${index}`}
                          variant="outline"
                          size="icon"
                          asChild
                        >
                          <a
                            href={link.url}
                            target="_blank"
                            rel="me noopener noreferrer"
                            aria-label={link.platform}
                            title={link.platform}
                          >
                            <SocialIcon platform={link.platform} />
                            <span className="sr-only">{link.platform}</span>
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="border-2 border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-primary" />
                  Send a Message
                </CardTitle>
                <CardDescription>
                  Fill out the form below and I&apos;ll get back to you as soon
                  as possible
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleSubmit}
                  className="space-y-4"
                  aria-busy={isBusy}
                >
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium">
                      Name
                    </label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={isBusy}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium">
                      Email
                    </label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isBusy}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-medium">
                      Message
                    </label>
                    <ContactMessageEditor
                      value={message}
                      onChange={setMessage}
                      attachments={attachments}
                      onAttachmentsChange={setAttachments}
                      disabled={isSubmitting}
                      onBusyChange={setIsPreparing}
                      onError={(errorMessage) => toast.error(errorMessage)}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isBusy}>
                    {isBusy ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        {isSubmitting ? "Sending..." : "Preparing media..."}
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
