import Link from "next/link";
import type { ReactElement } from "react";
import { BubbleWall } from "@/components/bubble-wall";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Container } from "./container";

export function HeroSection(): ReactElement {
  return (
    <section aria-labelledby="hero-title" className="pt-8 pb-14 lg:pt-12 lg:pb-16">
      <Container className="flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end lg:gap-14">
          <h1
            id="hero-title"
            className="text-[clamp(2.75rem,7.2vw,6.5rem)] leading-none font-bold tracking-[-0.035em] text-foreground"
          >
            <span className="block">Erre aqui.</span>
            <span className="block">Acerte na prova.</span>
          </h1>
          <div className="flex max-w-md flex-col items-start gap-6 lg:w-[23.75rem] lg:shrink-0">
            <p className="text-lg/7 text-muted-foreground">
              Simulados de AWS, Google Cloud e GitHub com o tempo, o número de questões e a nota de corte da prova
              oficial.
            </p>
            <Link href="/cadastro" className={cn(buttonVariants({ size: "lg" }), "text-base font-semibold")}>
              Começar um simulado grátis
            </Link>
          </div>
        </div>
        <BubbleWall lines={["APROVADO"]} className="max-md:hidden" />
        <BubbleWall lines={["APRO", "VADO"]} className="md:hidden" />
      </Container>
    </section>
  );
}
