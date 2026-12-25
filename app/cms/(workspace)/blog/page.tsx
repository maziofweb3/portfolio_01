'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import {
    ArrowDown,
    ArrowUp,
    Check,
    Copy,
    Eye,
    FileText,
    Globe,
    GripVertical,
    Image as ImageIcon,
    Plus,
    RotateCcw,
    Save,
    Settings,
    Share2,
    Terminal,
    Trash2,
    X,
} from 'lucide-react';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { CmsBlogSkeleton } from '@/components/loading/skeletons';
import { CmsPageHeader } from '@/components/cms/cms-ui';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BlogChoiceTabsBuilder } from '@/components/blog-choice-tabs-builder';
import { BlogSectionsBuilder } from '@/components/blog-sections-builder';
import { BlogStepsBuilder } from '@/components/blog-steps-builder';
import { BlogEditorGuide } from '@/components/blog-editor-guide';
import { BlogMediaLibrary } from '@/components/blog-media-library';
import BlogArticle from '@/components/blog-article';
import type { BlogPost, TrashedBlogPost } from '@/lib/validation/content';

type EditablePost = Omit<BlogPost, 'tags'> & {
    key: string;
    tagsText: string;
    coverFile: File | null;
    removeCover: boolean;
};

type EditorTab = 'content' | 'preview' | 'settings' | 'seo';

function makeKey() {
    return Math.random().toString(36).slice(2, 10);
}

function slugify(value: string) {
    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function toEditablePost(post: Partial<BlogPost>): EditablePost {
    return {
        key: makeKey(),
        slug: post.slug || '',
        title: post.title || '',
        excerpt: post.excerpt || '',
        content: post.content || '',
        coverImage: post.coverImage,
        media: post.media || [],
        tagsText: (post.tags || []).join(', '),
        category: post.category || 'Engineering',
        author: post.author || 'Somtochukwu Kelechi Onwuajuese',
        publishedAt: post.publishedAt || new Date().toISOString().slice(0, 10),
        featured: post.featured ?? false,
        published: post.published ?? true,
        seoTitle: post.seoTitle || '',
        seoDescription: post.seoDescription || '',
        readTime: post.readTime || '',
        showTableOfContents: post.showTableOfContents ?? true,
        showReadingProgress: post.showReadingProgress ?? true,
        xPostUrl: post.xPostUrl || '',
        xQuoteText: post.xQuoteText || '',
        coverFile: null,
        removeCover: false,
    };
}

function newPost(): EditablePost {
    return toEditablePost({
        slug: '',
        title: '',
        excerpt: '',
        content: '',
        tags: [],
        media: [],
        category: 'Engineering',
        author: 'Somtochukwu Kelechi Onwuajuese',
        publishedAt: new Date().toISOString().slice(0, 10),
        featured: false,
        published: true,
        seoTitle: '',
        seoDescription: '',
        readTime: '',
    });
}

function countWords(markdown: string) {
    const text = markdown
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/[#>*_`\-\[\]()!]/g, ' ');
    return text.split(/\s+/).filter(Boolean).length;
}

function CommandBlockBuilder({
    onInsert,
}: {
    onInsert: (snippet: string) => void;
}) {
    const [label, setLabel] = useState('');
    const [language, setLanguage] = useState('bash');
    const [command, setCommand] = useState('');
    const [copied, setCopied] = useState(false);

    const copyCommand = async () => {
        const text = command.trim();
        if (!text) return;

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                throw new Error('Clipboard API unavailable');
            }
        } catch {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        }

        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
        toast.success('Command copied to clipboard');
    };

    const insertCommand = () => {
        const text = command.trim();
        if (!text) return;
        const fence = '```';
        const heading = label.trim() ? `**${label.trim()}**\n\n` : '';
        const snippet = `${heading}${fence}${language || 'text'}\n${text}\n${fence}`;
        onInsert(snippet);
        setCommand('');
        toast.success('Command block inserted at the cursor');
    };

    return (
        <div className="rounded-lg border border-gray-700 bg-black/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-gray-200">
                <Terminal className="h-4 w-4 text-green-400" />
                Command Block
                <span className="text-xs font-normal text-gray-400">
                    Insert a shell command at the cursor. It gets a Copy button
                    on the published article.
                </span>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
                <div className="space-y-1 md:col-span-2">
                    <Label className="text-xs text-gray-400">
                        Label (optional)
                    </Label>
                    <Input
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        className="bg-black/50 border-gray-600 text-white"
                        placeholder="e.g. Install OpenCode"
                    />
                </div>
                <div className="space-y-1">
                    <Label className="text-xs text-gray-400">Language</Label>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-gray-600 bg-black/50 px-3 py-2 text-sm text-white"
                    >
                        <option value="bash">bash</option>
                        <option value="powershell">powershell</option>
                        <option value="json">json</option>
                        <option value="jsonc">jsonc</option>
                        <option value="text">text</option>
                    </select>
                </div>
            </div>
            <div className="space-y-1">
                <Label className="text-xs text-gray-400">Command</Label>
                <Textarea
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    rows={2}
                    className="bg-black/50 border-gray-600 text-white font-mono text-sm"
                    placeholder="curl -fsSL https://opencode.ai/v2/install | bash"
                />
            </div>
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={copyCommand}
                    disabled={!command.trim()}
                    className="bg-black/50 border-gray-600 text-white hover:bg-black/70"
                >
                    {copied ? (
                        <Check className="h-4 w-4 mr-1.5" />
                    ) : (
                        <Copy className="h-4 w-4 mr-1.5" />
                    )}
                    {copied ? 'Copied' : 'Copy Command'}
                </Button>
                <Button
                    type="button"
                    size="sm"
                    onClick={insertCommand}
                    disabled={!command.trim()}
                    className="bg-purple-600 hover:bg-purple-700"
                >
                    <Plus className="h-4 w-4 mr-1.5" />
                    Insert at Cursor
                </Button>
            </div>
        </div>
    );
}

