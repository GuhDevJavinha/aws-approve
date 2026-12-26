"use client";

import Link from "next/link";
import { startTransition, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, ArrowRight, Flag } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SaveExam } from "@/types/exam-history";
import type { Attempt, ExamConfig, QuestionState, Simulado } from "@/types/simulado";
import { buildAttempt } from "@/lib/exam/build-attempt";
import { formatTime } from "@/lib/format-time";
import { confirmQuestion, gradeAttempt, isQuestionReady, summarizeScore } from "@/lib/exam/grading";
import { getQuestionStatus } from "@/lib/exam/question-status";
import { getPassingScore } from "@/lib/exam/constants";
import { toExamSubmission } from "@/lib/exam/saved-exam";
import { useSaveExam } from "@/hooks/use-save-exam";
import {
  clearInProgressAttempt,
  loadInProgressAttempt,
  saveCompletedResult,
  saveInProgressAttempt,
} from "@/lib/storage/attempt-storage";
import { AnswerSheet, type SheetItem, type SheetTone } from "./answer-sheet";
import { ExamIntro } from "./exam-intro";
import { ExamResults } from "./exam-results";
import { ExamReview } from "./exam-review";
import { ExamTopbar } from "./exam-topbar";
import { ExamWorkspace } from "./exam-workspace";
import { QuestionBody } from "./question-body";
import { QuestionCard } from "./question-card";

type Phase = "intro" | "running" | "results" | "review";

const LOW_TIME_SECONDS = 300;

function getRunningTone(state: QuestionState, isReady: boolean): SheetTone {
  if (state.locked) return getQuestionStatus(state);
  return isReady ? "answered" : "unanswered";
}

