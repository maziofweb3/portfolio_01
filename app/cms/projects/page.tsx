'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, Plus, X, SkipForward } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function ProjectsCMSEditor() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        projects: [{
            title: '',
            description: '',
            technologies: [''],
            liveUrl: '',
            githubUrl: '',
            featured: false
        }]
    });
    const [projectImages, setProjectImages] = useState<{ [key: number]: File | null }>({});

    useEffect(() => {
        if (status === 'loading') return;
        if (!session) router.push('/cms/login');
        fetchContent();
    }, [session, status, router]);

    const fetchContent = async () => {
        try {
            const response = await fetch('/api/cms/projects');
            const data = await response.json();
            if (data.title) {
                setFormData({
                    title: data.title || '',
                    description: data.description || '',
                    projects: data.projects || [{
                        title: '',
                        description: '',
                        technologies: [''],
                        liveUrl: '',
                        githubUrl: '',
                        featured: false
                    }]
                });
            }
        } catch (error) {
            console.error('Failed to fetch content:', error);
        }
    };

    const fillSkipUpdate = (field: string) => {
        if (field === 'projects') {
            setFormData({ ...formData, projects: [{ title: 'SKIP_UPDATE', description: 'SKIP_UPDATE', technologies: ['SKIP_UPDATE'], liveUrl: 'SKIP_UPDATE', githubUrl: 'SKIP_UPDATE', featured: false }] });
        } else {
            setFormData({ ...formData, [field]: 'SKIP_UPDATE' });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const submitData = new FormData();
            submitData.append('title', formData.title);
            submitData.append('description', formData.description);
            submitData.append('projects', JSON.stringify(formData.projects));

            // Add project images
            Object.entries(projectImages).forEach(([index, file]) => {
                if (file) {
                    submitData.append(`project_image_${index}`, file);
                }
            });

            const response = await fetch('/api/cms/projects', {
                method: 'POST',
                body: submitData
            });

            if (response.ok) {
                toast({
                    title: 'Success',
                    description: 'Projects content updated successfully'
                });
                router.push('/cms');
            } else {
                throw new Error('Failed to update content');
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to update content',
                variant: 'destructive'
            });
        } finally {
            setLoading(false);
        }
    };

    const addProject = () => {
        setFormData({
            ...formData,
            projects: [...formData.projects, {
                title: '',
                description: '',
                technologies: [''],
                liveUrl: '',
                githubUrl: '',
                featured: false
            }]
        });
    };

    const removeProject = (index: number) => {
        setFormData({
            ...formData,
            projects: formData.projects.filter((_, i) => i !== index)
        });
        // Remove associated image
        const newImages = { ...projectImages };
        delete newImages[index];
        setProjectImages(newImages);
    };

    const updateProject = (index: number, field: string, value: any) => {
        const newProjects = [...formData.projects];
        newProjects[index] = { ...newProjects[index], [field]: value };
        setFormData({ ...formData, projects: newProjects });
    };

    const addTechnology = (projectIndex: number) => {
        const newProjects = [...formData.projects];
        newProjects[projectIndex].technologies.push('');
        setFormData({ ...formData, projects: newProjects });
    };

    const removeTechnology = (projectIndex: number, techIndex: number) => {
        const newProjects = [...formData.projects];
        newProjects[projectIndex].technologies = newProjects[projectIndex].technologies.filter((_, i) => i !== techIndex);
        setFormData({ ...formData, projects: newProjects });
    };

    const updateTechnology = (projectIndex: number, techIndex: number, value: string) => {
        const newProjects = [...formData.projects];
        newProjects[projectIndex].technologies[techIndex] = value;
        setFormData({ ...formData, projects: newProjects });
    };

    if (status === 'loading') return <div>Loading...</div>;
    if (!session) return null;

    // Generate random stars for background
    const generateStars = (count: number) => {
        return Array.from({ length: count }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 2 + 1,
            duration: Math.random() * 3 + 2
        }));
    };

    const stars = generateStars(30);

    return (
        <div className="h-screen flex flex-col relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black">
            {/* Animated Background Stars */}
            <div className="absolute inset-0">
                {stars.map((star) => (
                    <motion.div
                        key={star.id}
                        className="absolute bg-white rounded-full"
                        style={{
                            left: `${star.x}%`,
                            top: `${star.y}%`,
                            width: `${star.size}px`,
                            height: `${star.size}px`,
                        }}
                        animate={{
                            opacity: [0.1, 0.8, 0.1],
                            scale: [0.8, 1.3, 0.8],
                        }}
                        transition={{
                            duration: star.duration,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    />
                ))}
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto relative z-10">
                <div className="container mx-auto px-4 py-8">
                    <div className="flex items-center gap-4 mb-8">
                        <Button asChild variant="outline" size="sm" className="bg-black/70 backdrop-blur-sm border-gray-600 text-white hover:bg-black/80">
                            <Link href="/cms">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Dashboard
                            </Link>
                        </Button>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                            Edit Projects
                        </h1>
                    </div>

                    <Card className="max-w-6xl backdrop-blur-md bg-black/60 border-gray-700">
                        <CardHeader>
                            <CardTitle className="text-white">Projects Content</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="title" className="text-gray-300">Page Title</Label>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => fillSkipUpdate('title')}
                                                className="text-xs bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                            >
                                                <SkipForward className="h-3 w-3 mr-1" />
                                                Skip
                                            </Button>
                                        </div>
                                        <Input
                                            id="title"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className="bg-black/50 border-gray-600 text-white"
                                            placeholder="Enter page title or use SKIP_UPDATE"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="description" className="text-gray-300">Page Description</Label>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => fillSkipUpdate('description')}
                                            className="text-xs bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                        >
                                            <SkipForward className="h-3 w-3 mr-1" />
                                            Skip
                                        </Button>
                                    </div>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={3}
                                        className="bg-black/50 border-gray-600 text-white"
                                        placeholder="Enter page description or use SKIP_UPDATE"
                                    />
                                </div>

                                {/* Projects Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-gray-300">Projects</Label>
                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => fillSkipUpdate('projects')}
                                                className="text-xs bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                            >
                                                <SkipForward className="h-3 w-3 mr-1" />
                                                Skip All
                                            </Button>
                                            <Button type="button" onClick={addProject} size="sm" className="bg-purple-600 hover:bg-purple-700">
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add Project
                                            </Button>
                                        </div>
                                    </div>
                                    {formData.projects.map((project, index) => (
                                        <Card key={index} className="bg-black/40 border-gray-600">
                                            <CardHeader>
                                                <div className="flex items-center justify-between">
                                                    <CardTitle className="text-white text-lg">Project {index + 1}</CardTitle>
                                                    <Button type="button" onClick={() => removeProject(index)} size="sm" variant="destructive">
                                                        <X className="h-4 w-4 mr-2" />
                                                        Remove
                                                    </Button>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">Project Title</Label>
                                                        <Input
                                                            value={project.title}
                                                            onChange={(e) => updateProject(index, 'title', e.target.value)}
                                                            placeholder="Project title"
                                                            className="bg-black/50 border-gray-600 text-white"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">Project Image</Label>
                                                        <Input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={(e) => setProjectImages({ ...projectImages, [index]: e.target.files?.[0] || null })}
                                                            className="bg-black/50 border-gray-600 text-white"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label className="text-gray-300">Description</Label>
                                                    <Textarea
                                                        value={project.description}
                                                        onChange={(e) => updateProject(index, 'description', e.target.value)}
                                                        placeholder="Project description"
                                                        rows={3}
                                                        className="bg-black/50 border-gray-600 text-white"
                                                    />
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">Live URL</Label>
                                                        <Input
                                                            value={project.liveUrl}
                                                            onChange={(e) => updateProject(index, 'liveUrl', e.target.value)}
                                                            placeholder="https://..."
                                                            className="bg-black/50 border-gray-600 text-white"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">GitHub URL</Label>
                                                        <Input
                                                            value={project.githubUrl}
                                                            onChange={(e) => updateProject(index, 'githubUrl', e.target.value)}
                                                            placeholder="https://github.com/..."
                                                            className="bg-black/50 border-gray-600 text-white"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Technologies */}
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-gray-300">Technologies</Label>
                                                        <Button type="button" onClick={() => addTechnology(index)} size="sm" className="bg-blue-600 hover:bg-blue-700">
                                                            <Plus className="h-4 w-4 mr-2" />
                                                            Add Tech
                                                        </Button>
                                                    </div>
                                                    {project.technologies.map((tech, techIndex) => (
                                                        <div key={techIndex} className="flex gap-2">
                                                            <Input
                                                                value={tech}
                                                                onChange={(e) => updateTechnology(index, techIndex, e.target.value)}
                                                                placeholder="Technology name"
                                                                className="bg-black/50 border-gray-600 text-white"
                                                            />
                                                            {project.technologies.length > 1 && (
                                                                <Button type="button" onClick={() => removeTechnology(index, techIndex)} size="sm" variant="destructive">
                                                                    <X className="h-4 w-4" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="flex items-center space-x-2">
                                                    <input
                                                        type="checkbox"
                                                        id={`featured-${index}`}
                                                        checked={project.featured}
                                                        onChange={(e) => updateProject(index, 'featured', e.target.checked)}
                                                        className="rounded"
                                                    />
                                                    <Label htmlFor={`featured-${index}`} className="text-gray-300">Featured Project</Label>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>

                                <div className="flex gap-4 pt-6">
                                    <Button type="submit" disabled={loading} className="bg-purple-600 hover:bg-purple-700">
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                    <Button type="button" variant="outline" asChild className="bg-black/70 backdrop-blur-sm border-gray-600 text-white hover:bg-black/80">
                                        <Link href="/cms">Cancel</Link>
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}