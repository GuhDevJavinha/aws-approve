"use client";

import Link from "next/link";
import { BookOpen, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useBestScore } from "@/hooks/use-best-score";
import type { Certification } from "@/types/certification";

export function SimuladoSummary({
  certification,
  simuladoSlug,
  bankSize,
  examQuestionCount,
  examDurationMinutes,
  passingScore,
  savedScore,
}: {
  certification: Certification;
  simuladoSlug: string;
  bankSize: number;
  examQuestionCount: number;
  examDurationMinutes: number;
  passingScore: number;
  savedScore: number | undefined;
}) {
  const bestScore = useBestScore(simuladoSlug, savedScore);

  return (
    <section className="flex max-w-3xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        {certification.code ? <p className="text-lg font-bold text-primary">{certification.code}</p> : null}
        <h1 className="text-3xl leading-tight font-bold tracking-[-0.03em] text-foreground sm:text-[2.75rem]">
          {certification.title}
        </h1>
      </header>
      <dl className="divide-y divide-border border-y border-border">
        <Fact label="Prova oficial" value={`${examQuestionCount} questões`} />
        <Fact label="Tempo" value={`${examDurationMinutes} min`} />
        <Fact label="Nota de corte" value={`${passingScore}%`} />
        <Fact label="Banco de questões" value={`${bankSize} questões`} />
        {bestScore === null ? null : <Fact label="Sua melhor nota" value={`${bestScore}%`} />}
      </dl>
      <div className="flex flex-wrap gap-3">
        <Link href={`/exam/${simuladoSlug}`} className={buttonVariants({ size: "lg" })}>
          <Play className="size-4" />
          Configurar e iniciar
        </Link>
        <a
          href={certification.studyUrl}
          target="_blank"
          rel="noreferrer noopener"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          <BookOpen className="size-4" />
          Estudar na doc
        </a>
      </div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold text-foreground tabular-nums">{value}</dd>
    </div>
  );
}
