"use client";

import { optionLetter } from "@/lib/exam/option-letters";
import { cn } from "@/lib/utils";
import type { MultiQuestion, QuestionState, SingleQuestion } from "@/types/simulado";

export function OptionsQuestion({
  question,
  state,
  revealAnswer,
  onChange,
}: {
  question: SingleQuestion | MultiQuestion;
  state: QuestionState;
  revealAnswer: boolean;
  onChange: (picked: number[]) => void;
}) {
  function toggle(optionIndex: number) {
    if (revealAnswer) return;
    if (question.type === "single") {
      onChange([optionIndex]);
      return;
    }
    if (state.picked.includes(optionIndex)) {
      onChange(state.picked.filter((i) => i !== optionIndex));
      return;
    }
    if (state.picked.length >= question.pick) return;
    onChange([...state.picked, optionIndex]);
  }

  return (
    <div className="flex flex-col">
      {question.type === "multi" ? (
        <p className="mb-4 text-sm text-muted-foreground">Selecione {question.pick} alternativas.</p>
      ) : null}
      <ul className="divide-y divide-border border-y border-border">
        {state.optOrder.map((optionIndex, position) => {
          const option = question.options[optionIndex]!;
          const isSelected = state.picked.includes(optionIndex);
          const isCorrectOption = question.answer.includes(option.id);
          const isWrongPick = revealAnswer && isSelected && !isCorrectOption;
          const isRightOption = revealAnswer && isCorrectOption;

          return (
            <li key={option.id}>
              <button
                type="button"
                disabled={revealAnswer}
                aria-pressed={isSelected}
                onClick={() => toggle(optionIndex)}
                className={cn(
                  "group/option flex w-full items-start gap-4 px-1 py-4 text-left text-base/7 text-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring sm:gap-5 sm:text-lg/7",
                  !revealAnswer && "cursor-pointer hover:bg-secondary/60",
                  isSelected && "font-semibold"
                )}
              >
                <span
                  className={cn(
                    "-mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-base font-semibold text-form transition-colors sm:-mt-1.5 sm:size-10",
                    !revealAnswer && "group-hover/option:border-primary",
                    isSelected && !revealAnswer && "border-primary bg-primary text-primary-foreground",
                    isRightOption && "border-success bg-success text-success-foreground",
                    isWrongPick && "border-destructive bg-destructive text-destructive-foreground"
                  )}
                >
                  {optionLetter(position)}
                </span>
                <span className="min-w-0 flex-1">
                  {option.text ? <span>{option.text}</span> : null}
                  {option.code ? (
                    <pre className="mt-2 overflow-x-auto rounded-md bg-secondary p-3 font-mono text-xs font-normal">
                      {option.code}
                    </pre>
                  ) : null}
                </span>
                {revealAnswer && (isCorrectOption || isSelected) ? (
                  <span className="flex shrink-0 flex-col items-end text-sm/7 font-semibold">
                    {isCorrectOption ? <span className="text-success">Correta</span> : null}
                    {isSelected ? (
                      <span className={isCorrectOption ? "text-muted-foreground" : "text-destructive"}>
                        Sua escolha
                      </span>
                    ) : null}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
