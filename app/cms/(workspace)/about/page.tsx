'use client';

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    Briefcase,
    GraduationCap,
    Image as ImageIcon,
    Plus,
    User,
    Wrench,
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
    CmsTabs,
    cmsInputClass,
    useObjectUrl,
} from '@/components/cms/cms-ui';
import { useCmsSection } from '@/components/cms/use-cms-section';
import { useUnsavedChanges } from '@/components/cms/use-unsaved-changes';
import { makeKey, moveItem } from '@/lib/list-utils';
import type { AboutContent } from '@/lib/validation/content';

type EditorTab = 'basics' | 'skills' | 'experience' | 'education';

type SkillRow = { key: string; value: string };
type ExperienceRow = {
    key: string;
    title: string;
    company: string;
    duration: string;
    description: string;
};
type EducationRow = {
    key: string;
    degree: string;
    institution: string;
    year: string;
    description: string;
};

type AboutFormState = {
    title: string;
    description: string;
    bio: string;
    skills: SkillRow[];
    experience: ExperienceRow[];
    education: EducationRow[];
};

function formFromContent(content: AboutContent): AboutFormState {
    return {
        title: content.title || '',
        description: content.description || '',
        bio: content.bio || '',
        skills: (content.skills || []).map((value) => ({
            key: makeKey('skill'),
            value,
        })),
        experience: (content.experience || []).map((item) => ({
            key: makeKey('exp'),
            title: item.title || '',
            company: item.company || '',
            duration: item.duration || '',
            description: item.description || '',
        })),
        education: (content.education || []).map((item) => ({
            key: makeKey('edu'),
            degree: item.degree || '',
            institution: item.institution || '',
            year: item.year || '',
            description: item.description || '',
        })),
    };
}

