import { Minus, Plus } from "lucide-react";
import type { ReactElement } from "react";
import { Container } from "./container";
import { FAQ_ITEMS } from "./landing-content";

export function FaqSection(): ReactElement {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-6 pb-16 lg:pb-24">
      <Container className="grid gap-8 lg:grid-cols-[29rem_minmax(0,1fr)] lg:gap-24">
        <h2
          id="faq-title"
          className="text-3xl leading-[1.1] font-bold tracking-[-0.03em] text-foreground lg:text-[2.75rem]"
        >
          Perguntas
        </h2>
        <div className="divide-y divide-border border-y border-border">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} name="faq" className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus className="size-5 shrink-0 text-form group-open:hidden" aria-hidden />
                <Minus className="hidden size-5 shrink-0 text-form group-open:block" aria-hidden />
              </summary>
              <p className="max-w-prose pb-5 text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
