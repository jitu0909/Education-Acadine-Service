"use client";

import { AnimatedIcon } from "@/components/marketing/AnimatedIcon";
import { IconMarquee } from "@/components/marketing/IconMarquee";
import {
  MarketingColorBand,
  MarketingKicker,
  MarketingMuted,
  marketingCardClass,
} from "@/components/marketing/MarketingColorBand";
import { MarketingFooter, MarketingHeader } from "@/components/marketing/MarketingShell";
import { ScrollProgress } from "@/components/marketing/ScrollProgress";
import { ShowcaseGallery } from "@/components/marketing/ShowcaseGallery";
import { CountUp, HeroReveal, Reveal, useInView } from "@/components/marketing/motion";
import { Button } from "@/components/ui/Button";
import {
  BRAND,
  FEATURES,
  FEATURE_VISUALS,
  HERO_PREVIEW_STATS,
  HOW_IT_WORKS,
  ROLES,
  ROLE_VISUALS,
  STEP_VISUALS,
  TRUST_STATS,
} from "@/lib/brand";
import { getTheme } from "@/lib/marketing-themes";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Layers,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";

const FEATURE_ICONS = [Users, CalendarCheck, Wallet, BarChart3, Layers, Bell];

function StatsBand() {
  const { ref, inView } = useInView(0.3);
  const t = getTheme("ocean");

  return (
    <div ref={ref} className="grid grid-cols-2 gap-6 py-4 md:grid-cols-4">
      {TRUST_STATS.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={cn(
              "flex flex-col items-center gap-3 text-center transition-all duration-700 ease-out md:flex-row md:text-left",
              inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            )}
            style={{ transitionDelay: inView ? `${i * 120}ms` : "0ms" }}
          >
            <AnimatedIcon icon={Icon} tone={stat.tone} motion={stat.motion} size="md" variant="ring" />
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-white md:text-4xl">
                <CountUp end={stat.end} suffix={stat.suffix} active={inView} />
              </p>
              <p className={cn("mt-1 text-sm", t.muted)}>{stat.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function HeroDashboard() {
  const { ref, inView } = useInView(0.25);

  return (
    <HeroReveal delay={450} className="relative">
      <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-8 -left-4 h-28 w-28 rounded-full bg-cyan-200/40 blur-3xl" />

      <div className="hero-icon-orbit -left-2 top-8 animate-icon-bounce">
        <BookOpen className="h-5 w-5 text-sky-700" />
      </div>
      <div className="hero-icon-orbit -right-1 bottom-16 animate-icon-pulse">
        <ClipboardList className="h-5 w-5 text-emerald-700" />
      </div>
      <div className="hero-icon-orbit right-8 top-2 animate-icon-wiggle">
        <Bell className="h-5 w-5 text-amber-600" />
      </div>

      <div
        ref={ref}
        className="animate-float rounded-3xl border border-sky-100 bg-white/90 p-2 shadow-float backdrop-blur-sm"
      >
        <div className="rounded-2xl bg-slate-50 p-4">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-3">
              <AnimatedIcon icon={Sparkles} tone="sky" motion="pulse" size="sm" variant="solid" />
              <div>
                <p className="text-xs font-semibold text-foreground">EDVANTA Admin</p>
                <p className="text-[10px] text-muted-foreground">Daily operations snapshot</p>
              </div>
            </div>
            <span className="relative flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              LIVE
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {HERO_PREVIEW_STATS.map((x, i) => {
              const Icon = x.icon;
              return (
                <div
                  key={x.label}
                  className={cn(
                    `rounded-xl ${x.color} p-3 text-white transition-all duration-700`,
                    inView ? "scale-100 opacity-100" : "scale-95 opacity-0"
                  )}
                  style={{ transitionDelay: inView ? `${300 + i * 100}ms` : "0ms" }}
                >
                  <div className="flex items-center gap-1.5 opacity-90">
                    <Icon className="h-3.5 w-3.5" />
                    <p className="text-[10px] font-medium">{x.label}</p>
                  </div>
                  <p className="mt-1 text-2xl font-bold tabular-nums">
                    <CountUp end={x.end} suffix={x.suffix} active={inView} />
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { label: "Attendance", icon: CalendarCheck },
              { label: "Parent alerts", icon: Bell },
              { label: "Study material", icon: BookOpen },
              { label: "Results", icon: ClipboardList },
            ].map((m, i) => (
              <div
                key={m.label}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg border border-border bg-white py-2 text-[10px] font-semibold text-muted-foreground transition-all duration-500",
                  inView ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                )}
                style={{ transitionDelay: inView ? `${700 + i * 80}ms` : "0ms" }}
              >
                <m.icon className="h-3 w-3 text-primary" />
                {m.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </HeroReveal>
  );
}

export function HomePageContent() {
  const mintCard = marketingCardClass("mint");
  const pearlCard = marketingCardClass("pearl");
  const skyCard = marketingCardClass("sky-soft");

  return (
    <div className="min-h-screen overflow-x-hidden bg-white">
      <ScrollProgress />
      <MarketingHeader />

      <main>
        <MarketingColorBand theme="hero-sky" waveBottom="ocean" noPadding>
          <div className="grid items-center gap-10 py-14 md:grid-cols-2 md:py-20 lg:py-24">
            <div>
              <HeroReveal delay={0}>
                <MarketingKicker theme="hero-sky" className="gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                  Institute operating system
                </MarketingKicker>
              </HeroReveal>
              <HeroReveal delay={100}>
                <h1 className="marketing-display-title mt-5 text-slate-900 sm:text-5xl md:text-[3.25rem]">
                  Everything your{" "}
                  <span className="text-gradient">coaching institute</span> runs on
                </h1>
              </HeroReveal>
              <HeroReveal delay={200}>
                <MarketingMuted theme="hero-sky" className="mt-5 max-w-lg text-base leading-relaxed">
                  {BRAND.description}
                </MarketingMuted>
              </HeroReveal>
              <HeroReveal delay={300}>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/login">
                    <Button size="lg" className="shadow-float transition-transform hover:scale-[1.02]">
                      Open your portal
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="secondary" size="lg" className="bg-white/80 backdrop-blur-sm">
                      View demo access
                    </Button>
                  </Link>
                </div>
              </HeroReveal>
            </div>
            <HeroDashboard />
          </div>
        </MarketingColorBand>

        <MarketingColorBand theme="ocean" waveBottom="sunrise" noPadding>
          <StatsBand />
        </MarketingColorBand>

        <IconMarquee theme="sunrise" />

        <MarketingColorBand id="features" theme="mint" waveBottom="lavender">
          <Reveal>
            <MarketingKicker theme="mint">Why EDVANTA</MarketingKicker>
            <h2 className="marketing-display-title mt-4 text-emerald-950">
              Operations first. Learning connected.
            </h2>
            <MarketingMuted theme="mint" className="mt-3 max-w-2xl text-base">
              Built for institutes that need attendance, fees, communication, and academic progress
              in one place — not scattered tools.
            </MarketingMuted>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => {
              const Icon = FEATURE_ICONS[i] ?? Layers;
              const visual = FEATURE_VISUALS[i] ?? FEATURE_VISUALS[0];
              return (
                <Reveal key={f.title} delay={i * 100} duration={800}>
                  <article
                    className={cn(
                      "group h-full rounded-2xl border p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-float",
                      mintCard
                    )}
                  >
                    <AnimatedIcon
                      icon={Icon}
                      tone={visual.tone}
                      motion={visual.motion}
                      size="lg"
                      variant="ring"
                      className="group-hover:scale-105"
                    />
                    <h3 className="mt-4 font-display text-lg font-bold text-emerald-950">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-emerald-900/70">{f.desc}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </MarketingColorBand>

        <MarketingColorBand theme="lavender" waveBottom="pearl">
          <ShowcaseGallery theme="lavender" />
        </MarketingColorBand>

        <MarketingColorBand id="how-it-works" theme="pearl" waveBottom="sky-soft">
          <Reveal>
            <MarketingKicker theme="pearl">How it works</MarketingKicker>
            <h2 className="marketing-display-title mt-4 text-slate-900">
              From setup to daily ops in three steps
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, i) => {
              const visual = STEP_VISUALS[i];
              return (
                <Reveal key={item.step} delay={i * 150} duration={800}>
                  <div
                    className={cn(
                      "relative h-full rounded-2xl border p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-float",
                      pearlCard
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <AnimatedIcon
                        icon={visual.icon}
                        tone={visual.tone}
                        motion={visual.motion}
                        size="lg"
                        variant="soft"
                      />
                      <span className="font-display text-4xl font-bold text-sky-100">{item.step}</span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-foreground">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </MarketingColorBand>

        <MarketingColorBand id="roles" theme="sky-soft" waveBottom="brand-deep">
          <Reveal>
            <MarketingKicker theme="sky-soft">Portals</MarketingKicker>
            <h2 className="marketing-display-title mt-4 text-sky-950">
              Four portals, one platform
            </h2>
            <MarketingMuted theme="sky-soft" className="mt-3 text-base">
              Each role sees only what they need — admin, teacher, student, and parent.
            </MarketingMuted>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ROLES.map((role, i) => {
              const visual = ROLE_VISUALS[i];
              return (
                <Reveal key={role.title} delay={i * 100} duration={750}>
                  <div
                    className={cn(
                      "flex h-full flex-col rounded-2xl border p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-float",
                      skyCard
                    )}
                  >
                    <AnimatedIcon
                      icon={visual.icon}
                      tone={visual.tone}
                      motion={visual.motion}
                      size="lg"
                      variant="ring"
                    />
                    <h3 className="mt-4 font-display text-lg font-bold text-sky-950">{role.title}</h3>
                    <p className="mt-2 flex-1 text-sm text-sky-900/70">{role.desc}</p>
                    <Link
                      href="/login"
                      className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                    >
                      {role.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </MarketingColorBand>

        <MarketingColorBand id="trust" theme="brand-deep" noPadding>
          <div className="py-16 md:py-20">
            <Reveal duration={900}>
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-8 backdrop-blur-md md:flex md:items-center md:justify-between md:p-12">
                <div className="max-w-xl">
                  <MarketingKicker theme="brand-deep">Why EDVANTA</MarketingKicker>
                  <h2 className="mt-4 font-display text-2xl font-bold text-white md:text-4xl">
                    Give your institute a system it can grow with
                  </h2>
                  <MarketingMuted theme="brand-deep" className="mt-3 text-base">
                    From a single coaching centre to multiple batches — {BRAND.name} keeps operations
                    clear and connected.
                  </MarketingMuted>
                  <ul className="mt-6 grid gap-3 text-sm text-white sm:grid-cols-2">
                    {[
                      { t: "Multi-tenant data isolation", icon: Layers },
                      { t: "Role-based secure access", icon: Users },
                      { t: "Attendance & parent updates", icon: CalendarCheck },
                      { t: "Fees, material & results", icon: Wallet },
                    ].map((item, i) => (
                      <li
                        key={item.t}
                        className="flex items-center gap-2.5 transition-all duration-500"
                        style={{ transitionDelay: `${i * 80}ms` }}
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                          <item.icon className="h-4 w-4 text-white" />
                        </span>
                        {item.t}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/login" className="mt-8 inline-block md:mt-0">
                  <Button
                    size="lg"
                    className="bg-white text-primary shadow-float transition-transform hover:scale-[1.02] hover:bg-white/95"
                  >
                    Sign in to EDVANTA
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
        </MarketingColorBand>
      </main>

      <MarketingFooter />
    </div>
  );
}
