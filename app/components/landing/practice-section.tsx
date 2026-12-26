import type { ReactElement } from "react";
import { Container } from "./container";
import { PracticeQuestion } from "./practice-question";

export function PracticeSection(): ReactElement {
  return (
    <section aria-labelledby="treino-title" className="bg-secondary py-16 lg:py-22">
      <Container className="grid items-center gap-10 lg:grid-cols-[29rem_minmax(0,1fr)] lg:gap-24">
        <div className="flex flex-col gap-5">
          <h2
            id="treino-title"
            className="text-3xl leading-[1.1] font-bold tracking-[-0.025em] text-balance text-foreground lg:text-[2.75rem]"
          >
            Confirme a resposta e veja o gabarito na hora
          </h2>
          <p className="text-lg/7 text-muted-foreground">
            No modo treino, cada questão corrige na mesma tela. Na prova real, o gabarito só aparece no fim, com o
            cronômetro valendo.
          </p>
        </div>
        <PracticeQuestion />
      </Container>
    </section>
  );
}
