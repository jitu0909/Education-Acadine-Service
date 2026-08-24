/** EDVANTA logo geometry + palette tokens */
export const LOGO_COLORS = {
  deep: "#0C4A6E",
  primary: "#0369A1",
  accent: "#22D3EE",
  sparkle: "#0EA5E9",
} as const;

/** Favicon / app icon — italic V monogram with sparkles */
export const LOGO_MARK_PATHS = {
  /** Italic V stroke */
  vStemLeft: "M18 34L24 14",
  vStemRight: "M24 14L30 34",
  /** Sparkle stars (4-point) */
  starMain: "M35 11L35.8 13.2L38 14L35.8 14.8L35 17L34.2 14.8L32 14L34.2 13.2Z",
  starMid: "M39.5 9L40 10L41 10.3L40 10.6L39.5 11.6L39 10.6L38 10.3L39 10Z",
  starSmall: "M37 8.2L37.3 9L38.1 9.2L37.3 9.4L37 10.2L36.7 9.4L35.9 9.2L36.7 9Z",
} as const;

/** Legacy alias */
export const LOGO_ICON_PATHS = LOGO_MARK_PATHS;
