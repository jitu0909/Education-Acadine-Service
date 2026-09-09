const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

/** Resolve a stored file path or URL to an absolute backend URL. */
export function resolveFileUrl(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE}${url.startsWith("/") ? url : `/${url}`}`;
}

/** Store relative API paths so links work across environments. */
export function normalizeStoredFileUrl(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  if (trimmed.startsWith("/api/v1/files/")) return trimmed;
  if (trimmed.startsWith(API_BASE)) {
    return trimmed.slice(API_BASE.length);
  }
  return trimmed;
}

/** Open a protected file using the current JWT (plain links cannot send auth headers). */
export async function openAuthenticatedFile(url: string) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
  const response = await fetch(resolveFileUrl(url), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    throw new Error(`Could not open file (${response.status})`);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  window.open(objectUrl, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
