"use client";

import { MarketingFooter, MarketingHeader } from "@/components/marketing/MarketingShell";
import { CountUp, HeroReveal, Reveal, useInView } from "@/components/marketing/motion";
import { Button } from "@/components/ui/Button";
import { BRAND, FEATURES, HERO_PREVIEW_STATS, HOW_IT_WORKS, ROLES, TRUST_STATS } from "@/lib/brand";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Layers,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";

const FEATURE_ICONS = [Users, CalendarCheck, Wallet, BarChart3, Layers, Bell];

function StatsBand() {
  const { ref, inView } = useInView(0.3);

  return (
    <div ref={ref} className="border-t border-border bg-white">
      <div className="marketing-section grid grid-cols-2 gap-8 py-10 md:grid-cols-4">
        {TRUST_STATS.map((stat, i) => (
          <div
            key={stat.label}
            className={cn(
              "text-center transition-all duration-700 ease-out md:text-left",
              inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            )}
            style={{ transitionDelay: inView ? `${i * 120}ms` : "0ms" }}
          >
            <p className="font-display text-3xl font-bold tabular-nums text-primary md:text-4xl">
              <CountUp end={stat.end} suffix={stat.suffix} active={inView} />
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeroDashboard() {
  const { ref, inView } = useInView(0.25);

  return (
    <HeroReveal delay={450} className="relative">
      <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-8 -left-4 h-28 w-28 rounded-full bg-cyan-200/40 blur-3xl" />
      <div
        ref={ref}
        className="animate-float rounded-lg border border-sky-100 bg-white p-2 shadow-soft"
      >
        <div className="rounded-md bg-slate-50 p-4">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <div>
              <p className="text-xs font-semibold text-foreground">EDVANTA Admin</p>
              <p className="text-[10px] text-muted-foreground">Daily operations snapshot</p>
            </div>
            <span className="relative flex items-center gap-1.5 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              LIVE
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {HERO_PREVIEW_STATS.map((x, i) => (
              <div
                key={x.label}
                className={cn(
                  `rounded-md ${x.color} p-3 text-white transition-all duration-700`,
                  inView ? "scale-100 opacity-100" : "scale-95 opacity-0"
                )}
                style={{ transitionDelay: inView ? `${300 + i * 100}ms` : "0ms" }}
              >
                <p className="text-[10px] font-medium opacity-90">{x.label}</p>
                <p className="text-2xl font-bold tabular-nums">
                  <CountUp end={x.end} suffix={x.suffix} active={inView} />
                </p>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {["Attendance", "Parent alerts", "Study material", "Results"].map((m, i) => (
              <div
                key={m}
                className={cn(
                  "rounded-md border border-border bg-white py-2 text-center text-[10px] font-semibold text-muted-foreground transition-all duration-500",
                  inView ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                )}
                style={{ transitionDelay: inView ? `${700 + i * 80}ms` : "0ms" }}
              >
                {m}
              </div>
            ))}
          </div>
        </div>
      </div>
    </HeroReveal>
  );
}

export function HomePageContent() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white">
      <MarketingHeader />

      <main>
        <section className="hero-light relative border-b border-border">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="animate-drift absolute -left-20 top-20 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
            <div className="animate-drift-reverse absolute -right-16 top-40 h-64 w-64 rounded-full bg-cyan-100/40 blur-3xl" />
          </div>

          <div className="marketing-section relative grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-24">
            <div>
              <HeroReveal delay={0}>
                <span className="edvanta-kicker">Institute operating system</span>
              </HeroReveal>
              <HeroReveal delay={100}>
                <h1 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl md:text-[2.75rem]">
                  Everything your{" "}
                  <span className="text-gradient">coaching institute</span> runs on
                </h1>
              </HeroReveal>
              <HeroReveal delay={200}>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
                  {BRAND.description}
                </p>
              </HeroReveal>
              <HeroReveal delay={300}>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/login">
                    <Button size="lg" className="shadow-soft transition-transform hover:scale-[1.02]">
                      Open your portal
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="secondary" size="lg">
                      View demo access
                    </Button>
                  </Link>
                </div>
              </HeroReveal>
            </div>

            <HeroDashboard />
          </div>

          <StatsBand />
        </section>

        <section id="features" className="bg-slate-50 py-20">
          <div className="marketing-section">
            <Reveal>
              <span className="edvanta-kicker">Why EDVANTA</span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                Operations first. Learning connected.
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Built for institutes that need attendance, fees, communication, and academic progress in one place — not scattered tools.
              </p>
            </Reveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, i) => {
                const Icon = FEATURE_ICONS[i] ?? Layers;
                return (
                  <Reveal key={f.title} delay={i * 100} duration={800}>
                    <article className="group bento-card h-full transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-soft">
                      <span className="feature-icon transition-transform duration-300 group-hover:scale-110">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 font-display text-base font-bold text-foreground">{f.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-20">
          <div className="marketing-section">
            <Reveal>
              <span className="edvanta-kicker">How it works</span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-4xl">
                From setup to daily ops in three steps
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((item, i) => (
                <Reveal key={item.step} delay={i * 150} duration={800}>
                  <div className="relative bento-card h-full border-l-[3px] border-l-primary pl-5">
                    <span className="font-display text-4xl font-bold text-sky-100">{item.step}</span>
                    <h3 className="mt-2 font-display text-lg font-bold text-foreground">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className="bg-slate-50 py-20">
          <div className="marketing-section">
            <Reveal>
              <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
                Four portals, one platform
              </h2>
              <p className="mt-3 text-muted-foreground">
                Each role sees only what they need — admin, teacher, student, and parent.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ROLES.map((role, i) => (
                <Reveal key={role.title} delay={i * 100} duration={750}>
                  <div className="bento-card flex h-full flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
                    <h3 className="font-display text-lg font-bold">{role.title}</h3>
                    <p className="mt-2 flex-1 text-sm text-muted-foreground">{role.desc}</p>
                    <Link
                      href="/login"
                      className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                    >
                      {role.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="trust" className="pb-20 pt-8">
          <div className="marketing-section">
            <Reveal duration={900}>
              <div className="overflow-hidden rounded-lg border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50/30 p-8 md:flex md:items-center md:justify-between md:p-12">
                <div className="max-w-xl">
                  <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
                    Give your institute a system it can grow with
                  </h2>
                  <p className="mt-3 text-muted-foreground">
                    From a single coaching centre to multiple batches — {BRAND.name} keeps operations clear and connected.
                  </p>
                  <ul className="mt-6 grid gap-3 text-sm text-foreground sm:grid-cols-2">
                    {[
                      "Multi-tenant data isolation",
                      "Role-based secure access",
                      "Attendance & parent updates",
                      "Fees, material & results",
                    ].map((t, i) => (
                      <li
                        key={t}
                        className="flex items-center gap-2 transition-all duration-500"
                        style={{ transitionDelay: `${i * 80}ms` }}
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/login" className="mt-8 inline-block md:mt-0">
                  <Button size="lg" className="shadow-soft transition-transform hover:scale-[1.02]">
                    Sign in to EDVANTA
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
