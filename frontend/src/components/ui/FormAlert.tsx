import { cn } from "@/lib/utils";

export function FormAlert({
  message,
  variant = "error",
}: {
  message?: string;
  variant?: "error" | "success";
}) {
  if (!message) return null;

  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2 text-sm",
        variant === "error"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700"
      )}
      role={variant === "error" ? "alert" : "status"}
    >
      {message}
    </div>
  );
}
