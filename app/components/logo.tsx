import { cn } from "@/lib/utils";

const DOT_CLASS = "size-3 rounded-full border-2 border-primary";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden className="flex gap-[3px]">
        <span className={DOT_CLASS} />
        <span className={cn(DOT_CLASS, "bg-primary")} />
        <span className={DOT_CLASS} />
      </span>
      <span className={cn("text-lg font-bold tracking-tight whitespace-nowrap text-foreground", compact && "max-sm:sr-only")}>
        AWS Approve
      </span>
    </span>
  );
}
