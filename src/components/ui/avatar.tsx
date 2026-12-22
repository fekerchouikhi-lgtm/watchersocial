import { cn } from "@/lib/cn";

const SIZES = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-8 w-8 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-20 w-20 text-xl",
  xl: "h-28 w-28 text-3xl",
} as const;

export function Avatar({
  name,
  src,
  size = "md",
  className,
}: {
  name: string;
  src?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        width={80}
        height={80}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={cn(
          "rounded-full border border-border object-cover shadow-sm",
          SIZES[size],
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded-full border border-border bg-gradient-to-br from-surface-2 to-surface font-semibold text-muted shadow-inner",
        SIZES[size],
        className,
      )}
    >
      {initials || "?"}
    </span>
  );
}