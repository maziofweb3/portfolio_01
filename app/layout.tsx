import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/navbar";
import { Toaster } from "@/components/ui/sonner";
import { CustomCursor } from "@/components/custom-cursor";
import Footer from "@/components/footer";
import { Providers } from "@/components/wallet-provider";
import { Analytics } from "@vercel/analytics/react";
import { AuthProvider } from "@/components/providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MaziOfWeb3 | Somtochukwu",
  description: "FullStack W3B, W2B Developer",
  icons: {
    icon: "/maziofweb3.png",
    shortcut: "/maziofweb3.png",
    apple: "/maziofweb3.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <AuthProvider>
          <Providers>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
              <Navbar />
              <CustomCursor />
              <main>{children}</main>
              <Footer />
              <Toaster />
            </ThemeProvider>
          </Providers>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}

//