export default function BlogCMSEditor() {
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [pageTitle, setPageTitle] = useState('');
    const [pageDescription, setPageDescription] = useState('');
    const [posts, setPosts] = useState<EditablePost[]>([]);
    const [trash, setTrash] = useState<TrashedBlogPost[]>([]);
    const [confirmState, setConfirmState] = useState<
        | { type: 'post'; index: number }
        | { type: 'permanent'; key: string }
        | { type: 'empty' }
        | null
    >(null);
    const [activeKey, setActiveKey] = useState('');
    const [activeTab, setActiveTab] = useState<EditorTab>('content');
    const [draggedKey, setDraggedKey] = useState<string | null>(null);
    const [dragOverKey, setDragOverKey] = useState<string | null>(null);

    const contentRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
    const contentSelections = useRef<
        Record<string, { start: number; end: number }>
    >({});

    useEffect(() => {
        let cancelled = false;
        const fetchContent = async () => {
            try {
                const response = await fetch('/api/cms/blog');
                const data = await response.json();
                if (cancelled) return;
                setPageTitle(data.title || 'Blog');
                setPageDescription(data.description || '');
                const mapped = Array.isArray(data.posts)
                    ? data.posts.map((post: Partial<BlogPost>) =>
                          toEditablePost(post)
                      )
                    : [];
                setPosts(mapped);
                setTrash(Array.isArray(data.trash) ? data.trash : []);
                if (mapped.length > 0) {
                    setActiveKey(mapped[0].key);
                }
            } catch (error) {
                console.error('Failed to fetch blog content:', error);
                if (!cancelled) {
                    toast.error('Failed to load blog content');
                }
            } finally {
                if (!cancelled) setFetching(false);
            }
        };

        fetchContent();

        return () => {
            cancelled = true;
        };
    }, []);

    const activeIndex = posts.findIndex((post) => post.key === activeKey);

    const activePost = activeIndex >= 0 ? posts[activeIndex] : undefined;

    const stats = useMemo(
        () => ({
            total: posts.length,
            published: posts.filter((post) => post.published).length,
            drafts: posts.filter((post) => !post.published).length,
            featured: posts.filter((post) => post.featured).length,
            media: posts.reduce(
                (total, post) => total + (post.media?.length || 0),
                0
            ),
            trash: trash.length,
        }),
        [posts, trash]
    );

    const updatePost = <K extends keyof EditablePost>(
        index: number,
        field: K,
        value: EditablePost[K]
    ) => {
        setPosts((prev) =>
            prev.map((post, i) =>
                i === index ? { ...post, [field]: value } : post
            )
        );
    };

    const addPost = () => {
        const created = newPost();
        setPosts((prev) => [...prev, created]);
        setActiveKey(created.key);
        setActiveTab('content');
    };

    const duplicatePost = (index: number) => {
        const source = posts[index];
        if (!source) return;
        const baseSlug = slugify(source.slug || source.title) || 'post';
        const existingSlugs = new Set(posts.map((post) => post.slug));
        let nextSlug = `${baseSlug}-copy`;
        let counter = 2;
        while (existingSlugs.has(nextSlug)) {
            nextSlug = `${baseSlug}-copy-${counter++}`;
        }

        const copy: EditablePost = {
            ...source,
            key: makeKey(),
            title: `${source.title || 'Untitled post'} (Copy)`,
            slug: nextSlug,
            published: false,
            media: [...(source.media || [])],
            coverFile: null,
            removeCover: false,
        };

        setPosts((prev) => [
            ...prev.slice(0, index + 1),
            copy,
            ...prev.slice(index + 1),
        ]);
        setActiveKey(copy.key);
        setActiveTab('content');
        toast.success('Post duplicated as a draft');
    };

    const removePost = (index: number) => {
        const removing = posts[index];
        if (!removing) return;
        const {
            key: _key,
            tagsText,
            coverFile: _coverFile,
            removeCover: _removeCover,
            ...rest
        } = removing;
        void _key;
        void _coverFile;
        void _removeCover;
        const trashed: TrashedBlogPost = {
            ...rest,
            tags: tagsText
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean),
            deletedAt: new Date().toISOString(),
            originalIndex: index,
        };
        setTrash((prev) => [trashed, ...prev]);
        const remaining = posts.filter((_, i) => i !== index);
        setPosts(remaining);
        if (removing.key === activePost?.key) {
            const next = remaining[Math.min(index, remaining.length - 1)];
            setActiveKey(next?.key || '');
        }
        toast.success('Post moved to trash', {
            description: 'Restore it from Trash before saving a permanent delete.',
        });
    };

    const restoreFromTrash = (trashed: TrashedBlogPost) => {
        const existingSlugs = new Set(posts.map((post) => post.slug));
        let slug = slugify(trashed.slug || trashed.title) || 'post';
        if (existingSlugs.has(slug)) {
            let counter = 2;
            const base = slug;
            while (existingSlugs.has(`${base}-${counter}`)) counter += 1;
            slug = `${base}-${counter}`;
        }
        const restored = toEditablePost({ ...trashed, slug });
        const insertAt =
            trashed.originalIndex >= 0
                ? Math.min(trashed.originalIndex, posts.length)
                : posts.length;
        setPosts((prev) => [
            ...prev.slice(0, insertAt),
            restored,
            ...prev.slice(insertAt),
        ]);
        setTrash((prev) =>
            prev.filter(
                (entry) =>
                    !(
                        entry.slug === trashed.slug &&
                        entry.deletedAt === trashed.deletedAt
                    )
            )
        );
        setActiveKey(restored.key);
        setActiveTab('content');
        toast.success('Post restored from trash');
    };

    const permanentlyDelete = (trashed: TrashedBlogPost) => {
        setTrash((prev) =>
            prev.filter(
                (entry) =>
                    !(
                        entry.slug === trashed.slug &&
                        entry.deletedAt === trashed.deletedAt
                    )
            )
        );
        toast.success('Post permanently deleted');
    };

    const movePost = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= posts.length) return;
        setPosts((prev) => {
            const next = [...prev];
            [next[index], next[target]] = [next[target], next[index]];
            return next;
        });
    };

    const reorderPosts = (fromKey: string, toKey: string) => {
        if (!fromKey || !toKey || fromKey === toKey) return;
        setPosts((prev) => {
            const fromIndex = prev.findIndex((post) => post.key === fromKey);
            const toIndex = prev.findIndex((post) => post.key === toKey);
            if (fromIndex < 0 || toIndex < 0) return prev;
            const next = [...prev];
            const [moved] = next.splice(fromIndex, 1);
            next.splice(toIndex, 0, moved);
            return next;
        });
    };

    const rememberSelection = (key: string) => {
        const el = contentRefs.current[key];
        if (!el) return;
        contentSelections.current[key] = {
            start: el.selectionStart,
            end: el.selectionEnd,
        };
    };

    const insertAtCursor = (index: number, snippet: string) => {
        const post = posts[index];
        if (!post) return;

        const el = contentRefs.current[post.key];
        let selection = contentSelections.current[post.key];
        if (!selection && el) {
            selection = { start: el.selectionStart, end: el.selectionEnd };
        }
        if (!selection) {
            selection = {
                start: post.content.length,
                end: post.content.length,
            };
        }

        const start = Math.max(
            0,
            Math.min(selection.start, post.content.length)
        );
        const end = Math.max(
            start,
            Math.min(selection.end, post.content.length)
        );
        const before = post.content.slice(0, start);
        const after = post.content.slice(end);

        const prefix =
            before && !before.endsWith('\n\n')
                ? before.endsWith('\n')
                    ? '\n'
                    : '\n\n'
                : '';
        const suffix =
            after && !after.startsWith('\n\n')
                ? after.startsWith('\n')
                    ? '\n'
                    : '\n\n'
                : '';
        const insertion = `${prefix}${snippet}${suffix}`;
        const nextContent = `${before}${insertion}${after}`;

        updatePost(index, 'content', nextContent);

        const caret = start + prefix.length + snippet.length;
        contentSelections.current[post.key] = { start: caret, end: caret };
        window.requestAnimationFrame(() => {
            const textarea = contentRefs.current[post.key];
            if (textarea) {
                textarea.focus();
                textarea.setSelectionRange(caret, caret);
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const submitData = new FormData();
            submitData.append('title', pageTitle);
            submitData.append('description', pageDescription);

            const serializedPosts = posts.map((post, index) => {
                const {
                    key: _key,
                    tagsText,
                    coverFile,
                    removeCover,
                    ...rest
                } = post;
                void _key;

                const serialized: Record<string, unknown> = {
                    ...rest,
                    slug: slugify(post.slug || post.title),
                    tags: tagsText
                        .split(',')
                        .map((tag) => tag.trim())
                        .filter(Boolean),
                };

                if (removeCover && !coverFile) {
                    delete serialized.coverImage;
                    submitData.append(`remove_cover_image_${index}`, 'true');
                }
                if (coverFile) {
                    submitData.append(`post_image_${index}`, coverFile);
                }

                return serialized;
            });

            submitData.append('posts', JSON.stringify(serializedPosts));
            submitData.append('trash', JSON.stringify(trash));

            const response = await fetch('/api/cms/blog', {
                method: 'POST',
                body: submitData,
            });

            if (response.ok) {
                const saved = await response.json().catch(() => null);
                toast.success('Blog saved');
                if (saved && typeof saved === 'object') {
                    setPageTitle(
                        typeof saved.title === 'string'
                            ? saved.title
                            : pageTitle
                    );
                    setPageDescription(
                        typeof saved.description === 'string'
                            ? saved.description
                            : pageDescription
                    );
                    const mapped: EditablePost[] = Array.isArray(saved.posts)
                        ? saved.posts.map((post: Partial<BlogPost>) =>
                              toEditablePost(post)
                          )
                        : [];
                    setTrash(Array.isArray(saved.trash) ? saved.trash : []);
                    const activeSlug = activePost
                        ? slugify(activePost.slug || activePost.title)
                        : '';
                    setPosts(mapped);
                    const stillActive = mapped.find(
                        (post) =>
                            slugify(post.slug || post.title) === activeSlug
                    );
                    setActiveKey(stillActive?.key || mapped[0]?.key || '');
                }
            } else {
                const body = await response.json().catch(() => null);
                const detail = body?.details
                    ? JSON.stringify(body.details)
                    : '';
                throw new Error(
                    `${body?.error || 'Failed to update content'}${
                        detail ? ` ${detail}` : ''
                    }`
                );
            }
        } catch (error) {
            toast.error('Failed to update blog content', {
                description: error instanceof Error ? error.message : undefined,
            });
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return <CmsBlogSkeleton />;
    }

    const tabs: Array<{
        id: EditorTab;
        label: string;
        icon: React.ReactNode;
    }> = [
        {
            id: 'content',
            label: 'Content',
            icon: <FileText className="h-4 w-4" />,
        },
        { id: 'preview', label: 'Preview', icon: <Eye className="h-4 w-4" /> },
        {
            id: 'settings',
            label: 'Settings & Cover',
            icon: <Settings className="h-4 w-4" />,
        },
        { id: 'seo', label: 'SEO', icon: <Globe className="h-4 w-4" /> },
    ];

    const activeWordCount = activePost ? countWords(activePost.content) : 0;

    return (
        <div className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-zinc-950">
            <div className="relative z-10 flex h-full min-h-0 w-full flex-col">
                <CmsPageHeader
                    eyebrow="Blog"
                    title="Blog Studio"
                    description="Posts, media, command blocks and SEO in one place."
                    publicHref="/blog"
                    publicLabel="View blog"
                    formId="blog-editor-form"
                    loading={loading}
                    saveLabel="Save Blog"
                    extraActions={
                        activePost ? (
                            <span className="hidden max-w-[260px] truncate font-mono text-xs text-gray-400 xl:inline">
                                Editing: {activePost.title || 'Untitled'}
                            </span>
                        ) : undefined
                    }
                />

                <form
                    id="blog-editor-form"
                    onSubmit={handleSubmit}
                    aria-busy={loading}
                    className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden"
                >
                    <aside className="flex w-full shrink-0 flex-col gap-3 border-t border-white/10 bg-black/50 p-3 backdrop-blur-md lg:h-full lg:w-[280px] lg:overflow-hidden lg:border-r lg:border-t-0 xl:w-[300px]">
                                <Card className="bg-black/60 border-gray-700 backdrop-blur-md lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-hidden">
                                    <CardHeader className="shrink-0 pb-2 pt-4">
                                        <div className="flex items-center justify-between gap-2">
                                            <CardTitle className="flex items-center gap-2 text-base text-white">
                                                <FileText className="h-4 w-4 text-purple-400" />
                                                Posts ({posts.length})
                                            </CardTitle>
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={addPost}
                                                className="bg-purple-600 hover:bg-purple-700"
                                            >
                                                <Plus className="h-4 w-4 mr-1" />
                                                New
                                            </Button>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                                        <p className="rounded border border-gray-800 bg-black/30 px-2 py-1.5 text-[10px] leading-relaxed text-gray-500">
                                            Drag a post or use the arrows on
                                            each card to set the order shown on
                                            the public blog.
                                        </p>
                                        {posts.length === 0 && (
                                            <p className="rounded border border-dashed border-gray-700 px-3 py-6 text-center text-xs text-gray-500">
                                                No posts yet. Create your first
                                                article.
                                            </p>
                                        )}
                                        {posts.map((post, index) => {
                                            const isActive =
                                                post.key === activePost?.key;
                                            const isDragging =
                                                draggedKey === post.key;
                                            const isDragOver =
                                                dragOverKey === post.key &&
                                                draggedKey !== post.key;
                                            return (
                                                <div
                                                    key={post.key}
                                                    draggable
                                                    onDragStart={(e) => {
                                                        setDraggedKey(
                                                            post.key
                                                        );
                                                        e.dataTransfer.effectAllowed =
                                                            'move';
                                                        e.dataTransfer.setData(
                                                            'text/plain',
                                                            post.key
                                                        );
                                                    }}
                                                    onDragOver={(e) => {
                                                        e.preventDefault();
                                                        e.dataTransfer.dropEffect =
                                                            'move';
                                                        if (
                                                            dragOverKey !==
                                                            post.key
                                                        ) {
                                                            setDragOverKey(
                                                                post.key
                                                            );
                                                        }
                                                    }}
                                                    onDragLeave={() => {
                                                        if (
                                                            dragOverKey ===
                                                            post.key
                                                        ) {
                                                            setDragOverKey(
                                                                null
                                                            );
                                                        }
                                                    }}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        const fromKey =
                                                            draggedKey ||
                                                            e.dataTransfer.getData(
                                                                'text/plain'
                                                            );
                                                        reorderPosts(
                                                            fromKey,
                                                            post.key
                                                        );
                                                        setDraggedKey(null);
                                                        setDragOverKey(null);
                                                    }}
                                                    onDragEnd={() => {
                                                        setDraggedKey(null);
                                                        setDragOverKey(null);
                                                    }}
                                                    className={`rounded-md border transition ${
                                                        isActive
                                                            ? 'border-purple-500 bg-purple-500/10'
                                                            : 'border-gray-700 bg-black/30 hover:border-gray-500'
                                                    } ${
                                                        isDragging
                                                            ? 'opacity-50'
                                                            : ''
                                                    } ${
                                                        isDragOver
                                                            ? 'ring-2 ring-purple-400/70'
                                                            : ''
                                                    }`}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setActiveKey(
                                                                post.key
                                                            );
                                                            setActiveTab(
                                                                'content'
                                                            );
                                                        }}
                                                        className="w-full p-2.5 pb-2 text-left"
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="font-mono text-[10px] text-purple-400">
                                                                #{index + 1}
                                                            </span>
                                                            <span
                                                                className={`h-2 w-2 rounded-full ${
                                                                    post.published
                                                                        ? 'bg-emerald-400'
                                                                        : 'bg-yellow-400'
                                                                }`}
                                                            />
                                                        </div>
                                                        <p className="mt-1 truncate text-sm font-medium text-white">
                                                            {post.title ||
                                                                'Untitled post'}
                                                        </p>
                                                        <p className="mt-1 truncate font-mono text-[10px] text-gray-500">
                                                            /
                                                            {slugify(
                                                                post.slug ||
                                                                    post.title
                                                            ) || 'slug'}
                                                        </p>
                                                        <div className="mt-1.5 flex flex-wrap gap-1">
                                                            <span
                                                                className={`rounded px-1.5 py-0.5 text-[10px] ${
                                                                    post.published
                                                                        ? 'bg-emerald-500/15 text-emerald-300'
                                                                        : 'bg-yellow-500/15 text-yellow-300'
                                                                }`}
                                                            >
                                                                {post.published
                                                                    ? 'Published'
                                                                    : 'Draft'}
                                                            </span>
                                                            {post.featured && (
                                                                <span className="rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] text-purple-300">
                                                                    Featured
                                                                </span>
                                                            )}
                                                            {(post.media
                                                                ?.length || 0) >
                                                                0 && (
                                                                <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-300">
                                                                    {
                                                                        post
                                                                            .media
                                                                            .length
                                                                    }{' '}
                                                                    media
                                                                </span>
                                                            )}
                                                        </div>
                                                    </button>
                                                    <div className="flex items-center justify-between gap-1 border-t border-white/5 px-2 py-1">
                                                        <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-gray-500">
                                                            <GripVertical className="h-3 w-3" />
                                                            Drag
                                                        </span>
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                type="button"
                                                                title="Move post up"
                                                                aria-label={`Move ${post.title || 'post'} up`}
                                                                disabled={
                                                                    index === 0
                                                                }
                                                                onClick={() =>
                                                                    movePost(
                                                                        index,
                                                                        -1
                                                                    )
                                                                }
                                                                className="rounded border border-gray-700 bg-black/40 p-1 text-gray-300 transition hover:border-gray-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                                            >
                                                                <ArrowUp className="h-3 w-3" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                title="Move post down"
                                                                aria-label={`Move ${post.title || 'post'} down`}
                                                                disabled={
                                                                    index ===
                                                                    posts.length -
                                                                        1
                                                                }
                                                                onClick={() =>
                                                                    movePost(
                                                                        index,
                                                                        1
                                                                    )
                                                                }
                                                                className="rounded border border-gray-700 bg-black/40 p-1 text-gray-300 transition hover:border-gray-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                                            >
                                                                <ArrowDown className="h-3 w-3" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </CardContent>
                                </Card>

                                <Card className="shrink-0 bg-black/60 border-gray-700 backdrop-blur-md">
                                    <CardHeader className="pb-2 pt-4">
                                        <div className="flex items-center justify-between gap-2">
                                            <CardTitle className="flex items-center gap-2 text-base text-white">
                                                <Trash2 className="h-4 w-4 text-rose-400" />
                                                Trash ({trash.length})
                                            </CardTitle>
                                            {trash.length > 0 && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setConfirmState({
                                                            type: 'empty',
                                                        })
                                                    }
                                                    className="h-7 border-rose-500/30 bg-rose-500/5 px-2 text-[10px] text-rose-300 hover:bg-rose-500/10"
                                                >
                                                    Empty
                                                </Button>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        {trash.length === 0 ? (
                                            <p className="rounded border border-dashed border-gray-700 px-3 py-4 text-center text-[11px] text-gray-500">
                                                Deleted posts rest here until
                                                you restore or permanently
                                                delete them.
                                            </p>
                                        ) : (
                                            trash.map((item) => (
                                                <div
                                                    key={`${item.slug}-${item.deletedAt}`}
                                                    className="rounded-md border border-gray-700 bg-black/30 p-2.5"
                                                >
                                                    <p className="truncate text-xs font-medium text-white">
                                                        {item.title ||
                                                            'Untitled post'}
                                                    </p>
                                                    <p className="mt-0.5 truncate font-mono text-[10px] text-gray-500">
                                                        /{item.slug}
                                                    </p>
                                                    <p className="mt-1 text-[10px] text-gray-500">
                                                        Deleted{' '}
                                                        {item.deletedAt
                                                            ? new Date(
                                                                  item.deletedAt
                                                              ).toLocaleString()
                                                            : 'just now'}
                                                    </p>
                                                    <div className="mt-2 flex gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                restoreFromTrash(
                                                                    item
                                                                )
                                                            }
                                                            className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-300 transition hover:bg-emerald-500/20"
                                                        >
                                                            <RotateCcw className="h-3 w-3" />
                                                            Restore
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setConfirmState({
                                                                    type: 'permanent',
                                                                    key: `${item.slug}-${item.deletedAt}`,
                                                                })
                                                            }
                                                            className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[10px] text-rose-300 transition hover:bg-rose-500/20"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                            Delete forever
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                        <p className="text-[10px] leading-relaxed text-gray-500">
                                            Trash changes are saved with the
                                            blog. Save after restoring or
                                            deleting forever.
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card className="shrink-0 bg-black/60 border-gray-700 backdrop-blur-md">
                                    <CardHeader className="pb-2 pt-4">
                                        <CardTitle className="text-base text-white">
                                            Blog Page Settings
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="space-y-1">
                                            <Label
                                                htmlFor="page-title"
                                                className="text-xs text-gray-400"
                                            >
                                                Page Title
                                            </Label>
                                            <Input
                                                id="page-title"
                                                value={pageTitle}
                                                onChange={(e) =>
                                                    setPageTitle(
                                                        e.target.value
                                                    )
                                                }
                                                className="bg-black/50 border-gray-600 text-white"
                                                placeholder="Blog"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label
                                                htmlFor="page-description"
                                                className="text-xs text-gray-400"
                                            >
                                                Page Description
                                            </Label>
                                            <Textarea
                                                id="page-description"
                                                value={pageDescription}
                                                onChange={(e) =>
                                                    setPageDescription(
                                                        e.target.value
                                                    )
                                                }
                                                rows={2}
                                                className="bg-black/50 border-gray-600 text-white"
                                                placeholder="Short description shown under the Blog heading"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                    </aside>

                    <main className="min-w-0 flex-1 space-y-5 p-4 lg:overflow-y-auto lg:p-6">
                        <BlogEditorGuide />

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                            {[
                                { label: 'Total Posts', value: stats.total },
                                {
                                    label: 'Published',
                                    value: stats.published,
                                },
                                { label: 'Drafts', value: stats.drafts },
                                { label: 'Featured', value: stats.featured },
                                { label: 'Media Items', value: stats.media },
                                { label: 'In Trash', value: stats.trash },
                            ].map((stat) => (
                                <Card
                                    key={stat.label}
                                    className="bg-black/50 border-gray-700 backdrop-blur-sm"
                                >
                                    <CardContent className="p-4">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-400">
                                            {stat.label}
                                        </p>
                                        <p className="mt-1 font-mono text-2xl font-bold text-white">
                                            {stat.value}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                                {!activePost ? (
                                    <Card className="bg-black/60 border-gray-700">
                                        <CardContent className="py-16 text-center text-gray-400">
                                            Select a post from the sidebar or
                                            create a new one.
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card className="bg-black/60 border-gray-700 backdrop-blur-md">
                                        <CardHeader className="border-b border-gray-800 pb-4">
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="font-mono text-xs text-purple-400">
                                                        POST #{activeIndex + 1}{' '}
                                                        OF {posts.length}
                                                    </p>
                                                    <CardTitle className="mt-1 truncate text-xl text-white">
                                                        {activePost.title ||
                                                            'Untitled post'}
                                                    </CardTitle>
                                                    <p className="mt-1 font-mono text-xs text-gray-500">
                                                        /blog/
                                                        {slugify(
                                                            activePost.slug ||
                                                                activePost.title
                                                        ) || 'your-slug'}
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            movePost(
                                                                activeIndex,
                                                                -1
                                                            )
                                                        }
                                                        disabled={
                                                            activeIndex === 0
                                                        }
                                                        className="bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                                        title="Move post up"
                                                    >
                                                        <ArrowUp className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            movePost(
                                                                activeIndex,
                                                                1
                                                            )
                                                        }
                                                        disabled={
                                                            activeIndex ===
                                                            posts.length - 1
                                                        }
                                                        className="bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                                        title="Move post down"
                                                    >
                                                        <ArrowDown className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            duplicatePost(
                                                                activeIndex
                                                            )
                                                        }
                                                        className="bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                                    >
                                                        <Copy className="h-4 w-4 mr-1" />
                                                        Duplicate
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() =>
                                                            setConfirmState({
                                                                type: 'post',
                                                                index: activeIndex,
                                                            })
                                                        }
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-1" />
                                                        Move to trash
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {tabs.map((tab) => (
                                                    <button
                                                        key={tab.id}
                                                        type="button"
                                                        onClick={() =>
                                                            setActiveTab(
                                                                tab.id
                                                            )
                                                        }
                                                        className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition ${
                                                            activeTab === tab.id
                                                                ? 'border-purple-500 bg-purple-500/15 text-white'
                                                                : 'border-gray-700 bg-black/30 text-gray-400 hover:border-gray-500 hover:text-white'
                                                        }`}
                                                    >
                                                        {tab.icon}
                                                        {tab.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </CardHeader>

                                        <CardContent className="space-y-5 pt-5">
                                            {activeTab === 'content' && (
                                                <>
                                                    <div className="grid gap-4 md:grid-cols-2">
                                                        <div className="space-y-2">
                                                            <Label className="text-gray-300">
                                                                Title
                                                            </Label>
                                                            <Input
                                                                value={
                                                                    activePost.title
                                                                }
                                                                onChange={(e) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'title',
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="bg-black/50 border-gray-600 text-white"
                                                                placeholder="Article title"
                                                                required
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label className="text-gray-300">
                                                                Slug
                                                            </Label>
                                                            <Input
                                                                value={
                                                                    activePost.slug
                                                                }
                                                                onChange={(e) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'slug',
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="bg-black/50 border-gray-600 text-white font-mono text-sm"
                                                                placeholder="my-article-slug"
                                                                required
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">
                                                            Excerpt
                                                        </Label>
                                                        <Textarea
                                                            value={
                                                                activePost.excerpt
                                                            }
                                                            onChange={(e) =>
                                                                updatePost(
                                                                    activeIndex,
                                                                    'excerpt',
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            rows={2}
                                                            className="bg-black/50 border-gray-600 text-white"
                                                            placeholder="Short summary shown on the blog list and in search results"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <Label className="text-gray-300">
                                                                Content
                                                                (Markdown)
                                                            </Label>
                                                            <div className="flex items-center gap-3 text-xs text-gray-400">
                                                                <span>
                                                                    {
                                                                        activeWordCount
                                                                    }{' '}
                                                                    words
                                                                </span>
                                                                <span>
                                                                    {
                                                                        activePost
                                                                            .content
                                                                            .length
                                                                    }{' '}
                                                                    chars
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setActiveTab(
                                                                            'preview'
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center gap-1 text-purple-300 hover:text-purple-200"
                                                                >
                                                                    <Eye className="h-3.5 w-3.5" />
                                                                    Preview
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <Textarea
                                                            ref={(el) => {
                                                                contentRefs.current[
                                                                    activePost
                                                                        .key
                                                                ] = el;
                                                            }}
                                                            value={
                                                                activePost.content
                                                            }
                                                            onChange={(e) =>
                                                                updatePost(
                                                                    activeIndex,
                                                                    'content',
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            onSelect={() =>
                                                                rememberSelection(
                                                                    activePost.key
                                                                )
                                                            }
                                                            onKeyUp={() =>
                                                                rememberSelection(
                                                                    activePost.key
                                                                )
                                                            }
                                                            onClick={() =>
                                                                rememberSelection(
                                                                    activePost.key
                                                                )
                                                            }
                                                            rows={20}
                                                            className="bg-black/50 border-gray-600 text-white font-mono text-sm leading-relaxed min-h-[460px]"
                                                            placeholder={
                                                                '# Article heading\n\nWrite your article in Markdown...'
                                                            }
                                                        />
                                                        <p className="text-xs text-gray-400">
                                                            Supports headings,
                                                            lists, links,
                                                            tables,
                                                            blockquotes,
                                                            inline code, and
                                                            fenced code blocks.
                                                            Put your cursor
                                                            where you want
                                                            content, then use
                                                            Choice Tabs, Steps,
                                                            the Command Block, or
                                                            the Media Library.
                                                        </p>
                                                    </div>

                                                    <BlogSectionsBuilder
                                                        content={
                                                            activePost.content
                                                        }
                                                        onChange={(content) =>
                                                            updatePost(
                                                                activeIndex,
                                                                'content',
                                                                content
                                                            )
                                                        }
                                                        onInsert={(snippet) =>
                                                            insertAtCursor(
                                                                activeIndex,
                                                                snippet
                                                            )
                                                        }
                                                    />

                                                    <BlogChoiceTabsBuilder
                                                        onInsert={(snippet) =>
                                                            insertAtCursor(
                                                                activeIndex,
                                                                snippet
                                                            )
                                                        }
                                                    />

                                                    <BlogStepsBuilder
                                                        onInsert={(snippet) =>
                                                            insertAtCursor(
                                                                activeIndex,
                                                                snippet
                                                            )
                                                        }
                                                    />

                                                    <CommandBlockBuilder
                                                        onInsert={(snippet) =>
                                                            insertAtCursor(
                                                                activeIndex,
                                                                snippet
                                                            )
                                                        }
                                                    />
                                                </>
                                            )}

                                            {activeTab === 'preview' && (
                                                <div className="space-y-3">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div>
                                                            <h3 className="text-sm font-semibold text-white">
                                                                Live Preview
                                                            </h3>
                                                            <p className="text-xs text-gray-400">
                                                                This is how the
                                                                article body
                                                                renders with
                                                                choice tabs,
                                                                numbered
                                                                steps, images,
                                                                copyable commands,
                                                                the Table of
                                                                Contents and the
                                                                reading progress
                                                                bar.
                                                            </p>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setActiveTab(
                                                                    'content'
                                                                )
                                                            }
                                                            className="bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                                        >
                                                            Back to editor
                                                        </Button>
                                                    </div>
                                                    <div
                                                        data-blog-reading-scroll
                                                        className="max-h-[760px] overflow-y-auto rounded-lg border border-gray-700 bg-card"
                                                    >
                                                        <div className="p-5 md:p-7">
                                                            {activePost.content.trim() ? (
                                                                <BlogArticle
                                                                    content={
                                                                        activePost.content
                                                                    }
                                                                    mode="preview"
                                                                    showTableOfContents={
                                                                        activePost.showTableOfContents
                                                                    }
                                                                    showReadingProgress={
                                                                        activePost.showReadingProgress
                                                                    }
                                                                />
                                                            ) : (
                                                                <p className="text-sm text-gray-500">
                                                                    Nothing to
                                                                    preview yet.
                                                                    Start
                                                                    writing in
                                                                    the Content
                                                                    tab.
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {activeTab === 'settings' && (
                                                <>
                                                    <div className="grid gap-4 md:grid-cols-3">
                                                        <div className="space-y-2">
                                                            <Label className="text-gray-300">
                                                                Category
                                                            </Label>
                                                            <Input
                                                                value={
                                                                    activePost.category
                                                                }
                                                                onChange={(e) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'category',
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="bg-black/50 border-gray-600 text-white"
                                                                placeholder="Engineering"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label className="text-gray-300">
                                                                Author
                                                            </Label>
                                                            <Input
                                                                value={
                                                                    activePost.author
                                                                }
                                                                onChange={(e) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'author',
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="bg-black/50 border-gray-600 text-white"
                                                                placeholder="Author name"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label className="text-gray-300">
                                                                Read Time
                                                            </Label>
                                                            <Input
                                                                value={
                                                                    activePost.readTime
                                                                }
                                                                onChange={(e) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'readTime',
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="bg-black/50 border-gray-600 text-white"
                                                                placeholder="5 min read"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="grid gap-4 md:grid-cols-2">
                                                        <div className="space-y-2">
                                                            <Label className="text-gray-300">
                                                                Publish Date
                                                            </Label>
                                                            <Input
                                                                type="date"
                                                                value={
                                                                    activePost.publishedAt
                                                                }
                                                                onChange={(e) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'publishedAt',
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="bg-black/50 border-gray-600 text-white"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label className="text-gray-300">
                                                                Tags (comma
                                                                separated)
                                                            </Label>
                                                            <Input
                                                                value={
                                                                    activePost.tagsText
                                                                }
                                                                onChange={(e) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'tagsText',
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="bg-black/50 border-gray-600 text-white"
                                                                placeholder="OpenCode, AI, Tutorial"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="grid gap-4 md:grid-cols-2">
                                                        <div className="space-y-2">
                                                            <Label className="text-gray-300">
                                                                Cover Image
                                                            </Label>
                                                            {activePost
                                                                .coverImage
                                                                ?.url &&
                                                                !activePost.removeCover &&
                                                                !activePost.coverFile && (
                                                                    <div className="space-y-2 rounded border border-gray-600 bg-black/40 p-3">
                                                                        <div className="relative h-36 w-full overflow-hidden rounded bg-black/60">
                                                                            <Image
                                                                                src={
                                                                                    activePost
                                                                                        .coverImage
                                                                                        .url
                                                                                }
                                                                                alt={
                                                                                    activePost
                                                                                        .coverImage
                                                                                        .alt ||
                                                                                    activePost.title ||
                                                                                    'Cover image'
                                                                                }
                                                                                fill
                                                                                unoptimized
                                                                                sizes="400px"
                                                                                className="object-cover"
                                                                            />
                                                                        </div>
                                                                        <p className="break-all font-mono text-[10px] text-gray-400">
                                                                            {
                                                                                activePost
                                                                                    .coverImage
                                                                                    .url
                                                                            }
                                                                        </p>
                                                                        <Button
                                                                            type="button"
                                                                            size="sm"
                                                                            variant="outline"
                                                                            onClick={() =>
                                                                                updatePost(
                                                                                    activeIndex,
                                                                                    'removeCover',
                                                                                    true
                                                                                )
                                                                            }
                                                                            className="bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                                                        >
                                                                            <X className="h-3 w-3 mr-1" />
                                                                            Remove
                                                                            cover
                                                                        </Button>
                                                                    </div>
                                                                )}
                                                            <Input
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={(e) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'coverFile',
                                                                        e
                                                                            .target
                                                                            .files?.[0] ||
                                                                            null
                                                                    )
                                                                }
                                                                className="bg-black/50 border-gray-600 text-white file:text-white"
                                                            />
                                                            {activePost.coverFile && (
                                                                <p className="text-xs text-green-400">
                                                                    Selected:{' '}
                                                                    {
                                                                        activePost
                                                                            .coverFile
                                                                            .name
                                                                    }
                                                                </p>
                                                            )}
                                                            {activePost.removeCover &&
                                                                !activePost.coverFile && (
                                                                    <p className="text-xs text-yellow-400">
                                                                        Cover
                                                                        image
                                                                        will be
                                                                        removed
                                                                        on
                                                                        save.{' '}
                                                                        <button
                                                                            type="button"
                                                                            className="underline"
                                                                            onClick={() =>
                                                                                updatePost(
                                                                                    activeIndex,
                                                                                    'removeCover',
                                                                                    false
                                                                                )
                                                                            }
                                                                        >
                                                                            Undo
                                                                        </button>
                                                                    </p>
                                                                )}
                                                        </div>

                                                        <div className="space-y-3 rounded border border-gray-700 bg-black/30 p-4">
                                                            <Label className="text-gray-300">
                                                                Publishing
                                                            </Label>
                                                            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        activePost.published
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        updatePost(
                                                                            activeIndex,
                                                                            'published',
                                                                            e
                                                                                .target
                                                                                .checked
                                                                        )
                                                                    }
                                                                    className="h-4 w-4 accent-purple-600"
                                                                />
                                                                Published
                                                                (visible on
                                                                /blog)
                                                            </label>
                                                            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        activePost.featured
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        updatePost(
                                                                            activeIndex,
                                                                            'featured',
                                                                            e
                                                                                .target
                                                                                .checked
                                                                        )
                                                                    }
                                                                    className="h-4 w-4 accent-purple-600"
                                                                />
                                                                Featured post
                                                            </label>
                                                            <p className="text-xs text-gray-500">
                                                                Drafts stay
                                                                hidden from the
                                                                public blog
                                                                until you
                                                                publish them.
                                                                Use the arrows
                                                                in the header
                                                                to reorder
                                                                posts.
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-3 rounded border border-gray-700 bg-black/30 p-4">
                                                        <div>
                                                            <Label className="text-gray-300">
                                                                Reading tools
                                                            </Label>
                                                            <p className="mt-1 text-xs text-gray-500">
                                                                The Table of
                                                                Contents is
                                                                built from the
                                                                H2-H4 headings
                                                                in Content and
                                                                appears in the
                                                                right margin on
                                                                wide screens
                                                                when the post
                                                                has at least two
                                                                sections. The
                                                                progress bar
                                                                shows how far
                                                                through the
                                                                article a reader
                                                                is. Both are on
                                                                by default.
                                                            </p>
                                                        </div>
                                                        <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={
                                                                    activePost.showTableOfContents
                                                                }
                                                                onChange={(
                                                                    e
                                                                ) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'showTableOfContents',
                                                                        e.target
                                                                            .checked
                                                                    )
                                                                }
                                                                className="h-4 w-4 accent-purple-600"
                                                            />
                                                            Show Table of
                                                            Contents sidebar
                                                        </label>
                                                        <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={
                                                                    activePost.showReadingProgress
                                                                }
                                                                onChange={(
                                                                    e
                                                                ) =>
                                                                    updatePost(
                                                                        activeIndex,
                                                                        'showReadingProgress',
                                                                        e.target
                                                                            .checked
                                                                    )
                                                                }
                                                                className="h-4 w-4 accent-purple-600"
                                                            />
                                                            Show reading progress
                                                            bar
                                                        </label>
                                                    </div>
                                                </>
                                            )}

                                            {activeTab === 'seo' && (
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">
                                                            SEO Title
                                                        </Label>
                                                        <Input
                                                            value={
                                                                activePost.seoTitle
                                                            }
                                                            onChange={(e) =>
                                                                updatePost(
                                                                    activeIndex,
                                                                    'seoTitle',
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            className="bg-black/50 border-gray-600 text-white"
                                                            placeholder="Optional override for the page title"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">
                                                            SEO Description
                                                        </Label>
                                                        <Textarea
                                                            value={
                                                                activePost.seoDescription
                                                            }
                                                            onChange={(e) =>
                                                                updatePost(
                                                                    activeIndex,
                                                                    'seoDescription',
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            rows={3}
                                                            className="bg-black/50 border-gray-600 text-white"
                                                            placeholder="Optional meta description"
                                                        />
                                                    </div>
                                                    <div className="space-y-2 rounded-md border border-gray-700 bg-black/30 p-3">
                                                        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-300">
                                                            <Share2 className="h-3.5 w-3.5 text-purple-400" />
                                                            X Sharing
                                                        </p>
                                                        <p className="text-[11px] leading-relaxed text-gray-500">
                                                            Paste the announcement
                                                            post URL to enable
                                                            Like, Repost and Quote
                                                            actions in the blog
                                                            share button.
                                                        </p>
                                                        <Label className="text-gray-300">
                                                            X post URL
                                                        </Label>
                                                        <Input
                                                            value={
                                                                activePost.xPostUrl
                                                            }
                                                            onChange={(e) =>
                                                                updatePost(
                                                                    activeIndex,
                                                                    'xPostUrl',
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            className="bg-black/50 border-gray-600 text-white"
                                                            placeholder="https://x.com/tweetSomto/status/..."
                                                        />
                                                        <Label className="text-gray-300">
                                                            Quote text override
                                                        </Label>
                                                        <Textarea
                                                            value={
                                                                activePost.xQuoteText
                                                            }
                                                            onChange={(e) =>
                                                                updatePost(
                                                                    activeIndex,
                                                                    'xQuoteText',
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            rows={2}
                                                            className="bg-black/50 border-gray-600 text-white"
                                                            placeholder="Optional copy used when visitors click Quote on X (mentions @tweetSomto automatically)"
                                                        />
                                                    </div>
                                                    <div className="rounded border border-gray-700 bg-white p-4">
                                                        <p className="text-[11px] text-gray-500">
                                                            www.maziofweb3.online
                                                            › blog ›{' '}
                                                            {slugify(
                                                                activePost.slug ||
                                                                    activePost.title
                                                            ) || 'your-slug'}
                                                        </p>
                                                        <p className="mt-1 truncate text-lg text-[#1a0dab]">
                                                            {activePost.seoTitle ||
                                                                activePost.title ||
                                                                'Untitled post'}
                                                        </p>
                                                        <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">
                                                            {activePost.seoDescription ||
                                                                activePost.excerpt ||
                                                                'Add an excerpt or SEO description to see how this post could appear in search results.'}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                )}

                                <div className="flex flex-wrap gap-3 pb-10">
                                    <LoadingButton
                                        type="submit"
                                        loading={loading}
                                        loadingText="Saving..."
                                        className="bg-purple-600 hover:bg-purple-700"
                                    >
                                        <Save className="h-4 w-4" />
                                        Save Blog Changes
                                    </LoadingButton>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        asChild
                                        className="bg-black/70 backdrop-blur-sm border-gray-600 text-white hover:bg-black/80"
                                    >
                                        <Link href="/cms">Cancel</Link>
                                    </Button>
                                </div>
                            </main>

                    <aside className="flex w-full shrink-0 flex-col border-t border-white/10 bg-black/50 backdrop-blur-md lg:h-full lg:w-[320px] lg:overflow-hidden lg:border-l lg:border-t-0 2xl:w-[340px]">
                        <div className="p-4 lg:min-h-0 lg:flex-1 lg:overflow-hidden">
                            <Card className="bg-black/60 border-gray-700 backdrop-blur-md">
                                <CardContent className="pt-6">
                                        {activePost ? (
                                            <BlogMediaLibrary
                                                media={
                                                    activePost.media || []
                                                }
                                                onChange={(media) =>
                                                    updatePost(
                                                        activeIndex,
                                                        'media',
                                                        media
                                                    )
                                                }
                                                onInsert={(markdown) => {
                                                    insertAtCursor(
                                                        activeIndex,
                                                        markdown
                                                    );
                                                    setActiveTab('content');
                                                    toast.success(
                                                        'Image inserted at the cursor'
                                                    );
                                                }}
                                            />
                                        ) : (
                                            <div className="text-center text-xs text-gray-500">
                                                <ImageIcon className="mx-auto mb-3 h-6 w-6 text-gray-600" />
                                                Select a post to manage its
                                                media.
                                            </div>
                                        )}
                                    </CardContent>
                            </Card>
                        </div>
                    </aside>
                </form>

                <AlertDialog
                    open={confirmState !== null}
                    onOpenChange={(open) => {
                        if (!open) setConfirmState(null);
                    }}
                >
                    <AlertDialogContent className="border-gray-700 bg-zinc-950 text-white">
                        {confirmState?.type === 'post' && (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Move this post to trash?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription className="text-gray-400">
                                        &ldquo;
                                        {posts[confirmState.index]?.title ||
                                            'Untitled post'}
                                        &rdquo; will be moved to Trash. You
                                        can restore it before saving or
                                        permanently delete it later.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel className="border-gray-600 bg-black/40 text-white hover:bg-black/70">
                                        Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => {
                                            removePost(confirmState.index);
                                            setConfirmState(null);
                                        }}
                                        className="bg-rose-600 text-white hover:bg-rose-700"
                                    >
                                        Move to trash
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </>
                        )}
                        {confirmState?.type === 'permanent' && (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Permanently delete this post?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription className="text-gray-400">
                                        This cannot be undone after you save
                                        the blog.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel className="border-gray-600 bg-black/40 text-white hover:bg-black/70">
                                        Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => {
                                            const target = trash.find(
                                                (entry) =>
                                                    `${entry.slug}-${entry.deletedAt}` ===
                                                    confirmState.key
                                            );
                                            if (target)
                                                permanentlyDelete(target);
                                            setConfirmState(null);
                                        }}
                                        className="bg-rose-600 text-white hover:bg-rose-700"
                                    >
                                        Delete forever
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </>
                        )}
                        {confirmState?.type === 'empty' && (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Empty the trash?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription className="text-gray-400">
                                        All {trash.length} item
                                        {trash.length === 1 ? '' : 's'} in
                                        Trash will be permanently deleted when
                                        you save.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel className="border-gray-600 bg-black/40 text-white hover:bg-black/70">
                                        Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => {
                                            setTrash([]);
                                            setConfirmState(null);
                                            toast.success(
                                                'Trash emptied. Save to apply.'
                                            );
                                        }}
                                        className="bg-rose-600 text-white hover:bg-rose-700"
                                    >
                                        Empty trash
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </>
                        )}
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
}
