/** Relative in-app path — works on desktop and mobile (same origin). */
export function publicReportPath(token: string): string {
  return `/public-report/${token}`;
}

/** Prefer token-based relative links inside the app (avoids broken localhost URLs on phones). */
export function publicReportHref(token?: string | null): string | null {
  return token ? publicReportPath(token) : null;
}

/** Full URL for sharing/copy — uses current browser origin on client. */
export function publicReportShareUrl(
  token: string,
  fallbackUrl?: string | null
): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}${publicReportPath(token)}`;
  }
  if (fallbackUrl && !fallbackUrl.includes("localhost")) {
    return fallbackUrl;
  }
  return publicReportPath(token);
}
