"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { summarizeScore } from "@/lib/exam/grading";
import { getQuestionStatus } from "@/lib/exam/question-status";
import { cn } from "@/lib/utils";
import type { Attempt, QuestionState, Simulado } from "@/types/simulado";
import { AnswerSheet, type SheetItem } from "./answer-sheet";
import { ExamTopbar } from "./exam-topbar";
import { ExamWorkspace } from "./exam-workspace";
import { QuestionBody } from "./question-body";
import { QuestionCard } from "./question-card";

type ReviewFilter = "all" | "missed";

function matchesFilter(state: QuestionState, filter: ReviewFilter): boolean {
  return filter === "all" || getQuestionStatus(state) !== "correct";
}

function segmentClass(isActive: boolean): string {
  return cn(
    "rounded-full",
    isActive
      ? "bg-foreground text-background hover:bg-foreground/90 hover:text-background dark:hover:bg-foreground/90"
      : "text-muted-foreground"
  );
}

export function ExamReview({
  simulado,
  attempt,
  initialIndex,
  backLabel = "Voltar aos resultados",
  notice,
  onBack,
}: {
  simulado: Simulado;
  attempt: Pick<Attempt, "order" | "states">;
  initialIndex: number;
  backLabel?: string;
  notice?: string;
  onBack: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [showSheet, setShowSheet] = useState(false);

  const visibleIndices = attempt.states.flatMap((state, index) => (matchesFilter(state, filter) ? [index] : []));
  const missedCount = attempt.states.filter((state) => matchesFilter(state, "missed")).length;
  const positionInFilter = visibleIndices.indexOf(currentIndex);
  const hasPrevious = positionInFilter > 0;
  const hasNext = positionInFilter < visibleIndices.length - 1;

  const question = simulado.questions[attempt.order[currentIndex]!]!;
  const state = attempt.states[currentIndex]!;
  const sheetItems: SheetItem[] = visibleIndices.map((index) => ({
    index,
    tone: getQuestionStatus(attempt.states[index]!),
    state: attempt.states[index]!,
  }));

  function changeFilter(next: ReviewFilter) {
    setFilter(next);
    if (!matchesFilter(state, next)) {
      setCurrentIndex(attempt.states.findIndex((candidate) => matchesFilter(candidate, next)));
    }
  }

  function goTo(index: number) {
    setCurrentIndex(index);
    setShowSheet(false);
  }

  return (
    <>
      <ExamTopbar examCode={simulado.examCode} title={simulado.title}>
        <Button type="button" variant="outline" size="sm" onClick={onBack}>
          {backLabel}
        </Button>
      </ExamTopbar>

      <ExamWorkspace
        sheet={
          <AnswerSheet
            items={sheetItems}
            currentIndex={currentIndex}
            answeredCount={summarizeScore(attempt.states).answeredCount}
            total={attempt.order.length}
            open={showSheet}
            onSelect={goTo}
          />
        }
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              disabled={!hasPrevious}
              onClick={() => goTo(visibleIndices[positionInFilter - 1]!)}
            >
              <ArrowLeft />
              Anterior
            </Button>
            <Button type="button" variant="outline" className="lg:hidden" onClick={() => setShowSheet((v) => !v)}>
              {showSheet ? "Fechar painel" : "Painel de questões"}
            </Button>
            <Button type="button" disabled={!hasNext} onClick={() => goTo(visibleIndices[positionInFilter + 1]!)}>
              Próxima
              <ArrowRight />
            </Button>
          </>
        }
      >
        <div className="mb-8 flex flex-col gap-4">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Revisão das respostas</h1>
          {notice ? <p className="text-[0.9375rem] text-muted-foreground">{notice}</p> : null}
          <div
            role="group"
            aria-label="Filtrar questões"
            className="flex w-fit max-w-full flex-wrap gap-1 rounded-3xl border border-border p-1"
          >
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className={segmentClass(filter === "all")}
              aria-pressed={filter === "all"}
              onClick={() => changeFilter("all")}
            >
              Todas ({attempt.states.length})
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className={segmentClass(filter === "missed")}
              aria-pressed={filter === "missed"}
              disabled={missedCount === 0}
              onClick={() => changeFilter("missed")}
            >
              Só erradas e não respondidas ({missedCount})
            </Button>
          </div>
        </div>

        <QuestionCard
          index={currentIndex}
          total={attempt.order.length}
          type={question.type}
          actions={
            state.flagged ? (
              <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                <Flag className="size-3.5 fill-warning text-warning" />
                Marcada para revisão
              </span>
            ) : null
          }
        >
          <QuestionBody question={question} state={state} revealAnswer onChange={() => undefined} />
        </QuestionCard>
      </ExamWorkspace>
    </>
  );
}
