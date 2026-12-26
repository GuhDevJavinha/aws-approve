import type { ReactElement } from "react";
import { Container } from "./container";
import { STEPS } from "./landing-content";

export function HowItWorksSection(): ReactElement {
  return (
    <section id="como-funciona" aria-labelledby="como-funciona-title" className="scroll-mt-6 pb-16 lg:pb-24">
      <Container className="grid gap-8 lg:grid-cols-[29rem_minmax(0,1fr)] lg:gap-24">
        <h2
          id="como-funciona-title"
          className="text-3xl leading-[1.1] font-bold tracking-[-0.03em] text-foreground lg:text-[2.75rem]"
        >
          Como funciona
        </h2>
        <ol className="divide-y divide-border border-y border-border">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-5 py-5">
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-1 text-muted-foreground">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
