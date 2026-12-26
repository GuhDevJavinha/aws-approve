import type { ExamSubmission, SavedExam, SavedExamSummary } from "@/types/exam-history";
import type { Attempt, Question, QuestionState, Simulado } from "@/types/simulado";
import { getPassingScore } from "./constants";
import { gradeAttempt, summarizeScore } from "./grading";

function isIndexBelow(value: unknown, limit: number): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < limit;
}

function areUniqueIndexes(values: unknown, limit: number): boolean {
  return (
    Array.isArray(values) &&
    new Set(values).size === values.length &&
    values.every((value) => isIndexBelow(value, limit))
  );
}

function fitsSlots(slots: unknown, slotCount: number, poolSize: number): boolean {
  return (
    Array.isArray(slots) &&
    slots.length === slotCount &&
    slots.every((slot) => slot === null || isIndexBelow(slot, poolSize))
  );
}

function fitsQuestion(question: Question, state: QuestionState | undefined): state is QuestionState {
  if (!state) return false;
  if (question.type === "single" || question.type === "multi") {
    const optionCount = question.options.length;
    return (
      areUniqueIndexes(state.optOrder, optionCount) &&
      state.optOrder.length === optionCount &&
      areUniqueIndexes(state.picked, optionCount)
    );
  }
  const slotCount = question.type === "order" ? question.answer.length : question.prompts.length;
  return fitsSlots(state.slots, slotCount, question.pool.length);
}

function toUngradedState(question: Question, state: QuestionState): QuestionState {
  const hasOptions = question.type === "single" || question.type === "multi";
  return {
    correct: null,
    locked: state.locked === true,
    flagged: state.flagged === true,
    picked: hasOptions ? state.picked : [],
    optOrder: hasOptions ? state.optOrder : [],
    slots: hasOptions ? [] : state.slots,
  };
}

export function toExamSubmission(simulado: Simulado, attempt: Attempt, elapsedSeconds: number): ExamSubmission {
  return {
    simuladoSlug: simulado.slug,
    startedAt: attempt.startedAt,
    elapsedSeconds,
    questionIds: attempt.order.map((questionIndex) => simulado.questions[questionIndex]!.id),
    states: attempt.states,
  };
}

export function buildSavedExam(simulado: Simulado, submission: ExamSubmission, completedAt: Date): SavedExam | null {
  const { questionIds, states, elapsedSeconds } = submission;
  const startedAt = Date.parse(submission.startedAt);
  if (!Number.isFinite(startedAt) || !Number.isFinite(elapsedSeconds)) return null;
  if (!Array.isArray(questionIds) || !Array.isArray(states)) return null;
  if (questionIds.length === 0 || questionIds.length !== states.length) return null;
  if (new Set(questionIds).size !== questionIds.length) return null;

  const order = questionIds.map((id) => simulado.questions.findIndex((question) => question.id === id));
  const isValid = order.every((questionIndex, position) => {
    const question = simulado.questions[questionIndex];
    return question !== undefined && fitsQuestion(question, states[position]);
  });
  if (!isValid) return null;

  const ungraded = states.map((state, position) => toUngradedState(simulado.questions[order[position]!]!, state));
  const graded = gradeAttempt(simulado.questions, order, ungraded);
  const score = summarizeScore(graded);
  const passingScore = getPassingScore(simulado);

  return {
    id: `${startedAt}-${simulado.slug}`,
    simuladoSlug: simulado.slug,
    title: simulado.title,
    examCode: simulado.examCode,
    completedAt: completedAt.toISOString(),
    ...score,
    totalCount: states.length,
    passingScore,
    passed: score.scorePercent >= passingScore,
    elapsedSeconds: Math.max(0, Math.round(elapsedSeconds)),
    questionIds,
    states: graded,
  };
}

export function restoreAnswers(simulado: Simulado, exam: SavedExam): Pick<Attempt, "order" | "states"> {
  const restored = exam.questionIds.flatMap((id, position) => {
    const questionIndex = simulado.questions.findIndex((question) => question.id === id);
    const question = simulado.questions[questionIndex];
    const state = exam.states[position];
    return question && fitsQuestion(question, state) ? [{ questionIndex, state }] : [];
  });

  return {
    order: restored.map(({ questionIndex }) => questionIndex),
    states: restored.map(({ state }) => state),
  };
}

export function bestScoreBySlug(exams: readonly SavedExamSummary[]): Record<string, number> {
  const best: Record<string, number> = {};
  for (const { simuladoSlug, scorePercent } of exams) {
    best[simuladoSlug] = Math.max(best[simuladoSlug] ?? 0, scorePercent);
  }
  return best;
}
