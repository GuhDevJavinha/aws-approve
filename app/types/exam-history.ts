import type { CompletedResult, QuestionState } from "./simulado";

export interface ExamSubmission {
  simuladoSlug: string;
  startedAt: string;
  elapsedSeconds: number;
  questionIds: string[];
  states: QuestionState[];
}

export interface SavedExamSummary extends CompletedResult {
  id: string;
  title: string;
  examCode: string;
  passingScore: number;
}

export interface SavedExam extends SavedExamSummary {
  questionIds: string[];
  states: QuestionState[];
}

export type SaveExam = (submission: ExamSubmission) => Promise<{ saved: boolean }>;
