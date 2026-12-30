'use client';

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
    Anchor,
    ArrowUpRight,
    Check,
    Globe,
    GripVertical,
    Image as ImageIcon,
    Link2,
    Palette,
    Plus,
    Settings,
    Sparkles,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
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
import {
    UI_THEMES,
    getUiTheme,
    resolveUiTheme,
    type UiThemeId,
} from '@/lib/ui-themes/registry';
import type { SiteContent } from '@/lib/validation/content';

type NavRow = { key: string; name: string; path: string };

type SiteFormState = {
    brandName: string;
    navItems: NavRow[];
    footerText: string;
    footerSourceLabel: string;
    footerSourceUrl: string;
    defaultUiTheme: UiThemeId;
    enabledThemes: UiThemeId[];
    showThemeSwitcher: boolean;
    showCustomPointer: boolean;
    workbenchHandle: string;
    workbenchRepo: string;
    workbenchRole: string;
    workbenchFocus: string;
    workbenchStatus: string;
    printClosingTitle: string;
    printClosingCtaLabel: string;
    printClosingCtaHref: string;
};

const ALL_THEME_IDS: UiThemeId[] = UI_THEMES.map((theme) => theme.id);

function formFromContent(content: SiteContent): SiteFormState {
    const defaultUiTheme = resolveUiTheme(content.defaultUiTheme);
    const rawEnabled =
        Array.isArray(content.enabledThemes) && content.enabledThemes.length > 0
            ? content.enabledThemes
            : ALL_THEME_IDS;
    const enabledThemes = rawEnabled.includes(defaultUiTheme)
        ? rawEnabled
        : [defaultUiTheme, ...rawEnabled];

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
        defaultUiTheme,
        enabledThemes,
        showThemeSwitcher: content.showThemeSwitcher !== false,
        showCustomPointer: content.showCustomPointer !== false,
        workbenchHandle: content.workbenchHandle || 'mazi@lagos',
        workbenchRepo: content.workbenchRepo || '~/portfolio · main',
        workbenchRole: content.workbenchRole || 'developer',
        workbenchFocus: content.workbenchFocus || 'Web2 + Web3',
        workbenchStatus: content.workbenchStatus || 'open',
        printClosingTitle:
            content.printClosingTitle ||
            "Have a project in mind? Let's talk about it.",
        printClosingCtaLabel: content.printClosingCtaLabel || 'Get in touch',
        printClosingCtaHref: content.printClosingCtaHref || '/contact',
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

    const setDefaultTheme = (themeId: UiThemeId) => {
        clearSaved();
        setForm((prev) => {
            if (!prev) return prev;
            const enabledThemes = prev.enabledThemes.includes(themeId)
                ? prev.enabledThemes
                : [...prev.enabledThemes, themeId];
            return {
                ...prev,
                defaultUiTheme: themeId,
                enabledThemes,
            };
        });
    };

    const toggleEnabledTheme = (themeId: UiThemeId, nextEnabled: boolean) => {
        clearSaved();
        setForm((prev) => {
            if (!prev) return prev;
            if (nextEnabled) {
                if (prev.enabledThemes.includes(themeId)) return prev;
                return {
                    ...prev,
                    enabledThemes: [...prev.enabledThemes, themeId],
                };
            }

            if (prev.enabledThemes.length <= 1) {
                toast.error('At least one public theme must stay enabled');
                return prev;
            }

            const remaining = prev.enabledThemes.filter((id) => id !== themeId);
            const nextDefault =
                prev.defaultUiTheme === themeId
                    ? remaining[0]
                    : prev.defaultUiTheme;

            return {
                ...prev,
                enabledThemes: remaining,
                defaultUiTheme: nextDefault,
            };
        });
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
        formData.append('defaultUiTheme', form.defaultUiTheme);
        formData.append('enabledThemes', JSON.stringify(form.enabledThemes));
        formData.append('showThemeSwitcher', String(form.showThemeSwitcher));
        formData.append('showCustomPointer', String(form.showCustomPointer));
        formData.append('workbenchHandle', form.workbenchHandle);
        formData.append('workbenchRepo', form.workbenchRepo);
        formData.append('workbenchRole', form.workbenchRole);
        formData.append('workbenchFocus', form.workbenchFocus);
        formData.append('workbenchStatus', form.workbenchStatus);
        formData.append('printClosingTitle', form.printClosingTitle);
        formData.append('printClosingCtaLabel', form.printClosingCtaLabel);
        formData.append('printClosingCtaHref', form.printClosingCtaHref);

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
            toast.success('Site & theme settings updated');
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
    const defaultThemeDef = getUiTheme(form.defaultUiTheme);

    return (
        <div className="flex min-h-full flex-col bg-background text-foreground">
            <CmsPageHeader
                eyebrow="Site-wide"
                title="Site, Themes & Footer"
                description="Public UI themes, theme-specific copy, brand, navigation links and footer."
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
                        title="UI Themes & Appearance"
                        description="Choose which theme first-time visitors see, which themes are available in the public switcher, and preview each live."
                        icon={Palette}
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            {UI_THEMES.map((theme) => {
                                const isDefault =
                                    form.defaultUiTheme === theme.id;
                                const isEnabled = form.enabledThemes.includes(
                                    theme.id
                                );
                                return (
                                    <div
                                        key={theme.id}
                                        className={`flex flex-col justify-between rounded-lg border p-3.5 transition ${
                                            isDefault
                                                ? 'border-primary bg-primary/5'
                                                : 'border-border bg-secondary/30'
                                        } ${!isEnabled ? 'opacity-65' : ''}`}
                                    >
                                        <div className="space-y-2">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border"
                                                        style={{
                                                            backgroundColor:
                                                                theme.swatches
                                                                    .lightSurface,
                                                        }}
                                                    >
                                                        <span
                                                            className="h-2.5 w-2.5 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    theme
                                                                        .swatches
                                                                        .accent,
                                                            }}
                                                        />
                                                    </span>
                                                    <span
                                                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border"
                                                        style={{
                                                            backgroundColor:
                                                                theme.swatches
                                                                    .darkSurface,
                                                        }}
                                                    >
                                                        <span
                                                            className="h-2.5 w-2.5 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    theme
                                                                        .swatches
                                                                        .accent,
                                                            }}
                                                        />
                                                    </span>
                                                    <div>
                                                        <p className="text-sm font-semibold text-foreground">
                                                            {theme.label}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Link
                                                    href={`/?theme=${theme.id}`}
                                                    target="_blank"
                                                    className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 text-[10px] text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
                                                >
                                                    Preview
                                                    <ArrowUpRight className="h-3 w-3" />
                                                </Link>
                                            </div>
                                            <p className="text-xs leading-relaxed text-muted-foreground">
                                                {theme.description}
                                            </p>
                                        </div>

                                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={
                                                    isDefault
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                                onClick={() =>
                                                    setDefaultTheme(theme.id)
                                                }
                                                className="h-7 px-2.5 text-xs"
                                            >
                                                {isDefault && (
                                                    <Check className="h-3 w-3" />
                                                )}
                                                {isDefault
                                                    ? 'Default'
                                                    : 'Set default'}
                                            </Button>

                                            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                                                <span>Enabled</span>
                                                <Switch
                                                    checked={isEnabled}
                                                    onCheckedChange={(
                                                        checked
                                                    ) =>
                                                        toggleEnabledTheme(
                                                            theme.id,
                                                            checked
                                                        )
                                                    }
                                                    aria-label={`Enable ${theme.label} theme`}
                                                />
                                            </label>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-secondary/30 p-3.5">
                            <div>
                                <p className="text-sm font-medium text-foreground">
                                    Show theme switcher in public navigation
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Let visitors switch between enabled themes
                                    from the navbar/header. Automatically hidden
                                    if only one theme is enabled.
                                </p>
                            </div>
                            <Switch
                                checked={form.showThemeSwitcher}
                                onCheckedChange={(checked) =>
                                    update('showThemeSwitcher', checked)
                                }
                                aria-label="Show theme switcher in public navigation"
                            />
                        </label>

                        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-secondary/30 p-3.5">
                            <div>
                                <p className="text-sm font-medium text-foreground">
                                    Enable custom theme pointers
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Show each theme&apos;s tailored pointer on
                                    desktop fine pointers (automatically off on
                                    touch, reduced-motion, and inside the CMS).
                                </p>
                            </div>
                            <Switch
                                checked={form.showCustomPointer}
                                onCheckedChange={(checked) =>
                                    update('showCustomPointer', checked)
                                }
                                aria-label="Enable custom theme pointers"
                            />
                        </label>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Theme-specific copy"
                        description="Customize the shell prompt metadata used in Workbench and the closing CTA used in Print."
                        icon={Sparkles}
                    >
                        <div className="space-y-3 rounded-lg border border-border bg-secondary/20 p-3.5">
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                                Workbench shell
                            </p>
                            <div className="grid gap-3 md:grid-cols-2">
                                <CmsField
                                    label="Prompt handle"
                                    htmlFor="site-wb-handle"
                                >
                                    <Input
                                        id="site-wb-handle"
                                        value={form.workbenchHandle}
                                        onChange={(e) =>
                                            update(
                                                'workbenchHandle',
                                                e.target.value
                                            )
                                        }
                                        className={`${cmsInputClass} font-mono text-sm`}
                                        placeholder="mazi@lagos"
                                    />
                                </CmsField>
                                <CmsField
                                    label="Repo line"
                                    htmlFor="site-wb-repo"
                                >
                                    <Input
                                        id="site-wb-repo"
                                        value={form.workbenchRepo}
                                        onChange={(e) =>
                                            update(
                                                'workbenchRepo',
                                                e.target.value
                                            )
                                        }
                                        className={`${cmsInputClass} font-mono text-sm`}
                                        placeholder="~/portfolio · main"
                                    />
                                </CmsField>
                            </div>
                            <div className="grid gap-3 md:grid-cols-3">
                                <CmsField label="Role" htmlFor="site-wb-role">
                                    <Input
                                        id="site-wb-role"
                                        value={form.workbenchRole}
                                        onChange={(e) =>
                                            update(
                                                'workbenchRole',
                                                e.target.value
                                            )
                                        }
                                        className={cmsInputClass}
                                        placeholder="developer"
                                    />
                                </CmsField>
                                <CmsField label="Focus" htmlFor="site-wb-focus">
                                    <Input
                                        id="site-wb-focus"
                                        value={form.workbenchFocus}
                                        onChange={(e) =>
                                            update(
                                                'workbenchFocus',
                                                e.target.value
                                            )
                                        }
                                        className={cmsInputClass}
                                        placeholder="Web2 + Web3"
                                    />
                                </CmsField>
                                <CmsField
                                    label="Status"
                                    htmlFor="site-wb-status"
                                >
                                    <Input
                                        id="site-wb-status"
                                        value={form.workbenchStatus}
                                        onChange={(e) =>
                                            update(
                                                'workbenchStatus',
                                                e.target.value
                                            )
                                        }
                                        className={cmsInputClass}
                                        placeholder="open"
                                    />
                                </CmsField>
                            </div>
                        </div>

                        <div className="space-y-3 rounded-lg border border-border bg-secondary/20 p-3.5">
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                                Print closing CTA
                            </p>
                            <CmsField
                                label="Closing headline"
                                htmlFor="site-print-title"
                            >
                                <Input
                                    id="site-print-title"
                                    value={form.printClosingTitle}
                                    onChange={(e) =>
                                        update(
                                            'printClosingTitle',
                                            e.target.value
                                        )
                                    }
                                    className={cmsInputClass}
                                    placeholder="Have a project in mind? Let's talk about it."
                                />
                            </CmsField>
                            <div className="grid gap-3 md:grid-cols-2">
                                <CmsField
                                    label="CTA label"
                                    htmlFor="site-print-cta-label"
                                >
                                    <Input
                                        id="site-print-cta-label"
                                        value={form.printClosingCtaLabel}
                                        onChange={(e) =>
                                            update(
                                                'printClosingCtaLabel',
                                                e.target.value
                                            )
                                        }
                                        className={cmsInputClass}
                                        placeholder="Get in touch"
                                    />
                                </CmsField>
                                <CmsField
                                    label="CTA link"
                                    htmlFor="site-print-cta-href"
                                >
                                    <Input
                                        id="site-print-cta-href"
                                        value={form.printClosingCtaHref}
                                        onChange={(e) =>
                                            update(
                                                'printClosingCtaHref',
                                                e.target.value
                                            )
                                        }
                                        className={`${cmsInputClass} font-mono text-sm`}
                                        placeholder="/contact"
                                    />
                                </CmsField>
                            </div>
                        </div>
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Brand & background"
                        description="Brand name, header icon fallback and decorative artwork."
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

                        <div className="rounded-md border border-primary/25 bg-primary/5 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
                            The navbar header icon mirrors the Hero profile
                            image. Change it from the Hero editor; the brand
                            image below is used as a fallback.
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
                            label="Decorative artwork"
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
                            hint="Shown as the right-side aura overlay in Terminal and as the footer colophon mark in Editorial. Defaults to /maziofw3b.webp when removed."
                        />
                    </CmsSectionCard>

                    <CmsSectionCard
                        title="Navigation links"
                        description="Order here is the order shown across every theme's navigation. Drag a row or use the arrows."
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
                                className="h-8"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add link
                            </Button>
                        }
                    >
                        {form.navItems.length === 0 && (
                            <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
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
                                                ? 'border-primary/40 bg-primary/5 opacity-50'
                                                : 'border-border bg-secondary/30'
                                        } ${
                                            isDragOver
                                                ? 'ring-2 ring-primary/50'
                                                : ''
                                        }`}
                                    >
                                        <div className="mb-2 flex items-center justify-between gap-2">
                                            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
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
                        <p className="text-[11px] text-muted-foreground">
                            Changes appear across every public page after
                            saving.
                        </p>
                    </div>
                </div>

                <aside className="min-w-0 xl:sticky xl:top-20 xl:self-start">
                    <CmsPreviewPanel
                        title="Live site & theme preview"
                        description="Active theme config, navbar and footer."
                    >
                        <div className="space-y-4">
                            <div className="rounded-lg border border-border bg-secondary/30 p-3">
                                <p className="mb-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                                    Public themes
                                </p>
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="text-muted-foreground">
                                        Default
                                    </span>
                                    <span className="font-mono font-semibold text-foreground">
                                        {defaultThemeDef.label}
                                    </span>
                                </div>
                                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                                    <span className="text-muted-foreground">
                                        Enabled
                                    </span>
                                    <span className="font-mono text-foreground">
                                        {form.enabledThemes.length}/
                                        {UI_THEMES.length}
                                    </span>
                                </div>
                                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                                    <span className="text-muted-foreground">
                                        Switcher
                                    </span>
                                    <span className="font-mono text-foreground">
                                        {form.showThemeSwitcher &&
                                        form.enabledThemes.length > 1
                                            ? 'Visible'
                                            : 'Hidden'}
                                    </span>
                                </div>
                            </div>

                            <div className="rounded-lg border border-border bg-secondary/30 p-3">
                                <p className="mb-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                                    Navbar
                                </p>
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-border bg-background px-3 py-2">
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
                                            <span className="flex h-6 w-6 items-center justify-center rounded bg-primary/15 font-mono text-[10px] text-primary">
                                                {(form.brandName ||
                                                    'S').slice(0, 1)}
                                            </span>
                                        )}
                                        <span className="text-xs font-semibold text-foreground">
                                            {form.brandName || 'Brand'}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {form.navItems
                                            .filter((item) => item.name.trim())
                                            .map((item) => (
                                                <span
                                                    key={item.key}
                                                    className="font-mono text-[10px] text-muted-foreground"
                                                    title={item.path}
                                                >
                                                    {item.name}
                                                </span>
                                            ))}
                                        {form.navItems.length === 0 && (
                                            <span className="font-mono text-[10px] text-muted-foreground">
                                                Default nav
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-lg border border-border bg-secondary/30 p-3">
                                <p className="mb-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                                    Footer
                                </p>
                                <div className="space-y-1 rounded border border-border bg-background px-3 py-3 text-center">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-foreground/85">
                                        {form.footerText ||
                                            'Footer text appears here'}
                                    </p>
                                    {form.footerSourceLabel && (
                                        <p className="inline-flex items-center gap-1 font-mono text-[10px] text-primary">
                                            <Globe className="h-3 w-3" />
                                            {form.footerSourceLabel}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-lg border border-border bg-secondary/30">
                                <p className="border-b border-border px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                                    Decorative artwork
                                </p>
                                {previewBackgroundImage ? (
                                    <img
                                        src={previewBackgroundImage}
                                        alt="Background preview"
                                        className="h-28 w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-28 items-center justify-center text-[10px] text-muted-foreground">
                                        Default CSS background
                                    </div>
                                )}
                            </div>

                            <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                <ImageIcon className="h-3 w-3" />
                                Header icon mirrors the Hero profile image;
                                themes, links and footer update together.
                            </p>
                        </div>
                    </CmsPreviewPanel>
                </aside>
            </form>
        </div>
    );
}
