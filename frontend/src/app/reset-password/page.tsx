"use client";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Input } from "@/components/ui/Input";
import { api } from "@/services/api";
import {
  getApiErrorMessage,
  validateMinLength,
  validateRequired,
} from "@/lib/validation";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowRight, KeyRound } from "lucide-react";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("This reset link is invalid. Please request a new one from the login page.");
      return;
    }

    const passwordError = validateMinLength(password, 6, "Password");
    if (passwordError) {
      setError(passwordError);
      return;
    }

    const confirmError = validateRequired(confirmPassword, "Confirm password");
    if (confirmError) {
      setError(confirmError);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.resetPassword(token, password);
      setSuccess(response.message);
      setTimeout(() => router.replace("/login"), 2500);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not reset password"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[linear-gradient(165deg,#f0f9ff_0%,#e0f2fe_35%,#ede9fe_70%,#fff7ed_100%)] p-4">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/70 bg-white/90 p-6 shadow-float backdrop-blur-md sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Logo size="sm" href="/" />
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" />
            <h1 className="font-display text-2xl font-bold text-foreground">Choose a new password</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter a new password for your EDVEXA account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormAlert message={error} />
          {success ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {success}
            </div>
          ) : (
            <>
              <Input
                id="new-password"
                label="New password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                allowPasswordToggle
                autoComplete="new-password"
              />
              <Input
                id="confirm-password"
                label="Confirm password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                allowPasswordToggle
                autoComplete="new-password"
              />
              <Button type="submit" className="w-full" disabled={submitting || !token}>
                {submitting ? "Updating..." : "Update password"}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </Button>
            </>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center text-sm text-muted-foreground">
          Loading...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
