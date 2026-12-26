import Link from "next/link";
import type { ReactElement } from "react";
import { Container } from "./container";
import { FEATURED_EXAMS } from "./landing-content";

export function SimuladosSection(): ReactElement {
  return (
    <section id="simulados" aria-labelledby="simulados-title" className="scroll-mt-6 py-16 lg:py-24">
      <Container className="flex flex-col gap-8 lg:gap-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="simulados-title"
            className="text-3xl leading-[1.1] font-bold tracking-[-0.03em] text-foreground lg:text-[3.25rem]"
          >
            14 simulados prontos para fazer
          </h2>
          <Link href="/cadastro" className="text-lg font-semibold text-primary underline-offset-4 hover:underline">
            Ver todos
          </Link>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-[0.9375rem] text-form [&>th]:pb-3 [&>th]:font-medium">
              <th className="w-28 lg:w-[9.5rem]">Código</th>
              <th>Prova</th>
              <th className="w-32 max-md:hidden">Questões</th>
              <th className="w-32 max-md:hidden">Tempo</th>
              <th className="w-20 text-right">Corte</th>
            </tr>
          </thead>
          <tbody>
            {FEATURED_EXAMS.map((exam) => (
              <tr key={exam.code} className="border-b border-border [&>td]:py-4 lg:text-lg">
                <td className="font-bold text-primary">{exam.code}</td>
                <td className="pr-4 font-medium text-foreground">{exam.title}</td>
                <td className="max-md:hidden">{exam.questions}</td>
                <td className="max-md:hidden">{exam.minutes} min</td>
                <td className="text-right">{exam.passingScore}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Container>
    </section>
  );
}
