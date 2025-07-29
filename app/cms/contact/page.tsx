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
import { ArrowLeft, Plus, X, SkipForward, Info } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function ContactCMSEditor() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        email: '',
        phone: '',
        location: '',
        availability: '',
        socialLinks: [{ platform: '', url: '' }]
    });

    useEffect(() => {
        if (status === 'loading') return;
        if (!session) router.push('/cms/login');
        fetchContent();
    }, [session, status, router]);

    const fetchContent = async () => {
        try {
            const response = await fetch('/api/cms/contact');
            const data = await response.json();
            if (data.title) {
                setFormData({
                    title: data.title || '',
                    description: data.description || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    location: data.location || '',
                    availability: data.availability || '',
                    socialLinks: data.socialLinks || [{ platform: '', url: '' }]
                });
            }
        } catch (error) {
            console.error('Failed to fetch content:', error);
        }
    };

    const fillSkipUpdate = (field: string) => {
        if (field === 'socialLinks') {
            setFormData({ ...formData, socialLinks: [{ platform: 'SKIP_UPDATE', url: 'SKIP_UPDATE' }] });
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
            submitData.append('email', formData.email);
            submitData.append('phone', formData.phone);
            submitData.append('location', formData.location);
            submitData.append('availability', formData.availability);
            submitData.append('socialLinks', JSON.stringify(formData.socialLinks.filter(link => link.platform && link.url)));

            const response = await fetch('/api/cms/contact', {
                method: 'POST',
                body: submitData
            });

            if (response.ok) {
                toast({
                    title: 'Success',
                    description: 'Contact content updated successfully'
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

    const addSocialLink = () => {
        setFormData({ 
            ...formData, 
            socialLinks: [...formData.socialLinks, { platform: '', url: '' }] 
        });
    };

    const removeSocialLink = (index: number) => {
        setFormData({ 
            ...formData, 
            socialLinks: formData.socialLinks.filter((_, i) => i !== index) 
        });
    };

    const updateSocialLink = (index: number, field: string, value: string) => {
        const newSocialLinks = [...formData.socialLinks];
        newSocialLinks[index] = { ...newSocialLinks[index], [field]: value };
        setFormData({ ...formData, socialLinks: newSocialLinks });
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
                            Edit Contact Info
                        </h1>
                    </div>

                    <Alert className="mb-6 bg-black/60 border-gray-600">
                        <Info className="h-4 w-4 text-blue-400" />
                        <AlertDescription className="text-gray-300">
                            <strong className="text-blue-400">Partial Update Mode:</strong> Use the "Skip" buttons to automatically fill fields with "SKIP_UPDATE" 
                            to keep existing values unchanged.
                        </AlertDescription>
                    </Alert>

                    <Card className="max-w-4xl backdrop-blur-md bg-black/60 border-gray-700">
                        <CardHeader>
                            <CardTitle className="text-white">Contact Information</CardTitle>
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
                                            placeholder="Enter page title"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="email" className="text-gray-300">Email</Label>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => fillSkipUpdate('email')}
                                                className="text-xs bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                            >
                                                <SkipForward className="h-3 w-3 mr-1" />
                                                Skip
                                            </Button>
                                        </div>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="bg-black/50 border-gray-600 text-white"
                                            placeholder="Enter email"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="description" className="text-gray-300">Description</Label>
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
                                        placeholder="Enter description"
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="phone" className="text-gray-300">Phone</Label>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => fillSkipUpdate('phone')}
                                                className="text-xs bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                            >
                                                <SkipForward className="h-3 w-3 mr-1" />
                                                Skip
                                            </Button>
                                        </div>
                                        <Input
                                            id="phone"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="bg-black/50 border-gray-600 text-white"
                                            placeholder="Enter phone"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="location" className="text-gray-300">Location</Label>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => fillSkipUpdate('location')}
                                                className="text-xs bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                            >
                                                <SkipForward className="h-3 w-3 mr-1" />
                                                Skip
                                            </Button>
                                        </div>
                                        <Input
                                            id="location"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            className="bg-black/50 border-gray-600 text-white"
                                            placeholder="Enter location"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="availability" className="text-gray-300">Availability</Label>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => fillSkipUpdate('availability')}
                                            className="text-xs bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                        >
                                            <SkipForward className="h-3 w-3 mr-1" />
                                            Skip
                                        </Button>
                                    </div>
                                    <Textarea
                                        id="availability"
                                        value={formData.availability}
                                        onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                                        rows={2}
                                        placeholder="e.g., Available for freelance work, Open to new opportunities"
                                        className="bg-black/50 border-gray-600 text-white"
                                    />
                                </div>

                                {/* Social Links Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-gray-300">Social Links</Label>
                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => fillSkipUpdate('socialLinks')}
                                                className="text-xs bg-black/50 border-gray-600 text-white hover:bg-black/70"
                                            >
                                                <SkipForward className="h-3 w-3 mr-1" />
                                                Skip
                                            </Button>
                                            <Button type="button" onClick={addSocialLink} size="sm" className="bg-purple-600 hover:bg-purple-700">
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add Social Link
                                            </Button>
                                        </div>
                                    </div>
                                    {formData.socialLinks.map((link, index) => (
                                        <Card key={index} className="bg-black/40 border-gray-600">
                                            <CardContent className="pt-4">
                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">Platform</Label>
                                                        <Input
                                                            value={link.platform}
                                                            onChange={(e) => updateSocialLink(index, 'platform', e.target.value)}
                                                            placeholder="e.g., LinkedIn, GitHub, Twitter"
                                                            className="bg-black/50 border-gray-600 text-white"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-gray-300">URL</Label>
                                                        <Input
                                                            value={link.url}
                                                            onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                                                            placeholder="https://..."
                                                            className="bg-black/50 border-gray-600 text-white"
                                                        />
                                                    </div>
                                                </div>
                                                {formData.socialLinks.length > 1 && (
                                                    <div className="mt-4">
                                                        <Button type="button" onClick={() => removeSocialLink(index)} size="sm" variant="destructive">
                                                            <X className="h-4 w-4 mr-2" />
                                                            Remove
                                                        </Button>
                                                    </div>
                                                )}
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