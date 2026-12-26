import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getSession } from "@/lib/auth/dal";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";
import { AppNav } from "@/components/nav/app-nav";
import { PageTransition } from "@/components/page-transition";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          <Link href="/simulados" className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
          </Link>
          <AppNav className="max-md:hidden" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
        <AppNav className="overflow-x-auto px-1.5 pb-2 [scrollbar-width:none] md:hidden" />
      </header>
      <main className="w-full flex-1 px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
        <PageTransition>{children}</PageTransition>
      </main>
    </>
  );
}
