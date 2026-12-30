'use client';

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    GripVertical,
    Image as ImageIcon,
    Layers,
    Megaphone,
    Plus,
    Sparkles,
    Type,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CmsEditorSkeleton } from '@/components/loading/skeletons';
import {
    CmsField,
    CmsImageField,
    CmsItemActions,
    CmsLockPanel,
    CmsPageHeader,
    CmsPreviewPanel,
    CmsSaveStatus,
    CmsSectionCard,
    cmsInputClass,
    useObjectUrl,
} from '@/components/cms/cms-ui';
import { useCmsSection } from '@/components/cms/use-cms-section';
import { useUnsavedChanges } from '@/components/cms/use-unsaved-changes';
import { moveItem, makeKey } from '@/lib/list-utils';
import type { HeroContent } from '@/lib/validation/content';

type TechStackRow = { key: string; name: string; icon: string };
type SequenceRow = { key: string; value: string };
type CtaRow = {
    key: string;
    text: string;
    link: string;
    variant: 'primary' | 'secondary';
};
type HeroFormState = {
    title: string;
    subtitle: string;
    subtitleSuffix: string;
    description: string;
    ctas: CtaRow[];
    techStackTitle: string;
    techStackDescription: string;
    typeAnimationSequence: SequenceRow[];
    techStack: TechStackRow[];
};

function formFromContent(content: HeroContent): HeroFormState {
    const ctas: CtaRow[] =
        content.ctas && content.ctas.length > 0
            ? content.ctas.map((cta, index) => ({
                  key: makeKey('cta'),
                  text: cta.text || '',
                  link: cta.link || '',
                  variant:
                      cta.variant === 'primary'
                          ? 'primary'
                          : index === 0
                          ? 'primary'
                          : 'secondary',
              }))
            : [
                  ...(content.ctaText
                      ? [
                            {
                                key: makeKey('cta'),
                                text: content.ctaText,
                                link: content.ctaLink || '/projects',
                                variant: 'primary' as const,
                            },
                        ]
                      : []),
                  ...(content.secondaryCtaText
                      ? [
                            {
                                key: makeKey('cta'),
                                text: content.secondaryCtaText,
                                link: content.secondaryCtaLink || '/about',
                                variant: 'secondary' as const,
                            },
                        ]
                      : []),
              ];
    return {
        title: content.title || '',
        subtitle: content.subtitle || '',
        subtitleSuffix: content.subtitleSuffix || '',
        description: content.description || '',
        ctas,
        techStackTitle: content.techStackTitle || '',
        techStackDescription: content.techStackDescription || '',
        typeAnimationSequence: (content.typeAnimationSequence || []).map(
            (value) => ({ key: makeKey('word'), value })
        ),
        techStack: (content.techStack || []).map((item) => ({
            key: makeKey('tech'),
            name: item.name,
            icon: item.icon || '⚡',
        })),
    };
}

