'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    Clock,
    Globe,
    Mail,
    MapPin,
    MessageSquare,
    Phone,
    Plus,
    Share2,
    User,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CmsEditorSkeleton } from '@/components/loading/skeletons';
import {
    CmsField,
    CmsItemActions,
    CmsLockPanel,
    CmsPageHeader,
    CmsPreviewPanel,
    CmsSaveStatus,
    CmsSectionCard,
    cmsInputClass,
} from '@/components/cms/cms-ui';
import { useCmsSection } from '@/components/cms/use-cms-section';
import { useUnsavedChanges } from '@/components/cms/use-unsaved-changes';
import { makeKey, moveItem } from '@/lib/list-utils';
import type { ContactContent } from '@/lib/validation/content';

type SocialRow = { key: string; platform: string; url: string };

type ContactFormState = {
    title: string;
    description: string;
    email: string;
    phone: string;
    location: string;
    availability: string;
    socialLinks: SocialRow[];
};

function formFromContent(content: ContactContent): ContactFormState {
    return {
        title: content.title || '',
        description: content.description || '',
        email: content.email || '',
        phone: content.phone || '',
        location: content.location || '',
        availability: content.availability || '',
        socialLinks: (content.socialLinks || []).map((link) => ({
            key: makeKey('social'),
            platform: link.platform || '',
            url: link.url || '',
        })),
    };
}

