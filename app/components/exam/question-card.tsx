"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { QUESTION_TYPE_LABEL } from "@/lib/exam/type-labels";
import type { QuestionType } from "@/types/simulado";

export function QuestionCard({
  index,
  total,
  type,
  actions,
  children,
}: {
  index: number;
  total: number;
  type: QuestionType;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
      <div className="mb-6 flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2">
        <span className="font-semibold text-form">
          Questão {index + 1} de {total}
        </span>
        <span className="text-sm text-muted-foreground">{QUESTION_TYPE_LABEL[type]}</span>
        {actions}
      </div>
      {children}
    </motion.div>
  );
}
