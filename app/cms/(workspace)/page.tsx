'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Bot,
    Briefcase,
    Calculator,
    Coins,
    FileText,
    FolderGit2,
    Globe,
    HardDrive,
    Home,
    Image as ImageIcon,
    Mail,
    Palette,
    Plus,
    Settings,
    User,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { useUiTheme } from '@/components/ui-theme-provider';
import {
    DEFAULT_UI_THEME,
    UI_THEMES,
    getUiTheme,
    resolveUiTheme,
    type UiThemeId,
} from '@/lib/ui-themes/registry';

type DashboardPost = {
    slug: string;
    title: string;
    published?: boolean;
    featured?: boolean;
    publishedAt?: string;
    media?: unknown[];
};

type DashboardSummary = {
    totalPosts: number;
    publishedPosts: number;
    draftPosts: number;
    mediaItems: number;
    projects: number;
    skills: number;
    experience: number;
    education: number;
    brandName: string;
    navItems: number;
    defaultUiTheme: UiThemeId;
    enabledThemes: UiThemeId[];
    showThemeSwitcher: boolean;
    activeMcpTokens: number;
    recentPosts: DashboardPost[];
};

const EMPTY_SUMMARY: DashboardSummary = {
    totalPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
    mediaItems: 0,
    projects: 0,
    skills: 0,
    experience: 0,
    education: 0,
    brandName: '',
    navItems: 0,
    defaultUiTheme: DEFAULT_UI_THEME,
    enabledThemes: UI_THEMES.map((theme) => theme.id),
    showThemeSwitcher: true,
    activeMcpTokens: 0,
    recentPosts: [],
};

const SECTIONS = [
    {
        href: '/cms/hero',
        publicHref: '/',
        title: 'Hero Section',
        description:
            'Landing headline, typewriter text, call-to-action buttons, profile image and tech stack.',
        icon: Home,
    },
    {
        href: '/cms/about',
        publicHref: '/about',
        title: 'About Page',
        description:
            'Bio, profile photo, skills, work experience and education entries.',
        icon: User,
    },
    {
        href: '/cms/projects',
        publicHref: '/projects',
        title: 'Projects',
        description:
            'Portfolio project cards, covers, tags, GitHub, install and live links.',
        icon: FolderGit2,
    },
    {
        href: '/cms/blog',
        publicHref: '/blog',
        title: 'Blog Studio',
        description:
            'Articles, markdown, choice tabs, command blocks, media library, covers and SEO.',
        icon: FileText,
        highlight: true,
    },
    {
        href: '/cms/contact',
        publicHref: '/contact',
        title: 'Contact Info',
        description:
            'Contact heading, email, phone, location, availability and social links.',
        icon: Mail,
    },
    {
        href: '/cms/tip',
        publicHref: '/tip_me',
        title: 'Tip Page',
        description:
            'Nestuge checkout, wallet address, supported tokens, QR image and tip copy.',
        icon: Coins,
    },
    {
        href: '/cms/quote',
        publicHref: '/quote',
        title: 'Quote Page',
        description:
            'Estimate calculator services, tiers, add-ons, USD ranges, FAQs and SEO.',
        icon: Calculator,
    },
    {
        href: '/cms/site',
        publicHref: '/',
        title: 'Site & Themes',
        description:
            'Default public theme, enabled themes, theme copy, navbar links, brand and footer.',
        icon: Settings,
    },
    {
        href: '/cms/mcp',
        publicHref: '/api/mcp',
        title: 'MCP & Agents',
        description:
            'Scoped bearer tokens, agent connection configs, tools and recent audit activity.',
        icon: Bot,
    },
];

type StorageSummary = {
    usedBytes: number;
    limitBytes: number;
    remainingBytes: number;
    percentUsed: number;
    buckets: { name: string; objects: number; bytes: number }[];
};

