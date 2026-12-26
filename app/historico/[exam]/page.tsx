import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SavedExamReview } from "@/components/history/saved-exam-review";
import { getSession } from "@/lib/auth/dal";
import { getSavedExam } from "@/lib/dynamodb/exam-history";
import { getSimuladoBySlug } from "@/lib/dynamodb/simulados";
import { restoreAnswers } from "@/lib/exam/saved-exam";
import { plural } from "@/lib/plural";
import type { SavedExam } from "@/types/exam-history";

export const metadata: Metadata = {
  title: "Prova salva — AWS Approve",
};

function describeExam(exam: SavedExam, restoredCount: number): string {
  const score = `Nota ${exam.scorePercent}%, com ${exam.correctCount} de ${exam.totalCount} acertos.`;
  const missingCount = exam.totalCount - restoredCount;
  if (missingCount === 0) return score;
  return `${score} ${plural(missingCount, "questão mudou no banco e não aparece aqui", "questões mudaram no banco e não aparecem aqui")}.`;
}

export default async function SavedExamPage(props: PageProps<"/historico/[exam]">) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { exam: examId } = await props.params;
  const exam = await getSavedExam(session.userId, decodeURIComponent(examId));
  if (!exam) notFound();

  const simulado = await getSimuladoBySlug(exam.simuladoSlug);
  if (!simulado) notFound();

  const attempt = restoreAnswers(simulado, exam);
  if (attempt.order.length === 0) notFound();

  return <SavedExamReview simulado={simulado} attempt={attempt} notice={describeExam(exam, attempt.order.length)} />;
}
