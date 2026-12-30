"use client";

import type React from "react";
import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  BarChart3,
  Blocks,
  BookOpen,
  Bot,
  Calculator,
  Check,
  Clock,
  Cloud,
  CreditCard,
  ExternalLink,
  FileText,
  Globe,
  Info,
  Layers,
  Loader2,
  Mail,
  PhoneCall,
  Send,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { QuoteContent } from "@/lib/validation/content";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

type QuoteService = QuoteContent["services"][number];

function formatUsd(value: number) {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

function getServiceIcon(serviceId: string): LucideIcon {
  const id = serviceId.toLowerCase();
  if (id.includes("ai") || id.includes("automation")) return Bot;
  if (id.includes("web3") || id.includes("contract")) return Blocks;
  if (id.includes("fullstack") || id.includes("web")) return Globe;
  if (id.includes("ecommerce") || id.includes("payment")) return CreditCard;
  if (id.includes("consult")) return PhoneCall;
  if (id.includes("cloud") || id.includes("devops")) return Cloud;
  if (id.includes("security")) return ShieldCheck;
  if (id.includes("data") || id.includes("analytics")) return BarChart3;
  if (id.includes("training") || id.includes("writing")) return BookOpen;
  return Layers;
}

export default function QuoteClient({ quote }: { quote: QuoteContent }) {
  const { isUnslopped } = useUiTheme();
  const services = quote.services;
  const [serviceId, setServiceId] = useState(services[0]?.id || "");
  const [optionIndex, setOptionIndex] = useState(0);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const enquiryRef = useRef<HTMLDivElement>(null);

  const activeService: QuoteService | undefined =
    services.find((service) => service.id === serviceId) || services[0];
  const activeOption = activeService?.options[optionIndex];

  const selectService = (id: string) => {
    setServiceId(id);
    setOptionIndex(0);
    setSelectedAddOns([]);
    setSubmitted(false);
    setErrorMessage("");
  };

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]
    );
    setSubmitted(false);
    setErrorMessage("");
  };

  const estimate = useMemo(() => {
    if (!activeService) {
      return {
        low: 0,
        high: 0,
        items: [] as { label: string; low: number; high: number }[],
      };
    }
    const items: { label: string; low: number; high: number }[] = [
      {
        label: activeService.name,
        low: activeService.baseLow,
        high: activeService.baseHigh,
      },
    ];
    if (activeOption) {
      items.push({
        label: activeOption.label,
        low: activeOption.low,
        high: activeOption.high,
      });
    }
    activeService.addOns
      .filter((addOn) => selectedAddOns.includes(addOn.id))
      .forEach((addOn) => {
        items.push({ label: addOn.label, low: addOn.low, high: addOn.high });
      });
    return {
      low: items.reduce((sum, item) => sum + item.low, 0),
      high: items.reduce((sum, item) => sum + item.high, 0),
      items,
    };
  }, [activeService, activeOption, selectedAddOns]);

  const selectedAddOnLabels =
    activeService?.addOns
      .filter((addOn) => selectedAddOns.includes(addOn.id))
      .map((addOn) => addOn.label) || [];

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const scrollToEnquiry = () => {
    enquiryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const firstField =
      enquiryRef.current?.querySelector<HTMLInputElement>("#quote-name");
    window.setTimeout(() => firstField?.focus({ preventScroll: true }), 450);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeService) return;
    setIsSubmitting(true);
    setErrorMessage("");
    setSubmitted(false);

    try {
      const response = await fetch("/api/send-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          serviceName: activeService.name,
          optionLabel: activeOption?.label || "",
          addOns: selectedAddOnLabels,
          estimateLow: estimate.low,
          estimateHigh: estimate.high,
          currency: quote.currency || "USD",
        }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.message || "Failed to send your enquiry");
      }
      setSubmitted(true);
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to send your enquiry. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!activeService) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div
          className={
            isUnslopped
              ? "rounded-2xl border border-border bg-card p-8 text-center"
              : "rounded-xl border-2 border-border bg-card p-8 text-center"
          }
        >
          <h1
            className={
              isUnslopped
                ? "font-display text-3xl font-normal text-foreground"
                : "text-2xl font-mono font-bold uppercase text-foreground"
            }
          >
            {isUnslopped ? stripTerminalDecorators(quote.title) : `[${quote.title}]`}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            The estimate builder is not configured yet. Please use the contact
            page to request a quote.
          </p>
        </div>
      </div>
    );
  }

  if (isUnslopped) {
    const cleanEyebrow = stripTerminalDecorators(quote.eyebrow) || "Estimate";
    const cleanTitle = stripTerminalDecorators(quote.title);
    const cleanDesc = trimShortPeriod(
      stripTerminalDecorators(quote.description)
    );

    return (
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-12 sm:px-6 lg:pb-20 lg:pt-16">
        <div className="editorial-enter space-y-10">
          <header className="max-w-3xl space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="tabular-nums font-medium text-primary">01</span>
              <span>{cleanEyebrow}</span>
            </div>
            <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-foreground sm:text-5xl">
              {cleanTitle}
            </h1>
            {cleanDesc && (
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                {cleanDesc}
              </p>
            )}
            {quote.highlights.length > 0 && (
              <ul className="grid gap-2 pt-2 sm:grid-cols-2">
                {quote.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            )}
          </header>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <section
                aria-labelledby="quote-service-heading"
                className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none"
              >
                <div className="mb-5 space-y-1">
                  <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                    <span className="tabular-nums text-primary">Step 01</span>
                  </div>
                  <h2
                    id="quote-service-heading"
                    className="text-lg font-medium text-foreground"
                  >
                    What are we building?
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Pick the service closest to your project
                  </p>
                </div>

                <fieldset className="space-y-2.5">
                  <legend className="sr-only">Service type</legend>
                  {services.map((service) => {
                    const selected = service.id === activeService.id;
                    const Icon = getServiceIcon(service.id);
                    return (
                      <label
                        key={service.id}
                        className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors duration-150 focus-within:ring-2 focus-within:ring-ring/40 ${
                          selected
                            ? "border-foreground/30 bg-secondary/75"
                            : "border-border bg-background/60 hover:border-foreground/20 hover:bg-secondary/35"
                        }`}
                      >
                        <input
                          type="radio"
                          name="quote-service"
                          value={service.id}
                          checked={selected}
                          onChange={() => selectService(service.id)}
                          className="sr-only"
                        />
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                          <Icon
                            className="h-4 w-4"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {service.name}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-muted-foreground">
                              {formatUsd(service.baseLow)} –{" "}
                              {formatUsd(service.baseHigh)}
                            </span>
                          </span>
                          {service.description && (
                            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                              {service.description}
                            </span>
                          )}
                        </span>
                        <span
                          className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground/40"
                          }`}
                          aria-hidden="true"
                        >
                          {selected && (
                            <Check className="h-2.5 w-2.5" strokeWidth={2} />
                          )}
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              </section>

              {activeService.options.length > 0 && (
                <section
                  aria-labelledby="quote-option-heading"
                  className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none"
                >
                  <div className="mb-5 space-y-1">
                    <div className="font-mono text-xs tabular-nums text-primary">
                      Step 02
                    </div>
                    <h2
                      id="quote-option-heading"
                      className="text-lg font-medium text-foreground"
                    >
                      Choose a scope
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Select the tier that best matches the work
                    </p>
                  </div>

                  <fieldset className="grid gap-3 sm:grid-cols-2">
                    <legend className="sr-only">Scope tier</legend>
                    {activeService.options.map((option, index) => {
                      const selected = optionIndex === index;
                      return (
                        <label
                          key={`${activeService.id}-${option.label}`}
                          className={`flex cursor-pointer flex-col gap-1.5 rounded-xl border p-4 transition-colors duration-150 focus-within:ring-2 focus-within:ring-ring/40 ${
                            selected
                              ? "border-foreground/30 bg-secondary/75"
                              : "border-border bg-background/60 hover:border-foreground/20 hover:bg-secondary/35"
                          }`}
                        >
                          <input
                            type="radio"
                            name="quote-option"
                            checked={selected}
                            onChange={() => {
                              setOptionIndex(index);
                              setSubmitted(false);
                            }}
                            className="sr-only"
                          />
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {option.label}
                            </span>
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                selected
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-muted-foreground/40"
                              }`}
                              aria-hidden="true"
                            >
                              {selected && (
                                <Check
                                  className="h-2.5 w-2.5"
                                  strokeWidth={2}
                                />
                              )}
                            </span>
                          </span>
                          {option.description && (
                            <span className="text-xs leading-relaxed text-muted-foreground">
                              {option.description}
                            </span>
                          )}
                          <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 font-mono text-xs tabular-nums text-muted-foreground">
                            <span className="text-primary">
                              {option.low === 0 && option.high === 0
                                ? "Included"
                                : `+${formatUsd(option.low)} – ${formatUsd(
                                    option.high
                                  )}`}
                            </span>
                            {option.delivery && (
                              <span className="inline-flex items-center gap-1">
                                <Clock
                                  className="h-3.5 w-3.5"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                {option.delivery}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </fieldset>
                </section>
              )}

              {activeService.addOns.length > 0 && (
                <section
                  aria-labelledby="quote-addons-heading"
                  className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none"
                >
                  <div className="mb-5 space-y-1">
                    <div className="font-mono text-xs tabular-nums text-primary">
                      Step 03
                    </div>
                    <h2
                      id="quote-addons-heading"
                      className="text-lg font-medium text-foreground"
                    >
                      Optional add-ons
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Include any extras you want factored into the range
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {activeService.addOns.map((addOn) => {
                      const selected = selectedAddOns.includes(addOn.id);
                      return (
                        <label
                          key={addOn.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors duration-150 focus-within:ring-2 focus-within:ring-ring/40 ${
                            selected
                              ? "border-foreground/30 bg-secondary/75"
                              : "border-border bg-background/60 hover:border-foreground/20 hover:bg-secondary/35"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleAddOn(addOn.id)}
                            className="mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-sm font-medium text-foreground">
                                {addOn.label}
                              </span>
                              <span className="font-mono text-xs tabular-nums text-primary">
                                +{formatUsd(addOn.low)} –{" "}
                                {formatUsd(addOn.high)}
                              </span>
                            </span>
                            {addOn.description && (
                              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                                {addOn.description}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </section>
              )}

              <div
                ref={enquiryRef}
                id="quote-enquiry"
                className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none"
              >
                <div className="mb-5 space-y-1">
                  <div className="font-mono text-xs tabular-nums text-primary">
                    Step 04
                  </div>
                  <h2 className="text-lg font-medium text-foreground">
                    Send this estimate
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {quote.ctaNote ||
                      "No payment is taken here. I will reply with a tailored scope."}
                  </p>
                </div>

                {submitted && (
                  <div
                    role="status"
                    className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#16a34a]/30 bg-[#16a34a]/10 p-3.5 text-sm text-[#16a34a] dark:border-[#4cc38a]/30 dark:bg-[#4cc38a]/10 dark:text-[#4cc38a]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0"
                      strokeWidth={1.75}
                    />
                    <span>
                      Enquiry sent. I&apos;ll reply with a tailored scope and
                      next steps.
                    </span>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="mb-4 rounded-lg border border-[#dc2626]/30 bg-[#dc2626]/10 p-3.5 text-sm text-[#dc2626] dark:border-[#e5484d]/30 dark:bg-[#e5484d]/10 dark:text-[#e5484d]"
                  >
                    {errorMessage}. You can also email me directly if this keeps
                    happening.
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="space-y-4"
                  aria-busy={isSubmitting}
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="quote-name"
                        className="text-sm font-medium text-foreground"
                      >
                        Name
                      </label>
                      <Input
                        id="quote-name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Your name"
                        disabled={isSubmitting}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="quote-email"
                        className="text-sm font-medium text-foreground"
                      >
                        Email
                      </label>
                      <Input
                        id="quote-email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        disabled={isSubmitting}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-message"
                      className="text-sm font-medium text-foreground"
                    >
                      Project details
                    </label>
                    <Textarea
                      id="quote-message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Goals, timeline, links, or existing repo"
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Included with your enquiry:{" "}
                    <span className="font-mono tabular-nums text-foreground">
                      {activeService.name}
                      {activeOption ? ` · ${activeOption.label}` : ""}
                      {selectedAddOnLabels.length > 0
                        ? ` · ${selectedAddOnLabels.join(", ")}`
                        : ""}{" "}
                      · {formatUsd(estimate.low)} – {formatUsd(estimate.high)}
                    </span>
                  </p>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        {quote.ctaText || "Send this estimate"}
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-24 space-y-4">
                <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none">
                  <p className="font-mono text-xs text-muted-foreground">
                    Estimated range ({quote.currency || "USD"})
                  </p>
                  <p
                    aria-live="polite"
                    className="mt-2 font-mono text-3xl font-medium tabular-nums tracking-tight text-foreground"
                  >
                    {formatUsd(estimate.low)}
                    <span className="mx-1.5 text-muted-foreground">–</span>
                    {formatUsd(estimate.high)}
                  </p>
                  {activeOption?.delivery && (
                    <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                      <Clock
                        className="h-3.5 w-3.5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      Typical delivery: {activeOption.delivery}
                    </p>
                  )}

                  <div className="mt-5 space-y-2.5 border-t border-border pt-4">
                    <p className="font-mono text-xs text-muted-foreground">
                      Breakdown
                    </p>
                    {estimate.items.map((item, index) => (
                      <div
                        key={`${item.label}-${index}`}
                        className="flex items-start justify-between gap-3 text-xs"
                      >
                        <span className="text-muted-foreground">
                          {item.label}
                        </span>
                        <span className="shrink-0 font-mono tabular-nums text-foreground">
                          {formatUsd(item.low)} – {formatUsd(item.high)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Button
                    type="button"
                    size="lg"
                    onClick={scrollToEnquiry}
                    className="mt-6 w-full"
                  >
                    <ArrowDown
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    {quote.ctaText || "Send this estimate"}
                  </Button>

                  {activeService.nestugeUrl && (
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="mt-2.5 w-full"
                    >
                      <a
                        href={activeService.nestugeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Book &amp; pay with Nestuge
                        <ExternalLink
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </a>
                    </Button>
                  )}
                </div>

                <div className="rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
                  <p className="flex items-center gap-1.5 font-medium text-foreground">
                    <Info
                      className="h-3.5 w-3.5 text-muted-foreground"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    Planning note
                  </p>
                  <p className="mt-1.5">{quote.disclaimer}</p>
                </div>
              </div>
            </aside>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground lg:hidden">
            <p className="flex items-center gap-1.5 font-medium text-foreground">
              <Info
                className="h-3.5 w-3.5 text-muted-foreground"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              Planning note
            </p>
            <p className="mt-1.5">{quote.disclaimer}</p>
          </div>

          {quote.faqs.length > 0 && (
            <section
              aria-labelledby="quote-faq-heading"
              className="border-t border-border pt-12"
            >
              <div className="max-w-3xl space-y-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                    <span className="tabular-nums font-medium text-primary">
                      02
                    </span>
                    <span>FAQ</span>
                  </div>
                  <h2
                    id="quote-faq-heading"
                    className="text-2xl font-medium tracking-tight text-foreground"
                  >
                    Common questions
                  </h2>
                </div>
                <div className="divide-y divide-border rounded-2xl border border-border bg-card">
                  {quote.faqs.map((faq) => (
                    <details key={faq.question} className="group p-5">
                      <summary className="cursor-pointer list-none text-sm font-medium text-foreground marker:hidden">
                        {faq.question}
                      </summary>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-sm lg:hidden">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-xs text-muted-foreground">
                Estimated range
              </p>
              <p
                aria-live="polite"
                className="truncate font-mono text-lg font-medium tabular-nums text-foreground"
              >
                {formatUsd(estimate.low)} – {formatUsd(estimate.high)}
              </p>
            </div>
            <Button
              type="button"
              onClick={scrollToEnquiry}
              className="shrink-0"
            >
              <Mail
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              Send
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 pb-28 pt-12 lg:pb-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="space-y-10"
      >
        <header className="mx-auto max-w-3xl space-y-3 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
            {quote.eyebrow}
          </p>
          <h1 className="font-mono text-3xl font-bold uppercase tracking-tight text-foreground sm:text-4xl">
            {quote.title}
          </h1>
          {quote.description && (
            <p className="mx-auto max-w-2xl font-mono text-sm leading-relaxed text-muted-foreground">
              &gt; {quote.description}
            </p>
          )}
          {quote.highlights.length > 0 && (
            <ul className="mx-auto flex max-w-2xl flex-wrap justify-center gap-2">
              {quote.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground"
                >
                  <Check className="h-3 w-3 shrink-0 text-primary" />
                  {highlight}
                </li>
              ))}
            </ul>
          )}
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
          <div className="space-y-6">
            <section
              aria-labelledby="quote-service-heading"
              className="rounded-xl border-2 border-border bg-card p-5 sm:p-6"
            >
              <div className="mb-4 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-primary/10 text-primary">
                  <Calculator className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="quote-service-heading"
                    className="font-mono text-lg font-bold text-card-foreground"
                  >
                    1. What are we building?
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Pick the service closest to your project.
                  </p>
                </div>
              </div>

              <fieldset className="space-y-3">
                <legend className="sr-only">Service type</legend>
                {services.map((service) => {
                  const selected = service.id === activeService.id;
                  return (
                    <label
                      key={service.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition focus-within:ring-2 focus-within:ring-primary ${
                        selected
                          ? "border-primary bg-primary/10"
                          : "border-border bg-background hover:border-primary/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="quote-service"
                        value={service.id}
                        checked={selected}
                        onChange={() => selectService(service.id)}
                        className="sr-only"
                      />
                      <span className="mt-0.5 font-mono text-xl leading-none text-primary">
                        {service.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-sm font-semibold text-card-foreground">
                            {service.name}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">
                            {formatUsd(service.baseLow)} –{" "}
                            {formatUsd(service.baseHigh)}
                          </span>
                        </span>
                        {service.description && (
                          <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                            {service.description}
                          </span>
                        )}
                      </span>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/40"
                        }`}
                        aria-hidden="true"
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            </section>

            {activeService.options.length > 0 && (
              <section
                aria-labelledby="quote-option-heading"
                className="rounded-xl border-2 border-border bg-card p-5 sm:p-6"
              >
                <div className="mb-4">
                  <h2
                    id="quote-option-heading"
                    className="font-mono text-lg font-bold text-card-foreground"
                  >
                    2. Choose a scope
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Select the tier that best matches the work.
                  </p>
                </div>
                <fieldset className="grid gap-3 sm:grid-cols-2">
                  <legend className="sr-only">Scope tier</legend>
                  {activeService.options.map((option, index) => {
                    const selected = optionIndex === index;
                    return (
                      <label
                        key={`${activeService.id}-${option.label}`}
                        className={`flex cursor-pointer flex-col gap-1 rounded-lg border-2 p-4 transition focus-within:ring-2 focus-within:ring-primary ${
                          selected
                            ? "border-primary bg-primary/10"
                            : "border-border bg-background hover:border-primary/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="quote-option"
                          checked={selected}
                          onChange={() => {
                            setOptionIndex(index);
                            setSubmitted(false);
                          }}
                          className="sr-only"
                        />
                        <span className="flex items-start justify-between gap-2">
                          <span className="font-mono text-sm font-semibold text-card-foreground">
                            {option.label}
                          </span>
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-muted-foreground/40"
                            }`}
                            aria-hidden="true"
                          >
                            {selected && <Check className="h-2.5 w-2.5" />}
                          </span>
                        </span>
                        {option.description && (
                          <span className="text-xs leading-relaxed text-muted-foreground">
                            {option.description}
                          </span>
                        )}
                        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground">
                          <span className="text-primary">
                            {option.low === 0 && option.high === 0
                              ? "Included"
                              : `+${formatUsd(option.low)} – ${formatUsd(
                                  option.high
                                )}`}
                          </span>
                          {option.delivery && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {option.delivery}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              </section>
            )}

            {activeService.addOns.length > 0 && (
              <section
                aria-labelledby="quote-addons-heading"
                className="rounded-xl border-2 border-border bg-card p-5 sm:p-6"
              >
                <div className="mb-4">
                  <h2
                    id="quote-addons-heading"
                    className="font-mono text-lg font-bold text-card-foreground"
                  >
                    3. Add-ons
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Optional extras you can include in the estimate.
                  </p>
                </div>
                <div className="space-y-3">
                  {activeService.addOns.map((addOn) => {
                    const selected = selectedAddOns.includes(addOn.id);
                    return (
                      <label
                        key={addOn.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition focus-within:ring-2 focus-within:ring-primary ${
                          selected
                            ? "border-primary bg-primary/10"
                            : "border-border bg-background hover:border-primary/50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleAddOn(addOn.id)}
                          className="mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-sm font-semibold text-card-foreground">
                              {addOn.label}
                            </span>
                            <span className="font-mono text-xs text-primary">
                              +{formatUsd(addOn.low)} – {formatUsd(addOn.high)}
                            </span>
                          </span>
                          {addOn.description && (
                            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                              {addOn.description}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>
            )}

            <div
              ref={enquiryRef}
              id="quote-enquiry"
              className="scroll-mt-24 rounded-xl border-2 border-border bg-card p-5 sm:p-6"
            >
              <div className="mb-4 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-mono text-lg font-bold text-card-foreground">
                    4. Send this estimate
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {quote.ctaNote ||
                      "No payment is taken here. I will reply with a tailored scope."}
                  </p>
                </div>
              </div>

              {submitted && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Enquiry sent. I&apos;ll reply with a tailored scope and next
                    steps.
                  </span>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300"
                >
                  {errorMessage}. You can also email me directly if this keeps
                  happening.
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="space-y-4"
                aria-busy={isSubmitting}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="quote-name"
                      className="text-sm font-medium text-card-foreground"
                    >
                      Name
                    </label>
                    <Input
                      id="quote-name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="quote-email"
                      className="text-sm font-medium text-card-foreground"
                    >
                      Email
                    </label>
                    <Input
                      id="quote-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="quote-message"
                    className="text-sm font-medium text-card-foreground"
                  >
                    Project details
                  </label>
                  <Textarea
                    id="quote-message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell me about your goals, timeline, links or existing code..."
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Sending this form includes your current estimate:{" "}
                  <span className="font-mono text-foreground">
                    {activeService.name}
                    {activeOption ? ` · ${activeOption.label}` : ""}
                    {selectedAddOnLabels.length > 0
                      ? ` · ${selectedAddOnLabels.join(", ")}`
                      : ""}{" "}
                    · {formatUsd(estimate.low)} – {formatUsd(estimate.high)}
                  </span>
                </p>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      {quote.ctaText || "Send this estimate"}
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-xl border-2 border-primary/50 bg-card p-6">
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  <Calculator className="h-3.5 w-3.5 text-primary" />
                  Estimated range
                </p>
                <p
                  aria-live="polite"
                  className="mt-3 font-mono text-3xl font-bold text-foreground"
                >
                  {formatUsd(estimate.low)}
                  <span className="mx-1 text-muted-foreground">–</span>
                  {formatUsd(estimate.high)}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {quote.currency || "USD"} · planning estimate
                </p>

                <div className="mt-5 space-y-2 border-t border-border pt-4">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    Itemized breakdown
                  </p>
                  {estimate.items.map((item, index) => (
                    <div
                      key={`${item.label}-${index}`}
                      className="flex items-start justify-between gap-3 text-xs"
                    >
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="shrink-0 font-mono text-card-foreground">
                        {formatUsd(item.low)} – {formatUsd(item.high)}
                      </span>
                    </div>
                  ))}
                </div>

                {activeOption?.delivery && (
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded border border-border bg-background px-2 py-1 font-mono text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3 text-primary" />
                    Estimated delivery: {activeOption.delivery}
                  </p>
                )}

                <Button
                  type="button"
                  onClick={scrollToEnquiry}
                  className="mt-5 w-full"
                >
                  <ArrowDown className="mr-2 h-4 w-4" />
                  {quote.ctaText || "Send this estimate"}
                </Button>
                {activeService.nestugeUrl && (
                  <a
                    href={activeService.nestugeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border-2 border-primary/50 bg-primary/10 px-4 text-sm font-medium text-primary transition hover:bg-primary/20"
                  >
                    Book &amp; pay with Nestuge
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>

              <div className="rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-card-foreground">
                  <Info className="h-3.5 w-3.5 text-primary" />
                  Please note
                </p>
                <p className="mt-2">{quote.disclaimer}</p>
              </div>
            </div>
          </aside>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground lg:hidden">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-card-foreground">
            <Info className="h-3.5 w-3.5 text-primary" />
            Please note
          </p>
          <p className="mt-2">{quote.disclaimer}</p>
        </div>

        {quote.faqs.length > 0 && (
          <section
            aria-labelledby="quote-faq-heading"
            className="mx-auto max-w-3xl space-y-4"
          >
            <div className="text-center">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
                [FAQ]
              </p>
              <h2
                id="quote-faq-heading"
                className="mt-2 font-mono text-2xl font-bold text-foreground"
              >
                Hiring African IT talent — questions answered
              </h2>
            </div>
            <div className="space-y-3">
              {quote.faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-lg border-2 border-border bg-card p-4 open:border-primary/60"
                >
                  <summary className="cursor-pointer list-none font-mono text-sm font-semibold text-card-foreground marker:hidden">
                    {faq.question}
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}
      </motion.div>

      {/* Sticky mobile estimate summary */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-primary/50 bg-card px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.35)] lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Estimated range
            </p>
            <p
              aria-live="polite"
              className="truncate font-mono text-lg font-bold text-foreground"
            >
              {formatUsd(estimate.low)} – {formatUsd(estimate.high)}
            </p>
          </div>
          <Button type="button" onClick={scrollToEnquiry} className="shrink-0">
            <Mail className="mr-1.5 h-4 w-4" />
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}
