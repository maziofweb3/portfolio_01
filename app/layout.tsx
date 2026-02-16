import type React from "react";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/navbar";
import { Toaster } from "@/components/ui/sonner";
import { CustomCursor } from "@/components/custom-cursor";
import Footer from "@/components/footer";
import { Providers } from "@/components/wallet-provider";
import { Analytics } from "@vercel/analytics/react";
import Image from "next/image";
import { AuthProvider } from "@/components/providers";

const inter = Inter({ subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${jetbrainsMono.variable}`}>
        <AuthProvider>
          <Providers>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
              {/* Aura background - desktop only */}
              <div
                className="hidden md:block fixed right-0 top-0 h-screen pointer-events-none z-0"
                style={{
                  width: "37%",
                  WebkitMaskImage:
                    "radial-gradient(ellipse at right center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0.1) 65%, transparent 90%)",
                  maskImage:
                    "radial-gradient(ellipse at right center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0.1) 65%, transparent 90%)",
                }}
              >
                <Image
                  src="/maziofw3b.png"
                  alt=""
                  fill
                  className="object-cover"
                  style={{ filter: "saturate(1.3) brightness(0.85) blur(2px)" }}
                  quality={100}
                  unoptimized
                  priority
                />
              </div>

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