function formatBytes(bytes: number) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const index = Math.min(
        units.length - 1,
        Math.floor(Math.log(bytes) / Math.log(1024))
    );
    const value = bytes / Math.pow(1024, index);
    return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${
        units[index]
    }`;
}

export default function CMSDashboard() {
    const { data: session } = useSession();
    const { isEditorial, isPrint } = useUiTheme();
    const isSerif = isEditorial || isPrint;

    const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
    const [loadingSummary, setLoadingSummary] = useState(true);
    const [storage, setStorage] = useState<StorageSummary | null>(null);
    const [loadingStorage, setLoadingStorage] = useState(true);
    const [storageError, setStorageError] = useState('');
    const [storageRetryKey, setStorageRetryKey] = useState(0);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/cms/storage')
            .then(async (res) => {
                const body = await res.json().catch(() => null);
                if (!res.ok) {
                    throw new Error(
                        body?.error || 'Failed to read storage usage'
                    );
                }
                return body as StorageSummary;
            })
            .then((body) => {
                if (cancelled) return;
                setStorage(body);
                setStorageError('');
            })
            .catch((error: unknown) => {
                if (cancelled) return;
                setStorageError(
                    error instanceof Error
                        ? error.message
                        : 'Failed to read storage usage'
                );
            })
            .finally(() => {
                if (!cancelled) setLoadingStorage(false);
            });
        return () => {
            cancelled = true;
        };
    }, [storageRetryKey]);

    useEffect(() => {
        let cancelled = false;

        const loadSummary = async () => {
            const [blogRes, projectsRes, aboutRes, siteRes, mcpRes] =
                await Promise.allSettled([
                    fetch('/api/cms/blog').then((res) =>
                        res.ok ? res.json() : null
                    ),
                    fetch('/api/cms/projects').then((res) =>
                        res.ok ? res.json() : null
                    ),
                    fetch('/api/cms/about').then((res) =>
                        res.ok ? res.json() : null
                    ),
                    fetch('/api/cms/site').then((res) =>
                        res.ok ? res.json() : null
                    ),
                    fetch('/api/cms/mcp').then((res) =>
                        res.ok ? res.json() : null
                    ),
                ]);

            if (cancelled) return;

            const blog =
                blogRes.status === 'fulfilled' ? blogRes.value : null;
            const projects =
                projectsRes.status === 'fulfilled' ? projectsRes.value : null;
            const about =
                aboutRes.status === 'fulfilled' ? aboutRes.value : null;
            const site =
                siteRes.status === 'fulfilled' ? siteRes.value : null;
            const mcp = mcpRes.status === 'fulfilled' ? mcpRes.value : null;

            const posts: DashboardPost[] = Array.isArray(blog?.posts)
                ? blog.posts
                : [];
            const mcpTokens = Array.isArray(mcp?.tokens)
                ? mcp.tokens.filter(
                      (token: { revoked_at?: string | null }) =>
                          !token.revoked_at
                  ).length
                : 0;

            setSummary({
                totalPosts: posts.length,
                publishedPosts: posts.filter((post) => post.published !== false)
                    .length,
                draftPosts: posts.filter((post) => post.published === false)
                    .length,
                mediaItems: posts.reduce(
                    (total, post) =>
                        total +
                        (Array.isArray(post.media) ? post.media.length : 0),
                    0
                ),
                projects: Array.isArray(projects?.projects)
                    ? projects.projects.length
                    : 0,
                skills: Array.isArray(about?.skills) ? about.skills.length : 0,
                experience: Array.isArray(about?.experience)
                    ? about.experience.length
                    : 0,
                education: Array.isArray(about?.education)
                    ? about.education.length
                    : 0,
                brandName:
                    typeof site?.brandName === 'string' ? site.brandName : '',
                navItems: Array.isArray(site?.navItems)
                    ? site.navItems.length
                    : 0,
                defaultUiTheme: resolveUiTheme(site?.defaultUiTheme),
                enabledThemes: Array.isArray(site?.enabledThemes)
                    ? site.enabledThemes
                    : UI_THEMES.map((theme) => theme.id),
                showThemeSwitcher: site?.showThemeSwitcher !== false,
                activeMcpTokens: mcpTokens,
                recentPosts: posts.slice(0, 5),
            });
            setLoadingSummary(false);
        };

        loadSummary().catch(() => {
            if (!cancelled) setLoadingSummary(false);
        });

        return () => {
            cancelled = true;
        };
    }, []);

    const defaultThemeDef = getUiTheme(summary.defaultUiTheme);

    const stats = useMemo(
        () => [
            {
                label: 'Published posts',
                value: summary.publishedPosts,
                detail: `${summary.draftPosts} draft${
                    summary.draftPosts === 1 ? '' : 's'
                }`,
                icon: BookOpen,
            },
            {
                label: 'Projects',
                value: summary.projects,
                detail: 'Portfolio cards',
                icon: FolderGit2,
            },
            {
                label: 'Blog media',
                value: summary.mediaItems,
                detail: 'Images in library',
                icon: ImageIcon,
            },
            {
                label: 'About page',
                value: summary.skills,
                detail: `${summary.experience} jobs · ${summary.education} school`,
                icon: Briefcase,
            },
        ],
        [summary]
    );

    const displayName =
        session?.user?.name || session?.user?.email?.split('@')[0] || 'Admin';

    return (
        <div className="flex min-h-full flex-col bg-background text-foreground">
            <header className="shrink-0 border-b border-border bg-card/60 px-4 py-5 backdrop-blur-md lg:px-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
                            Dashboard
                        </p>
                        <h1
                            className={
                                isSerif
                                    ? 'mt-1 font-display text-3xl font-normal tracking-tight text-foreground'
                                    : 'mt-1 text-2xl font-bold text-foreground'
                            }
                        >
                            Welcome back, {displayName}
                        </h1>
                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                            Pick a section below to edit content, themes, or
                            agent access. Changes go live as soon as you save.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild>
                            <Link href="/cms/blog">
                                <Plus className="h-4 w-4" />
                                New blog post
                            </Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link href="/" target="_blank">
                                <Globe className="h-4 w-4" />
                                View site
                            </Link>
                        </Button>
                    </div>
                </div>
            </header>

            <div className="space-y-6 p-4 lg:p-6 xl:p-8">
                <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <Card
                                key={stat.label}
                                className="border-border bg-card shadow-sm"
                            >
                                <CardContent className="flex items-start justify-between gap-3 p-4">
                                    <div className="min-w-0">
                                        <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                            {stat.label}
                                        </p>
                                        {loadingSummary ? (
                                            <Skeleton className="mt-2 h-7 w-12 bg-muted" />
                                        ) : (
                                            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground">
                                                {stat.value}
                                            </p>
                                        )}
                                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                                            {loadingSummary ? (
                                                <Skeleton className="mt-1.5 h-3 w-24 bg-muted" />
                                            ) : (
                                                stat.detail
                                            )}
                                        </p>
                                    </div>
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                                        <Icon className="h-4 w-4 text-primary" />
                                    </span>
                                </CardContent>
                            </Card>
                        );
                    })}
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <section className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Manage workspace
                            </h2>
                            <span className="text-xs text-muted-foreground">
                                {SECTIONS.length} sections
                            </span>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                            {SECTIONS.map((section) => {
                                const Icon = section.icon;
                                return (
                                    <Card
                                        key={section.href}
                                        className={`border bg-card shadow-sm transition hover:border-primary/40 ${
                                            section.highlight
                                                ? 'border-primary/40'
                                                : 'border-border'
                                        }`}
                                    >
                                        <CardContent className="flex h-full flex-col p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                                                    <Icon className="h-5 w-5" />
                                                </span>
                                                <Link
                                                    href={section.publicHref}
                                                    target="_blank"
                                                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                                                    title={`Open ${section.title}`}
                                                >
                                                    View
                                                    <ArrowUpRight className="h-3 w-3" />
                                                </Link>
                                            </div>

                                            <div className="mt-3 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="font-semibold text-foreground">
                                                        {section.title}
                                                    </h3>
                                                    {section.href ===
                                                        '/cms/blog' &&
                                                        !loadingSummary && (
                                                            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                                                                {
                                                                    summary.totalPosts
                                                                }{' '}
                                                                posts
                                                            </span>
                                                        )}
                                                    {section.href ===
                                                        '/cms/site' &&
                                                        !loadingSummary && (
                                                            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                                                                {
                                                                    defaultThemeDef.label
                                                                }
                                                            </span>
                                                        )}
                                                    {section.href ===
                                                        '/cms/mcp' &&
                                                        !loadingSummary && (
                                                            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                                                                {
                                                                    summary.activeMcpTokens
                                                                }{' '}
                                                                active token
                                                                {summary.activeMcpTokens ===
                                                                1
                                                                    ? ''
                                                                    : 's'}
                                                            </span>
                                                        )}
                                                </div>
                                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                    {section.description}
                                                </p>
                                            </div>

                                            <Button
                                                asChild
                                                size="sm"
                                                variant="outline"
                                                className="mt-4 w-full justify-between"
                                            >
                                                <Link href={section.href}>
                                                    Open editor
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    </section>

                    <aside className="space-y-4">
                        <Card className="border-border bg-card shadow-sm">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        <Palette className="h-4 w-4 text-primary" />
                                        Public themes
                                    </h2>
                                    <Link
                                        href="/cms/site"
                                        className="text-[11px] font-medium text-primary hover:underline"
                                    >
                                        Configure
                                    </Link>
                                </div>

                                <div className="mt-3 rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-muted-foreground">
                                            Default theme
                                        </span>
                                        <span className="font-mono font-medium text-foreground">
                                            {loadingSummary
                                                ? '...'
                                                : defaultThemeDef.label}
                                        </span>
                                    </div>
                                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                                        <span>Enabled for visitors</span>
                                        <span className="font-mono tabular-nums">
                                            {summary.enabledThemes.length}/
                                            {UI_THEMES.length}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    {UI_THEMES.map((theme) => {
                                        const isEnabled =
                                            summary.enabledThemes.includes(
                                                theme.id
                                            );
                                        const isDefault =
                                            summary.defaultUiTheme === theme.id;
                                        return (
                                            <Link
                                                key={theme.id}
                                                href={`/?theme=${theme.id}`}
                                                target="_blank"
                                                className={`flex items-center justify-between gap-1.5 rounded-md border px-2.5 py-2 text-xs transition hover:border-primary/50 hover:text-foreground ${
                                                    isDefault
                                                        ? 'border-primary/40 bg-primary/5 text-foreground'
                                                        : 'border-border bg-secondary/30 text-muted-foreground'
                                                } ${
                                                    !isEnabled
                                                        ? 'opacity-60'
                                                        : ''
                                                }`}
                                                title={`Preview ${theme.label} theme`}
                                            >
                                                <span className="flex min-w-0 items-center gap-1.5">
                                                    <span
                                                        className="inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-full border border-border"
                                                        style={{
                                                            backgroundColor:
                                                                theme.swatches
                                                                    .darkSurface,
                                                        }}
                                                    >
                                                        <span
                                                            className="h-1.5 w-1.5 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    theme
                                                                        .swatches
                                                                        .accent,
                                                            }}
                                                        />
                                                    </span>
                                                    <span className="truncate">
                                                        {theme.label}
                                                    </span>
                                                </span>
                                                <ArrowUpRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                                            </Link>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-card shadow-sm">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Recent posts
                                    </h2>
                                    <Link
                                        href="/cms/blog"
                                        className="text-[11px] font-medium text-primary hover:underline"
                                    >
                                        Open Studio
                                    </Link>
                                </div>

                                <div className="mt-3 space-y-2">
                                    {loadingSummary && (
                                        <div className="space-y-2">
                                            {[0, 1, 2].map((i) => (
                                                <div
                                                    key={i}
                                                    className="h-12 animate-pulse rounded-md border border-border bg-muted/50"
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {!loadingSummary &&
                                        summary.recentPosts.length === 0 && (
                                            <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                                                No posts yet.
                                            </p>
                                        )}

                                    {!loadingSummary &&
                                        summary.recentPosts.map((post) => (
                                            <Link
                                                key={post.slug}
                                                href={`/cms/blog?post=${encodeURIComponent(
                                                    post.slug
                                                )}`}
                                                className="flex items-start justify-between gap-2 rounded-md border border-border bg-secondary/30 px-3 py-2 transition hover:border-primary/40 hover:bg-primary/5"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-medium text-foreground">
                                                        {post.title}
                                                    </p>
                                                    <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                                                        {post.publishedAt ||
                                                            post.slug}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                                                        post.published === false
                                                            ? 'bg-amber-500'
                                                            : 'bg-emerald-500'
                                                    }`}
                                                    title={
                                                        post.published === false
                                                            ? 'Draft'
                                                            : 'Published'
                                                    }
                                                />
                                            </Link>
                                        ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-card shadow-sm">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        <HardDrive className="h-4 w-4 text-primary" />
                                        Supabase storage
                                    </h2>
                                    {storage && !loadingStorage && (
                                        <span className="font-mono text-[11px] text-muted-foreground">
                                            {formatBytes(storage.usedBytes)} /{' '}
                                            {formatBytes(storage.limitBytes)}
                                        </span>
                                    )}
                                </div>

                                {loadingStorage && (
                                    <div className="mt-3 space-y-2">
                                        <Skeleton className="h-3 w-full bg-muted" />
                                        <Skeleton className="h-3 w-32 bg-muted" />
                                    </div>
                                )}

                                {!loadingStorage && storageError && (
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded border border-destructive/30 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">
                                        <span>{storageError}</span>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setLoadingStorage(true);
                                                setStorageError('');
                                                setStorageRetryKey(
                                                    (key) => key + 1
                                                );
                                            }}
                                            className="h-7 px-2 text-[10px]"
                                        >
                                            Retry
                                        </Button>
                                    </div>
                                )}

                                {!loadingStorage && storage && (
                                    <>
                                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
                                            <div
                                                className={`h-full rounded-full transition-all ${
                                                    storage.percentUsed >= 90
                                                        ? 'bg-destructive'
                                                        : storage.percentUsed >=
                                                          70
                                                        ? 'bg-amber-500'
                                                        : 'bg-primary'
                                                }`}
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        Math.max(
                                                            0,
                                                            storage.percentUsed
                                                        )
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                        <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                                            <span>
                                                {storage.percentUsed.toFixed(1)}%
                                                used
                                            </span>
                                            <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                                {formatBytes(
                                                    storage.remainingBytes
                                                )}{' '}
                                                remaining
                                            </span>
                                        </div>
                                        {storage.buckets.length > 0 && (
                                            <div className="mt-3 space-y-1.5 border-t border-border pt-3">
                                                {storage.buckets.map(
                                                    (bucket) => (
                                                        <div
                                                            key={bucket.name}
                                                            className="flex items-center justify-between gap-2 text-[11px]"
                                                        >
                                                            <span className="truncate font-mono text-foreground/80">
                                                                {bucket.name}
                                                            </span>
                                                            <span className="shrink-0 font-mono text-muted-foreground">
                                                                {bucket.objects}{' '}
                                                                files ·{' '}
                                                                {formatBytes(
                                                                    bucket.bytes
                                                                )}
                                                            </span>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}
                                        <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
                                            Includes files in every Supabase
                                            storage bucket. Set
                                            SUPABASE_STORAGE_LIMIT_BYTES to
                                            match your plan.
                                        </p>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-card shadow-sm">
                            <CardContent className="p-4">
                                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Live pages
                                </h2>
                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    {[
                                        { href: '/', label: 'Home' },
                                        { href: '/about', label: 'About' },
                                        {
                                            href: '/projects',
                                            label: 'Projects',
                                        },
                                        { href: '/blog', label: 'Blog' },
                                        {
                                            href: '/contact',
                                            label: 'Contact',
                                        },
                                        {
                                            href: '/quote',
                                            label: 'Quote page',
                                        },
                                        {
                                            href: '/tip_me',
                                            label: 'Tip page',
                                        },
                                    ].map((page) => (
                                        <Link
                                            key={page.href}
                                            href={page.href}
                                            target="_blank"
                                            className="flex items-center justify-between gap-1 rounded-md border border-border bg-secondary/30 px-2.5 py-2 text-xs text-foreground/85 transition hover:border-primary/40 hover:text-foreground"
                                        >
                                            {page.label}
                                            <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
                                        </Link>
                                    ))}
                                </div>
                                <p className="mt-3 text-[11px] text-muted-foreground">
                                    Every page reads its content from Supabase,
                                    so saved edits appear immediately.
                                </p>
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </div>
    );
}
