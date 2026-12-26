import { describe, expect, it } from "vitest";
import type { ExamSubmission } from "@/types/exam-history";
import { bestScoreBySlug, buildSavedExam, restoreAnswers, toExamSubmission } from "./saved-exam";
import {
  buildAttemptFor,
  buildQuestionState,
  buildSimulado,
  matchQuestion,
  secondSingleQuestion,
  singleQuestion,
} from "./test-fixtures";

const simulado = buildSimulado([singleQuestion, secondSingleQuestion, matchQuestion]);
const completedAt = new Date("2026-01-01T01:00:00.000Z");

const attempt = buildAttemptFor(simulado, [
  buildQuestionState({ picked: [1] }),
  buildQuestionState({ picked: [1], optOrder: [1, 0] }),
  buildQuestionState({ optOrder: [], slots: [0, null] }),
]);

const submission = toExamSubmission(simulado, attempt, 90);

function save(overrides: Partial<ExamSubmission> = {}) {
  return buildSavedExam(simulado, { ...submission, ...overrides }, completedAt);
}

describe("buildSavedExam", () => {
  it("corrige as respostas e calcula a nota", () => {
    expect(save()).toMatchObject({
      id: `${Date.parse(attempt.startedAt)}-simulado-teste`,
      scorePercent: 50,
      correctCount: 1,
      answeredCount: 2,
      totalCount: 3,
      passed: false,
      elapsedSeconds: 90,
      questionIds: ["s1", "s2", "mt1"],
    });
  });

  it("ignora o resultado enviado pelo cliente", () => {
    const states = submission.states.map((state) => ({ ...state, correct: true }));
    expect(save({ states })).toMatchObject({ correctCount: 1, answeredCount: 2 });
  });

  it("gera o mesmo id ao salvar a mesma prova de novo", () => {
    expect(save()?.id).toBe(save()?.id);
  });

  it.each([
    ["questao inexistente", { questionIds: ["s1", "s2", "x"] }],
    ["questao repetida", { questionIds: ["s1", "s1", "mt1"] }],
    ["quantidade diferente de estados", { states: submission.states.slice(1) }],
    ["prova vazia", { questionIds: [], states: [] }],
    ["data invalida", { startedAt: "ontem" }],
  ])("recusa %s", (_, overrides) => {
    expect(save(overrides)).toBeNull();
  });

  it("recusa alternativa fora da questao", () => {
    const [first, ...rest] = submission.states;
    expect(save({ states: [{ ...first!, picked: [9] }, ...rest] })).toBeNull();
  });
});

describe("restoreAnswers", () => {
  it("encontra as questoes mesmo com o banco em outra ordem", () => {
    const reordered = buildSimulado([matchQuestion, secondSingleQuestion, singleQuestion]);
    expect(restoreAnswers(reordered, save()!).order).toEqual([2, 1, 0]);
  });

  it("deixa de fora questoes que sairam do banco", () => {
    const smaller = buildSimulado([singleQuestion]);
    const restored = restoreAnswers(smaller, save()!);
    expect(restored.order).toEqual([0]);
    expect(restored.states[0]?.picked).toEqual([1]);
  });
});

describe("bestScoreBySlug", () => {
  it("guarda a maior nota de cada simulado", () => {
    const exam = save()!;
    const exams = [exam, { ...exam, scorePercent: 80 }, { ...exam, simuladoSlug: "outro", scorePercent: 30 }];
    expect(bestScoreBySlug(exams)).toEqual({ "simulado-teste": 80, outro: 30 });
  });
});
