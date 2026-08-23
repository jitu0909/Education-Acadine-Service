"use client";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormAlert } from "@/components/ui/FormAlert";
import { useAuth } from "@/hooks/useAuth";
import { BRAND, LOGIN_POINTS } from "@/lib/brand";
import { getDashboardPath } from "@/lib/utils";
import {
  FieldErrors,
  getApiErrorMessage,
  hasFieldErrors,
  validateEmail,
  validateRequired,
} from "@/lib/validation";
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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    router.replace(getDashboardPath(user.role));
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const errors: FieldErrors = {};
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    const passwordError = validateRequired(password, "Password");
    if (passwordError) errors.password = passwordError;
    setFieldErrors(errors);
    if (hasFieldErrors(errors)) return;

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      router.push(getDashboardPath(loggedInUser.role));
    } catch (err) {
      setError(getApiErrorMessage(err, "Login failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] bg-slate-50">
      <div className="relative hidden w-[44%] flex-col justify-between bg-gradient-to-br from-sky-50 via-cyan-50/40 to-white lg:flex">
        <div className="p-8">
          <Logo showTagline size="md" />
        </div>
        <div className="px-8 pb-12">
          <h1 className="font-display text-3xl font-bold leading-snug text-foreground">
            {BRAND.tagline}
          </h1>
          <p className="mt-4 text-muted-foreground">{BRAND.description}</p>
          <ul className="mt-6 space-y-3">
            {LOGIN_POINTS.map((t) => (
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

      <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-[420px]">
          <div className="mb-6 lg:hidden">
            <Logo showTagline size="md" />
          </div>
          <div className="glass">
            <h2 className="font-display text-2xl font-bold tracking-tight">Sign in</h2>
            <p className="mt-1 text-sm text-muted-foreground">Access your {BRAND.name} portal</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <FormAlert message={error} />
              <Input
                id="email"
                label="Email"
                type="email"
                placeholder="admin@institute.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors.email}
                required
              />
              <Input
                id="password"
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password}
                required
              />
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Signing in..." : "Sign in to portal"}
              </Button>
            </form>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              <Link href="/" className="font-semibold text-primary hover:underline">← Back to website</Link>
            </p>
            <div className="mt-6 rounded-lg border border-border bg-slate-50 p-3 text-[11px] text-muted-foreground sm:p-4 sm:text-xs">
              <p className="font-semibold text-foreground">Demo logins (tenant: EDVANTA-DEMO)</p>
              <ul className="mt-2 space-y-1.5 break-all">
                <li>Admin: admin@edvanta.com / admin123</li>
                <li>Teacher: teacher@edvanta.com / teacher123</li>
                <li>Student: student@edvanta.com / student123</li>
                <li>Parent: parent@edvanta.com / parent123</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
