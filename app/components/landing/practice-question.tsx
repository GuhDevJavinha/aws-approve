"use client";

import { useState, type ReactElement } from "react";
import { OptionsQuestion } from "@/components/exam/options-question";
import { Button } from "@/components/ui/button";
import { confirmQuestion, isQuestionReady } from "@/lib/exam/grading";
import type { QuestionState, SingleQuestion } from "@/types/simulado";

const QUESTION: SingleQuestion = {
  id: "demonstracao",
  type: "single",
  stem: "Qual serviço da AWS disponibiliza modelos de base (FMs) para ajudar os usuários a criar e dimensionar aplicativos de IA generativa?",
  options: [
    { id: "a", text: "Amazon Q Developer" },
    { id: "b", text: "Amazon Kendra" },
    { id: "c", text: "Amazon Bedrock" },
    { id: "d", text: "Amazon Comprehend" },
  ],
  answer: ["c"],
};

const BLANK_STATE: QuestionState = {
  correct: null,
  locked: false,
  flagged: false,
  picked: [],
  optOrder: [0, 1, 2, 3],
  slots: [],
};

export function PracticeQuestion(): ReactElement {
  const [state, setState] = useState(BLANK_STATE);

  return (
    <div className="border border-border bg-background px-5 py-7 sm:px-10 sm:py-9">
      <p className="mb-6 text-lg/7 font-semibold text-foreground sm:text-xl/8">{QUESTION.stem}</p>
      <OptionsQuestion
        question={QUESTION}
        state={state}
        revealAnswer={state.locked}
        onChange={(picked) => setState((current) => ({ ...current, picked }))}
      />
      <div className="mt-6 flex min-h-10 flex-wrap items-center gap-4">
        {state.locked ? (
          <>
            <p role="status" className="flex-1 text-[0.9375rem] text-foreground">
              {state.correct ? "Certo. " : "Ainda não. "}O Amazon Bedrock reúne modelos de base em uma única API.
            </p>
            <Button type="button" variant="outline" onClick={() => setState(BLANK_STATE)}>
              Responder de novo
            </Button>
          </>
        ) : (
          <Button
            type="button"
            disabled={!isQuestionReady(QUESTION, state)}
            onClick={() => setState((current) => confirmQuestion(QUESTION, current))}
          >
            Confirmar resposta
          </Button>
        )}
      </div>
    </div>
  );
}
