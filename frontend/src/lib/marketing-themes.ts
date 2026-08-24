export type MarketingBandTheme =
  | "hero-sky"
  | "ocean"
  | "sunrise"
  | "mint"
  | "lavender"
  | "pearl"
  | "sky-soft"
  | "brand-deep";

export interface MarketingThemeConfig {
  section: string;
  bgTop: string;
  bgBottom: string;
  text: string;
  muted: string;
  kicker: string;
  blobA: string;
  blobB: string;
  card: string;
}

export const MARKETING_THEMES: Record<MarketingBandTheme, MarketingThemeConfig> = {
  "hero-sky": {
    section:
      "bg-[linear-gradient(165deg,#f0f9ff_0%,#e0f2fe_35%,#ecfeff_70%,#ffffff_100%)]",
    bgTop: "#f0f9ff",
    bgBottom: "#ffffff",
    text: "text-slate-900",
    muted: "text-slate-600",
    kicker: "border-sky-200 bg-white/70 text-sky-800 backdrop-blur-sm",
    blobA: "bg-sky-300/25",
    blobB: "bg-cyan-200/30",
    card: "bg-white/80 backdrop-blur-sm border-white/60",
  },
  ocean: {
    section: "bg-[linear-gradient(135deg,#0369a1_0%,#0e7490_45%,#0891b2_100%)]",
    bgTop: "#0369a1",
    bgBottom: "#0891b2",
    text: "text-white",
    muted: "text-sky-100",
    kicker: "border-white/25 bg-white/10 text-white backdrop-blur-sm",
    blobA: "bg-white/10",
    blobB: "bg-cyan-300/20",
    card: "bg-white/10 backdrop-blur-md border-white/20 text-white",
  },
  sunrise: {
    section: "bg-[linear-gradient(135deg,#fff7ed_0%,#ffedd5_40%,#fef3c7_100%)]",
    bgTop: "#fff7ed",
    bgBottom: "#fef3c7",
    text: "text-amber-950",
    muted: "text-amber-800/80",
    kicker: "border-amber-200 bg-white/80 text-amber-900 backdrop-blur-sm",
    blobA: "bg-amber-300/25",
    blobB: "bg-orange-200/30",
    card: "bg-white/90 border-amber-100 backdrop-blur-sm",
  },
  mint: {
    section: "bg-[linear-gradient(160deg,#ecfdf5_0%,#d1fae5_50%,#a7f3d0_100%)]",
    bgTop: "#ecfdf5",
    bgBottom: "#a7f3d0",
    text: "text-emerald-950",
    muted: "text-emerald-800/75",
    kicker: "border-emerald-200 bg-white/70 text-emerald-900 backdrop-blur-sm",
    blobA: "bg-emerald-300/20",
    blobB: "bg-teal-200/25",
    card: "bg-white/90 border-emerald-100 backdrop-blur-sm",
  },
  lavender: {
    section: "bg-[linear-gradient(145deg,#ede9fe_0%,#ddd6fe_45%,#c4b5fd_100%)]",
    bgTop: "#ede9fe",
    bgBottom: "#c4b5fd",
    text: "text-violet-950",
    muted: "text-violet-800/75",
    kicker: "border-violet-200 bg-white/70 text-violet-900 backdrop-blur-sm",
    blobA: "bg-violet-300/25",
    blobB: "bg-fuchsia-200/20",
    card: "bg-white/90 border-violet-100 backdrop-blur-sm",
  },
  pearl: {
    section: "bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)]",
    bgTop: "#ffffff",
    bgBottom: "#f8fafc",
    text: "text-slate-900",
    muted: "text-slate-600",
    kicker: "border-sky-200 bg-sky-50 text-sky-800",
    blobA: "bg-sky-100/40",
    blobB: "bg-slate-100/50",
    card: "bg-white border-border",
  },
  "sky-soft": {
    section: "bg-[linear-gradient(135deg,#e0f2fe_0%,#bae6fd_50%,#7dd3fc_100%)]",
    bgTop: "#e0f2fe",
    bgBottom: "#7dd3fc",
    text: "text-sky-950",
    muted: "text-sky-900/70",
    kicker: "border-sky-300 bg-white/80 text-sky-900 backdrop-blur-sm",
    blobA: "bg-white/30",
    blobB: "bg-sky-400/20",
    card: "bg-white/95 border-sky-100 backdrop-blur-sm",
  },
  "brand-deep": {
    section: "bg-[linear-gradient(135deg,#0c4a6e_0%,#0369a1_50%,#0e7490_100%)]",
    bgTop: "#0c4a6e",
    bgBottom: "#0e7490",
    text: "text-white",
    muted: "text-sky-100",
    kicker: "border-white/20 bg-white/10 text-white backdrop-blur-sm",
    blobA: "bg-white/8",
    blobB: "bg-cyan-400/15",
    card: "bg-white/10 backdrop-blur-md border-white/15 text-white",
  },
};

export function getTheme(theme: MarketingBandTheme) {
  return MARKETING_THEMES[theme];
}
