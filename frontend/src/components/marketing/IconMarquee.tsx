"use client";

import { CAPABILITY_PILLS } from "@/lib/brand";
import { getTheme, type MarketingBandTheme } from "@/lib/marketing-themes";
import { AnimatedIcon } from "@/components/marketing/AnimatedIcon";

interface IconMarqueeProps {
  theme?: MarketingBandTheme;
  waveBottom?: MarketingBandTheme;
}

export function IconMarquee({ theme = "sunrise", waveBottom = "mint" }: IconMarqueeProps) {
  const t = getTheme(theme);
  const bottomFill = waveBottom ? getTheme(waveBottom).bgTop : undefined;
  const items = [...CAPABILITY_PILLS, ...CAPABILITY_PILLS];

  return (
    <section className={`relative overflow-hidden py-10 ${t.section}`}>
      <div className="marketing-section mb-5 text-center">
        <p className={`text-xs font-bold uppercase tracking-[0.2em] ${t.muted}`}>
          Everything in one platform
        </p>
      </div>
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20"
          style={{
            background: `linear-gradient(to right, ${t.bgTop}, transparent)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20"
          style={{
            background: `linear-gradient(to left, ${t.bgBottom}, transparent)`,
          }}
        />
        <div className="flex w-max animate-marquee gap-6 px-4">
          {items.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={`${item.label}-${i}`}
                className={`flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 shadow-sm ${t.card}`}
              >
                <AnimatedIcon
                  icon={Icon}
                  tone={item.tone}
                  motion={item.motion}
                  size="sm"
                  variant="soft"
                />
                <span className={`whitespace-nowrap text-sm font-semibold ${t.text}`}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {bottomFill && (
        <div className="pointer-events-none relative -mb-px w-full leading-[0]" aria-hidden>
          <svg viewBox="0 0 1440 88" preserveAspectRatio="none" className="block h-10 w-full md:h-14">
            <path
              fill={bottomFill}
              d="M0,48 C240,88 480,8 720,48 C960,88 1200,8 1440,48 L1440,0 L0,0 Z"
            />
          </svg>
        </div>
      )}
    </section>
  );
}
