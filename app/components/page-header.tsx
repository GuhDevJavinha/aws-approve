import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col items-start gap-3">
      <h1 className="text-3xl leading-tight font-bold tracking-[-0.03em] text-foreground sm:text-[2.75rem]">{title}</h1>
      {children ? <p className="max-w-2xl text-base text-muted-foreground">{children}</p> : null}
    </header>
  );
}
