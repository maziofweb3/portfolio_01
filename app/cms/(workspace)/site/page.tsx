'use client';

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    Anchor,
    Globe,
    GripVertical,
    Image as ImageIcon,
    Link2,
    Plus,
    Settings,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CmsEditorSkeleton } from '@/components/loading/skeletons';
import {
    CmsField,
    CmsImageField,
    CmsItemActions,
    CmsPageHeader,
    CmsPreviewPanel,
    CmsSaveStatus,
    CmsSectionCard,
    cmsInputClass,
    useObjectUrl,
} from '@/components/cms/cms-ui';
import { useCmsSection } from '@/components/cms/use-cms-section';
import { useUnsavedChanges } from '@/components/cms/use-unsaved-changes';
import { makeKey, moveItem, moveItemTo } from '@/lib/list-utils';
import type { SiteContent } from '@/lib/validation/content';

type NavRow = { key: string; name: string; path: string };

type SiteFormState = {
    brandName: string;
    navItems: NavRow[];
    footerText: string;
    footerSourceLabel: string;
    footerSourceUrl: string;
};

function formFromContent(content: SiteContent): SiteFormState {
    return {
        brandName: content.brandName || '',
        navItems: (content.navItems || []).map((item) => ({
            key: makeKey('nav'),
            name: item.name || '',
            path: item.path || '',
        })),
        footerText: content.footerText || '',
        footerSourceLabel: content.footerSourceLabel || '',
        footerSourceUrl: content.footerSourceUrl || '',
    };
}

