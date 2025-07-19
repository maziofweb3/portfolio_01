import type React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/navbar";
import { Toaster } from "@/components/ui/toaster";
import { CustomCursor } from "@/components/custom-cursor";
import { CursorProvider } from "@/components/cursor-provider";
import Footer from "@/components/footer";
import { Providers } from "@/components/wallet-provider";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "MaziOfWeb3 | FullStack W3B, W2B Developer",
  description: "Portfolio of Somtochukwu - FullStack W3B, W2B Developer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <Providers>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <CursorProvider>
              <CustomCursor size={40} />
              <div className="flex min-h-screen flex-col">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
              <Toaster />
            </CursorProvider>
          </ThemeProvider>
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
