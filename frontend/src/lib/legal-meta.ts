export const LEGAL = {
  productName: "EDVEXA",
  operatorName: "Edvanta",
  operatorDescription:
    "Edvanta operates the EDVEXA cloud platform for coaching institutes and academies.",
  website: "https://edvexa.vercel.app",
  supportEmail: "support@edvexa.com",
  privacyEmail: "privacy@edvexa.com",
  legalEmail: "legal@edvexa.com",
  registeredAddress: "Valsad, Gujarat, India",
  jurisdiction: "Valsad, Gujarat, India",
  governingLaw: "Republic of India",
  lastUpdated: "11 September 2026",
  effectiveDate: "11 September 2026",
} as const;

export const LEGAL_PAGES = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/refund", label: "Refund & Cancellation" },
  { href: "/acceptable-use", label: "Acceptable Use" },
] as const;
