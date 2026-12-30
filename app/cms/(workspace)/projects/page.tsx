'use client';

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    ArrowDown,
    ArrowUp,
    Copy,
    Download,
    ExternalLink,
    FileText,
    FolderGit2,
    Github,
    GripVertical,
    Image as ImageIcon,
    Plus,
    Trash2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CmsEditorSkeleton } from '@/components/loading/skeletons';
import {
    CmsEmptyState,
    CmsField,
    CmsImageField,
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
import { makeKey, moveItem, moveItemTo } from '@/lib/list-utils';
import type {
    MediaItem,
    ProjectsContent,
} from '@/lib/validation/content';

type EditableProject = {
    key: string;
    title: string;
    description: string;
    image?: MediaItem;
    imageFile: File | null;
    removeImage: boolean;
    tags: string[];
    githubUrl: string;
    liveUrl: string;
    installUrl: string;
    featured: boolean;
};

function blankProject(): EditableProject {
    return {
        key: makeKey('project'),
        title: '',
        description: '',
        imageFile: null,
        removeImage: false,
        tags: [''],
        githubUrl: '',
        liveUrl: '',
        installUrl: '',
        featured: false,
    };
}

function editableFromContent(content: ProjectsContent): EditableProject[] {
    return (content.projects || []).map((project) => ({
        key: makeKey('project'),
        title: project.title || '',
        description: project.description || '',
        image: project.image,
        imageFile: null,
        removeImage: false,
        tags: project.tags?.length ? [...project.tags] : [''],
        githubUrl: project.githubUrl || '',
        liveUrl: project.liveUrl || '',
        installUrl: project.installUrl || '',
        featured: project.featured ?? false,
    }));
}

function projectSnapshot(
    pageTitle: string,
    pageDescription: string,
    projects: EditableProject[]
) {
    return JSON.stringify({
        pageTitle,
        pageDescription,
        projects: projects.map((project, index) => ({
            order: index,
            title: project.title,
            description: project.description,
            image: project.removeImage
                ? null
                : project.image?.url || null,
            imageFile: project.imageFile
                ? `${project.imageFile.name}:${project.imageFile.size}`
                : null,
            tags: project.tags,
            githubUrl: project.githubUrl,
            liveUrl: project.liveUrl,
            installUrl: project.installUrl,
            featured: project.featured,
        })),
    });
}

export default function ProjectsCMSEditor() {
    const { fetching, saving, savedAt, clearSaved, load, save } =
        useCmsSection<ProjectsContent>('/api/cms/projects');

    const [pageTitle, setPageTitle] = useState('');
    const [pageDescription, setPageDescription] = useState('');
    const [projects, setProjects] = useState<EditableProject[]>([]);
    const [activeKey, setActiveKey] = useState('');
    const [savedContent, setSavedContent] = useState<ProjectsContent | null>(
        null
    );
    const [baseline, setBaseline] = useState<string | null>(null);
    const [draggedKey, setDraggedKey] = useState<string | null>(null);
    const [dragOverKey, setDragOverKey] = useState<string | null>(null);
    const [locks, setLocks] = useState<Record<string, boolean>>({});
    const [showAdvanced, setShowAdvanced] = useState(false);

    const activeProject =
        projects.find((project) => project.key === activeKey) || projects[0];
    const activeIndex = activeProject
        ? projects.findIndex((project) => project.key === activeProject.key)
        : -1;
    const activeFilePreviewUrl = useObjectUrl(activeProject?.imageFile || null);

    const applyContent = useCallback((content: ProjectsContent) => {
        const mapped = editableFromContent(content);
        setPageTitle(content.title || '');
        setPageDescription(content.description || '');
        setProjects(mapped);
        setActiveKey(mapped[0]?.key || '');
        setSavedContent(content);
        setBaseline(
            projectSnapshot(
                content.title || '',
                content.description || '',
                mapped
            )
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
                    toast.error('Failed to load projects', {
                        description:
                            error instanceof Error ? error.message : undefined,
                    });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [load, applyContent]);

    const dirty =
        baseline !== null &&
        projectSnapshot(pageTitle, pageDescription, projects) !== baseline;
    useUnsavedChanges(dirty);

    if (fetching || !baseline) {
        return <CmsEditorSkeleton title="Loading projects editor..." />;
    }

    const reset = () => {
        if (savedContent) applyContent(savedContent);
        setLocks({});
    };

    const updateProject = <K extends keyof EditableProject>(
        key: K,
        value: EditableProject[K]
    ) => {
        if (!activeProject) return;
        clearSaved();
        setProjects((prev) =>
            prev.map((project) =>
                project.key === activeProject.key
                    ? { ...project, [key]: value }
                    : project
            )
        );
    };

    const updateTag = (tagIndex: number, value: string) => {
        if (!activeProject) return;
        updateProject(
            'tags',
            activeProject.tags.map((tag, index) =>
                index === tagIndex ? value : tag
            )
        );
    };

    const addProject = () => {
        clearSaved();
        const created = blankProject();
        setProjects((prev) => [...prev, created]);
        setActiveKey(created.key);
    };

    const duplicateActive = () => {
        if (!activeProject) return;
        clearSaved();
        const copy: EditableProject = {
            ...activeProject,
            key: makeKey('project'),
            title: activeProject.title
                ? `${activeProject.title} (copy)`
                : '',
            imageFile: null,
            removeImage: false,
            tags: [...activeProject.tags],
        };
        setProjects((prev) => [
            ...prev.slice(0, activeIndex + 1),
            copy,
            ...prev.slice(activeIndex + 1),
        ]);
        setActiveKey(copy.key);
    };

    const removeProject = (key: string) => {
        clearSaved();
        setProjects((prev) => {
            const index = prev.findIndex((project) => project.key === key);
            if (index < 0) return prev;
            const next = prev.filter((project) => project.key !== key);
            if (key === activeProject?.key) {
                setActiveKey(next[Math.min(index, next.length - 1)]?.key || '');
            }
            return next;
        });
    };

    const moveProject = (index: number, direction: -1 | 1) => {
        clearSaved();
        setProjects((prev) => moveItem(prev, index, direction));
    };

    const reorderProjects = (fromKey: string, toKey: string) => {
        if (!fromKey || !toKey || fromKey === toKey) return;
        clearSaved();
        setProjects((prev) => {
            const from = prev.findIndex((project) => project.key === fromKey);
            const to = prev.findIndex((project) => project.key === toKey);
            return moveItemTo(prev, from, to);
        });
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const formData = new FormData();
        formData.append(
            'title',
            locks.title ? 'SKIP_UPDATE' : pageTitle
        );
        formData.append(
            'description',
            locks.description ? 'SKIP_UPDATE' : pageDescription
        );

        const payload = projects.map((project, index) => {
            const { key, imageFile, removeImage, ...rest } = project;
            void key;
            void imageFile;
            void removeImage;
            return {
                ...rest,
                image: removeImage ? undefined : rest.image,
                tags: rest.tags.map((tag) => tag.trim()).filter(Boolean),
                order: index,
            };
        });

        formData.append(
            'projects',
            locks.projects ? 'SKIP_UPDATE' : JSON.stringify(payload)
        );

        if (!locks.projects) {
            projects.forEach((project, index) => {
                if (project.imageFile) {
                    formData.append(
                        `project_image_${index}`,
                        project.imageFile
                    );
                } else if (project.removeImage) {
                    formData.append(
                        `remove_project_image_${index}`,
                        'true'
                    );
                }
            });
        }

        try {
            const saved = await save(formData);
            const mapped = editableFromContent(saved);
            setPageTitle(saved.title || '');
            setPageDescription(saved.description || '');
            setProjects(mapped);
            const nextIndex = Math.min(
                Math.max(activeIndex, 0),
                Math.max(mapped.length - 1, 0)
            );
            setActiveKey(mapped[nextIndex]?.key || '');
            setSavedContent(saved);
            setBaseline(
                projectSnapshot(
                    saved.title || '',
                    saved.description || '',
                    mapped
                )
            );
            toast.success('Projects updated successfully');
        } catch (error) {
            toast.error('Failed to update projects', {
                description: error instanceof Error ? error.message : undefined,
            });
        }
    };

    const previewImage = activeProject
        ? activeProject.removeImage
            ? ''
            : activeFilePreviewUrl ||
              activeProject.image?.url ||
              ''
        : '';

    const lockLabels = [
        { key: 'title', label: 'Page title' },
        { key: 'description', label: 'Page description' },
        { key: 'projects', label: 'All projects' },
    ];

    return (
        <div className="flex h-full min-h-0 flex-col">
            <CmsPageHeader
                eyebrow="Projects page"
                title="Projects"
                description="Portfolio cards, covers, tags, links and ordering."
                publicHref="/projects"
                publicLabel="View projects"
                formId="projects-form"
                loading={saving}
                saveLabel="Save Projects"
                dirty={dirty}
                onReset={reset}
            />

            <form
                id="projects-form"
                onSubmit={handleSubmit}
                aria-busy={saving}
                className="flex min-h-0 flex-1 flex-col overflow-y-auto xl:flex-row xl:overflow-hidden"
            >
                <aside className="flex w-full shrink-0 flex-col border-b border-border bg-secondary/30 xl:h-full xl:w-64 xl:overflow-hidden xl:border-b-0 xl:border-r">
                    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border p-3">
                        <div>
                            <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                <FolderGit2 className="h-4 w-4 text-amber-700 dark:text-amber-300" />
                                Projects ({projects.length})
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                                Drag or use arrows to reorder
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={addProject}
                            className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            New
                        </Button>
                    </div>
                    <div className="flex-1 space-y-2 overflow-y-auto p-3">
                        {projects.length === 0 && (
                            <div className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                                No projects yet.
                            </div>
                        )}
                        {projects.map((project, index) => {
                            const isActive = project.key === activeProject?.key;
                            const isDragging = draggedKey === project.key;
                            const isDragOver =
                                dragOverKey === project.key &&
                                draggedKey !== project.key;
                            return (
                                <div
                                    key={project.key}
                                    draggable
                                    onDragStart={(e) => {
                                        setDraggedKey(project.key);
                                        e.dataTransfer.effectAllowed = 'move';
                                        e.dataTransfer.setData(
                                            'text/plain',
                                            project.key
                                        );
                                    }}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        e.dataTransfer.dropEffect = 'move';
                                        if (dragOverKey !== project.key) {
                                            setDragOverKey(project.key);
                                        }
                                    }}
                                    onDragLeave={() => {
                                        if (dragOverKey === project.key) {
                                            setDragOverKey(null);
                                        }
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        const fromKey =
                                            draggedKey ||
                                            e.dataTransfer.getData('text/plain');
                                        reorderProjects(fromKey, project.key);
                                        setDraggedKey(null);
                                        setDragOverKey(null);
                                    }}
                                    onDragEnd={() => {
                                        setDraggedKey(null);
                                        setDragOverKey(null);
                                    }}
                                    className={`rounded-md border transition ${
                                        isActive
                                            ? 'border-amber-400/70 bg-amber-500/10'
                                            : 'border-border bg-secondary/30 hover:border-foreground/30'
                                    } ${isDragging ? 'opacity-50' : ''} ${
                                        isDragOver
                                            ? 'ring-2 ring-amber-300/60'
                                            : ''
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveKey(project.key)
                                        }
                                        className="w-full p-2.5 text-left"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="flex items-center gap-1 font-mono text-[10px] text-amber-700 dark:text-amber-300">
                                                <GripVertical className="h-3 w-3 text-muted-foreground" />
                                                #{index + 1}
                                            </span>
                                            {project.featured && (
                                                <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] text-primary">
                                                    Featured
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1 truncate text-sm font-medium text-foreground">
                                            {project.title || 'Untitled project'}
                                        </p>
                                        <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                                            {project.tags
                                                .filter(Boolean)
                                                .slice(0, 3)
                                                .join(' · ') ||
                                                'No tags'}
                                        </p>
                                    </button>
                                    <div className="flex items-center justify-between gap-1 border-t border-border/70 px-2 py-1">
                                        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                                            {project.image || project.imageFile
                                                ? 'Has cover'
                                                : 'No cover'}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                title="Move project up"
                                                aria-label="Move project up"
                                                disabled={index === 0}
                                                onClick={() =>
                                                    moveProject(index, -1)
                                                }
                                                className="rounded border border-border bg-secondary/40 p-1 text-foreground/85 transition hover:border-foreground/30 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <ArrowUp className="h-3 w-3" />
                                            </button>
                                            <button
                                                type="button"
                                                title="Move project down"
                                                aria-label="Move project down"
                                                disabled={
                                                    index === projects.length - 1
                                                }
                                                onClick={() =>
                                                    moveProject(index, 1)
                                                }
                                                className="rounded border border-border bg-secondary/40 p-1 text-foreground/85 transition hover:border-foreground/30 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <ArrowDown className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </aside>

                <main className="min-w-0 flex-1 space-y-5 p-4 lg:p-6 xl:overflow-y-auto">
                    <CmsSectionCard
                        title="Page copy"
                        description="Heading and intro shown at the top of /projects."
                        icon={FileText}
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <CmsField
                                label="Page title"
                                htmlFor="projects-title"
                                required
                            >
                                <Input
                                    id="projects-title"
                                    value={pageTitle}
                                    onChange={(e) => {
                                        clearSaved();
                                        setPageTitle(e.target.value);
                                    }}
                                    className={cmsInputClass}
                                    placeholder="Projects"
                                    required
                                />
                            </CmsField>
                            <CmsField
                                label="Page description"
                                htmlFor="projects-description"
                            >
                                <Input
                                    id="projects-description"
                                    value={pageDescription}
                                    onChange={(e) => {
                                        clearSaved();
                                        setPageDescription(e.target.value);
                                    }}
                                    className={cmsInputClass}
                                    placeholder="Some of my recent work"
                                />
                            </CmsField>
                        </div>
                    </CmsSectionCard>

                    {!activeProject ? (
                        <CmsEmptyState
                            icon={FolderGit2}
                            title="No project selected"
                            description="Create a new project from the list on the left to start editing its card."
                        />
                    ) : (
                        <>
                            <CmsSectionCard
                                title={`Editing project ${activeIndex + 1}`}
                                description="Update the card content, cover image, links and tags."
                                icon={FolderGit2}
                                actions={
                                    <div className="flex items-center gap-1">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={duplicateActive}
                                            className="h-8 border-border bg-secondary/40 text-foreground/85 hover:bg-secondary hover:text-foreground"
                                        >
                                            <Copy className="h-3.5 w-3.5" />
                                            Duplicate
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                removeProject(activeProject.key)
                                            }
                                            className="h-8 border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Delete
                                        </Button>
                                    </div>
                                }
                            >
                                <div className="grid gap-4 md:grid-cols-2">
                                    <CmsField
                                        label="Project title"
                                        htmlFor="project-title"
                                        required
                                    >
                                        <Input
                                            id="project-title"
                                            value={activeProject.title}
                                            onChange={(e) =>
                                                updateProject(
                                                    'title',
                                                    e.target.value
                                                )
                                            }
                                            className={cmsInputClass}
                                            placeholder="Project title"
                                            required
                                        />
                                    </CmsField>
                                    <CmsField
                                        label="Featured"
                                        htmlFor="project-featured"
                                    >
                                        <label className="flex h-10 cursor-pointer items-center justify-between gap-3 rounded-md border border-input bg-card px-3 text-sm text-foreground/85">
                                            <span>
                                                Highlight this project as
                                                featured
                                            </span>
                                            <input
                                                id="project-featured"
                                                type="checkbox"
                                                checked={
                                                    activeProject.featured
                                                }
                                                onChange={(e) =>
                                                    updateProject(
                                                        'featured',
                                                        e.target.checked
                                                    )
                                                }
                                                className="h-4 w-4 accent-primary"
                                            />
                                        </label>
                                    </CmsField>
                                </div>

                                <CmsField
                                    label="Description"
                                    htmlFor="project-description"
                                >
                                    <Textarea
                                        id="project-description"
                                        value={activeProject.description}
                                        onChange={(e) =>
                                            updateProject(
                                                'description',
                                                e.target.value
                                            )
                                        }
                                        rows={3}
                                        className={cmsInputClass}
                                        placeholder="Short summary shown on the project card"
                                    />
                                </CmsField>

                                <CmsField
                                    label="Install URL"
                                    htmlFor="project-install-url"
                                    hint="Optional direct download link. Shows an Install button on the project card."
                                >
                                    <Input
                                        id="project-install-url"
                                        value={activeProject.installUrl}
                                        onChange={(e) =>
                                            updateProject(
                                                'installUrl',
                                                e.target.value
                                            )
                                        }
                                        className={`${cmsInputClass} font-mono text-sm`}
                                        placeholder="https://github.com/.../releases/latest/download/..."
                                    />
                                </CmsField>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <CmsField
                                        label="Live URL"
                                        htmlFor="project-live-url"
                                    >
                                        <Input
                                            id="project-live-url"
                                            value={activeProject.liveUrl}
                                            onChange={(e) =>
                                                updateProject(
                                                    'liveUrl',
                                                    e.target.value
                                                )
                                            }
                                            className={`${cmsInputClass} font-mono text-sm`}
                                            placeholder="https://..."
                                        />
                                    </CmsField>
                                    <CmsField
                                        label="GitHub URL"
                                        htmlFor="project-github-url"
                                    >
                                        <Input
                                            id="project-github-url"
                                            value={activeProject.githubUrl}
                                            onChange={(e) =>
                                                updateProject(
                                                    'githubUrl',
                                                    e.target.value
                                                )
                                            }
                                            className={`${cmsInputClass} font-mono text-sm`}
                                            placeholder="https://github.com/..."
                                        />
                                    </CmsField>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-foreground/85">
                                        Technologies
                                    </Label>
                                    <div className="space-y-2">
                                        {activeProject.tags.map(
                                            (tag, tagIndex) => (
                                                <div
                                                    key={tagIndex}
                                                    className="flex items-center gap-2"
                                                >
                                                    <Input
                                                        value={tag}
                                                        onChange={(e) =>
                                                            updateTag(
                                                                tagIndex,
                                                                e.target.value
                                                            )
                                                        }
                                                        className={cmsInputClass}
                                                        placeholder="Technology name"
                                                    />
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="outline"
                                                        onClick={() =>
                                                            updateProject(
                                                                'tags',
                                                                activeProject.tags.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        tagIndex
                                                                )
                                                            )
                                                        }
                                                        disabled={
                                                            activeProject.tags
                                                                .length <= 1
                                                        }
                                                        className="h-9 w-9 shrink-0 border-border bg-secondary/40 text-foreground/85 hover:bg-red-500/15 hover:text-destructive"
                                                        aria-label="Remove technology"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            )
                                        )}
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            updateProject('tags', [
                                                ...activeProject.tags,
                                                '',
                                            ])
                                        }
                                        className="h-8 border-border bg-secondary/40 text-foreground/85 hover:bg-secondary hover:text-foreground"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Add technology
                                    </Button>
                                </div>
                            </CmsSectionCard>

                            <CmsSectionCard
                                title="Cover image"
                                description="Upload a new cover or remove the current one."
                                icon={ImageIcon}
                            >
                                <CmsImageField
                                    id="project-cover"
                                    label="Project cover image"
                                    currentUrl={activeProject.image?.url}
                                    alt={
                                        activeProject.image?.alt ||
                                        activeProject.title
                                    }
                                    file={activeProject.imageFile}
                                    onFileChange={(file) => {
                                        updateProject('imageFile', file);
                                        if (file) {
                                            updateProject('removeImage', false);
                                        }
                                    }}
                                    remove={activeProject.removeImage}
                                    onRemove={() => {
                                        updateProject('removeImage', true);
                                        updateProject('imageFile', null);
                                    }}
                                    onUndoRemove={() =>
                                        updateProject('removeImage', false)
                                    }
                                />
                            </CmsSectionCard>
                        </>
                    )}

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
                            Public project cards are ordered by this list.
                        </p>
                    </div>
                </main>

                <aside className="w-full shrink-0 border-t border-border bg-secondary/30 p-4 xl:h-full xl:w-[320px] xl:overflow-y-auto xl:border-l xl:border-t-0">
                    <CmsPreviewPanel
                        title="Live card preview"
                        description="How the selected project card looks on /projects."
                    >
                        {activeProject ? (
                            <div className="overflow-hidden rounded-lg border-2 border-border bg-secondary/40">
                                <div className="h-36 w-full overflow-hidden bg-card">
                                    {previewImage ? (
                                        <img
                                            src={previewImage}
                                            alt={
                                                activeProject.title ||
                                                'Project cover'
                                            }
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                            {activeProject.title ||
                                                'Project cover'}
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-3 p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-base font-semibold text-foreground">
                                            {activeProject.title ||
                                                'Untitled project'}
                                        </p>
                                        {activeProject.featured && (
                                            <span className="shrink-0 rounded border border-primary/40 bg-primary/15 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-primary">
                                                Featured
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs leading-relaxed text-muted-foreground">
                                        {activeProject.description ||
                                            'Project description appears here.'}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {activeProject.tags
                                            .filter((tag) => tag.trim())
                                            .map((tag, index) => (
                                                <span
                                                    key={`${tag}-${index}`}
                                                    className="rounded border border-border bg-card px-2 py-0.5 font-mono text-[10px] text-foreground/85"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                    </div>
                                    <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                                        {activeProject.installUrl && (
                                            <span className="inline-flex items-center gap-1 rounded border border-primary bg-primary px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-primary-foreground">
                                                <Download className="h-3 w-3" />
                                                Install
                                            </span>
                                        )}
                                        {activeProject.liveUrl && (
                                            <span className="inline-flex items-center gap-1 rounded border border-primary bg-primary px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-primary-foreground">
                                                <ExternalLink className="h-3 w-3" />
                                                Live Demo
                                            </span>
                                        )}
                                        {activeProject.githubUrl &&
                                            activeProject.githubUrl !== '#' && (
                                                <span className="inline-flex items-center gap-1 rounded border border-input bg-card px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-foreground/85">
                                                    <Github className="h-3 w-3" />
                                                    Source
                                                </span>
                                            )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                Select or create a project to preview its card.
                            </p>
                        )}
                    </CmsPreviewPanel>
                </aside>
            </form>
        </div>
    );
}
