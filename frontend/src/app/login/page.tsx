"use client";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";
import { BRAND } from "@/lib/brand";
import { getDashboardPath } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Shield } from "lucide-react";

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    router.replace(getDashboardPath(user.role));
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      router.push(getDashboardPath(loggedInUser.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="relative hidden w-[44%] flex-col justify-between bg-gradient-to-br from-blue-50 via-sky-50 to-white lg:flex">
        <div className="p-8">
          <Logo showTagline size="md" />
        </div>
        <div className="px-8 pb-12">
          <h1 className="font-display text-3xl font-bold leading-snug text-foreground">
            Run your institute smarter, not harder.
          </h1>
          <p className="mt-4 text-muted-foreground">
            Sign in to manage students, teachers, batches, and daily operations on {BRAND.name}.
          </p>
          <ul className="mt-6 space-y-3">
            {["Secure role-based access", "Clean institute dashboard", "Built for coaching & academies"].map((t) => (
              <li key={t} className="flex items-center gap-2.5 text-sm text-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-2 px-8 pb-6 text-xs text-muted-foreground">
          <Shield className="h-4 w-4" />
          {BRAND.name} · Encrypted & secure
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-[420px]">
          <div className="mb-6 lg:hidden">
            <Logo showTagline size="md" />
          </div>
          <div className="glass">
            <h2 className="font-display text-2xl font-bold tracking-tight">Welcome back</h2>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to your institute portal</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input id="email" label="Email" type="email" placeholder="admin@institute.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input id="password" label="Password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
              {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Signing in..." : "Sign in to portal"}
              </Button>
            </form>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              <Link href="/" className="font-semibold text-primary hover:underline">← Back to website</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
