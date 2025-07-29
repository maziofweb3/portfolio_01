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
import { ArrowLeft, Plus, X, Lock, Unlock, Info } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function AboutCMSEditor() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        bio: '',
        skills: [''],
        experience: [{ title: '', company: '', duration: '', description: '' }],
        education: [{ degree: '', institution: '', year: '', description: '' }]
    });
    const [profileImage, setProfileImage] = useState<File | null>(null);
    const [skipFields, setSkipFields] = useState({
        title: false,
        description: false,
        bio: false,
        skills: false,
        experience: false,
        education: false,
        profileImage: false
    });

    useEffect(() => {
        if (status === 'loading') return;
        if (!session) router.push('/cms/login');
        fetchContent();
    }, [session, status, router]);

    const fetchContent = async () => {
        try {
            const response = await fetch('/api/cms/about');
            const data = await response.json();
            if (data.title) {
                setFormData({
                    title: data.title || '',
                    description: data.description || '',
                    bio: data.bio || '',
                    skills: data.skills || [''],
                    experience: data.experience || [{ title: '', company: '', duration: '', description: '' }],
                    education: data.education || [{ degree: '', institution: '', year: '', description: '' }]
                });
            }
        } catch (error) {
            console.error('Failed to fetch content:', error);
        }
    };

    const toggleSkipField = (field: keyof typeof skipFields) => {
        setSkipFields(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const submitData = new FormData();
            
            // Apply SKIP_UPDATE logic
            submitData.append('title', skipFields.title ? 'SKIP_UPDATE' : formData.title);
            submitData.append('description', skipFields.description ? 'SKIP_UPDATE' : formData.description);
            submitData.append('bio', skipFields.bio ? 'SKIP_UPDATE' : formData.bio);
            submitData.append('skills', skipFields.skills ? 'SKIP_UPDATE' : JSON.stringify(formData.skills.filter(skill => skill.trim())));
            submitData.append('experience', skipFields.experience ? 'SKIP_UPDATE' : JSON.stringify(formData.experience));
            submitData.append('education', skipFields.education ? 'SKIP_UPDATE' : JSON.stringify(formData.education));

            if (profileImage && !skipFields.profileImage) {
                submitData.append('profileImage', profileImage);
            }

            const response = await fetch('/api/cms/about', {
                method: 'POST',
                body: submitData
            });

            if (response.ok) {
                toast({
                    title: 'Success',
                    description: 'About content updated successfully'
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

    const addSkill = () => {
        setFormData({ ...formData, skills: [...formData.skills, ''] });
    };

    const removeSkill = (index: number) => {
        setFormData({ ...formData, skills: formData.skills.filter((_, i) => i !== index) });
    };

    const updateSkill = (index: number, value: string) => {
        const newSkills = [...formData.skills];
        newSkills[index] = value;
        setFormData({ ...formData, skills: newSkills });
    };

    const addExperience = () => {
        setFormData({
            ...formData,
            experience: [...formData.experience, { title: '', company: '', duration: '', description: '' }]
        });
    };

    const removeExperience = (index: number) => {
        setFormData({
            ...formData,
            experience: formData.experience.filter((_, i) => i !== index)
        });
    };

    const updateExperience = (index: number, field: string, value: string) => {
        const newExperience = [...formData.experience];
        newExperience[index] = { ...newExperience[index], [field]: value };
        setFormData({ ...formData, experience: newExperience });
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
                            Edit About Page
                        </h1>
                    </div>

                    <Alert className="mb-6 bg-black/60 border-gray-600">
                        <Info className="h-4 w-4 text-blue-400" />
                        <AlertDescription className="text-gray-300">
                            <strong className="text-blue-400">Partial Update Mode:</strong> Use the lock/unlock buttons to mark fields you don't want to change. 
                            Locked fields (pale and disabled) will keep their current values.
                        </AlertDescription>
                    </Alert>

                    <Card className="max-w-4xl backdrop-blur-md bg-black/60 border-gray-700">
                        <CardHeader>
                            <CardTitle className="text-white">About Content</CardTitle>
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
                                                variant={skipFields.title ? "default" : "outline"}
                                                onClick={() => toggleSkipField('title')}
                                                className={skipFields.title ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
                                            >
                                                {skipFields.title ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                        <Input
                                            id="title"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            disabled={skipFields.title}
                                            className={`${skipFields.title ? 'bg-gray-800/50 text-gray-500' : 'bg-black/50 text-white'} border-gray-600`}
                                            placeholder={skipFields.title ? "Field locked - will keep current value" : "Enter page title"}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="profileImage" className="text-gray-300">Profile Image</Label>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={skipFields.profileImage ? "default" : "outline"}
                                                onClick={() => toggleSkipField('profileImage')}
                                                className={skipFields.profileImage ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
                                            >
                                                {skipFields.profileImage ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                        <Input
                                            id="profileImage"
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setProfileImage(e.target.files?.[0] || null)}
                                            disabled={skipFields.profileImage}
                                            className={`${skipFields.profileImage ? 'bg-gray-800/50 text-gray-500' : 'bg-black/50 text-white'} border-gray-600`}
                                        />
                                        {skipFields.profileImage && (
                                            <p className="text-sm text-gray-500">Image upload locked - will keep current image</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="description" className="text-gray-300">Description</Label>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={skipFields.description ? "default" : "outline"}
                                            onClick={() => toggleSkipField('description')}
                                            className={skipFields.description ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
                                        >
                                            {skipFields.description ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={3}
                                        disabled={skipFields.description}
                                        className={`${skipFields.description ? 'bg-gray-800/50 text-gray-500' : 'bg-black/50 text-white'} border-gray-600`}
                                        placeholder={skipFields.description ? "Field locked - will keep current value" : "Enter description"}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="bio" className="text-gray-300">Bio</Label>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={skipFields.bio ? "default" : "outline"}
                                            onClick={() => toggleSkipField('bio')}
                                            className={skipFields.bio ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
                                        >
                                            {skipFields.bio ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                    <Textarea
                                        id="bio"
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        rows={4}
                                        disabled={skipFields.bio}
                                        className={`${skipFields.bio ? 'bg-gray-800/50 text-gray-500' : 'bg-black/50 text-white'} border-gray-600`}
                                        placeholder={skipFields.bio ? "Field locked - will keep current value" : "Enter bio"}
                                    />
                                </div>

                                {/* Skills Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-gray-300">Skills</Label>
                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={skipFields.skills ? "default" : "outline"}
                                                onClick={() => toggleSkipField('skills')}
                                                className={skipFields.skills ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
                                            >
                                                {skipFields.skills ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                            </Button>
                                            <Button 
                                                type="button" 
                                                onClick={addSkill} 
                                                size="sm" 
                                                className="bg-purple-600 hover:bg-purple-700"
                                                disabled={skipFields.skills}
                                            >
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add Skill
                                            </Button>
                                        </div>
                                    </div>
                                    {skipFields.skills && (
                                        <p className="text-sm text-gray-500">Skills section locked - will keep current skills</p>
                                    )}
                                    {!skipFields.skills && formData.skills.map((skill, index) => (
                                        <div key={index} className="flex gap-2">
                                            <Input
                                                value={skill}
                                                onChange={(e) => updateSkill(index, e.target.value)}
                                                placeholder="Enter skill"
                                                className="bg-black/50 border-gray-600 text-white"
                                            />
                                            <Button type="button" onClick={() => removeSkill(index)} size="sm" variant="destructive">
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>

                                {/* Experience Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-gray-300">Experience</Label>
                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={skipFields.experience ? "default" : "outline"}
                                                onClick={() => toggleSkipField('experience')}
                                                className={skipFields.experience ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
                                            >
                                                {skipFields.experience ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                            </Button>
                                            <Button 
                                                type="button" 
                                                onClick={addExperience} 
                                                size="sm" 
                                                className="bg-purple-600 hover:bg-purple-700"
                                                disabled={skipFields.experience}
                                            >
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add Experience
                                            </Button>
                                        </div>
                                    </div>
                                    {skipFields.experience && (
                                        <p className="text-sm text-gray-500">Experience section locked - will keep current experience</p>
                                    )}
                                    {!skipFields.experience && formData.experience.map((exp, index) => (
                                        <Card key={index} className="bg-black/40 border-gray-600">
                                            <CardContent className="pt-4">
                                                <div className="grid md:grid-cols-2 gap-4 mb-4">
                                                    <Input
                                                        value={exp.title}
                                                        onChange={(e) => updateExperience(index, 'title', e.target.value)}
                                                        placeholder="Job Title"
                                                        className="bg-black/50 border-gray-600 text-white"
                                                    />
                                                    <Input
                                                        value={exp.company}
                                                        onChange={(e) => updateExperience(index, 'company', e.target.value)}
                                                        placeholder="Company"
                                                        className="bg-black/50 border-gray-600 text-white"
                                                    />
                                                </div>
                                                <div className="grid md:grid-cols-2 gap-4 mb-4">
                                                    <Input
                                                        value={exp.duration}
                                                        onChange={(e) => updateExperience(index, 'duration', e.target.value)}
                                                        placeholder="Duration (e.g., 2020-2023)"
                                                        className="bg-black/50 border-gray-600 text-white"
                                                    />
                                                    <Button type="button" onClick={() => removeExperience(index)} size="sm" variant="destructive">
                                                        <X className="h-4 w-4 mr-2" />
                                                        Remove
                                                    </Button>
                                                </div>
                                                <Textarea
                                                    value={exp.description}
                                                    onChange={(e) => updateExperience(index, 'description', e.target.value)}
                                                    placeholder="Job description"
                                                    rows={3}
                                                    className="bg-black/50 border-gray-600 text-white"
                                                />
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