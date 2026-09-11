import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LEGAL, LEGAL_PAGES } from "@/lib/legal-meta";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function LegalDocumentLayout({
  title,
  summary,
  children,
}: {
  title: string;
  summary: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] bg-[hsl(var(--canvas))]">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Logo size="sm" href="/" />
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to website
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Legal</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">{summary}</p>
        <p className="mt-4 text-xs text-muted-foreground">
          Effective date: {LEGAL.effectiveDate} · Last updated: {LEGAL.lastUpdated}
        </p>

        <article className="prose-legal mt-10 space-y-8">{children}</article>

        <aside className="mt-12 rounded-2xl border border-border bg-white p-6">
          <h2 className="font-display text-lg font-bold text-foreground">Related policies</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {LEGAL_PAGES.map((page) => (
              <li key={page.href}>
                <Link href={page.href} className="text-sm font-medium text-primary hover:underline">
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            Questions? Contact{" "}
            <a href={`mailto:${LEGAL.legalEmail}`} className="font-medium text-primary hover:underline">
              {LEGAL.legalEmail}
            </a>{" "}
            or{" "}
            <a href={`mailto:${LEGAL.supportEmail}`} className="font-medium text-primary hover:underline">
              {LEGAL.supportEmail}
            </a>
            .
          </p>
        </aside>
      </main>

      <footer className="border-t border-border bg-white py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {LEGAL.productName} · {LEGAL.operatorName}
      </footer>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="font-display text-xl font-bold text-foreground">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}
