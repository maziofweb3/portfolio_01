'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Database,
    Shield,
    Upload,
    Code,
    Globe,
    Settings,
    Users,
    FileText,
    Image,
    Zap,
    Lock,
    Cloud
} from 'lucide-react';
import Link from 'next/link';

export default function DocsPage() {
    return (
        <div className="container mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-8"
            >
                {/* Header */}
                <div className="text-center space-y-4">
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
                        Website Documentation
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                        Complete guide to understanding and managing this portfolio website,
                        including the Content Management System (CMS) and technical architecture.
                    </p>
                </div>


                <Tabs defaultValue="overview" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="cms">CMS Guide</TabsTrigger>
                        <TabsTrigger value="technical">Technical</TabsTrigger>
                        <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                    </TabsList>

                    {/* System Overview Tab */}
                    <TabsContent value="overview" className="space-y-6">
                        <div id="overview">
                            <h2 className="text-3xl font-bold mb-6">System Overview</h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Globe className="h-5 w-5" />
                                            Website Architecture
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <p>This portfolio is built as a modern, dynamic website with the following key components:</p>
                                        <ul className="space-y-2">
                                            <li className="flex items-center gap-2">
                                                <Badge variant="secondary">Frontend</Badge>
                                                Next.js 15 with React 19
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <Badge variant="secondary">Database</Badge>
                                                MongoDB Atlas (Cloud)
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <Badge variant="secondary">CDN</Badge>
                                                Cloudinary for media files
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <Badge variant="secondary">Auth</Badge>
                                                NextAuth.js for security
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <Badge variant="secondary">Styling</Badge>
                                                Tailwind CSS + shadcn/ui
                                            </li>
                                        </ul>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Zap className="h-5 w-5" />
                                            Key Features
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-3">
                                            <div className="flex items-start gap-3">
                                                <Settings className="h-5 w-5 mt-0.5 text-primary" />
                                                <div>
                                                    <h4 className="font-semibold">Content Management</h4>
                                                    <p className="text-sm text-muted-foreground">Update all content without touching code</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <Upload className="h-5 w-5 mt-0.5 text-primary" />
                                                <div>
                                                    <h4 className="font-semibold">Media Management</h4>
                                                    <p className="text-sm text-muted-foreground">Upload images, videos, documents easily</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <Shield className="h-5 w-5 mt-0.5 text-primary" />
                                                <div>
                                                    <h4 className="font-semibold">Secure Admin</h4>
                                                    <p className="text-sm text-muted-foreground">Protected CMS with authentication</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <Zap className="h-5 w-5 mt-0.5 text-primary" />
                                                <div>
                                                    <h4 className="font-semibold">Instant Updates</h4>
                                                    <p className="text-sm text-muted-foreground">Changes go live immediately</p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <Card>
                                <CardHeader>
                                    <CardTitle>How It Works</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="bg-muted p-4 rounded-lg">
                                            <h4 className="font-semibold mb-2">Traditional Static Website:</h4>
                                            <p className="text-sm">Edit Code → Git Commit → Deploy → Live Changes</p>
                                        </div>
                                        <div className="bg-primary/10 p-4 rounded-lg">
                                            <h4 className="font-semibold mb-2">This Dynamic CMS Website:</h4>
                                            <p className="text-sm">CMS Form → Save → Instant Live Changes</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* CMS Guide Tab */}
                    <TabsContent value="cms" className="space-y-6">
                        <div id="cms-guide">
                            <h2 className="text-3xl font-bold mb-6">CMS User Guide</h2>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="h-5 w-5" />
                                        Getting Started
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-3">
                                        <div className="flex items-start gap-3">
                                            <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">1</div>
                                            <div>
                                                <h4 className="font-semibold">Access the CMS</h4>
                                                <p className="text-sm text-muted-foreground">Navigate to <code className="bg-muted px-1 rounded">/cms</code> on your website</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">2</div>
                                            <div>
                                                <h4 className="font-semibold">Login</h4>
                                                <p className="text-sm text-muted-foreground">Use your admin email and password</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">3</div>
                                            <div>
                                                <h4 className="font-semibold">Choose Section</h4>
                                                <p className="text-sm text-muted-foreground">Select which part of the website to edit</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">4</div>
                                            <div>
                                                <h4 className="font-semibold">Make Changes</h4>
                                                <p className="text-sm text-muted-foreground">Edit content and upload new media</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">5</div>
                                            <div>
                                                <h4 className="font-semibold">Save & Publish</h4>
                                                <p className="text-sm text-muted-foreground">Changes go live immediately</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="grid md:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Settings className="h-5 w-5" />
                                            Available Sections
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="space-y-2">
                                            <h4 className="font-semibold">Hero Section</h4>
                                            <p className="text-sm text-muted-foreground">Main landing page content, title, description, profile image</p>
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="font-semibold">About Page</h4>
                                            <p className="text-sm text-muted-foreground">Personal bio, skills, experience, education, certifications</p>
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="font-semibold">Projects</h4>
                                            <p className="text-sm text-muted-foreground">Portfolio projects with images, descriptions, links</p>
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="font-semibold">Contact Info</h4>
                                            <p className="text-sm text-muted-foreground">Contact details, social media links</p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Image className="h-5 w-5" />
                                            Media Management
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="space-y-2">
                                            <h4 className="font-semibold">Supported Files</h4>
                                            <div className="flex flex-wrap gap-1">
                                                <Badge variant="outline">JPG</Badge>
                                                <Badge variant="outline">PNG</Badge>
                                                <Badge variant="outline">GIF</Badge>
                                                <Badge variant="outline">WebP</Badge>
                                                <Badge variant="outline">MP4</Badge>
                                                <Badge variant="outline">PDF</Badge>
                                                <Badge variant="outline">DOC</Badge>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="font-semibold">Upload Process</h4>
                                            <ul className="text-sm text-muted-foreground space-y-1">
                                                <li>• Drag & drop or click to select</li>
                                                <li>• Automatic optimization</li>
                                                <li>• CDN delivery for fast loading</li>
                                                <li>• Secure cloud storage</li>
                                            </ul>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Technical Details Tab */}
                    <TabsContent value="technical" className="space-y-6">
                        <div id="technical">
                            <h2 className="text-3xl font-bold mb-6">Technical Details</h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Code className="h-5 w-5" />
                                            Technology Stack
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-3">
                                            <div>
                                                <h4 className="font-semibold">Frontend</h4>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    <Badge>Next.js 15</Badge>
                                                    <Badge>React 19</Badge>
                                                    <Badge>TypeScript</Badge>
                                                    <Badge>Tailwind CSS</Badge>
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">Backend</h4>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    <Badge>Next.js API Routes</Badge>
                                                    <Badge>MongoDB</Badge>
                                                    <Badge>Mongoose</Badge>
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">Authentication</h4>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    <Badge>NextAuth.js</Badge>
                                                    <Badge>JWT</Badge>
                                                    <Badge>bcryptjs</Badge>
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">Media</h4>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    <Badge>Cloudinary</Badge>
                                                    <Badge>Sharp</Badge>
                                                    <Badge>Multer</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Database className="h-5 w-5" />
                                            Database Schema
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-3">
                                            <div>
                                                <h4 className="font-semibold">Collections</h4>
                                                <ul className="text-sm text-muted-foreground space-y-1">
                                                    <li>• <code>herocontents</code> - Landing page data</li>
                                                    <li>• <code>aboutcontents</code> - About page info</li>
                                                    <li>• <code>contactcontents</code> - Contact details</li>
                                                    <li>• <code>projectscontents</code> - Portfolio projects</li>
                                                    <li>• <code>users</code> - Admin authentication</li>
                                                </ul>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">Features</h4>
                                                <ul className="text-sm text-muted-foreground space-y-1">
                                                    <li>• Automatic timestamps</li>
                                                    <li>• Media metadata storage</li>
                                                    <li>• Validation & indexing</li>
                                                    <li>• Connection pooling</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Cloud className="h-5 w-5" />
                                        API Endpoints
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="bg-muted p-4 rounded-lg">
                                            <h4 className="font-semibold mb-2">Content Management</h4>
                                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <code className="bg-background px-2 py-1 rounded">GET /api/cms/hero</code>
                                                    <p className="text-muted-foreground">Fetch hero content</p>
                                                </div>
                                                <div>
                                                    <code className="bg-background px-2 py-1 rounded">POST /api/cms/hero</code>
                                                    <p className="text-muted-foreground">Update hero content</p>
                                                </div>
                                                <div>
                                                    <code className="bg-background px-2 py-1 rounded">GET /api/cms/projects</code>
                                                    <p className="text-muted-foreground">Fetch projects</p>
                                                </div>
                                                <div>
                                                    <code className="bg-background px-2 py-1 rounded">POST /api/cms/projects</code>
                                                    <p className="text-muted-foreground">Update projects</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bg-muted p-4 rounded-lg">
                                            <h4 className="font-semibold mb-2">Authentication</h4>
                                            <div className="text-sm">
                                                <code className="bg-background px-2 py-1 rounded">/api/auth/[...nextauth]</code>
                                                <p className="text-muted-foreground mt-1">NextAuth.js authentication endpoints</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* Maintenance Tab - Add missing id attribute around line 432 */}
                    <TabsContent value="maintenance" className="space-y-6">
                        <div id="maintenance" className="space-y-6"></div>
                        <h2 className="text-3xl font-bold mb-6">Maintenance & Troubleshooting</h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Lock className="h-5 w-5" />
                                        Security Best Practices
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-start gap-2">
                                            <Shield className="h-4 w-4 mt-0.5 text-green-500" />
                                            <span>Change default admin password regularly</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Shield className="h-4 w-4 mt-0.5 text-green-500" />
                                            <span>Keep environment variables secure</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Shield className="h-4 w-4 mt-0.5 text-green-500" />
                                            <span>Monitor database access logs</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Shield className="h-4 w-4 mt-0.5 text-green-500" />
                                            <span>Regular backup of content</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Shield className="h-4 w-4 mt-0.5 text-green-500" />
                                            <span>Update dependencies monthly</span>
                                        </li>
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Settings className="h-5 w-5" />
                                        Common Issues
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-3">
                                        <div>
                                            <h4 className="font-semibold text-sm">Can't login to CMS</h4>
                                            <p className="text-xs text-muted-foreground">Check admin credentials in environment variables</p>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm">Images not uploading</h4>
                                            <p className="text-xs text-muted-foreground">Verify Cloudinary configuration</p>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm">Content not updating</h4>
                                            <p className="text-xs text-muted-foreground">Check MongoDB connection string</p>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm">Slow loading</h4>
                                            <p className="text-xs text-muted-foreground">Optimize images and check CDN settings</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Environment Variables</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="bg-muted p-4 rounded-lg">
                                    <h4 className="font-semibold mb-2">Required Variables (.env.local)</h4>
                                    <pre className="text-xs overflow-x-auto">
                                        {`MONGODB_URI=your_mongodb_atlas_connection_string
NEXTAUTH_SECRET=your_nextauth_secret_key
NEXTAUTH_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password`}
                                    </pre>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Footer */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center space-y-4">
                            <h3 className="text-xl font-semibold">Need Help?</h3>
                            <p className="text-muted-foreground">
                                This documentation covers the complete system. For additional support or custom modifications,
                                contact the development team.
                            </p>
                            <div className="flex justify-center gap-4">
                                <Button asChild>
                                    <Link href="/cms">Access CMS</Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href="/contact">Contact Support</Link>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}