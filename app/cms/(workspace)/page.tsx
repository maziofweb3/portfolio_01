'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Briefcase,
    Coins,
    FileText,
    FolderGit2,
    Globe,
    Home,
    Image as ImageIcon,
    Mail,
    Plus,
    Settings,
    User,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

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
        accent: 'from-blue-500/20 to-cyan-500/5 text-blue-300 border-blue-500/20',
    },
    {
        href: '/cms/about',
        publicHref: '/about',
        title: 'About Page',
        description:
            'Bio, profile photo, skills, work experience and education entries.',
        icon: User,
        accent:
            'from-emerald-500/20 to-teal-500/5 text-emerald-300 border-emerald-500/20',
    },
    {
        href: '/cms/projects',
        publicHref: '/projects',
        title: 'Projects',
        description:
            'Portfolio project cards, covers, tags, GitHub and live links.',
        icon: FolderGit2,
        accent:
            'from-amber-500/20 to-orange-500/5 text-amber-300 border-amber-500/20',
    },
    {
        href: '/cms/blog',
        publicHref: '/blog',
        title: 'Blog Studio',
        description:
            'Articles, markdown, choice tabs, command blocks, media library, covers and SEO.',
        icon: FileText,
        accent:
            'from-purple-500/25 to-fuchsia-500/5 text-purple-300 border-purple-500/30',
    },
    {
        href: '/cms/contact',
        publicHref: '/contact',
        title: 'Contact Info',
        description:
            'Contact heading, email, phone, location, availability and social links.',
        icon: Mail,
        accent:
            'from-rose-500/20 to-pink-500/5 text-rose-300 border-rose-500/20',
    },
    {
        href: '/cms/tip',
        publicHref: '/tip_me',
        title: 'Tip Page',
        description:
            'Wallet address, supported tokens, QR settings and tip page copy.',
        icon: Coins,
        accent:
            'from-yellow-500/20 to-amber-500/5 text-yellow-300 border-yellow-500/20',
    },
    {
        href: '/cms/site',
        publicHref: '/',
        title: 'Site & Footer',
        description:
            'Brand name, navbar links, footer text, source label and source link.',
        icon: Settings,
        accent:
            'from-slate-500/20 to-zinc-500/5 text-slate-300 border-slate-500/20',
    },
];