export default function SiteCMSEditor() {
    const { fetching, saving, savedAt, clearSaved, load, save } =
        useCmsSection<SiteContent>('/api/cms/site');

    const [form, setForm] = useState<SiteFormState | null>(null);
    const [savedContent, setSavedContent] = useState<SiteContent | null>(null);
    const [brandImageUrl, setBrandImageUrl] = useState('');
    const [brandFile, setBrandFile] = useState<File | null>(null);
    const [removeBrand, setRemoveBrand] = useState(false);
    const [backgroundImageUrl, setBackgroundImageUrl] = useState('');
    const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
    const [removeBackground, setRemoveBackground] = useState(false);
    const [baseline, setBaseline] = useState<string | null>(null);
    const [draggedKey, setDraggedKey] = useState<string | null>(null);
    const [dragOverKey, setDragOverKey] = useState<string | null>(null);

    const filePreviewUrl = useObjectUrl(brandFile);
    const backgroundPreviewUrl = useObjectUrl(backgroundFile);

    const applyContent = useCallback((content: SiteContent) => {
        const next = formFromContent(content);
        setForm(next);
        setSavedContent(content);
        setBrandImageUrl(content.brandImage?.url || '');
        setBrandFile(null);
        setRemoveBrand(false);
        setBackgroundImageUrl(content.backgroundImage?.url || '');
        setBackgroundFile(null);
        setRemoveBackground(false);
        setBaseline(
            JSON.stringify({ form: next, image: 'KEEP', background: 'KEEP' })
        );
    }, []);

    useEffect(() => {
        let cancelled = false;
        load()
            .then((content) => {
                if (!cancelled) applyContent(content);
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    toast.error('Failed to load site settings', {
                        description:
                            error instanceof Error ? error.message : undefined,
                    });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [load, applyContent]);

    const update = <K extends keyof SiteFormState>(
        key: K,
        value: SiteFormState[K]
    ) => {
        clearSaved();
        setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    };

    const snapshot = JSON.stringify({
        form,
        image: brandFile
            ? `FILE:${brandFile.name}:${brandFile.size}`
            : removeBrand
            ? 'REMOVE'
            : 'KEEP',
        background: backgroundFile
            ? `FILE:${backgroundFile.name}:${backgroundFile.size}`
            : removeBackground
            ? 'REMOVE'
            : 'KEEP',
    });
    const dirty = baseline !== null && snapshot !== baseline;
    useUnsavedChanges(dirty);

    if (fetching || !form) {
        return <CmsEditorSkeleton title="Loading site settings..." />;
    }

    const reset = () => {
        if (savedContent) applyContent(savedContent);
    };

    const updateNav = (key: string, field: 'name' | 'path', value: string) => {
        update(
            'navItems',
            form.navItems.map((item) =>
                item.key === key ? { ...item, [field]: value } : item
            )
        );
    };

    const reorderNav = (fromKey: string, toKey: string) => {
        if (!fromKey || !toKey || fromKey === toKey) return;
        const from = form.navItems.findIndex((item) => item.key === fromKey);
        const to = form.navItems.findIndex((item) => item.key === toKey);
        update('navItems', moveItemTo(form.navItems, from, to));
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const formData = new FormData();
        formData.append('brandName', form.brandName);
        formData.append(
            'navItems',
            JSON.stringify(
                form.navItems
                    .map((item) => ({
                        name: item.name.trim(),
                        path: item.path.trim(),
                    }))
                    .filter((item) => item.name && item.path)
            )
        );
        formData.append('footerText', form.footerText);
        formData.append('footerSourceLabel', form.footerSourceLabel);
        formData.append('footerSourceUrl', form.footerSourceUrl);

        if (brandFile) {
            formData.append('brandImage', brandFile);
        } else if (removeBrand) {
            formData.append('remove_brand_image', 'true');
        }

        if (backgroundFile) {
            formData.append('backgroundImage', backgroundFile);
        } else if (removeBackground) {
            formData.append('remove_background_image', 'true');
        }

        try {
            const saved = await save(formData);
            applyContent(saved);
            toast.success('Site settings updated successfully');
        } catch (error) {
            toast.error('Failed to update site settings', {
                description: error instanceof Error ? error.message : undefined,
            });
        }
    };

    const previewBrandImage = removeBrand
        ? ''
        : filePreviewUrl || brandImageUrl;
    const previewBackgroundImage = removeBackground
        ? ''
        : backgroundPreviewUrl || backgroundImageUrl || '/maziofw3b.webp';

    return (
        <div className="flex min-h-full flex-col">
            <CmsPageHeader
                eyebrow="Site-wide"
                title="Site Navigation & Footer"
                description="Brand, navigation links and footer content shown across every public page."
                publicHref="/"
                publicLabel="View site"
                formId="site-form"
                loading={saving}
                saveLabel="Save Site Settings"
                dirty={dirty}
                onReset={reset}
            />

            <form
                id="site-form"
                onSubmit={handleSubmit}
                aria-busy={saving}
                className="grid flex-1 gap-6 p-4 lg:p-6 xl:grid-cols-[minmax(0,1fr)_420px]"
            >
                <div className="min-w-0 space-y-5">
                    <CmsSectionCard
                        title="Brand & background"
                        description="Brand name, header icon fallback and the right-side background image."
                        icon={Settings}
                    >
                        <CmsField
                            label="Brand name"
                            htmlFor="site-brand-name"
                            required
                        >
                            <Input
                                id="site-brand-name"
                                value={form.brandName}
                                onChange={(e) =>
                                    update('brandName', e.target.value)
                                }
                                className={cmsInputClass}
                                placeholder="Somtochukwu"
                                required
                            />
                        </CmsField>

                        <div className="rounded-md border border-blue-500/20 bg-blue-500/5 px-3 py-2 text-[11px] leading-relaxed text-blue-200/80">
                            The navbar header icon always mirrors the Hero
                            profile image. Change it from the Hero editor. The
                            brand image below is only used as a fallback.
                        </div>

                        <CmsImageField
                            id="site-brand-image"
                            label="Brand image (fallback)"
                            currentUrl={brandImageUrl}
                            alt={form.brandName || 'Brand image'}
                            file={brandFile}
                            onFileChange={(file) => {
                                clearSaved();
                                setBrandFile(file);
                                if (file) setRemoveBrand(false);
                            }}
                            remove={removeBrand}
                            onRemove={() => {
                                clearSaved();
                                setRemoveBrand(true);
                                setBrandFile(null);
                            }}
                            onUndoRemove={() => {
                                clearSaved();
                                setRemoveBrand(false);
                            }}
                            hint="Shown only if the hero profile image is unavailable."
                        />

                        <CmsImageField
                            id="site-background-image"
                            label="Background image"
                            currentUrl={backgroundImageUrl}
                            alt="Page background image"
                            file={backgroundFile}
                            onFileChange={(file) => {
                                clearSaved();
                                setBackgroundFile(file);
                                if (file) setRemoveBackground(false);
                            }}
                            remove={removeBackground}
                            onRemove={() => {
                                clearSaved();
                                setRemoveBackground(true);
                                setBackgroundFile(null);
                            }}
                            onUndoRemove={() => {
                                clearSaved();
                                setRemoveBackground(false);
                            }}
                            hint="Large decorative image shown on the right side of public pages. Defaults to /maziofw3b.webp when removed."
                        />
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Navigation links"
                        description="Order here is the order shown in the navbar. Drag a row or use the arrows."
                        icon={Anchor}
                        actions={
                            <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                    update('navItems', [
                                        ...form.navItems,
                                        {
                                            key: makeKey('nav'),
                                            name: '',
                                            path: '/',
                                        },
                                    ])
                                }
                                className="h-8 bg-purple-600 hover:bg-purple-700"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add link
                            </Button>
                        }
                    >
                        {form.navItems.length === 0 && (
                            <p className="rounded border border-dashed border-gray-700 px-3 py-6 text-center text-xs text-gray-500">
                                No custom links. The default navigation will be
                                used on the public site.
                            </p>
                        )}
                        <div className="space-y-2">
                            {form.navItems.map((item, index) => {
                                const isDragging = draggedKey === item.key;
                                const isDragOver =
                                    dragOverKey === item.key &&
                                    draggedKey !== item.key;
                                return (
                                    <div
                                        key={item.key}
                                        draggable
                                        onDragStart={(e) => {
                                            setDraggedKey(item.key);
                                            e.dataTransfer.effectAllowed =
                                                'move';
                                            e.dataTransfer.setData(
                                                'text/plain',
                                                item.key
                                            );
                                        }}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            e.dataTransfer.dropEffect = 'move';
                                            if (dragOverKey !== item.key) {
                                                setDragOverKey(item.key);
                                            }
                                        }}
                                        onDragLeave={() => {
                                            if (dragOverKey === item.key) {
                                                setDragOverKey(null);
                                            }
                                        }}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            const fromKey =
                                                draggedKey ||
                                                e.dataTransfer.getData(
                                                    'text/plain'
                                                );
                                            reorderNav(fromKey, item.key);
                                            setDraggedKey(null);
                                            setDragOverKey(null);
                                        }}
                                        onDragEnd={() => {
                                            setDraggedKey(null);
                                            setDragOverKey(null);
                                        }}
                                        className={`rounded-lg border p-3 transition ${
                                            isDragging
                                                ? 'border-purple-500/40 bg-purple-500/5 opacity-50'
                                                : 'border-gray-700 bg-black/30'
                                        } ${
                                            isDragOver
                                                ? 'ring-2 ring-purple-400/60'
                                                : ''
                                        }`}
                                    >
                                        <div className="mb-2 flex items-center justify-between gap-2">
                                            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-gray-500">
                                                <GripVertical className="h-3.5 w-3.5" />
                                                Link {index + 1}
                                            </span>
                                            <CmsItemActions
                                                label="navigation link"
                                                index={index}
                                                total={form.navItems.length}
                                                onMoveUp={() =>
                                                    update(
                                                        'navItems',
                                                        moveItem(
                                                            form.navItems,
                                                            index,
                                                            -1
                                                        )
                                                    )
                                                }
                                                onMoveDown={() =>
                                                    update(
                                                        'navItems',
                                                        moveItem(
                                                            form.navItems,
                                                            index,
                                                            1
                                                        )
                                                    )
                                                }
                                                onDuplicate={() =>
                                                    update('navItems', [
                                                        ...form.navItems.slice(
                                                            0,
                                                            index + 1
                                                        ),
                                                        {
                                                            ...item,
                                                            key: makeKey('nav'),
                                                        },
                                                        ...form.navItems.slice(
                                                            index + 1
                                                        ),
                                                    ])
                                                }
                                                onRemove={() =>
                                                    update(
                                                        'navItems',
                                                        form.navItems.filter(
                                                            (entry) =>
                                                                entry.key !==
                                                                item.key
                                                        )
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                                            <CmsField
                                                label="Label"
                                                htmlFor={`nav-name-${item.key}`}
                                            >
                                                <Input
                                                    id={`nav-name-${item.key}`}
                                                    value={item.name}
                                                    onChange={(e) =>
                                                        updateNav(
                                                            item.key,
                                                            'name',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Blog"
                                                />
                                            </CmsField>
                                            <CmsField
                                                label="Path"
                                                htmlFor={`nav-path-${item.key}`}
                                            >
                                                <Input
                                                    id={`nav-path-${item.key}`}
                                                    value={item.path}
                                                    onChange={(e) =>
                                                        updateNav(
                                                            item.key,
                                                            'path',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${cmsInputClass} font-mono text-sm`}
                                                    placeholder="/blog"
                                                />
                                            </CmsField>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Footer"
                        description="Footer text and source link across the public site."
                        icon={Link2}
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <CmsField
                                label="Footer text"
                                htmlFor="site-footer-text"
                            >
                                <Input
                                    id="site-footer-text"
                                    value={form.footerText}
                                    onChange={(e) =>
                                        update('footerText', e.target.value)
                                    }
                                    className={cmsInputClass}
                                    placeholder="SOMTOCHUKWU - ALL RIGHTS RESERVED"
                                />
                            </CmsField>
                            <CmsField
                                label="Source link label"
                                htmlFor="site-footer-source-label"
                            >
                                <Input
                                    id="site-footer-source-label"
                                    value={form.footerSourceLabel}
                                    onChange={(e) =>
                                        update(
                                            'footerSourceLabel',
                                            e.target.value
                                        )
                                    }
                                    className={cmsInputClass}
                                    placeholder="[SOURCE]"
                                />
                            </CmsField>
                        </div>
                        <CmsField
                            label="Source link URL"
                            htmlFor="site-footer-source-url"
                        >
                            <Input
                                id="site-footer-source-url"
                                value={form.footerSourceUrl}
                                onChange={(e) =>
                                    update('footerSourceUrl', e.target.value)
                                }
                                className={`${cmsInputClass} font-mono text-sm`}
                                placeholder="https://github.com/..."
                            />
                        </CmsField>
                    </CmsSectionCard>

                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                        <CmsSaveStatus
                            saving={saving}
                            savedAt={savedAt}
                            dirty={dirty}
                        />
                        <p className="text-[11px] text-gray-500">
                            Changes appear across every public page after
                            saving.
                        </p>
                    </div>
                </div>

                <aside className="min-w-0 xl:sticky xl:top-20 xl:self-start">
                    <CmsPreviewPanel
                        title="Live site chrome preview"
                        description="Navbar and footer on the public pages."
                    >
                        <div className="space-y-4">
                            <div className="rounded-lg border border-gray-800 bg-black/40 p-3">
                                <p className="mb-2 font-mono text-[9px] uppercase tracking-widest text-gray-600">
                                    Navbar
                                </p>
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-gray-700 bg-black/60 px-3 py-2">
                                    <div className="flex items-center gap-2">
                                        {previewBrandImage ? (
                                            <img
                                                src={previewBrandImage}
                                                alt={
                                                    form.brandName || 'Brand'
                                                }
                                                className="h-6 w-6 rounded object-cover"
                                            />
                                        ) : (
                                            <span className="flex h-6 w-6 items-center justify-center rounded bg-purple-500/20 font-mono text-[10px] text-purple-200">
                                                {(form.brandName ||
                                                    'S').slice(0, 1)}
                                            </span>
                                        )}
                                        <span className="text-xs font-semibold text-white">
                                            {form.brandName || 'Brand'}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {form.navItems
                                            .filter((item) => item.name.trim())
                                            .map((item) => (
                                                <span
                                                    key={item.key}
                                                    className="font-mono text-[10px] text-gray-400"
                                                    title={item.path}
                                                >
                                                    {item.name}
                                                </span>
                                            ))}
                                        {form.navItems.length === 0 && (
                                            <span className="font-mono text-[10px] text-gray-600">
                                                Default nav
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-lg border border-gray-800 bg-black/40 p-3">
                                <p className="mb-2 font-mono text-[9px] uppercase tracking-widest text-gray-600">
                                    Footer
                                </p>
                                <div className="space-y-1 rounded border border-gray-700 bg-black/60 px-3 py-3 text-center">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-gray-300">
                                        {form.footerText ||
                                            'Footer text appears here'}
                                    </p>
                                    {form.footerSourceLabel && (
                                        <p className="inline-flex items-center gap-1 font-mono text-[10px] text-purple-300">
                                            <Globe className="h-3 w-3" />
                                            {form.footerSourceLabel}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-lg border border-gray-800 bg-black/40">
                                <p className="border-b border-gray-800 px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-gray-600">
                                    Background
                                </p>
                                {previewBackgroundImage ? (
                                    <img
                                        src={previewBackgroundImage}
                                        alt="Background preview"
                                        className="h-28 w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-28 items-center justify-center text-[10px] text-gray-600">
                                        Default CSS background
                                    </div>
                                )}
                            </div>

                            <p className="flex items-center gap-1.5 text-[10px] text-gray-500">
                                <ImageIcon className="h-3 w-3" />
                                Header icon mirrors the Hero profile image;
                                background, links and footer update together.
                            </p>
                        </div>
                    </CmsPreviewPanel>
                </aside>
            </form>
        </div>
    );
}
