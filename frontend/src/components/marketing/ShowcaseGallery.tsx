"use client";

import { AnimatedIcon } from "@/components/marketing/AnimatedIcon";
import {
  MarketingKicker,
  MarketingMuted,
  marketingCardClass,
} from "@/components/marketing/MarketingColorBand";
import { Reveal } from "@/components/marketing/motion";
import { SHOWCASE_CARDS } from "@/lib/brand";
import { getTheme, type MarketingBandTheme } from "@/lib/marketing-themes";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface ShowcaseGalleryProps {
  theme?: MarketingBandTheme;
}

export function ShowcaseGallery({ theme = "lavender" }: ShowcaseGalleryProps) {
  const t = getTheme(theme);
  const cardClass = marketingCardClass(theme);

  return (
    <>
      <Reveal>
        <MarketingKicker theme={theme}>See EDVANTA in action</MarketingKicker>
        <h2 className={cn("marketing-display-title mt-4", t.text)}>
          Built for real institute life
        </h2>
        <MarketingMuted theme={theme} className="mt-3 max-w-2xl text-base">
          Attendance, results, parent updates, and daily operations — visual, mobile-friendly, and
          easy for every role.
        </MarketingMuted>
      </Reveal>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {SHOWCASE_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <Reveal key={card.title} delay={i * 120}>
              <article className="photo-card group overflow-hidden shadow-float">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-violet-950/85 via-violet-900/30 to-transparent" />
                  <div className="absolute left-4 top-4">
                    <AnimatedIcon
                      icon={Icon}
                      tone={card.tone}
                      motion={card.motion}
                      size="lg"
                      variant="ring"
                    />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/75">
                      {card.tag}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/90">{card.desc}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={400}>
        <div className={`mt-10 overflow-hidden rounded-3xl border shadow-float ${cardClass}`}>
          <div className="grid md:grid-cols-2">
            <div className="relative min-h-[240px] md:min-h-[320px]">
              <Image
                src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80"
                alt="Students learning together"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-violet-900/20 to-transparent" />
            </div>
            <div className="flex flex-col justify-center p-8 md:p-10">
              <MarketingKicker theme={theme}>Campus-ready design</MarketingKicker>
              <h3 className={cn("mt-4 font-display text-2xl font-bold md:text-3xl", t.text)}>
                A portal that feels as modern as your institute
              </h3>
              <MarketingMuted theme={theme} className="mt-3 text-base leading-relaxed">
                Rich visuals, clear typography, and role-based dashboards — so admins, teachers,
                students, and parents enjoy using EDVANTA every day.
              </MarketingMuted>
            </div>
          </div>
        </div>
      </Reveal>
    </>
  );
}