export default function CMSDashboard() {
    const { data: session } = useSession();
    const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
    const [loadingSummary, setLoadingSummary] = useState(true);

    useEffect(() => {
        let cancelled = false;

        const loadSummary = async () => {
            const [blogRes, projectsRes, aboutRes, siteRes] =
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

            const posts: DashboardPost[] = Array.isArray(blog?.posts)
                ? blog.posts
                : [];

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

    const stats = useMemo(
        () => [
            {
                label: 'Published posts',
                value: summary.publishedPosts,
                detail: `${summary.draftPosts} draft${
                    summary.draftPosts === 1 ? '' : 's'
                }`,
                icon: BookOpen,
                color: 'text-purple-300',
                bg: 'bg-purple-500/15',
            },
            {
                label: 'Projects',
                value: summary.projects,
                detail: 'Portfolio cards',
                icon: FolderGit2,
                color: 'text-amber-300',
                bg: 'bg-amber-500/15',
            },
            {
                label: 'Blog media',
                value: summary.mediaItems,
                detail: 'Images in library',
                icon: ImageIcon,
                color: 'text-blue-300',
                bg: 'bg-blue-500/15',
            },
            {
                label: 'About page',
                value: summary.skills,
                detail: `${summary.experience} jobs · ${summary.education} school`,
                icon: Briefcase,
                color: 'text-emerald-300',
                bg: 'bg-emerald-500/15',
            },
        ],
        [summary]
    );

    const displayName =
        session?.user?.name || session?.user?.email?.split('@')[0] || 'Admin';

    return (
        <div className="flex min-h-full flex-col">
            <header className="shrink-0 border-b border-white/10 bg-zinc-950/80 px-4 py-5 backdrop-blur-md lg:px-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-[11px] font-medium uppercase tracking-widest text-purple-300">
                            Dashboard
                        </p>
                        <h1 className="mt-1 text-2xl font-bold text-white">
                            Welcome back, {displayName}
                        </h1>
                        <p className="mt-1 max-w-2xl text-sm text-gray-400">
                            Pick a section below to edit its content. Changes go
                            live as soon as you save.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            asChild
                            className="bg-purple-600 hover:bg-purple-700"
                        >
                            <Link href="/cms/blog">
                                <Plus className="mr-2 h-4 w-4" />
                                New blog post
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="border-gray-600 bg-black/60 text-white hover:bg-black/80"
                        >
                            <Link href="/" target="_blank">
                                <Globe className="mr-2 h-4 w-4" />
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
                                className="border-gray-700 bg-black/50 backdrop-blur-sm"
                            >
                                <CardContent className="flex items-start justify-between gap-3 p-4">
                                    <div className="min-w-0">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-400">
                                            {stat.label}
                                        </p>
                                        {loadingSummary ? (
                                            <Skeleton className="mt-2 h-7 w-12 bg-zinc-800" />
                                        ) : (
                                            <p className="mt-1 font-mono text-2xl font-bold text-white">
                                                {stat.value}
                                            </p>
                                        )}
                                        <p className="mt-0.5 truncate text-[11px] text-gray-500">
                                            {loadingSummary ? (
                                                <Skeleton className="mt-1.5 h-3 w-24 bg-zinc-800" />
                                            ) : (
                                                stat.detail
                                            )}
                                        </p>
                                    </div>
                                    <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${stat.bg}`}
                                    >
                                        <Icon
                                            className={`h-4 w-4 ${stat.color}`}
                                        />
                                    </span>
                                </CardContent>
                            </Card>
                        );
                    })}
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <section className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-300">
                                Manage content
                            </h2>
                            <span className="text-xs text-gray-500">
                                7 editable sections
                            </span>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                            {SECTIONS.map((section) => {
                                const Icon = section.icon;
                                return (
                                    <Card
                                        key={section.href}
                                        className={`border bg-black/50 backdrop-blur-sm transition hover:bg-black/60 ${
                                            section.href === '/cms/blog'
                                                ? 'border-purple-500/40'
                                                : 'border-gray-700'
                                        }`}
                                    >
                                        <CardContent className="flex h-full flex-col p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <span
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-gradient-to-br ${section.accent}`}
                                                >
                                                    <Icon className="h-5 w-5" />
                                                </span>
                                                <Link
                                                    href={section.publicHref}
                                                    target="_blank"
                                                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-gray-400 transition hover:bg-white/5 hover:text-white"
                                                    title={`Open ${section.title} on the live site`}
                                                >
                                                    View
                                                    <ArrowUpRight className="h-3 w-3" />
                                                </Link>
                                            </div>

                                            <div className="mt-3 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-semibold text-white">
                                                        {section.title}
                                                    </h3>
                                                    {section.href ===
                                                        '/cms/blog' &&
                                                        !loadingSummary && (
                                                            <span className="rounded bg-purple-500/15 px-1.5 py-0.5 font-mono text-[10px] text-purple-300">
                                                                {
                                                                    summary.totalPosts
                                                                }{' '}
                                                                posts
                                                            </span>
                                                        )}
                                                </div>
                                                <p className="mt-1 text-xs leading-relaxed text-gray-400">
                                                    {section.description}
                                                </p>
                                            </div>

                                            <Button
                                                asChild
                                                size="sm"
                                                variant="outline"
                                                className="mt-4 w-full justify-between border-gray-600 bg-black/40 text-white hover:border-purple-500 hover:bg-purple-600"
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
                        <Card className="border-gray-700 bg-black/50 backdrop-blur-sm">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-300">
                                        Recent posts
                                    </h2>
                                    <Link
                                        href="/cms/blog"
                                        className="text-[11px] text-purple-300 hover:text-purple-200"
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
                                                    className="h-12 animate-pulse rounded-md border border-gray-800 bg-white/5"
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {!loadingSummary &&
                                        summary.recentPosts.length === 0 && (
                                            <p className="rounded border border-dashed border-gray-700 px-3 py-6 text-center text-xs text-gray-500">
                                                No posts yet.
                                            </p>
                                        )}

                                    {!loadingSummary &&
                                        summary.recentPosts.map((post) => (
                                            <Link
                                                key={post.slug}
                                                href="/cms/blog"
                                                className="flex items-start justify-between gap-2 rounded-md border border-gray-800 bg-black/30 px-3 py-2 transition hover:border-purple-500/40 hover:bg-purple-500/5"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-medium text-white">
                                                        {post.title}
                                                    </p>
                                                    <p className="mt-0.5 font-mono text-[10px] text-gray-500">
                                                        {post.publishedAt ||
                                                            post.slug}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                                                        post.published === false
                                                            ? 'bg-yellow-400'
                                                            : 'bg-emerald-400'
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

                        <Card className="border-gray-700 bg-black/50 backdrop-blur-sm">
                            <CardContent className="p-4">
                                <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-300">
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
                                            href: '/tip_me',
                                            label: 'Tip page',
                                        },
                                    ].map((page) => (
                                        <Link
                                            key={page.href}
                                            href={page.href}
                                            target="_blank"
                                            className="flex items-center justify-between gap-1 rounded-md border border-gray-800 bg-black/30 px-2.5 py-2 text-xs text-gray-300 transition hover:border-purple-500/40 hover:text-white"
                                        >
                                            {page.label}
                                            <ArrowUpRight className="h-3 w-3 text-gray-500" />
                                        </Link>
                                    ))}
                                </div>
                                <p className="mt-3 text-[11px] text-gray-500">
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
