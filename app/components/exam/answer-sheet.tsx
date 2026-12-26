"use client";

import { useEffect, useRef } from "react";
import { CheckIcon, XIcon } from "lucide-react";
import { optionLetter } from "@/lib/exam/option-letters";
import { QUESTION_STATUS_LABEL, type QuestionStatus } from "@/lib/exam/question-status";
import { cn } from "@/lib/utils";
import type { QuestionState } from "@/types/simulado";

export type SheetTone = QuestionStatus | "answered";

export type SheetItem = {
  index: number;
  tone: SheetTone;
  state: QuestionState;
};

const ROWS_PER_COLUMN = 22;
const MAX_OPTIONS_IN_THREE_COLUMNS = 5;

const TONE_LABEL: Record<SheetTone, string> = {
  ...QUESTION_STATUS_LABEL,
  answered: "Respondida",
};

const FILLED_STYLE: Record<SheetTone, string> = {
  unanswered: "border-primary bg-primary text-primary-foreground",
  answered: "border-primary bg-primary text-primary-foreground",
  correct: "border-success bg-success text-success-foreground",
  incorrect: "border-destructive bg-destructive text-destructive-foreground",
};

export function AnswerSheet({
  items,
  currentIndex,
  answeredCount,
  total,
  open,
  onSelect,
}: {
  items: SheetItem[];
  currentIndex: number;
  answeredCount: number;
  total: number;
  open: boolean;
  onSelect: (index: number) => void;
}) {
  const currentRef = useRef<HTMLButtonElement>(null);
  const columns = items.some((item) => item.state.optOrder.length > MAX_OPTIONS_IN_THREE_COLUMNS) ? 2 : 3;
  const readsDownColumns = items.length <= ROWS_PER_COLUMN * columns;

  useEffect(() => {
    currentRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [currentIndex, open]);

  return (
    <aside
      aria-label="Sua folha de respostas"
      className={cn(
        "border-border bg-background px-4 py-6 max-lg:order-first max-lg:border-b sm:px-8 lg:sticky lg:top-[calc(5rem+1px)] lg:block lg:h-[calc(100svh-5rem-1px)] lg:overflow-y-auto lg:border-l lg:px-6",
        !open && "max-lg:hidden"
      )}
    >
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-bold text-foreground">Sua folha de respostas</h2>
        <p className="text-[0.9375rem] text-muted-foreground tabular-nums">
          <span className="sr-only">Respondidas: </span>
          {answeredCount} de {total}
        </p>
      </div>
      <div
        className={cn(
          "grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-1",
          columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
          readsDownColumns && "lg:grid-flow-col lg:grid-rows-(--sheet-rows)"
        )}
        style={{ "--sheet-rows": `repeat(${ROWS_PER_COLUMN}, auto)` } as React.CSSProperties}
      >
        {items.map((item) => (
          <SheetRow
            key={item.index}
            ref={item.index === currentIndex ? currentRef : undefined}
            item={item}
            isCurrent={item.index === currentIndex}
            onSelect={onSelect}
          />
        ))}
      </div>
    </aside>
  );
}

function SheetRow({
  ref,
  item: { index, tone, state },
  isCurrent,
  onSelect,
}: {
  ref?: React.Ref<HTMLButtonElement>;
  item: SheetItem;
  isCurrent: boolean;
  onSelect: (index: number) => void;
}) {
  const flaggedLabel = state.flagged ? ", marcada para revisão" : "";

  return (
    <button
      ref={ref}
      type="button"
      aria-current={isCurrent ? "true" : undefined}
      aria-label={`Questão ${index + 1}: ${TONE_LABEL[tone].toLowerCase()}${flaggedLabel}`}
      onClick={() => onSelect(index)}
      className={cn(
        "flex min-h-[1.8125rem] cursor-pointer items-center gap-1 rounded-md px-1 py-1 text-left outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring",
        isCurrent && "bg-secondary"
      )}
    >
      <span
        className={cn(
          "relative min-w-5 shrink-0 text-[0.8125rem] tabular-nums",
          tone === "unanswered" ? "text-muted-foreground" : "text-foreground",
          isCurrent && "font-bold text-foreground"
        )}
      >
        {index + 1}
        {state.flagged ? <span className="absolute -top-0.5 right-0 size-1.5 rounded-full bg-warning" /> : null}
      </span>
      <SheetMarks state={state} tone={tone} />
      {tone === "correct" ? <CheckIcon aria-hidden className="ml-auto size-3 shrink-0 text-success" /> : null}
      {tone === "incorrect" ? <XIcon aria-hidden className="ml-auto size-3 shrink-0 text-destructive" /> : null}
    </button>
  );
}

function SheetMarks({ state, tone }: { state: QuestionState; tone: SheetTone }) {
  if (state.optOrder.length === 0) {
    return (
      <span aria-hidden className="flex flex-1 gap-1">
        {state.slots.map((slot, position) => (
          <span
            key={position}
            className={cn("h-2 flex-1 rounded-full border border-border", slot !== null && FILLED_STYLE[tone])}
          />
        ))}
      </span>
    );
  }

  return (
    <span aria-hidden className="flex flex-wrap gap-[3px]">
      {state.optOrder.map((optionIndex, position) => (
        <span
          key={optionIndex}
          className={cn(
            "grid size-[1.0625rem] place-items-center rounded-full border border-border text-[0.5625rem] font-semibold text-form",
            state.picked.includes(optionIndex) && FILLED_STYLE[tone]
          )}
        >
          {optionLetter(position)}
        </span>
      ))}
    </span>
  );
}
