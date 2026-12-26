"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LABEL_CLASS } from "@/lib/styles";
import { cn } from "@/lib/utils";

export function PoolSlot({
  label,
  prompt,
  pool,
  value,
  correctValue,
  revealAnswer,
  onChange,
}: {
  label: string;
  prompt?: string;
  pool: string[];
  value: number | null;
  correctValue: number;
  revealAnswer: boolean;
  onChange: (value: number | null) => void;
}) {
  const isAnswered = value !== null;
  const isCorrect = value === correctValue;

  return (
    <div
      className={cn(
        "rounded-md border border-border bg-background p-4 transition-colors",
        !revealAnswer && isAnswered && "border-primary/50 bg-primary/5",
        revealAnswer && isAnswered && (isCorrect ? "border-success bg-success/10" : "border-destructive bg-destructive/10")
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className={LABEL_CLASS}>{label}</p>
        {revealAnswer && isAnswered ? (
          <span
            className={cn(
              "text-sm font-semibold",
              isCorrect ? "text-success" : "text-destructive"
            )}
          >
            {isCorrect ? "Correta" : "Incorreta"}
          </span>
        ) : null}
      </div>
      {prompt ? <p className="mb-3 text-base/7 text-foreground">{prompt}</p> : null}
      <Select
        disabled={revealAnswer}
        value={value === null ? "" : String(value)}
        onValueChange={(next) => onChange(next === null || next === "" ? null : Number(next))}
      >
        <SelectTrigger
          className={cn(
            "w-full rounded-lg bg-background px-3.5 data-[size=default]:h-11 dark:bg-background",
            revealAnswer && "disabled:cursor-default disabled:opacity-100"
          )}
        >
          <SelectValue placeholder="Selecionar…">
            {(current: string | null) => {
              if (current === null || current === "") return "Selecionar…";
              const poolIndex = Number(current);
              return Number.isNaN(poolIndex) ? "Selecionar…" : pool[poolIndex];
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {pool.map((item, poolIndex) => (
            <SelectItem key={poolIndex} value={String(poolIndex)}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {revealAnswer && !isCorrect ? (
        <p className="mt-3 text-sm font-medium text-success">Correta: {pool[correctValue]}</p>
      ) : null}
    </div>
  );
}
