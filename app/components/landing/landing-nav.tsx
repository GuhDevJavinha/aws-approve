import Link from "next/link";
import type { ReactElement } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { NAV_LINKS } from "./landing-content";

const LINK_CLASS =
  "rounded-sm text-[0.9375rem] font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring";

export function LandingNav(): ReactElement {
  return (
    <header>
      <Container className="flex h-20 items-center justify-between gap-4">
        <Logo compact />
        <nav aria-label="Principal" className="max-lg:hidden">
          <ul className="flex gap-9">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={LINK_CLASS}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 sm:gap-5">
          <ThemeToggle />
          <Link href="/login" className={cn(LINK_CLASS, "font-semibold")}>
            Entrar
          </Link>
          <Link href="/cadastro" className={cn(buttonVariants(), "font-semibold max-sm:hidden")}>
            Criar conta
          </Link>
        </div>
      </Container>
    </header>
  );
}
