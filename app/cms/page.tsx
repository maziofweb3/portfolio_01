'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { motion } from 'framer-motion';

export default function CMSDashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === 'loading') return;
        if (!session) router.push('/cms/login');
    }, [session, status, router]);

    if (status === 'loading') return <div>Loading...</div>;
    if (!session) return null;

    // Generate random stars
    const generateStars = (count: number) => {
        return Array.from({ length: count }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 3 + 1,
            duration: Math.random() * 3 + 2
        }));
    };

    const stars = generateStars(40);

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

            {/* Floating Astral Bodies - Reduced sizes and repositioned */}
            <motion.div
                className="absolute top-16 left-8 w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full"
                style={{
                    boxShadow: '0 0 15px rgba(59, 130, 246, 0.4), 0 0 30px rgba(59, 130, 246, 0.2)'
                }}
                animate={{
                    y: [-10, 10, -10],
                    rotate: [0, 360],
                    opacity: [0.4, 0.7, 0.4],
                    scale: [0.9, 1.1, 0.9],
                }}
                transition={{
                    y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: 30, repeat: Infinity, ease: "linear" },
                    opacity: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                    scale: { duration: 4, repeat: Infinity, ease: "easeInOut" },
                }}
            />

            <motion.div
                className="absolute top-1/4 right-12 w-10 h-10 bg-gradient-to-br from-red-400 to-red-600 rounded-full"
                style={{
                    boxShadow: '0 0 12px rgba(239, 68, 68, 0.4), 0 0 24px rgba(239, 68, 68, 0.2)'
                }}
                animate={{
                    y: [15, -15, 15],
                    rotate: [0, -360],
                    opacity: [0.3, 0.6, 0.3],
                    scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                    y: { duration: 8, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: 40, repeat: Infinity, ease: "linear" },
                    opacity: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
                    scale: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
                }}
            />

            <motion.div
                className="absolute bottom-1/3 left-1/4 w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full"
                style={{
                    boxShadow: '0 0 10px rgba(34, 197, 94, 0.4), 0 0 20px rgba(34, 197, 94, 0.2)'
                }}
                animate={{
                    y: [-8, 15, -8],
                    x: [-8, 8, -8],
                    opacity: [0.2, 0.5, 0.2],
                    scale: [0.7, 1.2, 0.7],
                }}
                transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: "easeInOut",
                    opacity: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                    scale: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                }}
            />

            <motion.div
                className="absolute top-2/3 right-1/4 w-5 h-5 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full"
                style={{
                    boxShadow: '0 0 8px rgba(251, 191, 36, 0.4), 0 0 16px rgba(251, 191, 36, 0.2)'
                }}
                animate={{
                    y: [-6, 10, -6],
                    rotate: [0, 180, 360],
                    opacity: [0.4, 0.8, 0.4],
                    scale: [0.6, 1.3, 0.6],
                }}
                transition={{
                    y: { duration: 5, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: 15, repeat: Infinity, ease: "linear" },
                    opacity: { duration: 1.8, repeat: Infinity, ease: "easeInOut" },
                    scale: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
                }}
            />

            {/* Main Content - Properly contained */}
            <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 relative z-10 overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full max-w-6xl"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                            Content Management System
                        </h1>
                        <Button onClick={() => signOut()} variant="outline" className="bg-black/70 backdrop-blur-sm border-gray-600 text-white hover:bg-black/80 text-sm">
                            Sign Out
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                        >
                            <Card className="backdrop-blur-md bg-black/60 border-gray-700 hover:bg-black/70 transition-all duration-300">
                                <CardHeader>
                                    <CardTitle className="text-white">Hero Section</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-300 mb-4">
                                        Manage landing page hero content
                                    </p>
                                    <Button asChild className="w-full bg-purple-600 hover:bg-purple-700">
                                        <Link href="/cms/hero">Edit Hero</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                        >
                            <Card className="backdrop-blur-md bg-black/60 border-gray-700 hover:bg-black/70 transition-all duration-300">
                                <CardHeader>
                                    <CardTitle className="text-white">About Page</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-300 mb-4">
                                        Update about page information
                                    </p>
                                    <Button asChild className="w-full bg-purple-600 hover:bg-purple-700">
                                        <Link href="/cms/about">Edit About</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                        >
                            <Card className="backdrop-blur-md bg-black/60 border-gray-700 hover:bg-black/70 transition-all duration-300">
                                <CardHeader>
                                    <CardTitle className="text-white">Projects</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-300 mb-4">
                                        Manage your project portfolio
                                    </p>
                                    <Button asChild className="w-full bg-purple-600 hover:bg-purple-700">
                                        <Link href="/cms/projects">Edit Projects</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                        >
                            <Card className="backdrop-blur-md bg-black/60 border-gray-700 hover:bg-black/70 transition-all duration-300">
                                <CardHeader>
                                    <CardTitle className="text-white">Contact Info</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-300 mb-4">
                                        Update contact information
                                    </p>
                                    <Button asChild className="w-full bg-purple-600 hover:bg-purple-700">
                                        <Link href="/cms/contact">Edit Contact</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </motion.div>
            </div>

            {/* Compact Footer */}
            <div className="relative z-10">
                <footer className="border-t border-gray-800 bg-black/40 backdrop-blur-sm">
                    <div className="container mx-auto px-4 py-2">
                        <div className="text-center">
                            <span className="text-xs text-gray-400">© {new Date().getFullYear()} CMS Portal. All rights reserved.</span>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}