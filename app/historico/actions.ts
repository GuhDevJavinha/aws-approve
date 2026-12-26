"use server";

import { getSession } from "@/lib/auth/dal";
import { putSavedExam } from "@/lib/dynamodb/exam-history";
import { getSimuladoBySlug } from "@/lib/dynamodb/simulados";
import { buildSavedExam } from "@/lib/exam/saved-exam";
import type { ExamSubmission } from "@/types/exam-history";

export async function saveExam(submission: ExamSubmission): Promise<{ saved: boolean }> {
  const session = await getSession();
  if (!session) return { saved: false };

  try {
    const simulado = await getSimuladoBySlug(String(submission.simuladoSlug));
    const exam = simulado ? buildSavedExam(simulado, submission, new Date()) : null;
    if (!exam) return { saved: false };

    await putSavedExam(session.userId, exam);
    return { saved: true };
  } catch (error) {
    console.error("Falha ao salvar a prova no histórico", error);
    return { saved: false };
  }
}
