export type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All status" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
] as const;

type NamedRecord = { status: string; name?: string | null };

export function applyStatusFilter<T extends NamedRecord>(items: T[], filter: StatusFilter): T[] {
  if (filter === "ACTIVE") {
    return items.filter((item) => item.status === "ACTIVE");
  }
  if (filter === "INACTIVE") {
    return items.filter((item) => item.status === "INACTIVE");
  }
  return [...items].sort((a, b) => {
    const statusOrder = (status: string) => (status === "ACTIVE" ? 0 : 1);
    const diff = statusOrder(a.status) - statusOrder(b.status);
    if (diff !== 0) return diff;
    return (a.name ?? "").localeCompare(b.name ?? "", undefined, { sensitivity: "base" });
  });
}

export function statusFilterParam(filter: StatusFilter): string | undefined {
  return filter === "ALL" ? undefined : filter;
}