export function ExamRunner({ simulado, saveExam }: { simulado: Simulado; saveExam: SaveExam }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSheet, setShowSheet] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const history = useSaveExam(saveExam);

  useEffect(() => {
    const saved = loadInProgressAttempt(simulado.slug);
    if (saved) {
      startTransition(() => {
        setAttempt(saved);
        setPhase("running");
      });
    }
  }, [simulado.slug]);

  useEffect(() => {
    if (phase === "running" && attempt) {
      saveInProgressAttempt(attempt);
    }
  }, [phase, attempt]);

  const finishAttemptRef = useRef(finishAttempt);
  useEffect(() => {
    finishAttemptRef.current = finishAttempt;
  });

  useEffect(() => {
    if (phase !== "running" || !attempt || !attempt.config.timerEnabled || paused) return;
    if (attempt.secondsRemaining <= 0) {
      finishAttemptRef.current();
      return;
    }
    const id = setInterval(() => {
      setAttempt((prev) => (prev ? { ...prev, secondsRemaining: prev.secondsRemaining - 1 } : prev));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, attempt, paused]);

  function handleStart(config: ExamConfig) {
    setAttempt(buildAttempt(simulado, config));
    setPhase("running");
  }

  if (phase === "intro" || !attempt) {
    return (
      <>
        <ExamTopbar examCode={simulado.examCode} title={simulado.title}>
          <Link href="/simulados" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Voltar
          </Link>
        </ExamTopbar>
        <ExamIntro simulado={simulado} onStart={handleStart} />
      </>
    );
  }

  if (paused) {
    return (
      <>
        <ExamTopbar examCode={simulado.examCode} title={simulado.title} />
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center gap-4 px-4 py-14 sm:px-8">
          <h1 className="text-4xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl">Prova pausada</h1>
          <p className="text-lg text-muted-foreground">
            Suas respostas estão salvas. Continue quando estiver pronto.
          </p>
          <Button type="button" size="lg" className="mt-4" onClick={() => setPaused(false)}>
            Continuar
          </Button>
        </main>
      </>
    );
  }

  if (phase === "results") {
    return (
      <ExamResults
        simulado={simulado}
        attempt={attempt}
        elapsedSeconds={elapsedSeconds}
        saveStatus={history.status}
        onRetrySave={history.retry}
        onReviewQuestion={(index) => {
          setReviewIndex(index);
          setPhase("review");
        }}
        onRestart={() => {
          setAttempt(null);
          setPhase("intro");
        }}
      />
    );
  }

  if (phase === "review") {
    return (
      <ExamReview
        simulado={simulado}
        attempt={attempt}
        initialIndex={reviewIndex}
        onBack={() => setPhase("results")}
      />
    );
  }

  const question = simulado.questions[attempt.order[attempt.currentIndex]!]!;
  const state = attempt.states[attempt.currentIndex]!;
  const answered = attempt.order.map((questionIndex, position) =>
    isQuestionReady(simulado.questions[questionIndex]!, attempt.states[position]!)
  );
  const answeredCount = answered.filter(Boolean).length;
  const awaitingConfirmation = attempt.config.immediateFeedback && !state.locked;
  const sheetItems: SheetItem[] = attempt.states.map((s, index) => ({
    index,
    tone: getRunningTone(s, answered[index]!),
    state: s,
  }));

  function updateState(patch: Partial<QuestionState>) {
    setAttempt((prev) => {
      if (!prev) return prev;
      const states = [...prev.states];
      states[prev.currentIndex] = { ...states[prev.currentIndex]!, ...patch };
      return { ...prev, states };
    });
  }

  function confirmAnswer() {
    flushSync(() => updateState(confirmQuestion(question, state)));
    feedbackRef.current?.focus();
  }

  function goTo(index: number) {
    setAttempt((prev) => (prev ? { ...prev, currentIndex: index } : prev));
    setShowSheet(false);
  }

  function finishAttempt() {
    if (!attempt) return;
    const gradedStates = gradeAttempt(simulado.questions, attempt.order, attempt.states);
    const score = summarizeScore(gradedStates);
    const finishedAt = Date.now();
    const elapsed = Math.max(0, Math.round((finishedAt - Date.parse(attempt.startedAt)) / 1000));
    saveCompletedResult({
      simuladoSlug: simulado.slug,
      completedAt: new Date(finishedAt).toISOString(),
      ...score,
      totalCount: attempt.order.length,
      passed: score.scorePercent >= getPassingScore(simulado),
      elapsedSeconds: elapsed,
    });
    clearInProgressAttempt(simulado.slug);
    const finishedAttempt = { ...attempt, states: gradedStates };
    void history.save(toExamSubmission(simulado, finishedAttempt, elapsed));
    setAttempt(finishedAttempt);
    setElapsedSeconds(elapsed);
    setPhase("results");
  }

  const requestFinish = () => {
    const pending = attempt.order.length - answeredCount;
    if (pending > 0 && !window.confirm(`Ainda há ${pending} questão(ões) sem resposta. Finalizar agora?`)) {
      return;
    }
    finishAttempt();
  };

  const isFirst = attempt.currentIndex === 0;
  const isLast = attempt.currentIndex >= attempt.order.length - 1;

  return (
    <>
      <ExamTopbar examCode={simulado.examCode} title={simulado.title}>
        {attempt.config.timerEnabled ? (
          <Timer seconds={attempt.secondsRemaining} />
        ) : (
          <Button type="button" variant="outline" size="sm" onClick={() => setPaused(true)}>
            Pausar
          </Button>
        )}
        <Button type="button" size="sm" onClick={requestFinish}>
          Finalizar
        </Button>
      </ExamTopbar>

      <ExamWorkspace
        sheet={
          <AnswerSheet
            items={sheetItems}
            currentIndex={attempt.currentIndex}
            answeredCount={answeredCount}
            total={attempt.order.length}
            open={showSheet}
            onSelect={goTo}
          />
        }
        footer={
          <>
            <Button type="button" variant="ghost" disabled={isFirst} onClick={() => goTo(attempt.currentIndex - 1)}>
              <ArrowLeft />
              Anterior
            </Button>
            <Button type="button" variant="outline" className="lg:hidden" onClick={() => setShowSheet((v) => !v)}>
              <span className="sm:hidden" aria-hidden>
                {answeredCount}/{attempt.order.length}
              </span>
              <span className="max-sm:sr-only">{showSheet ? "Fechar painel" : "Painel de questões"}</span>
            </Button>
            <Button
              type="button"
              variant={awaitingConfirmation ? "outline" : "default"}
              disabled={isLast}
              onClick={() => goTo(attempt.currentIndex + 1)}
            >
              Próxima
              <ArrowRight />
            </Button>
          </>
        }
      >
        <QuestionCard
          index={attempt.currentIndex}
          total={attempt.order.length}
          type={question.type}
          actions={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="ml-auto text-primary"
              onClick={() => updateState({ flagged: !state.flagged })}
            >
              <Flag className={cn(state.flagged && "fill-current")} />
              {state.flagged ? "Marcada para revisão" : "Marcar para revisão"}
            </Button>
          }
        >
          <QuestionBody
            question={question}
            state={state}
            revealAnswer={state.locked}
            feedbackRef={feedbackRef}
            onChange={updateState}
          />
          {awaitingConfirmation ? (
            <Button
              type="button"
              size="lg"
              className="mt-6"
              disabled={!isQuestionReady(question, state)}
              onClick={confirmAnswer}
            >
              Confirmar resposta
            </Button>
          ) : null}
        </QuestionCard>
      </ExamWorkspace>
    </>
  );
}

function Timer({ seconds }: { seconds: number }) {
  return (
    <span
      role="timer"
      aria-label="Tempo restante"
      className={cn(
        "text-xl font-bold tracking-tight tabular-nums sm:text-[1.75rem]",
        seconds <= LOW_TIME_SECONDS ? "text-destructive" : "text-foreground"
      )}
    >
      {formatTime(seconds)}
    </span>
  );
}
