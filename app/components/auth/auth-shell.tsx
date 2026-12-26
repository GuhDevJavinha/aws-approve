import type { ReactNode } from "react";
import Link from "next/link";
import { BubbleWall } from "@/components/bubble-wall";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function AuthShell({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-16 items-center justify-between px-4 sm:px-8 lg:px-12">
        <Link href="/" className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>

      <main className="grid flex-1 items-center gap-16 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:px-12">
        <div className="max-lg:hidden">
          <BubbleWall lines={["APRO", "VADO"]} />
        </div>
        <div className="mx-auto flex w-full max-w-[26rem] flex-col gap-8">
          <h1 className="text-4xl leading-tight font-bold tracking-[-0.03em] text-foreground">{title}</h1>
          {children}
          {footer ? <div className="border-t border-border pt-5 text-sm text-muted-foreground">{footer}</div> : null}
        </div>
      </main>
    </div>
  );
}