export default function AboutCMSEditor() {
    const { fetching, saving, savedAt, clearSaved, load, save } =
        useCmsSection<AboutContent>('/api/cms/about');

    const [form, setForm] = useState<AboutFormState | null>(null);
    const [savedContent, setSavedContent] = useState<AboutContent | null>(null);
    const [profileUrl, setProfileUrl] = useState('');
    const [profileFile, setProfileFile] = useState<File | null>(null);
    const [removeProfile, setRemoveProfile] = useState(false);
    const [baseline, setBaseline] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<EditorTab>('basics');
    const [locks, setLocks] = useState<Record<string, boolean>>({});
    const [showAdvanced, setShowAdvanced] = useState(false);

    const filePreviewUrl = useObjectUrl(profileFile);

    const applyContent = useCallback((content: AboutContent) => {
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
                    toast.error('Failed to load about content', {
                        description:
                            error instanceof Error ? error.message : undefined,
                    });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [load, applyContent]);

    const update = <K extends keyof AboutFormState>(
        key: K,
        value: AboutFormState[K]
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
        return <CmsEditorSkeleton title="Loading about editor..." />;
    }

    const reset = () => {
        if (savedContent) applyContent(savedContent);
        setLocks({});
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const formData = new FormData();
        const setText = (
            key: 'title' | 'description' | 'bio',
            value: string
        ) => {
            formData.append(key, locks[key] ? 'SKIP_UPDATE' : value);
        };

        setText('title', form.title);
        setText('description', form.description);
        setText('bio', form.bio);

        formData.append(
            'skills',
            locks.skills
                ? 'SKIP_UPDATE'
                : JSON.stringify(
                      form.skills
                          .map((item) => item.value.trim())
                          .filter(Boolean)
                  )
        );
        formData.append(
            'experience',
            locks.experience
                ? 'SKIP_UPDATE'
                : JSON.stringify(
                      form.experience.map((item) => ({
                          title: item.title,
                          company: item.company,
                          duration: item.duration,
                          description: item.description,
                      }))
                  )
        );
        formData.append(
            'education',
            locks.education
                ? 'SKIP_UPDATE'
                : JSON.stringify(
                      form.education.map((item) => ({
                          degree: item.degree,
                          institution: item.institution,
                          year: item.year,
                          description: item.description,
                      }))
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
            toast.success('About content updated successfully');
        } catch (error) {
            toast.error('Failed to update about content', {
                description: error instanceof Error ? error.message : undefined,
            });
        }
    };

    const previewImage = removeProfile
        ? ''
        : filePreviewUrl || profileUrl || '/maziofweb3.webp';

    const tabs: Array<{
        id: EditorTab;
        label: string;
        icon: React.ReactNode;
        count?: number;
    }> = [
        {
            id: 'basics',
            label: 'Basics',
            icon: <User className="h-3.5 w-3.5" />,
        },
        {
            id: 'skills',
            label: 'Skills',
            icon: <Wrench className="h-3.5 w-3.5" />,
            count: form.skills.length,
        },
        {
            id: 'experience',
            label: 'Experience',
            icon: <Briefcase className="h-3.5 w-3.5" />,
            count: form.experience.length,
        },
        {
            id: 'education',
            label: 'Education',
            icon: <GraduationCap className="h-3.5 w-3.5" />,
            count: form.education.length,
        },
    ];

    const lockLabels = [
        { key: 'title', label: 'Page title' },
        { key: 'description', label: 'Description' },
        { key: 'bio', label: 'Bio' },
        { key: 'skills', label: 'Skills' },
        { key: 'experience', label: 'Experience' },
        { key: 'education', label: 'Education' },
        { key: 'profileImage', label: 'Profile image' },
    ];

    return (
        <div className="flex min-h-full flex-col">
            <CmsPageHeader
                eyebrow="About page"
                title="About Page"
                description="Bio, profile image, skills, work experience and education entries."
                publicHref="/about"
                publicLabel="View about"
                formId="about-form"
                loading={saving}
                saveLabel="Save About"
                dirty={dirty}
                onReset={reset}
            />

            <form
                id="about-form"
                onSubmit={handleSubmit}
                aria-busy={saving}
                className="grid flex-1 gap-6 p-4 lg:p-6 xl:grid-cols-[minmax(0,1fr)_420px]"
            >
                <div className="min-w-0 space-y-5">
                    <div className="rounded-xl border border-border bg-secondary/40 p-4">
                        <CmsTabs
                            tabs={tabs}
                            active={activeTab}
                            onChange={setActiveTab}
                        />
                    </div>

                    {activeTab === 'basics' && (
                        <>
                            <CmsSectionCard
                                title="Page heading & bio"
                                description="The intro copy shown beside your photo."
                                icon={User}
                            >
                                <div className="grid gap-4 md:grid-cols-2">
                                    <CmsField
                                        label="Page title"
                                        htmlFor="about-title"
                                        required
                                    >
                                        <Input
                                            id="about-title"
                                            value={form.title}
                                            onChange={(e) =>
                                                update('title', e.target.value)
                                            }
                                            className={cmsInputClass}
                                            placeholder="About Me"
                                            required
                                        />
                                    </CmsField>
                                    <CmsField
                                        label="Description"
                                        htmlFor="about-description"
                                    >
                                        <Input
                                            id="about-description"
                                            value={form.description}
                                            onChange={(e) =>
                                                update(
                                                    'description',
                                                    e.target.value
                                                )
                                            }
                                            className={cmsInputClass}
                                            placeholder="Get to know me better"
                                        />
                                    </CmsField>
                                </div>
                                <CmsField label="Bio" htmlFor="about-bio">
                                    <Textarea
                                        id="about-bio"
                                        value={form.bio}
                                        onChange={(e) =>
                                            update('bio', e.target.value)
                                        }
                                        rows={6}
                                        className={cmsInputClass}
                                        placeholder="Tell visitors who you are..."
                                    />
                                </CmsField>
                            </CmsSectionCard>

                            <CmsSectionCard
                                title="Profile image"
                                description="Square photo shown in the About card."
                                icon={ImageIcon}
                            >
                                <CmsImageField
                                    id="about-profile-image"
                                    label="About profile image"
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
                                />
                            </CmsSectionCard>
                        </>
                    )}

                    {activeTab === 'skills' && (
                        <CmsSectionCard
                            title="Skills"
                            description="Grouped automatically on the public About page. Reorder or remove items."
                            icon={Wrench}
                            actions={
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() =>
                                        update('skills', [
                                            ...form.skills,
                                            {
                                                key: makeKey('skill'),
                                                value: '',
                                            },
                                        ])
                                    }
                                    className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Add skill
                                </Button>
                            }
                        >
                            {form.skills.length === 0 && (
                                <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                                    No skills yet. Add your first skill.
                                </p>
                            )}
                            <div className="space-y-2">
                                {form.skills.map((row, index) => (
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
                                                    'skills',
                                                    form.skills.map((item) =>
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
                                            placeholder="Skill name"
                                        />
                                        <CmsItemActions
                                            label="skill"
                                            index={index}
                                            total={form.skills.length}
                                            onMoveUp={() =>
                                                update(
                                                    'skills',
                                                    moveItem(
                                                        form.skills,
                                                        index,
                                                        -1
                                                    )
                                                )
                                            }
                                            onMoveDown={() =>
                                                update(
                                                    'skills',
                                                    moveItem(
                                                        form.skills,
                                                        index,
                                                        1
                                                    )
                                                )
                                            }
                                            onRemove={() =>
                                                update(
                                                    'skills',
                                                    form.skills.filter(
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
                    )}

                    {activeTab === 'experience' && (
                        <CmsSectionCard
                            title="Experience"
                            description="Roles shown along the About timeline."
                            icon={Briefcase}
                            actions={
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() =>
                                        update('experience', [
                                            ...form.experience,
                                            {
                                                key: makeKey('exp'),
                                                title: '',
                                                company: '',
                                                duration: '',
                                                description: '',
                                            },
                                        ])
                                    }
                                    className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Add experience
                                </Button>
                            }
                        >
                            {form.experience.length === 0 && (
                                <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                                    No experience entries yet.
                                </p>
                            )}
                            <div className="space-y-4">
                                {form.experience.map((row, index) => (
                                    <div
                                        key={row.key}
                                        className="rounded-lg border border-border bg-secondary/30 p-4"
                                    >
                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                                                Experience {index + 1}
                                            </p>
                                            <CmsItemActions
                                                label="experience entry"
                                                index={index}
                                                total={form.experience.length}
                                                onMoveUp={() =>
                                                    update(
                                                        'experience',
                                                        moveItem(
                                                            form.experience,
                                                            index,
                                                            -1
                                                        )
                                                    )
                                                }
                                                onMoveDown={() =>
                                                    update(
                                                        'experience',
                                                        moveItem(
                                                            form.experience,
                                                            index,
                                                            1
                                                        )
                                                    )
                                                }
                                                onDuplicate={() =>
                                                    update('experience', [
                                                        ...form.experience.slice(
                                                            0,
                                                            index + 1
                                                        ),
                                                        {
                                                            ...row,
                                                            key: makeKey('exp'),
                                                        },
                                                        ...form.experience.slice(
                                                            index + 1
                                                        ),
                                                    ])
                                                }
                                                onRemove={() =>
                                                    update(
                                                        'experience',
                                                        form.experience.filter(
                                                            (item) =>
                                                                item.key !==
                                                                row.key
                                                        )
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <CmsField
                                                label="Job title"
                                                htmlFor={`exp-title-${row.key}`}
                                            >
                                                <Input
                                                    id={`exp-title-${row.key}`}
                                                    value={row.title}
                                                    onChange={(e) =>
                                                        update(
                                                            'experience',
                                                            form.experience.map(
                                                                (item) =>
                                                                    item.key ===
                                                                    row.key
                                                                        ? {
                                                                              ...item,
                                                                              title: e
                                                                                  .target
                                                                                  .value,
                                                                          }
                                                                        : item
                                                            )
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Software Engineer"
                                                />
                                            </CmsField>
                                            <CmsField
                                                label="Company"
                                                htmlFor={`exp-company-${row.key}`}
                                            >
                                                <Input
                                                    id={`exp-company-${row.key}`}
                                                    value={row.company}
                                                    onChange={(e) =>
                                                        update(
                                                            'experience',
                                                            form.experience.map(
                                                                (item) =>
                                                                    item.key ===
                                                                    row.key
                                                                        ? {
                                                                              ...item,
                                                                              company:
                                                                                  e
                                                                                      .target
                                                                                      .value,
                                                                          }
                                                                        : item
                                                            )
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Company / team"
                                                />
                                            </CmsField>
                                            <CmsField
                                                label="Duration"
                                                htmlFor={`exp-duration-${row.key}`}
                                                className="md:col-span-2"
                                            >
                                                <Input
                                                    id={`exp-duration-${row.key}`}
                                                    value={row.duration}
                                                    onChange={(e) =>
                                                        update(
                                                            'experience',
                                                            form.experience.map(
                                                                (item) =>
                                                                    item.key ===
                                                                    row.key
                                                                        ? {
                                                                              ...item,
                                                                              duration:
                                                                                  e
                                                                                      .target
                                                                                      .value,
                                                                          }
                                                                        : item
                                                            )
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="2025 - Present"
                                                />
                                            </CmsField>
                                            <CmsField
                                                label="Description"
                                                htmlFor={`exp-desc-${row.key}`}
                                                className="md:col-span-2"
                                            >
                                                <Textarea
                                                    id={`exp-desc-${row.key}`}
                                                    value={row.description}
                                                    onChange={(e) =>
                                                        update(
                                                            'experience',
                                                            form.experience.map(
                                                                (item) =>
                                                                    item.key ===
                                                                    row.key
                                                                        ? {
                                                                              ...item,
                                                                              description:
                                                                                  e
                                                                                      .target
                                                                                      .value,
                                                                          }
                                                                        : item
                                                            )
                                                        )
                                                    }
                                                    rows={3}
                                                    className={cmsInputClass}
                                                    placeholder="What you worked on..."
                                                />
                                            </CmsField>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CmsSectionCard>
                    )}

                    {activeTab === 'education' && (
                        <CmsSectionCard
                            title="Education"
                            description="Courses, bootcamps and degrees shown on the About page."
                            icon={GraduationCap}
                            actions={
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() =>
                                        update('education', [
                                            ...form.education,
                                            {
                                                key: makeKey('edu'),
                                                degree: '',
                                                institution: '',
                                                year: '',
                                                description: '',
                                            },
                                        ])
                                    }
                                    className="h-8 bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Add education
                                </Button>
                            }
                        >
                            {form.education.length === 0 && (
                                <p className="rounded border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                                    No education entries yet.
                                </p>
                            )}
                            <div className="space-y-4">
                                {form.education.map((row, index) => (
                                    <div
                                        key={row.key}
                                        className="rounded-lg border border-border bg-secondary/30 p-4"
                                    >
                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                                                Education {index + 1}
                                            </p>
                                            <CmsItemActions
                                                label="education entry"
                                                index={index}
                                                total={form.education.length}
                                                onMoveUp={() =>
                                                    update(
                                                        'education',
                                                        moveItem(
                                                            form.education,
                                                            index,
                                                            -1
                                                        )
                                                    )
                                                }
                                                onMoveDown={() =>
                                                    update(
                                                        'education',
                                                        moveItem(
                                                            form.education,
                                                            index,
                                                            1
                                                        )
                                                    )
                                                }
                                                onDuplicate={() =>
                                                    update('education', [
                                                        ...form.education.slice(
                                                            0,
                                                            index + 1
                                                        ),
                                                        {
                                                            ...row,
                                                            key: makeKey('edu'),
                                                        },
                                                        ...form.education.slice(
                                                            index + 1
                                                        ),
                                                    ])
                                                }
                                                onRemove={() =>
                                                    update(
                                                        'education',
                                                        form.education.filter(
                                                            (item) =>
                                                                item.key !==
                                                                row.key
                                                        )
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <CmsField
                                                label="Degree / program"
                                                htmlFor={`edu-degree-${row.key}`}
                                            >
                                                <Input
                                                    id={`edu-degree-${row.key}`}
                                                    value={row.degree}
                                                    onChange={(e) =>
                                                        update(
                                                            'education',
                                                            form.education.map(
                                                                (item) =>
                                                                    item.key ===
                                                                    row.key
                                                                        ? {
                                                                              ...item,
                                                                              degree: e
                                                                                  .target
                                                                                  .value,
                                                                          }
                                                                        : item
                                                            )
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="FullStack Web3 Building"
                                                />
                                            </CmsField>
                                            <CmsField
                                                label="Institution"
                                                htmlFor={`edu-institution-${row.key}`}
                                            >
                                                <Input
                                                    id={`edu-institution-${row.key}`}
                                                    value={row.institution}
                                                    onChange={(e) =>
                                                        update(
                                                            'education',
                                                            form.education.map(
                                                                (item) =>
                                                                    item.key ===
                                                                    row.key
                                                                        ? {
                                                                              ...item,
                                                                              institution:
                                                                                  e
                                                                                      .target
                                                                                      .value,
                                                                          }
                                                                        : item
                                                            )
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="Institution name"
                                                />
                                            </CmsField>
                                            <CmsField
                                                label="Year"
                                                htmlFor={`edu-year-${row.key}`}
                                                className="md:col-span-2"
                                            >
                                                <Input
                                                    id={`edu-year-${row.key}`}
                                                    value={row.year}
                                                    onChange={(e) =>
                                                        update(
                                                            'education',
                                                            form.education.map(
                                                                (item) =>
                                                                    item.key ===
                                                                    row.key
                                                                        ? {
                                                                              ...item,
                                                                              year: e
                                                                                  .target
                                                                                  .value,
                                                                          }
                                                                        : item
                                                            )
                                                        )
                                                    }
                                                    className={cmsInputClass}
                                                    placeholder="2025"
                                                />
                                            </CmsField>
                                            <CmsField
                                                label="Description"
                                                htmlFor={`edu-desc-${row.key}`}
                                                className="md:col-span-2"
                                            >
                                                <Textarea
                                                    id={`edu-desc-${row.key}`}
                                                    value={row.description}
                                                    onChange={(e) =>
                                                        update(
                                                            'education',
                                                            form.education.map(
                                                                (item) =>
                                                                    item.key ===
                                                                    row.key
                                                                        ? {
                                                                              ...item,
                                                                              description:
                                                                                  e
                                                                                      .target
                                                                                      .value,
                                                                          }
                                                                        : item
                                                            )
                                                        )
                                                    }
                                                    rows={3}
                                                    className={cmsInputClass}
                                                    placeholder="Optional details..."
                                                />
                                            </CmsField>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CmsSectionCard>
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
                            Changes appear on /about after saving.
                        </p>
                    </div>
                </div>

                <aside className="min-w-0 xl:sticky xl:top-20 xl:self-start">
                    <CmsPreviewPanel
                        title="Live about preview"
                        description="Approximation of the public About page."
                    >
                        <div className="space-y-5 rounded-lg border border-border bg-secondary/40 p-4">
                            <div className="overflow-hidden border-2 border-primary bg-card">
                                <div className="flex aspect-square w-full items-center justify-center">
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
                            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                                {form.bio ||
                                    'Your bio will appear here once added.'}
                            </p>
                            <div className="space-y-1 border-t border-border pt-4 text-center">
                                <p className="font-mono text-xl font-bold uppercase text-foreground">
                                    [{form.title || 'About Me'}]
                                </p>
                                {form.description && (
                                    <p className="font-mono text-[11px] text-muted-foreground">
                                        &gt; {form.description}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-3 border-t border-border pt-4">
                                <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                                    Skills ({form.skills.length})
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {form.skills
                                        .filter((item) => item.value.trim())
                                        .slice(0, 12)
                                        .map((item) => (
                                            <span
                                                key={item.key}
                                                className="rounded border border-border bg-card px-2 py-0.5 text-[10px] text-foreground/85"
                                            >
                                                {item.value}
                                            </span>
                                        ))}
                                    {form.skills.length === 0 && (
                                        <span className="text-[11px] text-muted-foreground">
                                            No skills yet.
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3 border-t border-border pt-4">
                                <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                                    Experience ({form.experience.length})
                                </p>
                                {form.experience.slice(0, 3).map((item) => (
                                    <div
                                        key={item.key}
                                        className="border-l-2 border-primary pl-3"
                                    >
                                        <p className="text-xs font-semibold text-foreground">
                                            {item.company || item.title}
                                        </p>
                                        {item.duration && (
                                            <p className="text-[10px] text-muted-foreground">
                                                {item.duration}
                                            </p>
                                        )}
                                    </div>
                                ))}
                                {form.experience.length === 0 && (
                                    <p className="text-[11px] text-muted-foreground">
                                        No experience yet.
                                    </p>
                                )}
                            </div>

                            <div className="space-y-3 border-t border-border pt-4">
                                <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                                    Education ({form.education.length})
                                </p>
                                {form.education.slice(0, 3).map((item) => (
                                    <div
                                        key={item.key}
                                        className="border-l-2 border-primary pl-3"
                                    >
                                        <p className="text-xs font-semibold text-foreground">
                                            {item.degree || 'Degree'}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                            {[item.institution, item.year]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </p>
                                    </div>
                                ))}
                                {form.education.length === 0 && (
                                    <p className="text-[11px] text-muted-foreground">
                                        No education yet.
                                    </p>
                                )}
                            </div>
                        </div>
                    </CmsPreviewPanel>
                </aside>
            </form>
        </div>
    );
}
