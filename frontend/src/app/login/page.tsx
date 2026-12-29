"use client";

import { Logo } from "@/components/brand/Logo";
import { AnimatedIcon } from "@/components/marketing/AnimatedIcon";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormAlert } from "@/components/ui/FormAlert";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/hooks/useAuth";
import { BRAND, LOGIN_POINTS } from "@/lib/brand";
import { getDashboardPath } from "@/lib/utils";
import { api } from "@/services/api";
import {
  FieldErrors,
  getApiErrorMessage,
  hasFieldErrors,
  validateEmail,
  validateLoginIdentifier,
  validateRequired,
} from "@/lib/validation";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Shield, Sparkles } from "lucide-react";
import { LegalFooterLinks } from "@/components/legal/LegalFooterLinks";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=80";
const TEAM_IMAGE =
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80";

const ADMIN_DEMO = {
  email: "admin@edvexa.com",
  password: "admin123",
} as const;

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [sessionExpired, setSessionExpired] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const [forgotSubmitting, setForgotSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSessionExpired(params.get("session") === "expired");
  }, []);

  useEffect(() => {
    if (loading || !user) return;
    router.replace(getDashboardPath(user.role));
  }, [loading, user, router]);

  if (loading || user) return <AuthLoadingScreen />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const errors: FieldErrors = {};
    const emailError = validateLoginIdentifier(email);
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

  const openForgotPassword = () => {
    setForgotEmail(email.trim());
    setForgotError("");
    setForgotSuccess("");
    setForgotOpen(true);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError("");
    setForgotSuccess("");
    const emailError = validateEmail(forgotEmail);
    if (emailError) {
      setForgotError(emailError);
      return;
    }

    setForgotSubmitting(true);
    try {
      const response = await api.forgotPassword(forgotEmail.trim());
      setForgotSuccess(response.message);
    } catch (err) {
      setForgotError(getApiErrorMessage(err, "Could not send reset email"));
    } finally {
      setForgotSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col lg:flex-row">
      {/* Mobile hero strip */}
      <div className="relative h-44 overflow-hidden lg:hidden">
        <Image src={HERO_IMAGE} alt="" fill className="object-cover" priority sizes="(max-width: 1023px) 100vw, 0px" />
        <div className="absolute inset-0 bg-gradient-to-r from-sky-900/90 via-cyan-800/80 to-teal-900/75" />
        <div className="relative flex h-full flex-col justify-end p-5 text-white">
          <Logo variant="light" size="sm" href="/" />
          <p className="mt-2 font-display text-lg font-bold">{BRAND.tagline}</p>
        </div>
      </div>

      {/* Left visual panel — desktop */}
      <div className="relative hidden min-h-[100dvh] w-[46%] overflow-hidden lg:flex lg:flex-col">
        <Image
          src={HERO_IMAGE}
          alt="Students learning in a coaching institute"
          fill
          className="object-cover"
          priority
          sizes="46vw"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-sky-950/90 via-cyan-900/80 to-teal-900/85" />
        <div className="pointer-events-none absolute -left-16 top-20 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl animate-drift" />
        <div className="pointer-events-none absolute -right-10 bottom-32 h-56 w-56 rounded-full bg-sky-300/15 blur-3xl animate-drift-reverse" />

        <div className="relative z-10 flex flex-1 flex-col justify-between p-10">
          <div>
            <Logo variant="light" showTagline size="md" href="/" />
            <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-100 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Secure institute portal
            </span>
          </div>

          <div>
            <h1 className="max-w-md font-display text-4xl font-extrabold leading-tight text-white">
              Run your coaching institute with clarity &amp; confidence
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-sky-100/90">
              {BRAND.description}
            </p>

            <ul className="mt-8 space-y-4">
              {LOGIN_POINTS.map((item, i) => (
                <li
                  key={item.text}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white backdrop-blur-sm"
                >
                  <AnimatedIcon
                    icon={item.icon}
                    tone={item.tone}
                    motion={i === 0 ? "bounce" : i === 1 ? "pulse" : "wiggle"}
                    size="sm"
                    variant="soft"
                  />
                  {item.text}
                </li>
              ))}
            </ul>

            <div className="mt-8 space-y-5">
              <div className="overflow-hidden rounded-2xl border border-white/20 shadow-float">
                <div className="relative aspect-[16/9] min-h-[9.5rem]">
                  <Image
                    src={TEAM_IMAGE}
                    alt="Connected coaching teams collaborating"
                    fill
                    className="object-cover object-center"
                    sizes="400px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-sky-950/95 via-sky-950/45 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-10">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-200/95">
                      Community
                    </p>
                    <p className="mt-1 font-display text-base font-bold leading-snug text-white">
                      Connected coaching teams
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs font-medium text-sky-100/85">
                <Shield className="h-3.5 w-3.5 shrink-0 text-sky-200" aria-hidden />
                <span>
                  {BRAND.name} · Encrypted &amp; secure
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right sign-in panel */}
      <div className="relative flex flex-1 flex-col bg-[linear-gradient(165deg,#f0f9ff_0%,#e0f2fe_35%,#ede9fe_70%,#fff7ed_100%)]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl animate-drift" />
          <div className="absolute -left-16 bottom-20 h-64 w-64 rounded-full bg-amber-200/25 blur-3xl animate-drift-reverse" />
        </div>

        <div className="relative flex flex-1 items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-[440px]">
            <div className="overflow-hidden rounded-3xl border border-white/70 bg-white/90 p-6 shadow-float backdrop-blur-md sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <AnimatedIcon icon={Shield} tone="sky" motion="float" size="md" variant="ring" />
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
                    Sign in
                  </h2>
                  <p className="text-sm text-muted-foreground">Access your {BRAND.name} portal</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FormAlert message={error} />
                {sessionExpired && !error && (
                  <FormAlert message="Your session expired. Please sign in again." />
                )}
                <Input
                  id="email"
                  label="Email or mobile"
                  type="text"
                  placeholder="student@edvexa.com or mobile number"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                  autoComplete="username"
                />
                <Input
                  id="password"
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={fieldErrors.password}
                  allowPasswordToggle
                  autoComplete="current-password"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={openForgotPassword}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <Button
                  type="submit"
                  className="w-full shadow-soft transition-transform hover:scale-[1.01]"
                  disabled={submitting}
                >
                  {submitting ? "Signing in..." : "Sign in to portal"}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </Button>
                <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
                  By signing in, you agree to our{" "}
                  <Link href="/terms" className="font-semibold text-primary hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="font-semibold text-primary hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>

              <p className="mt-4 text-center text-xs text-muted-foreground">
                <Link href="/" className="font-semibold text-primary hover:underline">
                  ← Back to website
                </Link>
              </p>

              <div className="mt-6 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-violet-50/40 p-4 text-center text-[11px] text-muted-foreground sm:text-xs">
                <p className="font-semibold text-foreground">Demo credentials</p>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(ADMIN_DEMO.email);
                    setPassword(ADMIN_DEMO.password);
                    setError("");
                    setFieldErrors({});
                  }}
                  className="mt-2 rounded-lg bg-white/80 px-3 py-2 transition-colors hover:bg-sky-50"
                >
                  Admin: {ADMIN_DEMO.email} / {ADMIN_DEMO.password}
                </button>
              </div>
              <LegalFooterLinks className="mt-4" linkClassName="text-muted-foreground hover:text-primary" />
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset password"
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setForgotOpen(false)}>
              Close
            </Button>
            <Button type="submit" form="forgot-password-form" disabled={forgotSubmitting}>
              {forgotSubmitting ? "Sending..." : "Send reset link"}
            </Button>
          </>
        }
      >
        <form id="forgot-password-form" onSubmit={handleForgotSubmit} className="space-y-4" noValidate>
          <p className="text-sm text-muted-foreground">
            Enter your account email. If an account exists, we send a reset link to that address.
            Check spam/junk if it does not arrive within a few minutes.
          </p>
          <FormAlert message={forgotError} />
          {forgotSuccess ? (
            <div
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              role="status"
            >
              <p>{forgotSuccess}</p>
              <p className="mt-2 text-xs text-emerald-700/90">
                Did not get an email? Confirm the address is correct, check spam, then try again.
                If your institute email delivery is not configured on the server, ask Edvexa Team
                to finish email setup.
              </p>
            </div>
          ) : (
            <Input
              id="forgot-email"
              label="Email"
              type="email"
              placeholder="admin@edvexa.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              autoComplete="email"
            />
          )}
        </form>
      </Modal>
    </div>
  );
}