export default function HeroCMSEditor() {
    const { fetching, saving, savedAt, clearSaved, load, save } =
        useCmsSection<HeroContent>('/api/cms/hero');

    const [form, setForm] = useState<HeroFormState | null>(null);
    const [savedContent, setSavedContent] = useState<HeroContent | null>(null);
    const [profileUrl, setProfileUrl] = useState('');
    const [profileFile, setProfileFile] = useState<File | null>(null);
    const [removeProfile, setRemoveProfile] = useState(false);
    const [baseline, setBaseline] = useState<string | null>(null);
    const [locks, setLocks] = useState<Record<string, boolean>>({});
    const [showAdvanced, setShowAdvanced] = useState(false);

    const filePreviewUrl = useObjectUrl(profileFile);

    const applyContent = useCallback((content: HeroContent) => {
        const next = formFromContent(content);
        setForm(next);
        setSavedContent(content);
        setProfileUrl(content.profileImage?.url || '');
        setProfileFile(null);
        setRemoveProfile(false);
        setBaseline(JSON.stringify({ form: next, image: 'KEEP' }));
    }, []);

    useEffect(() => {
        let cancelled = false;
        load()
            .then((content) => {
                if (!cancelled) applyContent(content);
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    toast.error('Failed to load hero content', {
                        description:
                            error instanceof Error ? error.message : undefined,
                    });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [load, applyContent]);

    const update = <K extends keyof HeroFormState>(
        key: K,
        value: HeroFormState[K]
    ) => {
        clearSaved();
        setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    };

    const snapshot = JSON.stringify({
        form,
        image: profileFile
            ? `FILE:${profileFile.name}:${profileFile.size}`
            : removeProfile
            ? 'REMOVE'
            : 'KEEP',
    });
    const dirty = baseline !== null && snapshot !== baseline;
    useUnsavedChanges(dirty);

    if (fetching || !form) {
        return <CmsEditorSkeleton title="Loading hero editor..." />;
    }

    const reset = () => {
        if (savedContent) applyContent(savedContent);
        setLocks({});
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const formData = new FormData();
        const setText = (
            key: keyof Omit<HeroFormState, 'ctas' | 'typeAnimationSequence' | 'techStack'>,
            value: string
        ) => {
            formData.append(
                key,
                locks[key as string] ? 'SKIP_UPDATE' : value
            );
        };

        setText('title', form.title);
        setText('subtitle', form.subtitle);
        setText('subtitleSuffix', form.subtitleSuffix);
        setText('description', form.description);
        setText('techStackTitle', form.techStackTitle);
        setText('techStackDescription', form.techStackDescription);
        formData.append(
            'ctas',
            locks.ctas
                ? 'SKIP_UPDATE'
                : JSON.stringify(
                      form.ctas
                          .map((cta) => ({
                              text: cta.text.trim(),
                              link: cta.link.trim(),
                              variant: cta.variant,
                          }))
                          .filter((cta) => cta.text && cta.link)
                  )
        );

        formData.append(
            'typeAnimationSequence',
            locks.typeAnimationSequence
                ? 'SKIP_UPDATE'
                : JSON.stringify(
                      form.typeAnimationSequence
                          .map((item) => item.value.trim())
                          .filter(Boolean)
                  )
        );
        formData.append(
            'techStack',
            locks.techStack
                ? 'SKIP_UPDATE'
                : JSON.stringify(
                      form.techStack
                          .map((item) => ({
                              name: item.name.trim(),
                              icon: item.icon.trim() || '⚡',
                          }))
                          .filter((item) => item.name)
                  )
        );

        if (!locks.profileImage) {
            if (profileFile) {
                formData.append('profileImage', profileFile);
            } else if (removeProfile) {
                formData.append('remove_profile_image', 'true');
            }
        }

        try {
            const saved = await save(formData);
            applyContent(saved);
            toast.success('Hero content updated successfully');
        } catch (error) {
            toast.error('Failed to update hero content', {
                description: error instanceof Error ? error.message : undefined,
            });
        }
    };

    const previewImage = removeProfile
        ? ''
        : filePreviewUrl || profileUrl || '/maziofweb3.webp';

    const lockLabels = [
        { key: 'title', label: 'Title' },
        { key: 'subtitle', label: 'Subtitle' },
        { key: 'subtitleSuffix', label: 'Subtitle suffix' },
        { key: 'description', label: 'Description' },
        { key: 'ctas', label: 'Call-to-action buttons' },
        { key: 'typeAnimationSequence', label: 'Typewriter sequence' },
        { key: 'techStackTitle', label: 'Tech stack title' },
        { key: 'techStackDescription', label: 'Tech stack description' },
        { key: 'techStack', label: 'Tech stack items' },
        { key: 'profileImage', label: 'Profile image' },
    ];

    return (
        <div className="flex min-h-full flex-col">
            <CmsPageHeader
                eyebrow="Home page"
                title="Hero Section"
                description="Headline, typewriter words, calls to action, profile image and tech stack for the landing page."
                publicHref="/"
                publicLabel="View home"
                formId="hero-form"
                loading={saving}
                saveLabel="Save Hero"
                dirty={dirty}
                onReset={reset}
            />

            <form
                id="hero-form"
                onSubmit={handleSubmit}
                aria-busy={saving}
                className="grid flex-1 gap-6 p-4 lg:p-6 xl:grid-cols-[minmax(0,1fr)_420px]"
            >
                <div className="min-w-0 space-y-5">
                    <CmsSectionCard
                        title="Headline"
                        description="The main text visitors read first."
                        icon={Sparkles}
                    >
                        <CmsField label="Title" htmlFor="hero-title" required>
                            <Input
                                id="hero-title"
                                value={form.title}
                                onChange={(e) =>
                                    update('title', e.target.value)
                                }
                                className={cmsInputClass}
                                placeholder="[ MaziOfWeb3 | Somtochukwu ]"
                                required
                            />
                        </CmsField>

                        <div className="grid gap-4 md:grid-cols-2">
                            <CmsField
                                label="Subtitle prefix"
                                htmlFor="hero-subtitle"
                                hint="Shown before the animated word, e.g. FullStack"
                            >
                                <Input
                                    id="hero-subtitle"
                                    value={form.subtitle}
                                    onChange={(e) =>
                                        update('subtitle', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="FullStack"
                                />
                            </CmsField>
                            <CmsField
                                label="Subtitle suffix"
                                htmlFor="hero-subtitle-suffix"
                                hint="Shown after the animated word, e.g. Developer"
                            >
                                <Input
                                    id="hero-subtitle-suffix"
                                    value={form.subtitleSuffix}
                                    onChange={(e) =>
                                        update(
                                            'subtitleSuffix',
                                            e.target.value
                                        )
                                    }
                                    className={cmsInputClass}
                                    placeholder="Developer"
                                />
                            </CmsField>
                        </div>
                        <p className="rounded border border-border bg-secondary/30 px-3 py-2 text-[11px] text-muted-foreground">
                            Render order: prefix + animated word (from the
                            sequence below) + suffix. For example:{' '}
                            <span className="font-mono text-foreground/85">
                                FullStack{' '}
                                <span className="text-primary">W3B</span>{' '}
                                Developer
                            </span>
                        </p>

                        <CmsField
                            label="Description"
                            htmlFor="hero-description"
                        >
                            <Textarea
                                id="hero-description"
                                value={form.description}
                                onChange={(e) =>
                                    update('description', e.target.value)
                                }
                                rows={3}
                                className={cmsInputClass}
                                placeholder="I build innovative web solutions..."
                            />
                        </CmsField>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Calls to action"
                        description="Buttons shown under the headline. Reorder, duplicate, add or remove them."
                        icon={Megaphone}
                        actions={
                            <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                    update('ctas', [
                                        ...form.ctas,
                                        {
                                            key: makeKey('cta'),
                                            text: '',
                                            link: '/',
                                            variant: 'secondary',
                                        },
                                    ])
                                }
                                className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                                <Plus className="h-3.5 w-3.5 mr-1" />
                                Add button
                            </Button>
                        }
                    >
                        {form.ctas.length === 0 && (
                            <p className="rounded border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                                No buttons yet. Add one or more calls to action
                                for the hero.
                            </p>
                        )}
                        <div className="space-y-2">
                            {form.ctas.map((cta, index) => (
                                <div
                                    key={cta.key}
                                    className="rounded-md border border-border bg-secondary/30 p-3"
                                >
                                    <div className="mb-2 flex items-center justify-between gap-2">
                                        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                            <GripVertical className="h-3.5 w-3.5" />
                                            Button {index + 1}
                                        </span>
                                        <CmsItemActions
                                            label="call-to-action"
                                            index={index}
                                            total={form.ctas.length}
                                            onMoveUp={() =>
                                                update(
                                                    'ctas',
                                                    moveItem(form.ctas, index, -1)
                                                )
                                            }
                                            onMoveDown={() =>
                                                update(
                                                    'ctas',
                                                    moveItem(form.ctas, index, 1)
                                                )
                                            }
                                            onDuplicate={() =>
                                                update('ctas', [
                                                    ...form.ctas.slice(
                                                        0,
                                                        index + 1
                                                    ),
                                                    {
                                                        ...cta,
                                                        key: makeKey('cta'),
                                                    },
                                                    ...form.ctas.slice(index + 1),
                                                ])
                                            }
                                            onRemove={() =>
                                                update(
                                                    'ctas',
                                                    form.ctas.filter(
                                                        (entry) =>
                                                            entry.key !== cta.key
                                                    )
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]">
                                        <CmsField
                                            label="Button text"
                                            htmlFor={`hero-cta-text-${cta.key}`}
                                        >
                                            <Input
                                                id={`hero-cta-text-${cta.key}`}
                                                value={cta.text}
                                                onChange={(e) =>
                                                    update(
                                                        'ctas',
                                                        form.ctas.map((entry) =>
                                                            entry.key === cta.key
                                                                ? {
                                                                      ...entry,
                                                                      text: e
                                                                          .target
                                                                          .value,
                                                                  }
                                                                : entry
                                                        )
                                                    )
                                                }
                                                className={cmsInputClass}
                                                placeholder="View my Projects"
                                            />
                                        </CmsField>
                                        <CmsField
                                            label="Link"
                                            htmlFor={`hero-cta-link-${cta.key}`}
                                        >
                                            <Input
                                                id={`hero-cta-link-${cta.key}`}
                                                value={cta.link}
                                                onChange={(e) =>
                                                    update(
                                                        'ctas',
                                                        form.ctas.map((entry) =>
                                                            entry.key === cta.key
                                                                ? {
                                                                      ...entry,
                                                                      link: e
                                                                          .target
                                                                          .value,
                                                                  }
                                                                : entry
                                                        )
                                                    )
                                                }
                                                className={`${cmsInputClass} font-mono text-sm`}
                                                placeholder="/projects"
                                            />
                                        </CmsField>
                                        <CmsField
                                            label="Style"
                                            htmlFor={`hero-cta-variant-${cta.key}`}
                                        >
                                            <select
                                                id={`hero-cta-variant-${cta.key}`}
                                                value={cta.variant}
                                                onChange={(e) =>
                                                    update(
                                                        'ctas',
                                                        form.ctas.map((entry) =>
                                                            entry.key === cta.key
                                                                ? {
                                                                      ...entry,
                                                                      variant:
                                                                          e.target
                                                                              .value ===
                                                                          'primary'
                                                                              ? 'primary'
                                                                              : 'secondary',
                                                                  }
                                                                : entry
                                                        )
                                                    )
                                                }
                                                className={cmsInputClass}
                                            >
                                                <option value="primary">
                                                    Primary
                                                </option>
                                                <option value="secondary">
                                                    Secondary
                                                </option>
                                            </select>
                                        </CmsField>
                                    </div>
                                </div>
                            ))}
                        </div>

                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Typewriter sequence"
                        description="Words typed between the subtitle prefix and suffix. Reorder them to change the loop."
                        icon={Type}
                        actions={
                            <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                    update('typeAnimationSequence', [
                                        ...form.typeAnimationSequence,
                                        { key: makeKey('word'), value: '' },
                                    ])
                                }
                                className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add word
                            </Button>
                        }
                    >
                        {form.typeAnimationSequence.length === 0 && (
                            <p className="rounded border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                                No animated words yet. Add one to show a rotating
                                term beside the subtitle.
                            </p>
                        )}
                        <div className="space-y-2">
                            {form.typeAnimationSequence.map((row, index) => (
                                <div
                                    key={row.key}
                                    className="flex items-center gap-2 rounded-md border border-border bg-secondary/30 p-2"
                                >
                                    <span className="w-6 shrink-0 text-center font-mono text-[10px] text-primary">
                                        {index + 1}
                                    </span>
                                    <Input
                                        value={row.value}
                                        onChange={(e) =>
                                            update(
                                                'typeAnimationSequence',
                                                form.typeAnimationSequence.map(
                                                    (item) =>
                                                        item.key === row.key
                                                            ? {
                                                                  ...item,
                                                                  value: e
                                                                      .target
                                                                      .value,
                                                              }
                                                            : item
                                                )
                                            )
                                        }
                                        className={cmsInputClass}
                                        placeholder="W3B"
                                    />
                                    <CmsItemActions
                                        label="word"
                                        index={index}
                                        total={
                                            form.typeAnimationSequence.length
                                        }
                                        onMoveUp={() =>
                                            update(
                                                'typeAnimationSequence',
                                                moveItem(
                                                    form.typeAnimationSequence,
                                                    index,
                                                    -1
                                                )
                                            )
                                        }
                                        onMoveDown={() =>
                                            update(
                                                'typeAnimationSequence',
                                                moveItem(
                                                    form.typeAnimationSequence,
                                                    index,
                                                    1
                                                )
                                            )
                                        }
                                        onRemove={() =>
                                            update(
                                                'typeAnimationSequence',
                                                form.typeAnimationSequence.filter(
                                                    (item) =>
                                                        item.key !== row.key
                                                )
                                            )
                                        }
                                    />
                                </div>
                            ))}
                        </div>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Tech stack"
                        description="Shown across all public themes (physics stack in Terminal, grouped domains in Editorial, command list in Workbench, numbered toolkit in Print)."
                        icon={Layers}
                        actions={
                            <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                    update('techStack', [
                                        ...form.techStack,
                                        {
                                            key: makeKey('tech'),
                                            name: '',
                                            icon: '⚡',
                                        },
                                    ])
                                }
                                className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add item
                            </Button>
                        }
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <CmsField
                                label="Section title"
                                htmlFor="hero-tech-title"
                            >
                                <Input
                                    id="hero-tech-title"
                                    value={form.techStackTitle}
                                    onChange={(e) =>
                                        update(
                                            'techStackTitle',
                                            e.target.value
                                        )
                                    }
                                    className={cmsInputClass}
                                    placeholder="[My Tech Stack]"
                                />
                            </CmsField>
                            <CmsField
                                label="Section description"
                                htmlFor="hero-tech-description"
                            >
                                <Input
                                    id="hero-tech-description"
                                    value={form.techStackDescription}
                                    onChange={(e) =>
                                        update(
                                            'techStackDescription',
                                            e.target.value
                                        )
                                    }
                                    className={cmsInputClass}
                                    placeholder="> ...what I'm good at"
                                />
                            </CmsField>
                        </div>

                        <div className="space-y-2">
                            {form.techStack.map((item, index) => (
                                <div
                                    key={item.key}
                                    className="flex items-center gap-2 rounded-md border border-border bg-secondary/30 p-2"
                                >
                                    <Input
                                        value={item.icon}
                                        onChange={(e) =>
                                            update(
                                                'techStack',
                                                form.techStack.map((entry) =>
                                                    entry.key === item.key
                                                        ? {
                                                              ...entry,
                                                              icon: e.target
                                                                  .value,
                                                          }
                                                        : entry
                                                )
                                            )
                                        }
                                        className={`${cmsInputClass} w-14 shrink-0 text-center`}
                                        aria-label={`${item.name || 'Tech'} icon`}
                                        placeholder="⚡"
                                    />
                                    <Input
                                        value={item.name}
                                        onChange={(e) =>
                                            update(
                                                'techStack',
                                                form.techStack.map((entry) =>
                                                    entry.key === item.key
                                                        ? {
                                                              ...entry,
                                                              name: e.target
                                                                  .value,
                                                          }
                                                        : entry
                                                )
                                            )
                                        }
                                        className={cmsInputClass}
                                        placeholder="Technology name"
                                    />
                                    <CmsItemActions
                                        label="tech item"
                                        index={index}
                                        total={form.techStack.length}
                                        onMoveUp={() =>
                                            update(
                                                'techStack',
                                                moveItem(
                                                    form.techStack,
                                                    index,
                                                    -1
                                                )
                                            )
                                        }
                                        onMoveDown={() =>
                                            update(
                                                'techStack',
                                                moveItem(
                                                    form.techStack,
                                                    index,
                                                    1
                                                )
                                            )
                                        }
                                        onRemove={() =>
                                            update(
                                                'techStack',
                                                form.techStack.filter(
                                                    (entry) =>
                                                        entry.key !== item.key
                                                )
                                            )
                                        }
                                    />
                                </div>
                            ))}
                            {form.techStack.length === 0 && (
                                <p className="rounded border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                                    No tech stack items yet.
                                </p>
                            )}
                        </div>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Profile image"
                        description="Square image shown beside the hero copy."
                        icon={ImageIcon}
                    >
                        <CmsImageField
                            id="hero-profile-image"
                            label="Hero profile image"
                            currentUrl={profileUrl}
                            alt={form.title}
                            file={profileFile}
                            onFileChange={(file) => {
                                clearSaved();
                                setProfileFile(file);
                                if (file) setRemoveProfile(false);
                            }}
                            remove={removeProfile}
                            onRemove={() => {
                                clearSaved();
                                setRemoveProfile(true);
                                setProfileFile(null);
                            }}
                            onUndoRemove={() => {
                                clearSaved();
                                setRemoveProfile(false);
                            }}
                            hint="Upload a new image to replace the current one."
                        />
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
                            See the preview panel while editing; changes go
                            live after saving.
                        </p>
                    </div>
                </div>

                <aside className="min-w-0 xl:sticky xl:top-20 xl:self-start">
                    <CmsPreviewPanel
                        title="Live hero preview"
                        description="A rough approximation of the landing hero."
                    >
                        <div className="space-y-5 rounded-lg border border-border bg-secondary/40 p-4">
                            <div className="space-y-3">
                                <p className="text-2xl font-mono font-bold uppercase tracking-tight text-foreground">
                                    {form.title || 'Your title'}
                                </p>
                                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                                    &gt; {form.subtitle || 'Subtitle'}{' '}
                                    <span className="text-primary">
                                        {form.typeAnimationSequence[0]
                                            ?.value || 'Animation'}
                                    </span>{' '}
                                    {form.subtitleSuffix}
                                </p>
                                <p className="font-mono text-xs leading-relaxed text-muted-foreground">
                                    &gt;{' '}
                                    {form.description ||
                                        'Your hero description appears here.'}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {form.ctas
                                        .filter((cta) => cta.text.trim())
                                        .map((cta) => (
                                            <span
                                                key={cta.key}
                                                title={cta.link}
                                                className={
                                                    cta.variant === 'primary'
                                                        ? 'inline-flex items-center rounded border border-primary bg-primary px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-primary-foreground'
                                                        : 'inline-flex items-center rounded border border-input bg-secondary/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-foreground/85'
                                                }
                                            >
                                                {cta.text}
                                            </span>
                                        ))}
                                    {form.ctas.length === 0 && (
                                        <span className="inline-flex items-center rounded border border-dashed border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                            No buttons
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="relative mx-auto aspect-square w-full max-w-[220px]">
                                <div className="flex h-full w-full items-center justify-center overflow-hidden border-2 border-primary bg-card">
                                    {previewImage ? (
                                        <img
                                            src={previewImage}
                                            alt={form.title || 'Profile'}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2 border-t border-border pt-4">
                                <p className="font-mono text-[11px] text-foreground">
                                    {form.techStackTitle || '[My Tech Stack]'}
                                </p>
                                <p className="font-mono text-[10px] text-muted-foreground">
                                    {form.techStackDescription ||
                                        "> ...what I'm good at"}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {form.techStack
                                        .filter((item) => item.name.trim())
                                        .map((item) => (
                                            <span
                                                key={item.key}
                                                className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-1 font-mono text-[10px] text-foreground/85"
                                            >
                                                <span>{item.icon}</span>
                                                {item.name}
                                            </span>
                                        ))}
                                </div>
                            </div>
                        </div>
                    </CmsPreviewPanel>
                </aside>
            </form>
        </div>
    );
}
