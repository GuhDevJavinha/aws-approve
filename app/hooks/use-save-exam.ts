import { useCallback, useState } from "react";
import type { ExamSubmission, SaveExam } from "@/types/exam-history";

export type SaveStatus = "saving" | "saved" | "failed";

export function useSaveExam(saveExam: SaveExam) {
  const [submission, setSubmission] = useState<ExamSubmission | null>(null);
  const [status, setStatus] = useState<SaveStatus>("saving");

  const save = useCallback(
    async (next: ExamSubmission) => {
      setSubmission(next);
      setStatus("saving");
      try {
        const { saved } = await saveExam(next);
        setStatus(saved ? "saved" : "failed");
      } catch {
        setStatus("failed");
      }
    },
    [saveExam]
  );

  const retry = useCallback(() => {
    if (submission) void save(submission);
  }, [save, submission]);

  return { status, save, retry };
}
