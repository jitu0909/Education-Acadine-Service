import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/marketing/MarketingShell";
import { Button } from "@/components/ui/Button";
import { BRAND, FEATURES, ROLES, TRUST_STATS } from "@/lib/brand";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <MarketingHeader />

      <main>
        {/* Light hero — Acadine-style */}
        <section className="hero-light border-b border-border">
          <div className="marketing-section grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-20">
            <div>
              <p className="mb-4 inline-block rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-primary">
                AI-Powered Platform for Modern Educators
              </p>
              <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
                Run Your Institute{" "}
                <span className="text-gradient">Smarter,</span>
                <br />
                Not Harder
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
                {BRAND.name} helps schools and coaching institutes manage students, teachers,
                batches, attendance, and daily operations — all from one clean dashboard.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/login">
                  <Button size="lg">
                    Get started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="secondary" size="lg">Sign in</Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-2xl border border-border bg-white p-2 shadow-lg">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-3 flex items-center gap-2 border-b border-border pb-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-1 text-xs font-semibold text-muted-foreground">Institute Dashboard</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { l: "Students", v: "342", c: "bg-blue-600" },
                      { l: "Teachers", v: "24", c: "bg-sky-500" },
                      { l: "Batches", v: "8", c: "bg-emerald-500" },
                      { l: "Present Today", v: "94%", c: "bg-amber-500" },
                    ].map((x) => (
                      <div key={x.l} className={`rounded-lg ${x.c} p-3 text-white`}>
                        <p className="text-[10px] font-medium opacity-90">{x.l}</p>
                        <p className="text-2xl font-bold">{x.v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {["Attendance", "Material", "Notices"].map((m) => (
                      <div key={m} className="rounded-lg border border-border bg-white py-2 text-center text-[10px] font-semibold text-muted-foreground">
                        {m}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border bg-white">
            <div className="marketing-section grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
              {TRUST_STATS.map((s) => (
                <div key={s.label} className="text-center md:text-left">
                  <p className="font-display text-2xl font-bold text-primary">{s.value}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="bg-slate-50 py-16">
          <div className="marketing-section">
            <p className="text-sm font-semibold text-primary">Designed for Educational Institutes</p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground">
              Every feature built to save you time
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Visibility and actionable insights across every student, batch, and centre.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, i) => (
                <article key={f.title} className="bento-card">
                  <span className="feature-icon">{i + 1}</span>
                  <h3 className="mt-4 font-display text-base font-bold text-foreground">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className="py-16">
          <div className="marketing-section">
            <h2 className="font-display text-3xl font-bold tracking-tight">One platform, three portals</h2>
            <p className="mt-2 text-muted-foreground">Role-specific dashboards for admins, teachers, and students.</p>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {ROLES.map((role, i) => (
                <div key={role.title} className="bento-card">
                  <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-primary">
                    Portal {i + 1}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold">{role.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{role.desc}</p>
                  <Link href="/login" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                    {role.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="trust" className="bg-slate-50 pb-16 pt-4">
          <div className="marketing-section">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-8 md:flex md:items-center md:justify-between md:p-10">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
                  Ready to transform your institute?
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Join forward-thinking educators using EDVANTA to run smarter operations.
                </p>
                <ul className="mt-5 grid gap-2 text-sm text-foreground sm:grid-cols-2">
                  {["Multi-tenant data isolation", "Role-based secure access", "Attendance & batch management", "Study material & notices"].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/login" className="mt-6 inline-block md:mt-0">
                <Button size="lg">Open admin portal</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
