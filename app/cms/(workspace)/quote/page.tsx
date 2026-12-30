'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    Calculator,
    CircleDollarSign,
    FileText,
    Globe,
    GripVertical,
    HelpCircle,
    Plus,
    Settings2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CmsEditorSkeleton } from '@/components/loading/skeletons';
import {
    CmsField,
    CmsItemActions,
    CmsPageHeader,
    CmsSaveStatus,
    CmsSectionCard,
    cmsInputClass,
} from '@/components/cms/cms-ui';
import { useCmsSection } from '@/components/cms/use-cms-section';
import { useUnsavedChanges } from '@/components/cms/use-unsaved-changes';
import { makeKey, moveItem } from '@/lib/list-utils';
import type { QuoteContent } from '@/lib/validation/content';

type OptionRow = {
    key: string;
    label: string;
    description: string;
    low: string;
    high: string;
    delivery: string;
};
type AddOnRow = {
    key: string;
    id: string;
    label: string;
    description: string;
    low: string;
    high: string;
};
type ServiceRow = {
    key: string;
    id: string;
    name: string;
    description: string;
    icon: string;
    baseLow: string;
    baseHigh: string;
    nestugeUrl: string;
    options: OptionRow[];
    addOns: AddOnRow[];
};
type FaqRow = {
    key: string;
    question: string;
    answer: string;
};
type QuoteFormState = {
    title: string;
    eyebrow: string;
    description: string;
    disclaimer: string;
    currency: string;
    ctaText: string;
    ctaNote: string;
    seoTitle: string;
    seoDescription: string;
    seoKeywordsText: string;
    highlightsText: string;
    faqs: FaqRow[];
    services: ServiceRow[];
};

