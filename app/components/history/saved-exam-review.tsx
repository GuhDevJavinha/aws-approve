"use client";

import { useRouter } from "next/navigation";
import { ExamReview } from "@/components/exam/exam-review";
import type { Attempt, Simulado } from "@/types/simulado";

export function SavedExamReview({
  simulado,
  attempt,
  notice,
}: {
  simulado: Simulado;
  attempt: Pick<Attempt, "order" | "states">;
  notice: string;
}) {
  const router = useRouter();

  return (
    <ExamReview
      simulado={simulado}
      attempt={attempt}
      initialIndex={0}
      backLabel="Voltar ao histórico"
      notice={notice}
      onBack={() => router.push("/historico")}
    />
  );
}
