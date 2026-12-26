import Link from "next/link";
import type { ReactElement } from "react";
import { Container } from "./container";

export function FinalCtaSection(): ReactElement {
  return (
    <section aria-labelledby="cta-final-title" className="bg-primary py-14 lg:py-16">
      <Container className="flex flex-wrap items-center justify-between gap-8">
        <h2
          id="cta-final-title"
          className="text-3xl leading-[1.1] font-bold tracking-[-0.025em] text-balance text-primary-foreground lg:text-[2.875rem]"
        >
          Sua próxima folha está em branco.
        </h2>
        <Link
          href="/cadastro"
          className="inline-flex h-13 items-center rounded-full bg-background px-7 text-lg font-semibold text-primary outline-none hover:bg-background/90 focus-visible:ring-3 focus-visible:ring-primary-foreground"
        >
          Criar conta grátis
        </Link>
      </Container>
    </section>
  );
}