function slugifyId(value: string) {
    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function formFromContent(content: QuoteContent): QuoteFormState {
    return {
        title: content.title || '',
        eyebrow: content.eyebrow || '',
        description: content.description || '',
        disclaimer: content.disclaimer || '',
        currency: content.currency || 'USD',
        ctaText: content.ctaText || '',
        ctaNote: content.ctaNote || '',
        seoTitle: content.seoTitle || '',
        seoDescription: content.seoDescription || '',
        seoKeywordsText: (content.seoKeywords || []).join(', '),
        highlightsText: (content.highlights || []).join('\n'),
        faqs: (content.faqs || []).map((faq) => ({
            key: makeKey('faq'),
            question: faq.question,
            answer: faq.answer || '',
        })),
        services: (content.services || []).map((service) => ({
            key: makeKey('service'),
            id: service.id,
            name: service.name,
            description: service.description || '',
            icon: service.icon || '✦',
            baseLow: String(service.baseLow ?? 0),
            baseHigh: String(service.baseHigh ?? 0),
            nestugeUrl: service.nestugeUrl || '',
            options: (service.options || []).map((option) => ({
                key: makeKey('option'),
                label: option.label,
                description: option.description || '',
                low: String(option.low ?? 0),
                high: String(option.high ?? 0),
                delivery: option.delivery || '',
            })),
            addOns: (service.addOns || []).map((addOn) => ({
                key: makeKey('addon'),
                id: addOn.id,
                label: addOn.label,
                description: addOn.description || '',
                low: String(addOn.low ?? 0),
                high: String(addOn.high ?? 0),
            })),
        })),
    };
}

function serializeServices(services: ServiceRow[]) {
    return services.map((service, serviceIndex) => {
        const fallbackId = slugifyId(service.name) || `service-${serviceIndex + 1}`;
        return {
            id: slugifyId(service.id || service.name) || fallbackId,
            name: service.name.trim(),
            description: service.description.trim(),
            icon: service.icon.trim() || '✦',
            baseLow: Math.max(0, Number(service.baseLow) || 0),
            baseHigh: Math.max(0, Number(service.baseHigh) || 0),
            nestugeUrl: service.nestugeUrl.trim(),
            options: service.options
                .map((option) => ({
                    label: option.label.trim(),
                    description: option.description.trim(),
                    low: Math.max(0, Number(option.low) || 0),
                    high: Math.max(0, Number(option.high) || 0),
                    delivery: option.delivery.trim(),
                }))
                .filter((option) => option.label),
            addOns: service.addOns
                .map((addOn, addOnIndex) => ({
                    id:
                        slugifyId(addOn.id || addOn.label) ||
                        `addon-${addOnIndex + 1}`,
                    label: addOn.label.trim(),
                    description: addOn.description.trim(),
                    low: Math.max(0, Number(addOn.low) || 0),
                    high: Math.max(0, Number(addOn.high) || 0),
                }))
                .filter((addOn) => addOn.label),
        };
    });
}

export default function QuoteCMSEditor() {
    const { fetching, saving, savedAt, clearSaved, load, save } =
        useCmsSection<QuoteContent>('/api/cms/quote');

    const [form, setForm] = useState<QuoteFormState | null>(null);
    const [savedContent, setSavedContent] = useState<QuoteContent | null>(null);
    const [baseline, setBaseline] = useState<string | null>(null);

    const applyContent = useCallback((content: QuoteContent) => {
        const next = formFromContent(content);
        setForm(next);
        setSavedContent(content);
        setBaseline(JSON.stringify(next));
    }, []);

    useEffect(() => {
        let cancelled = false;
        load()
            .then((content) => {
                if (!cancelled) applyContent(content);
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    toast.error('Failed to load quote content', {
                        description:
                            error instanceof Error ? error.message : undefined,
                    });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [load, applyContent]);

    const update = <K extends keyof QuoteFormState>(
        key: K,
        value: QuoteFormState[K]
    ) => {
        clearSaved();
        setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    };

    const updateService = (
        serviceIndex: number,
        updater: (service: ServiceRow) => ServiceRow
    ) => {
        if (!form) return;
        update(
            'services',
            form.services.map((service, index) =>
                index === serviceIndex ? updater(service) : service
            )
        );
    };

    const snapshot = form ? JSON.stringify(form) : '';
    const dirty = baseline !== null && snapshot !== baseline;
    useUnsavedChanges(dirty);

    if (fetching || !form) {
        return <CmsEditorSkeleton title="Loading quote editor..." />;
    }

    const reset = () => {
        if (savedContent) applyContent(savedContent);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('eyebrow', form.eyebrow);
        formData.append('description', form.description);
        formData.append('disclaimer', form.disclaimer);
        formData.append('currency', form.currency || 'USD');
        formData.append('ctaText', form.ctaText);
        formData.append('ctaNote', form.ctaNote);
        formData.append(
            'seoTitle',
            form.seoTitle
        );
        formData.append('seoDescription', form.seoDescription);
        formData.append(
            'seoKeywords',
            JSON.stringify(
                form.seoKeywordsText
                    .split(/[\n,]+/)
                    .map((keyword) => keyword.trim())
                    .filter(Boolean)
            )
        );
        formData.append(
            'highlights',
            JSON.stringify(
                form.highlightsText
                    .split('\n')
                    .map((highlight) => highlight.trim())
                    .filter(Boolean)
            )
        );
        formData.append(
            'faqs',
            JSON.stringify(
                form.faqs
                    .map((faq) => ({
                        question: faq.question.trim(),
                        answer: faq.answer.trim(),
                    }))
                    .filter((faq) => faq.question)
            )
        );
        formData.append('services', JSON.stringify(serializeServices(form.services)));

        try {
            const saved = await save(formData);
            applyContent(saved);
            toast.success('Quote page updated successfully');
        } catch (error) {
            toast.error('Failed to update quote page', {
                description: error instanceof Error ? error.message : undefined,
            });
        }
    };

    return (
        <div className="flex min-h-full flex-col">
            <CmsPageHeader
                eyebrow="Quote page"
                title="Estimate Builder"
                description="Services, tiers, add-ons, USD ranges and enquiry copy for the public quote page."
                publicHref="/quote"
                publicLabel="View quote page"
                formId="quote-form"
                loading={saving}
                saveLabel="Save Quote Page"
                dirty={dirty}
                onReset={reset}
            />

            <form
                id="quote-form"
                onSubmit={handleSubmit}
                aria-busy={saving}
                className="flex-1 space-y-5 p-4 pb-12 lg:p-6"
            >
                <div className="grid gap-5 xl:grid-cols-2">
                    <CmsSectionCard
                        title="Page copy"
                        description="Heading, intro and buttons shown on /quote."
                        icon={FileText}
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <CmsField label="Eyebrow" htmlFor="quote-eyebrow">
                                <Input
                                    id="quote-eyebrow"
                                    value={form.eyebrow}
                                    onChange={(e) =>
                                        update('eyebrow', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="[QUOTE]"
                                />
                            </CmsField>
                            <CmsField label="Title" htmlFor="quote-title" required>
                                <Input
                                    id="quote-title"
                                    value={form.title}
                                    onChange={(e) =>
                                        update('title', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="Build Your Estimate"
                                    required
                                />
                            </CmsField>
                        </div>
                        <CmsField
                            label="Description"
                            htmlFor="quote-description"
                        >
                            <Textarea
                                id="quote-description"
                                value={form.description}
                                onChange={(e) =>
                                    update('description', e.target.value)
                                }
                                rows={3}
                                className={cmsInputClass}
                                placeholder="Intro text under the heading"
                            />
                        </CmsField>
                        <CmsField
                            label="Disclaimer"
                            htmlFor="quote-disclaimer"
                        >
                            <Textarea
                                id="quote-disclaimer"
                                value={form.disclaimer}
                                onChange={(e) =>
                                    update('disclaimer', e.target.value)
                                }
                                rows={3}
                                className={cmsInputClass}
                                placeholder="Planning estimate disclaimer"
                            />
                        </CmsField>
                        <div className="grid gap-4 md:grid-cols-3">
                            <CmsField
                                label="Currency"
                                htmlFor="quote-currency"
                            >
                                <Input
                                    id="quote-currency"
                                    value={form.currency}
                                    onChange={(e) =>
                                        update('currency', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="USD"
                                />
                            </CmsField>
                            <CmsField
                                label="CTA button text"
                                htmlFor="quote-cta"
                            >
                                <Input
                                    id="quote-cta"
                                    value={form.ctaText}
                                    onChange={(e) =>
                                        update('ctaText', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="Send this estimate"
                                />
                            </CmsField>
                            <CmsField
                                label="CTA note"
                                htmlFor="quote-cta-note"
                            >
                                <Input
                                    id="quote-cta-note"
                                    value={form.ctaNote}
                                    onChange={(e) =>
                                        update('ctaNote', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="No payment is taken here."
                                />
                            </CmsField>
                        </div>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="How pricing adds up"
                        description="Each estimate is: base range + chosen tier + selected add-ons."
                        icon={CircleDollarSign}
                    >
                        <ul className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                            <li className="rounded border border-border bg-secondary/30 px-3 py-2">
                                <span className="font-mono text-primary">
                                    Base range
                                </span>{' '}
                                is the starting low/high for the service.
                            </li>
                            <li className="rounded border border-border bg-secondary/30 px-3 py-2">
                                <span className="font-mono text-primary">
                                    Tiers/options
                                </span>{' '}
                                add their low/high on top of the base. Use 0–0
                                when the tier is included in the base.
                            </li>
                            <li className="rounded border border-border bg-secondary/30 px-3 py-2">
                                <span className="font-mono text-primary">
                                    Add-ons
                                </span>{' '}
                                are optional and can be toggled independently.
                            </li>
                        </ul>
                    </CmsSectionCard>
                </div>

                <CmsSectionCard
                    title="Services & estimate options"
                    description="Order here is the order shown on the quote page. Reorder services, tiers and add-ons as needed."
                    icon={Calculator}
                    actions={
                        <Button
                            type="button"
                            size="sm"
                            onClick={() =>
                                update('services', [
                                    ...form.services,
                                    {
                                        key: makeKey('service'),
                                        id: '',
                                        name: '',
                                        description: '',
                                        icon: '✦',
                                        baseLow: '0',
                                        baseHigh: '0',
                                        nestugeUrl: '',
                                        options: [
                                            {
                                                key: makeKey('option'),
                                                label: 'Standard',
                                                description: '',
                                                low: '0',
                                                high: '0',
                                                delivery: '',
                                            },
                                        ],
                                        addOns: [],
                                    },
                                ])
                            }
                            className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            <Plus className="h-3.5 w-3.5 mr-1" />
                            Add service
                        </Button>
                    }
                >
                    {form.services.length === 0 && (
                        <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                            No services yet. Add at least one so visitors can
                            build an estimate.
                        </p>
                    )}

                    <div className="space-y-4">
                        {form.services.map((service, serviceIndex) => (
                            <div
                                key={service.key}
                                className="rounded-lg border border-border bg-secondary/30 p-4"
                            >
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                        <GripVertical className="h-3.5 w-3.5" />
                                        Service {serviceIndex + 1}
                                    </span>
                                    <CmsItemActions
                                        label="service"
                                        index={serviceIndex}
                                        total={form.services.length}
                                        onMoveUp={() =>
                                            update(
                                                'services',
                                                moveItem(
                                                    form.services,
                                                    serviceIndex,
                                                    -1
                                                )
                                            )
                                        }
                                        onMoveDown={() =>
                                            update(
                                                'services',
                                                moveItem(
                                                    form.services,
                                                    serviceIndex,
                                                    1
                                                )
                                            )
                                        }
                                        onDuplicate={() =>
                                            update('services', [
                                                ...form.services.slice(
                                                    0,
                                                    serviceIndex + 1
                                                ),
                                                {
                                                    ...service,
                                                    key: makeKey('service'),
                                                    id: service.id
                                                        ? `${service.id}-copy`
                                                        : '',
                                                },
                                                ...form.services.slice(
                                                    serviceIndex + 1
                                                ),
                                            ])
                                        }
                                        onRemove={() =>
                                            update(
                                                'services',
                                                form.services.filter(
                                                    (entry) =>
                                                        entry.key !==
                                                        service.key
                                                )
                                            )
                                        }
                                    />
                                </div>

                                <div className="grid gap-3 md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)]">
                                    <CmsField
                                        label="Icon"
                                        htmlFor={`service-icon-${service.key}`}
                                    >
                                        <Input
                                            id={`service-icon-${service.key}`}
                                            value={service.icon}
                                            onChange={(e) =>
                                                updateService(
                                                    serviceIndex,
                                                    (entry) => ({
                                                        ...entry,
                                                        icon: e.target.value,
                                                    })
                                                )
                                            }
                                            className={`${cmsInputClass} text-center`}
                                            placeholder="✦"
                                        />
                                    </CmsField>
                                    <CmsField
                                        label="Name"
                                        htmlFor={`service-name-${service.key}`}
                                    >
                                        <Input
                                            id={`service-name-${service.key}`}
                                            value={service.name}
                                            onChange={(e) =>
                                                updateService(
                                                    serviceIndex,
                                                    (entry) => ({
                                                        ...entry,
                                                        name: e.target.value,
                                                    })
                                                )
                                            }
                                            className={cmsInputClass}
                                            placeholder="Landing page or portfolio"
                                        />
                                    </CmsField>
                                    <CmsField
                                        label="ID"
                                        htmlFor={`service-id-${service.key}`}
                                        hint="Auto-slugged from name if empty."
                                    >
                                        <Input
                                            id={`service-id-${service.key}`}
                                            value={service.id}
                                            onChange={(e) =>
                                                updateService(
                                                    serviceIndex,
                                                    (entry) => ({
                                                        ...entry,
                                                        id: e.target.value,
                                                    })
                                                )
                                            }
                                            className={`${cmsInputClass} font-mono text-sm`}
                                            placeholder="landing-page"
                                        />
                                    </CmsField>
                                </div>

                                <CmsField
                                    label="Description"
                                    htmlFor={`service-description-${service.key}`}
                                >
                                    <Textarea
                                        id={`service-description-${service.key}`}
                                        value={service.description}
                                        onChange={(e) =>
                                            updateService(
                                                serviceIndex,
                                                (entry) => ({
                                                    ...entry,
                                                    description: e.target.value,
                                                })
                                            )
                                        }
                                        rows={2}
                                        className={cmsInputClass}
                                        placeholder="Short summary shown on the service card"
                                    />
                                </CmsField>

                                <div className="grid gap-3 md:grid-cols-2">
                                    <CmsField
                                        label="Base low (USD)"
                                        htmlFor={`service-low-${service.key}`}
                                    >
                                        <Input
                                            id={`service-low-${service.key}`}
                                            type="number"
                                            min={0}
                                            step={1}
                                            value={service.baseLow}
                                            onChange={(e) =>
                                                updateService(
                                                    serviceIndex,
                                                    (entry) => ({
                                                        ...entry,
                                                        baseLow:
                                                            e.target.value,
                                                    })
                                                )
                                            }
                                            className={cmsInputClass}
                                        />
                                    </CmsField>
                                    <CmsField
                                        label="Base high (USD)"
                                        htmlFor={`service-high-${service.key}`}
                                    >
                                        <Input
                                            id={`service-high-${service.key}`}
                                            type="number"
                                            min={0}
                                            step={1}
                                            value={service.baseHigh}
                                            onChange={(e) =>
                                                updateService(
                                                    serviceIndex,
                                                    (entry) => ({
                                                        ...entry,
                                                        baseHigh:
                                                            e.target.value,
                                                    })
                                                )
                                            }
                                            className={cmsInputClass}
                                        />
                                    </CmsField>
                                </div>

                                <CmsField
                                    label="Nestuge checkout link (optional)"
                                    htmlFor={`service-nestuge-${service.key}`}
                                    hint="When set, visitors see a 'Book & pay with Nestuge' button next to the estimate CTA. Leave empty until your Nestuge payment link is ready."
                                >
                                    <Input
                                        id={`service-nestuge-${service.key}`}
                                        type="url"
                                        value={service.nestugeUrl}
                                        onChange={(e) =>
                                            updateService(
                                                serviceIndex,
                                                (entry) => ({
                                                    ...entry,
                                                    nestugeUrl: e.target.value,
                                                })
                                            )
                                        }
                                        className={`${cmsInputClass} font-mono text-xs`}
                                        placeholder="https://nestuge.com/pay/..."
                                    />
                                </CmsField>

                                <div className="mt-4 space-y-2 rounded-md border border-border bg-secondary/20 p-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-medium text-foreground/90">
                                            Tiers / options
                                        </p>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                updateService(
                                                    serviceIndex,
                                                    (entry) => ({
                                                        ...entry,
                                                        options: [
                                                            ...entry.options,
                                                            {
                                                                key: makeKey(
                                                                    'option'
                                                                ),
                                                                label: '',
                                                                description: '',
                                                                low: '0',
                                                                high: '0',
                                                                delivery: '',
                                                            },
                                                        ],
                                                    })
                                                )
                                            }
                                            className="h-7 border-border bg-background text-[11px] text-foreground hover:bg-secondary"
                                        >
                                            <Plus className="h-3 w-3 mr-1" />
                                            Add tier
                                        </Button>
                                    </div>
                                    {service.options.map((option, optionIndex) => (
                                        <div
                                            key={option.key}
                                            className="rounded border border-border bg-secondary/40 p-3"
                                        >
                                            <div className="mb-2 flex items-center justify-between gap-2">
                                                <span className="font-mono text-[10px] text-muted-foreground">
                                                    Tier {optionIndex + 1}
                                                </span>
                                                <CmsItemActions
                                                    label="tier"
                                                    index={optionIndex}
                                                    total={
                                                        service.options.length
                                                    }
                                                    onMoveUp={() =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                options:
                                                                    moveItem(
                                                                        entry.options,
                                                                        optionIndex,
                                                                        -1
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    onMoveDown={() =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                options:
                                                                    moveItem(
                                                                        entry.options,
                                                                        optionIndex,
                                                                        1
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    onRemove={() =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                options:
                                                                    entry.options.filter(
                                                                        (item) =>
                                                                            item.key !==
                                                                            option.key
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-2 md:grid-cols-2">
                                                <Input
                                                    value={option.label}
                                                    onChange={(e) =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                options:
                                                                    entry.options.map(
                                                                        (item) =>
                                                                            item.key ===
                                                                            option.key
                                                                                ? {
                                                                                      ...item,
                                                                                      label: e
                                                                                          .target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Tier label"
                                                />
                                                <Input
                                                    value={option.delivery}
                                                    onChange={(e) =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                options:
                                                                    entry.options.map(
                                                                        (item) =>
                                                                            item.key ===
                                                                            option.key
                                                                                ? {
                                                                                      ...item,
                                                                                      delivery:
                                                                                          e
                                                                                              .target
                                                                                              .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Delivery, e.g. 1–2 weeks"
                                                />
                                            </div>
                                            <Input
                                                value={option.description}
                                                onChange={(e) =>
                                                    updateService(
                                                        serviceIndex,
                                                        (entry) => ({
                                                            ...entry,
                                                            options:
                                                                entry.options.map(
                                                                    (item) =>
                                                                        item.key ===
                                                                        option.key
                                                                            ? {
                                                                                  ...item,
                                                                                  description:
                                                                                      e
                                                                                          .target
                                                                                          .value,
                                                                              }
                                                                            : item
                                                                ),
                                                        })
                                                    )
                                                }
                                                className={`${cmsInputClass} mt-2`}
                                                placeholder="Short tier description"
                                            />
                                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                                <Input
                                                    type="number"
                                                    min={0}
                                                    step={1}
                                                    value={option.low}
                                                    onChange={(e) =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                options:
                                                                    entry.options.map(
                                                                        (item) =>
                                                                            item.key ===
                                                                            option.key
                                                                                ? {
                                                                                      ...item,
                                                                                      low: e
                                                                                          .target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Add-on low (USD)"
                                                />
                                                <Input
                                                    type="number"
                                                    min={0}
                                                    step={1}
                                                    value={option.high}
                                                    onChange={(e) =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                options:
                                                                    entry.options.map(
                                                                        (item) =>
                                                                            item.key ===
                                                                            option.key
                                                                                ? {
                                                                                      ...item,
                                                                                      high: e
                                                                                          .target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Add-on high (USD)"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-3 space-y-2 rounded-md border border-border bg-secondary/20 p-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-medium text-foreground/90">
                                            Add-ons
                                        </p>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                updateService(
                                                    serviceIndex,
                                                    (entry) => ({
                                                        ...entry,
                                                        addOns: [
                                                            ...entry.addOns,
                                                            {
                                                                key: makeKey(
                                                                    'addon'
                                                                ),
                                                                id: '',
                                                                label: '',
                                                                description: '',
                                                                low: '0',
                                                                high: '0',
                                                            },
                                                        ],
                                                    })
                                                )
                                            }
                                            className="h-7 border-border bg-background text-[11px] text-foreground hover:bg-secondary"
                                        >
                                            <Plus className="h-3 w-3 mr-1" />
                                            Add add-on
                                        </Button>
                                    </div>
                                    {service.addOns.map((addOn, addOnIndex) => (
                                        <div
                                            key={addOn.key}
                                            className="rounded border border-border bg-secondary/40 p-3"
                                        >
                                            <div className="mb-2 flex items-center justify-between gap-2">
                                                <span className="font-mono text-[10px] text-muted-foreground">
                                                    Add-on {addOnIndex + 1}
                                                </span>
                                                <CmsItemActions
                                                    label="add-on"
                                                    index={addOnIndex}
                                                    total={service.addOns.length}
                                                    onMoveUp={() =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                addOns: moveItem(
                                                                    entry.addOns,
                                                                    addOnIndex,
                                                                    -1
                                                                ),
                                                            })
                                                        )
                                                    }
                                                    onMoveDown={() =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                addOns: moveItem(
                                                                    entry.addOns,
                                                                    addOnIndex,
                                                                    1
                                                                ),
                                                            })
                                                        )
                                                    }
                                                    onRemove={() =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                addOns:
                                                                    entry.addOns.filter(
                                                                        (item) =>
                                                                            item.key !==
                                                                            addOn.key
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-2 md:grid-cols-2">
                                                <Input
                                                    value={addOn.label}
                                                    onChange={(e) =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                addOns:
                                                                    entry.addOns.map(
                                                                        (item) =>
                                                                            item.key ===
                                                                            addOn.key
                                                                                ? {
                                                                                      ...item,
                                                                                      label: e
                                                                                          .target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Add-on label"
                                                />
                                                <Input
                                                    value={addOn.id}
                                                    onChange={(e) =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                addOns:
                                                                    entry.addOns.map(
                                                                        (item) =>
                                                                            item.key ===
                                                                            addOn.key
                                                                                ? {
                                                                                      ...item,
                                                                                      id: e
                                                                                          .target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    className={`${cmsInputClass} font-mono text-sm`}
                                                    placeholder="Add-on ID (optional)"
                                                />
                                            </div>
                                            <Input
                                                value={addOn.description}
                                                onChange={(e) =>
                                                    updateService(
                                                        serviceIndex,
                                                        (entry) => ({
                                                            ...entry,
                                                            addOns:
                                                                entry.addOns.map(
                                                                    (item) =>
                                                                        item.key ===
                                                                        addOn.key
                                                                            ? {
                                                                                  ...item,
                                                                                  description:
                                                                                      e
                                                                                          .target
                                                                                          .value,
                                                                              }
                                                                            : item
                                                                ),
                                                        })
                                                    )
                                                }
                                                className={`${cmsInputClass} mt-2`}
                                                placeholder="Short add-on description"
                                            />
                                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                                <Input
                                                    type="number"
                                                    min={0}
                                                    step={1}
                                                    value={addOn.low}
                                                    onChange={(e) =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                addOns:
                                                                    entry.addOns.map(
                                                                        (item) =>
                                                                            item.key ===
                                                                            addOn.key
                                                                                ? {
                                                                                      ...item,
                                                                                      low: e
                                                                                          .target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Low (USD)"
                                                />
                                                <Input
                                                    type="number"
                                                    min={0}
                                                    step={1}
                                                    value={addOn.high}
                                                    onChange={(e) =>
                                                        updateService(
                                                            serviceIndex,
                                                            (entry) => ({
                                                                ...entry,
                                                                addOns:
                                                                    entry.addOns.map(
                                                                        (item) =>
                                                                            item.key ===
                                                                            addOn.key
                                                                                ? {
                                                                                      ...item,
                                                                                      high: e
                                                                                          .target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            })
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="High (USD)"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </CmsSectionCard>

                <div className="grid gap-5 xl:grid-cols-2">
                    <CmsSectionCard
                        title="Highlights & SEO"
                        description="Short proof points shown under the page intro, plus search metadata for /quote."
                        icon={Globe}
                    >
                        <CmsField
                            label="Highlights"
                            htmlFor="quote-highlights"
                            hint="One highlight per line. Shown as check chips under the page intro."
                        >
                            <Textarea
                                id="quote-highlights"
                                value={form.highlightsText}
                                onChange={(e) =>
                                    update('highlightsText', e.target.value)
                                }
                                rows={5}
                                className={cmsInputClass}
                                placeholder="Remote-ready African IT talent at transparent rates"
                            />
                        </CmsField>
                        <CmsField
                            label="SEO title"
                            htmlFor="quote-seo-title"
                            hint="Falls back to the page title if left empty."
                        >
                            <Input
                                id="quote-seo-title"
                                value={form.seoTitle}
                                onChange={(e) =>
                                    update('seoTitle', e.target.value)
                                }
                                className={cmsInputClass}
                                placeholder="Hire Cheap African Labour | Affordable African Developers"
                            />
                        </CmsField>
                        <CmsField
                            label="SEO description"
                            htmlFor="quote-seo-description"
                            hint="Aim for 150–160 characters."
                        >
                            <Textarea
                                id="quote-seo-description"
                                value={form.seoDescription}
                                onChange={(e) =>
                                    update('seoDescription', e.target.value)
                                }
                                rows={3}
                                className={cmsInputClass}
                                placeholder="Hire affordable African developers for remote IT projects..."
                            />
                        </CmsField>
                        <CmsField
                            label="SEO keywords"
                            htmlFor="quote-seo-keywords"
                            hint="Separate with commas or new lines."
                        >
                            <Textarea
                                id="quote-seo-keywords"
                                value={form.seoKeywordsText}
                                onChange={(e) =>
                                    update('seoKeywordsText', e.target.value)
                                }
                                rows={4}
                                className={`${cmsInputClass} font-mono text-xs`}
                                placeholder="hire cheap african labour, hire african developers"
                            />
                        </CmsField>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="FAQs"
                        description="Questions shown on /quote. They are also emitted as FAQPage structured data for search engines."
                        icon={HelpCircle}
                        actions={
                            <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                    update('faqs', [
                                        ...form.faqs,
                                        {
                                            key: makeKey('faq'),
                                            question: '',
                                            answer: '',
                                        },
                                    ])
                                }
                                className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                                <Plus className="h-3.5 w-3.5 mr-1" />
                                Add FAQ
                            </Button>
                        }
                    >
                        {form.faqs.length === 0 && (
                            <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                                No FAQs yet. Add common questions about
                                pricing, reliability, payments and timelines.
                            </p>
                        )}
                        <div className="space-y-3">
                            {form.faqs.map((faq, faqIndex) => (
                                <div
                                    key={faq.key}
                                    className="rounded-lg border border-border bg-secondary/30 p-3"
                                >
                                    <div className="mb-2 flex items-center justify-between gap-2">
                                        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                            FAQ {faqIndex + 1}
                                        </span>
                                        <CmsItemActions
                                            label="FAQ"
                                            index={faqIndex}
                                            total={form.faqs.length}
                                            onMoveUp={() =>
                                                update(
                                                    'faqs',
                                                    moveItem(
                                                        form.faqs,
                                                        faqIndex,
                                                        -1
                                                    )
                                                )
                                            }
                                            onMoveDown={() =>
                                                update(
                                                    'faqs',
                                                    moveItem(
                                                        form.faqs,
                                                        faqIndex,
                                                        1
                                                    )
                                                )
                                            }
                                            onRemove={() =>
                                                update(
                                                    'faqs',
                                                    form.faqs.filter(
                                                        (entry) =>
                                                            entry.key !==
                                                            faq.key
                                                    )
                                                )
                                            }
                                        />
                                    </div>
                                    <Input
                                        value={faq.question}
                                        onChange={(e) =>
                                            update(
                                                'faqs',
                                                form.faqs.map((entry) =>
                                                    entry.key === faq.key
                                                        ? {
                                                              ...entry,
                                                              question:
                                                                  e.target
                                                                      .value,
                                                          }
                                                        : entry
                                                )
                                            )
                                        }
                                        className={cmsInputClass}
                                        placeholder="Question"
                                    />
                                    <Textarea
                                        value={faq.answer}
                                        onChange={(e) =>
                                            update(
                                                'faqs',
                                                form.faqs.map((entry) =>
                                                    entry.key === faq.key
                                                        ? {
                                                              ...entry,
                                                              answer: e.target
                                                                  .value,
                                                          }
                                                        : entry
                                                )
                                            )
                                        }
                                        rows={3}
                                        className={`${cmsInputClass} mt-2`}
                                        placeholder="Answer shown when the question is opened"
                                    />
                                </div>
                            ))}
                        </div>
                    </CmsSectionCard>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <CmsSaveStatus
                        saving={saving}
                        savedAt={savedAt}
                        dirty={dirty}
                    />
                    <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Settings2 className="h-3.5 w-3.5" />
                        Changes go live on /quote after saving.
                    </p>
                </div>
            </form>
        </div>
    );
}
