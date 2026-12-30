"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Terminal } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LoadingButton } from "@/components/ui/loading-button";
import { Label } from "@/components/ui/label";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ModeToggle } from "@/components/mode-toggle";
import { useUiTheme } from "@/components/ui-theme-provider";

export default function CMSLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { isEditorial, isPrint, isWorkbench } = useUiTheme();
  const isSerif = isEditorial || isPrint;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid credentials");
      } else {
        const session = await getSession();
        if (session) {
          router.push("/cms");
        } else {
          toast.error("Invalid credentials");
        }
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-3 border-b border-border bg-card/80 px-4 py-3 backdrop-blur-sm sm:px-6">
        <Button asChild variant="ghost" size="sm" className="h-8 gap-1.5">
          <Link href="/">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to site
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <ThemeSwitcher forceShow />
          {!isWorkbench && <ModeToggle />}
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md border-border bg-card shadow-sm">
          <CardHeader className="space-y-2 pb-4 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
              <Terminal className="h-5 w-5 text-primary" />
            </div>
            <CardTitle
              className={
                isSerif
                  ? "font-display text-3xl font-normal tracking-tight text-foreground"
                  : "text-2xl font-bold text-foreground"
              }
            >
              Portfolio CMS
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Sign in with your administrator credentials to manage content and
              themes.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-background"
                />
              </div>
              <LoadingButton
                type="submit"
                className="w-full"
                loading={loading}
                loadingText="Signing in..."
              >
                Sign In
              </LoadingButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
