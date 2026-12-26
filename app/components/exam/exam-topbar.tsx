import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function ExamTopbar({
  examCode,
  title,
  children,
}: {
  examCode: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 w-full border-b border-border bg-background">
      <div className="flex h-16 items-center gap-4 px-4 sm:px-8 lg:h-20 lg:px-12">
        <Logo compact />
        <p className="min-w-0 flex-1 truncate text-center text-[0.9375rem] text-muted-foreground max-md:invisible">
          {examCode ? `${examCode}, ${title}` : title}
        </p>
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <ThemeToggle />
          {children}
        </div>
      </div>
    </header>
  );
}
