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
import { ArrowLeft, Info, SkipForward } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function HeroCMSEditor() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [profileImage, setProfileImage] = useState<File | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        subtitle: '',
        description: '',
        ctaText: '',
        ctaLink: '',
        typeAnimationSequence: ['W3B', 'W2B']
    });

    useEffect(() => {
        if (status === 'authenticated') {
            fetchContent();
        }
    }, [status]);

    const fetchContent = async () => {
        try {
            const response = await fetch('/api/cms/hero');
            const data = await response.json();
            if (data.title) {
                setFormData({
                    title: data.title || '',
                    subtitle: data.subtitle || '',
                    description: data.description || '',
                    ctaText: data.ctaText || '',
                    ctaLink: data.ctaLink || '',
                    typeAnimationSequence: data.typeAnimationSequence || ['W3B', 'W2B']
                });
            }
        } catch (error) {
            console.error('Failed to fetch content:', error);
        }
    };

    const fillSkipUpdate = (field: string) => {
        if (field === 'typeAnimationSequence') {
            setFormData({ ...formData, [field]: ['SKIP_UPDATE'] });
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
            submitData.append('subtitle', formData.subtitle);
            submitData.append('description', formData.description);
            submitData.append('ctaText', formData.ctaText);
            submitData.append('ctaLink', formData.ctaLink);
            submitData.append('typeAnimationSequence', JSON.stringify(formData.typeAnimationSequence));

            if (profileImage) {
                submitData.append('profileImage', profileImage);
            }

            const response = await fetch('/api/cms/hero', {
                method: 'POST',
                body: submitData
            });

            if (response.ok) {
                toast({
                    title: 'Success',
                    description: 'Hero content updated successfully'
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

    if (status === 'loading') return <div>Loading...</div>;
    if (!session) return null;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center gap-4 mb-8">
                <Button asChild variant="outline" size="sm">
                    <Link href="/cms">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Dashboard
                    </Link>
                </Button>
                <h1 className="text-3xl font-bold">Edit Hero Section</h1>
            </div>

            <Alert className="mb-6">
                <Info className="h-4 w-4" />
                <AlertDescription>
                    <strong>Partial Update Mode:</strong> Use the "Skip" buttons to automatically fill fields with "SKIP_UPDATE" 
                    to keep existing values unchanged.
                </AlertDescription>
            </Alert>

            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle>Hero Content</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="title">Title</Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => fillSkipUpdate('title')}
                                    className="text-xs"
                                >
                                    <SkipForward className="h-3 w-3 mr-1" />
                                    Skip
                                </Button>
                            </div>
                            <Input
                                id="title"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Enter title"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="subtitle">Subtitle</Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => fillSkipUpdate('subtitle')}
                                    className="text-xs"
                                >
                                    <SkipForward className="h-3 w-3 mr-1" />
                                    Skip
                                </Button>
                            </div>
                            <Input
                                id="subtitle"
                                value={formData.subtitle}
                                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                                placeholder="Enter subtitle"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="description">Description</Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => fillSkipUpdate('description')}
                                    className="text-xs"
                                >
                                    <SkipForward className="h-3 w-3 mr-1" />
                                    Skip
                                </Button>
                            </div>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={4}
                                placeholder="Enter description"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="ctaText">CTA Button Text</Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => fillSkipUpdate('ctaText')}
                                    className="text-xs"
                                >
                                    <SkipForward className="h-3 w-3 mr-1" />
                                    Skip
                                </Button>
                            </div>
                            <Input
                                id="ctaText"
                                value={formData.ctaText}
                                onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                                placeholder="Enter CTA text"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="ctaLink">CTA Button Link</Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => fillSkipUpdate('ctaLink')}
                                    className="text-xs"
                                >
                                    <SkipForward className="h-3 w-3 mr-1" />
                                    Skip
                                </Button>
                            </div>
                            <Input
                                id="ctaLink"
                                value={formData.ctaLink}
                                onChange={(e) => setFormData({ ...formData, ctaLink: e.target.value })}
                                placeholder="Enter CTA link"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="profileImage">Profile Image</Label>
                            <Input
                                id="profileImage"
                                type="file"
                                accept="image/*"
                                onChange={(e) => setProfileImage(e.target.files?.[0] || null)}
                            />
                            <p className="text-sm text-muted-foreground">
                                Leave empty to keep current image
                            </p>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label>Type Animation Sequence (comma-separated)</Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => fillSkipUpdate('typeAnimationSequence')}
                                    className="text-xs"
                                >
                                    <SkipForward className="h-3 w-3 mr-1" />
                                    Skip
                                </Button>
                            </div>
                            <Input
                                value={formData.typeAnimationSequence.join(', ')}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    typeAnimationSequence: e.target.value.split(',').map(s => s.trim())
                                })}
                                placeholder="W3B, W2B"
                            />
                        </div>

                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}