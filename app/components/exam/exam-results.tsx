"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { getPassingScore } from "@/lib/exam/constants";
import { QUESTION_TYPE_LABEL } from "@/lib/exam/type-labels";
import { formatDuration } from "@/lib/format-time";
import type { SaveStatus } from "@/hooks/use-save-exam";
import { summarizeScore } from "@/lib/exam/grading";
import { LABEL_CLASS } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { getQuestionStatus, type QuestionStatus } from "@/lib/exam/question-status";
import type { Attempt, QuestionState, Simulado } from "@/types/simulado";
import { ExamTopbar } from "./exam-topbar";

export function ExamResults({
  simulado,
  attempt,
  elapsedSeconds,
  saveStatus,
  onRetrySave,
  onReviewQuestion,
  onRestart,
}: {
  simulado: Simulado;
  attempt: Attempt;
  elapsedSeconds: number;
  saveStatus: SaveStatus;
  onRetrySave: () => void;
  onReviewQuestion: (index: number) => void;
  onRestart: () => void;
}) {
  const { answeredCount, correctCount, scorePercent } = summarizeScore(attempt.states);
  const passingScore = getPassingScore(simulado);
  const passed = scorePercent >= passingScore;

  return (
    <>
      <ExamTopbar examCode={simulado.examCode} title={simulado.title}>
        <Link href="/simulados" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Voltar aos simulados
        </Link>
      </ExamTopbar>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-4 py-10 sm:px-8 sm:py-14">
        <section className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div className="flex flex-col gap-2">
              <p className={cn("text-lg font-bold", passed ? "text-success" : "text-destructive")}>
                {passed ? "Aprovado" : "Reprovado"}
              </p>
              <h1 className="max-w-xl text-3xl leading-tight font-bold tracking-[-0.03em] text-balance text-foreground sm:text-[2.75rem]">
                {simulado.title}
              </h1>
            </div>
            <p className="text-7xl leading-none font-bold tracking-[-0.04em] text-foreground tabular-nums sm:text-8xl">
              {scorePercent}%
            </p>
          </div>

          <ResultBubbles states={attempt.states} />

          <p className="text-base text-muted-foreground">
            {correctCount} de {answeredCount} questões respondidas corretamente
            {answeredCount < attempt.order.length ? `, ${attempt.order.length - answeredCount} sem resposta` : ""}. Nota de
            corte {passingScore}%. Tempo {formatDuration(elapsedSeconds)}.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" size="lg" onClick={() => onReviewQuestion(0)}>
              Revisar respostas
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={onRestart}>
              Reiniciar simulado
            </Button>
          </div>
          <SaveNotice status={saveStatus} onRetry={onRetrySave} />
        </section>

        <section className="overflow-x-auto border-t border-border">
          <table className="w-full text-[0.9375rem]">
            <thead>
              <tr className={cn(LABEL_CLASS, "border-b border-border text-left text-form")}>
                <th className="px-1 py-3 font-medium">#</th>
                <th className="px-3 py-3 font-medium">Formato</th>
                <th className="px-3 py-3 font-medium">Situação</th>
                <th className="px-3 py-3 font-medium">Revisão</th>
                <th className="px-1 py-3" />
              </tr>
            </thead>
            <tbody>
              {attempt.order.map((questionIndex, position) => {
                const question = simulado.questions[questionIndex]!;
                const state = attempt.states[position]!;
                return (
                  <tr key={question.id} className="border-b border-border/60 last:border-b-0">
                    <td className="px-1 py-3 tabular-nums">{position + 1}</td>
                    <td className="px-3 py-3">{QUESTION_TYPE_LABEL[question.type]}</td>
                    <td
                      className={
                        state.correct === true
                          ? "px-3 py-3 font-semibold text-success"
                          : state.correct === false
                            ? "px-3 py-3 font-semibold text-destructive"
                            : "px-3 py-3 text-muted-foreground"
                      }
                    >
                      {state.correct === true
                        ? "Correta"
                        : state.correct === false
                          ? "Incorreta"
                          : "Não respondida"}
                    </td>
                    <td className="px-3 py-3">{state.flagged ? "Marcada" : ""}</td>
                    <td className="px-1 py-3 text-right">
                      <button
                        type="button"
                        aria-label={`Abrir questão ${position + 1} na revisão`}
                        className="cursor-pointer rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onReviewQuestion(position)}
                      >
                        Abrir
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}

const BUBBLE_STYLE: Record<QuestionStatus, string> = {
  correct: "border-success bg-success",
  incorrect: "border-destructive bg-destructive",
  unanswered: "border-border",
};

function ResultBubbles({ states }: { states: QuestionState[] }) {
  return (
    <div aria-hidden className="flex flex-wrap gap-1.5">
      {states.map((state, position) => (
        <span key={position} className={cn("size-4 rounded-full border", BUBBLE_STYLE[getQuestionStatus(state)])} />
      ))}
    </div>
  );
}

function SaveNotice({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.9375rem] text-muted-foreground">
      {status === "saving" ? "Salvando no seu histórico…" : null}
      {status === "saved" ? (
        <>
          Prova salva no seu histórico.
          <Link href="/historico" className="font-semibold text-primary underline-offset-4 hover:underline">
            Ver histórico
          </Link>
        </>
      ) : null}
      {status === "failed" ? (
        <>
          <span className="text-destructive">A prova não foi salva no histórico. Verifique a conexão.</span>
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            Salvar de novo
          </Button>
        </>
      ) : null}
    </div>
  );
}