export default function ContactCMSEditor() {
    const { fetching, saving, savedAt, clearSaved, load, save } =
        useCmsSection<ContactContent>('/api/cms/contact');

    const [form, setForm] = useState<ContactFormState | null>(null);
    const [savedContent, setSavedContent] = useState<ContactContent | null>(
        null
    );
    const [baseline, setBaseline] = useState<string | null>(null);
    const [locks, setLocks] = useState<Record<string, boolean>>({});
    const [showAdvanced, setShowAdvanced] = useState(false);

    const applyContent = useCallback((content: ContactContent) => {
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
                    toast.error('Failed to load contact content', {
                        description:
                            error instanceof Error ? error.message : undefined,
                    });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [load, applyContent]);

    const update = <K extends keyof ContactFormState>(
        key: K,
        value: ContactFormState[K]
    ) => {
        clearSaved();
        setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    };

    const dirty = baseline !== null && JSON.stringify(form) !== baseline;
    useUnsavedChanges(dirty);

    if (fetching || !form) {
        return <CmsEditorSkeleton title="Loading contact editor..." />;
    }

    const reset = () => {
        if (savedContent) applyContent(savedContent);
        setLocks({});
    };

    const updateSocial = (
        row: SocialRow,
        field: 'platform' | 'url',
        value: string
    ) => {
        update(
            'socialLinks',
            form.socialLinks.map((link) =>
                link.key === row.key ? { ...link, [field]: value } : link
            )
        );
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const formData = new FormData();
        const setText = (
            key:
                | 'title'
                | 'description'
                | 'email'
                | 'phone'
                | 'location'
                | 'availability',
            value: string
        ) => {
            formData.append(key, locks[key] ? 'SKIP_UPDATE' : value);
        };

        setText('title', form.title);
        setText('description', form.description);
        setText('email', form.email);
        setText('phone', form.phone);
        setText('location', form.location);
        setText('availability', form.availability);
        formData.append(
            'socialLinks',
            locks.socialLinks
                ? 'SKIP_UPDATE'
                : JSON.stringify(
                      form.socialLinks
                          .map((link) => ({
                              platform: link.platform.trim(),
                              url: link.url.trim(),
                          }))
                          .filter((link) => link.platform && link.url)
                  )
        );

        try {
            const saved = await save(formData);
            applyContent(saved);
            toast.success('Contact content updated successfully');
        } catch (error) {
            toast.error('Failed to update contact content', {
                description: error instanceof Error ? error.message : undefined,
            });
        }
    };

    const visibleSocials = form.socialLinks.filter(
        (link) => link.platform.trim() || link.url.trim()
    );

    const lockLabels = [
        { key: 'title', label: 'Page title' },
        { key: 'description', label: 'Description' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'location', label: 'Location' },
        { key: 'availability', label: 'Availability' },
        { key: 'socialLinks', label: 'Social links' },
    ];

    return (
        <div className="flex min-h-full flex-col">
            <CmsPageHeader
                eyebrow="Contact page"
                title="Contact Info"
                description="Contact heading, channels, availability and social links."
                publicHref="/contact"
                publicLabel="View contact"
                formId="contact-form"
                loading={saving}
                saveLabel="Save Contact"
                dirty={dirty}
                onReset={reset}
            />

            <form
                id="contact-form"
                onSubmit={handleSubmit}
                aria-busy={saving}
                className="grid flex-1 gap-6 p-4 lg:p-6 xl:grid-cols-[minmax(0,1fr)_420px]"
            >
                <div className="min-w-0 space-y-5">
                    <CmsSectionCard
                        title="Contact details"
                        description="Shown in the contact info card on /contact."
                        icon={MessageSquare}
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <CmsField
                                label="Page title"
                                htmlFor="contact-title"
                                required
                            >
                                <Input
                                    id="contact-title"
                                    value={form.title}
                                    onChange={(e) =>
                                        update('title', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="Get In Touch"
                                    required
                                />
                            </CmsField>
                            <CmsField
                                label="Page description"
                                htmlFor="contact-description"
                            >
                                <Input
                                    id="contact-description"
                                    value={form.description}
                                    onChange={(e) =>
                                        update('description', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="Have a question or want to work together?"
                                />
                            </CmsField>
                            <CmsField label="Email" htmlFor="contact-email">
                                <Input
                                    id="contact-email"
                                    type="email"
                                    value={form.email}
                                    onChange={(e) =>
                                        update('email', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="you@example.com"
                                />
                            </CmsField>
                            <CmsField label="Phone" htmlFor="contact-phone">
                                <Input
                                    id="contact-phone"
                                    value={form.phone}
                                    onChange={(e) =>
                                        update('phone', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="+234..."
                                />
                            </CmsField>
                            <CmsField
                                label="Location"
                                htmlFor="contact-location"
                            >
                                <Input
                                    id="contact-location"
                                    value={form.location}
                                    onChange={(e) =>
                                        update('location', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="City, Country"
                                />
                            </CmsField>
                            <CmsField
                                label="Availability"
                                htmlFor="contact-availability"
                            >
                                <Input
                                    id="contact-availability"
                                    value={form.availability}
                                    onChange={(e) =>
                                        update('availability', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="Available for freelance work"
                                />
                            </CmsField>
                        </div>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Social links"
                        description="Icon buttons shown under the contact details."
                        icon={Share2}
                        actions={
                            <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                    update('socialLinks', [
                                        ...form.socialLinks,
                                        {
                                            key: makeKey('social'),
                                            platform: '',
                                            url: '',
                                        },
                                    ])
                                }
                                className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add link
                            </Button>
                        }
                    >
                        {form.socialLinks.length === 0 && (
                            <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                                No social links yet. Add a platform and URL.
                            </p>
                        )}
                        <div className="space-y-3">
                            {form.socialLinks.map((row, index) => (
                                <div
                                    key={row.key}
                                    className="rounded-lg border border-border bg-secondary/30 p-3"
                                >
                                    <div className="mb-2 flex items-center justify-between gap-2">
                                        <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                                            Link {index + 1}
                                        </p>
                                        <CmsItemActions
                                            label="social link"
                                            index={index}
                                            total={form.socialLinks.length}
                                            onMoveUp={() =>
                                                update(
                                                    'socialLinks',
                                                    moveItem(
                                                        form.socialLinks,
                                                        index,
                                                        -1
                                                    )
                                                )
                                            }
                                            onMoveDown={() =>
                                                update(
                                                    'socialLinks',
                                                    moveItem(
                                                        form.socialLinks,
                                                        index,
                                                        1
                                                    )
                                                )
                                            }
                                            onDuplicate={() =>
                                                update('socialLinks', [
                                                    ...form.socialLinks.slice(
                                                        0,
                                                        index + 1
                                                    ),
                                                    {
                                                        ...row,
                                                        key: makeKey('social'),
                                                    },
                                                    ...form.socialLinks.slice(
                                                        index + 1
                                                    ),
                                                ])
                                            }
                                            onRemove={() =>
                                                update(
                                                    'socialLinks',
                                                    form.socialLinks.filter(
                                                        (link) =>
                                                            link.key !== row.key
                                                    )
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-3 md:grid-cols-[200px_minmax(0,1fr)]">
                                        <CmsField
                                            label="Platform"
                                            htmlFor={`social-platform-${row.key}`}
                                        >
                                            <Input
                                                id={`social-platform-${row.key}`}
                                                value={row.platform}
                                                onChange={(e) =>
                                                    updateSocial(
                                                        row,
                                                        'platform',
                                                        e.target.value
                                                    )
                                                }
                                                className={cmsInputClass}
                                                placeholder="GitHub"
                                            />
                                        </CmsField>
                                        <CmsField
                                            label="URL"
                                            htmlFor={`social-url-${row.key}`}
                                        >
                                            <Input
                                                id={`social-url-${row.key}`}
                                                value={row.url}
                                                onChange={(e) =>
                                                    updateSocial(
                                                        row,
                                                        'url',
                                                        e.target.value
                                                    )
                                                }
                                                className={`${cmsInputClass} font-mono text-sm`}
                                                placeholder="https://..."
                                            />
                                        </CmsField>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CmsSectionCard>

                    <CmsLockPanel
                        open={showAdvanced}
                        onToggleOpen={() => setShowAdvanced((prev) => !prev)}
                        locks={locks}
                        labels={lockLabels}
                        onToggle={(key) =>
                            setLocks((prev) => ({
                                ...prev,
                                [key]: !prev[key],
                            }))
                        }
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                        <CmsSaveStatus
                            saving={saving}
                            savedAt={savedAt}
                            dirty={dirty}
                        />
                        <p className="text-[11px] text-muted-foreground">
                            Changes appear on /contact after saving.
                        </p>
                    </div>
                </div>

                <aside className="min-w-0 xl:sticky xl:top-20 xl:self-start">
                    <CmsPreviewPanel
                        title="Live contact preview"
                        description="The public contact heading and info card."
                    >
                        <div className="space-y-5 rounded-lg border border-border bg-secondary/40 p-4">
                            <div className="space-y-1 text-center">
                                <p className="font-mono text-xl font-bold uppercase text-foreground">
                                    [{form.title || 'Get In Touch'}]
                                </p>
                                {form.description && (
                                    <p className="font-mono text-[11px] text-muted-foreground">
                                        &gt; {form.description}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-4 rounded-lg border-2 border-border bg-secondary/30 p-4">
                                <div className="flex items-center gap-2 border-b border-border pb-2">
                                    <MessageSquare className="h-4 w-4 text-primary" />
                                    <p className="text-sm font-semibold text-foreground">
                                        Contact Information
                                    </p>
                                </div>

                                {form.email && (
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                            <Mail className="h-4 w-4 text-primary" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-foreground">
                                                Email
                                            </p>
                                            <p className="break-all text-xs text-muted-foreground">
                                                {form.email}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {form.phone && (
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                            <Phone className="h-4 w-4 text-primary" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-foreground">
                                                Phone
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {form.phone}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {form.location && (
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                            <MapPin className="h-4 w-4 text-primary" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-foreground">
                                                Location
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {form.location}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {form.availability && (
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                            <Clock className="h-4 w-4 text-primary" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-foreground">
                                                Availability
                                            </p>
                                            <p className="whitespace-pre-line text-xs text-muted-foreground">
                                                {form.availability}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {!form.email &&
                                    !form.phone &&
                                    !form.location &&
                                    !form.availability && (
                                        <p className="text-xs text-muted-foreground">
                                            Add an email, phone, location or
                                            availability note.
                                        </p>
                                    )}

                                {visibleSocials.length > 0 && (
                                    <div className="space-y-2 border-t border-border pt-3">
                                        <p className="text-[11px] font-medium text-foreground/85">
                                            Social Media
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {visibleSocials.map((link) => (
                                                <span
                                                    key={link.key}
                                                    className="inline-flex items-center gap-1.5 rounded border border-border bg-card px-2 py-1 text-[10px] text-foreground/85"
                                                    title={link.url}
                                                >
                                                    <Globe className="h-3 w-3 text-primary" />
                                                    {link.platform || 'Link'}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
                                <User className="h-3 w-3" />
                                Contact form stays unchanged below this card.
                            </p>
                        </div>
                    </CmsPreviewPanel>
                </aside>
            </form>
        </div>
    );
}
